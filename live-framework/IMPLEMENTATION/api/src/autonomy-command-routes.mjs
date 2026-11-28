import { randomUUID } from "node:crypto";
import { executeAutonomousTask } from "./autonomy-orchestrator.mjs";

const REQUEST_FIELDS = new Set(["command", "requestedMode", "idempotencyKey"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const INTERPRETATION_FIELDS = new Set([
  "objective", "capabilities", "risk", "estimatedDurationMinutes"
]);
const RISKS = new Set([
  "read_only", "reversible", "external_write", "financial", "production", "destructive"
]);

const RISK_ORDER = Object.freeze({
  read_only: 0, reversible: 1, external_write: 2, financial: 3, production: 4, destructive: 5
});

function inferMinimumRisk(objective, capabilities) {
  const evidence = [objective, ...capabilities].join(" ").toLowerCase();
  if (/\b(delete|destroy|purge|erase|drop|wipe|truncate)\b/.test(evidence) ||
      /(^|[._:-])(delete|destroy|purge|erase|drop|wipe|truncate)([._:-]|$)/.test(evidence)) {
    return "destructive";
  }
  if (/\b(deploy|release|publish|provision|change dns|modify dns)\b/.test(evidence) ||
      /(^|[._:-])(deploy|release|provision)([._:-]|$)/.test(evidence)) {
    return "production";
  }
  if (/\b(pay|pay out|payout|transfer funds|withdraw|deposit funds|trade|swap|bridge|mint|burn|redeem|send a payment)\b/.test(evidence) ||
      /(^|[._:-])(transfer|payout|withdraw|deposit|trade|swap|bridge|mint|burn|redeem|wallet.sign)([._:-]|$)/.test(evidence)) {
    return "financial";
  }
  if (/\b(write|send|create|update|modify|rotate|revoke|grant|invite|commit|publish|administer)\b/.test(evidence) ||
      /(^|[._:-])(write|send|create|update|modify|rotate|revoke|grant|invite|admin)([._:-]|$)/.test(evidence)) {
    return "external_write";
  }
  return "read_only";
}

function conservativeRisk(modelRisk, objective, capabilities) {
  const requested = modelRisk ?? "read_only";
  const inferred = inferMinimumRisk(objective, capabilities);
  return RISK_ORDER[requested] >= RISK_ORDER[inferred] ? requested : inferred;
}

function safeConnectorInventory(value) {
  if (!Array.isArray(value)) throw new TypeError("connector inventory must be an array");
  return value.filter(item =>
    item && typeof item === "object" &&
    typeof item.id === "string" && item.id.trim() &&
    typeof item.provider === "string" && item.provider.trim() &&
    Array.isArray(item.capabilities) &&
    item.capabilities.every(capability => typeof capability === "string")
  ).map(item => ({
    id: item.id,
    provider: item.provider,
    capabilities: item.capabilities,
    status: typeof item.status === "string" ? item.status : "unknown",
    authorized: item.authorized === true
  }));
}

function safeOutcome(outcome) {
  const safe = {
    status: outcome.status,
    executionMode: outcome.executionMode ?? null,
    stage: outcome.stage ?? null,
    reason: outcome.reason ?? null,
    requiresUserAction: outcome.requiresUserAction === true,
    jobId: outcome.jobId ?? null
  };
  if (Array.isArray(outcome.capabilityResolutions)) {
    safe.capabilityResolutions = outcome.capabilityResolutions.map(item => ({
      capability: item.capability,
      status: item.status,
      requiresUserAction: item.requiresUserAction === true
    }));
  }
  const summary = outcome.result?.summary;
  if (typeof summary === "string") safe.resultSummary = summary.slice(0, 1000);
  return safe;
}

/**
 * Register the single-command API boundary. All AI and tool integrations are
 * injected by a trusted server-side host adapter; none are accepted from HTTP.
 */
export function registerAutonomyCommandRoutes(app, requireScope, adapters = null) {
  app.get("/api/aif/autonomy/status", async (request, reply) => {
    const scoped = await requireScope(request, reply, "aif:read", async (_client, user, _membership, scope) => ({
      userId: user.userId,
      organisationId: scope.organisationId,
      legalEntityId: scope.legalEntityId ?? null
    }));
    if (reply.sent || !scoped || scoped.forbidden || scoped.unauthorized) return scoped;

    const foregroundAvailable = Boolean(
      adapters &&
      typeof adapters.interpretCommand === "function" &&
      typeof adapters.discoverConnectors === "function" &&
      typeof adapters.runForeground === "function"
    );
    const approvalVerifierAvailable = Boolean(adapters && typeof adapters.verifyApproval === "function");
    const base = {
      status: adapters ? "degraded" : "not_configured",
      foregroundAvailable,
      backgroundAvailable: false,
      connectorDiscoveryAvailable: false,
      approvalVerifierAvailable,
      connectors: { discovered: 0, healthyAuthorized: 0, authorizationRequired: 0 }
    };
    if (!foregroundAvailable) return base;

    const context = Object.freeze(scoped);
    try {
      const inventory = safeConnectorInventory(await adapters.discoverConnectors(context));
      base.connectorDiscoveryAvailable = true;
      base.connectors = {
        discovered: inventory.length,
        healthyAuthorized: inventory.filter(item => item.status === "healthy" && item.authorized).length,
        authorizationRequired: inventory.filter(item => item.status === "healthy" && !item.authorized).length
      };
      if (typeof adapters.isBackgroundWorkerReady === "function" &&
          typeof adapters.enqueueBackground === "function") {
        try {
          base.backgroundAvailable = await adapters.isBackgroundWorkerReady(context) === true;
        } catch {
          base.backgroundAvailable = false;
        }
      }
      base.status = "ready";
      return base;
    } catch {
      return base;
    }
  });
  app.post("/api/aif/commands", async (request, reply) => {
    const body = request.body;
    if (!body || typeof body !== "object" || Array.isArray(body) ||
        Object.keys(body).some(key => !REQUEST_FIELDS.has(key)) ||
        typeof body.command !== "string" || !body.command.trim() || body.command.trim().length > 4000 ||
        (body.requestedMode !== undefined && !["foreground", "background"].includes(body.requestedMode)) ||
        (body.idempotencyKey !== undefined && (typeof body.idempotencyKey !== "string" || !UUID.test(body.idempotencyKey)))) {
      return reply.code(400).send({ error: "invalid_command_request" });
    }

    // Resolve authenticated identity and organisation permission in a short
    // transaction. Long-running model/tool work runs after that transaction
    // has committed and its database connection has been released.
    const scoped = await requireScope(request, reply, "aif:write", async (_client, user, _membership, scope) => ({
      userId: user.userId,
      organisationId: scope.organisationId,
      legalEntityId: scope.legalEntityId ?? null
    }));
    if (reply.sent || !scoped || scoped.forbidden || scoped.unauthorized) return scoped;

    if (!adapters || typeof adapters.interpretCommand !== "function" ||
        typeof adapters.discoverConnectors !== "function") {
      return reply.code(503).send({ error: "autonomy_host_adapter_unavailable" });
    }

    const context = Object.freeze(scoped);
    let interpreted;
    try {
      interpreted = await adapters.interpretCommand({
        command: body.command.trim(),
        requester: { userId: context.userId, organisationId: context.organisationId }
      });
    } catch {
      return reply.code(502).send({ error: "command_interpretation_failed" });
    }

    if (!interpreted || typeof interpreted !== "object" || Array.isArray(interpreted) ||
        Object.keys(interpreted).some(key => !INTERPRETATION_FIELDS.has(key)) ||
        typeof interpreted.objective !== "string" || !interpreted.objective.trim() ||
        interpreted.objective.length > 4000 ||
        !Array.isArray(interpreted.capabilities) || interpreted.capabilities.length > 100 ||
        interpreted.capabilities.some(value => typeof value !== "string" || !value.trim() || value.length > 200) ||
        (interpreted.risk !== undefined && !RISKS.has(interpreted.risk)) ||
        (interpreted.estimatedDurationMinutes !== undefined &&
          (!Number.isFinite(interpreted.estimatedDurationMinutes) || interpreted.estimatedDurationMinutes < 0))) {
      return reply.code(502).send({ error: "invalid_command_interpretation" });
    }

    const operationId = body.idempotencyKey ?? randomUUID();
    const risk = conservativeRisk(interpreted.risk, interpreted.objective, interpreted.capabilities);
    let backgroundReady = false;
    if (typeof adapters.isBackgroundWorkerReady === "function" &&
        typeof adapters.enqueueBackground === "function") {
      try {
        backgroundReady = await adapters.isBackgroundWorkerReady(context) === true;
      } catch {
        backgroundReady = false;
      }
    }

    try {
      const outcome = await executeAutonomousTask({
        objective: interpreted.objective,
        capabilities: interpreted.capabilities,
        risk,
        operationId,
        requesterId: context.userId,
        estimatedDurationMinutes: interpreted.estimatedDurationMinutes,
        requestedMode: body.requestedMode,
        backgroundWorkerAvailable: backgroundReady,
        discoverConnectors: async () => safeConnectorInventory(
          await adapters.discoverConnectors(context)
        ),
        verifyApproval: typeof adapters.verifyApproval === "function"
          ? approval => adapters.verifyApproval({ ...approval, ...context })
          : undefined,
        runForeground: typeof adapters.runForeground === "function"
          ? task => adapters.runForeground({ ...task, ...context })
          : undefined,
        enqueueBackground: backgroundReady
          ? task => adapters.enqueueBackground({ ...task, ...context })
          : undefined
      });
      return safeOutcome(outcome);
    } catch {
      return reply.code(500).send({ error: "autonomy_execution_failed" });
    }
  });
}
