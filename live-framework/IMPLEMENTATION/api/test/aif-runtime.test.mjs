import test from "node:test";
import assert from "node:assert/strict";
import {
  validateWorkflowInput, assertWorkflowTransition, validateMemoryRecord,
  validateAifConfiguration, assertAutonomyWithinCeiling, buildFinancialRouteDecision, hashWorkflowEvent
} from "../src/aif-runtime.mjs";

test("production workflows cannot exceed L3.3", () => {
  assert.equal(validateWorkflowInput({
    title: "Read-only inventory", objective: "Inspect approved service metadata",
    environment: "production", autonomyLevel: "L3.3", riskLevel: "low"
  }, "user-1").autonomyLevel, "L3.3");
  assert.throws(() => validateWorkflowInput({
    title: "Unbounded task", objective: "Run unrestricted actions",
    environment: "production", autonomyLevel: "L4.1", riskLevel: "high"
  }, "user-1"), /production autonomy ceiling/);
  assert.throws(() => validateWorkflowInput({
    title: "Development overreach", objective: "Run an unrestricted development task",
    environment: "development", autonomyLevel: "L4.1", riskLevel: "medium"
  }, "user-1"), /production autonomy ceiling/);
});

test("L5 sandbox workflows must be explicitly simulation-only", () => {
  assert.throws(() => validateWorkflowInput({
    title: "Sandbox simulation", objective: "Replay a test workflow",
    environment: "sandbox", autonomyLevel: "L5.4", riskLevel: "low"
  }, "user-1"), /simulation-only/);
  const task = validateWorkflowInput({
    title: "Sandbox simulation", objective: "Replay a test workflow",
    environment: "sandbox", autonomyLevel: "L5.4", simulationOnly: true,
    riskLevel: "low"
  }, "user-1");
  assert.equal(task.simulationOnly, true);
});

test("workflow transitions are constrained and high-risk approval separates requester", () => {
  assert.equal(assertWorkflowTransition("queued", "inspected", {
    requesterId: "user-1", actorId: "user-1", riskLevel: "low"
  }), true);
  assert.throws(() => assertWorkflowTransition("queued", "approved", {
    requesterId: "user-1", actorId: "reviewer-2", riskLevel: "low"
  }), /invalid workflow transition/);
  assert.throws(() => assertWorkflowTransition("awaiting_approval", "approved", {
    requesterId: "user-1", actorId: "user-1", riskLevel: "critical"
  }), new RegExp("reviewer/requester separation"));
  assert.throws(() => assertWorkflowTransition("awaiting_approval", "approved", {
    requesterId: "user-1", actorId: "user-1", riskLevel: "low"
  }), new RegExp("reviewer/requester separation"));
  assert.equal(assertWorkflowTransition("awaiting_approval", "approved", {
    requesterId: "user-1", actorId: "reviewer-2", riskLevel: "critical"
  }), true);
  assert.throws(() => assertWorkflowTransition("approved", "simulated", {
    requesterId: "user-1", actorId: "executor-3", riskLevel: "low", environment: "sandbox", simulationOnly: true
  }), /invalid workflow transition/);
  assert.throws(() => assertWorkflowTransition("approved", "executing", {
    requesterId: "user-1", actorId: "executor-3", riskLevel: "low"
  }), /invalid workflow transition/);
});

test("persistent memory rejects secret-bearing fields and oversized payloads", () => {
  assert.throws(() => validateMemoryRecord({
    memoryType: "semantic", memoryKey: "provider", value: { api_key: "do-not-store" }
  }), /sensitive field/);
  assert.throws(() => validateMemoryRecord({
    memoryType: "semantic", memoryKey: "large", value: { text: "x".repeat(70000) }
  }), /64 KB/);
  const record = validateMemoryRecord({
    memoryType: "episodic", memoryKey: "deployment-checkpoint",
    value: { outcome: "tests-passed" }, classification: "internal", ttlDays: 30
  });
  assert.equal(record.ttlDays, 30);
});

test("configuration cannot raise autonomy or enable financial execution", () => {
  assert.throws(() => validateAifConfiguration({
    runtimeMode: "read_only", maxProductionAutonomy: "L4.1"
  }), /production autonomy ceiling/);
  assert.throws(() => validateAifConfiguration({
    runtimeMode: "read_only", financialExecutionEnabled: true
  }), /financial execution.*not configurable/);
  const config = validateAifConfiguration({
    runtimeMode: "read_only", maxProductionAutonomy: "L3.3",
    sandboxMaxAutonomy: "L5.4", memoryRetentionDays: 90
  });
  assert.equal(config.financialExecutionEnabled, false);
});

test("financial route proposals fail closed when mandate or hard gates are missing", () => {
  const decision = buildFinancialRouteDecision({
    requestReference: "invoice-100", amountMinor: "100000",
    currency: "ZAR", corridor: "ZA-ZA",
    candidateRoutes: [{ routeId: "bank-rail-a", rail: "eft" }],
    hardGates: { sanctions: true, aml: true, beneficiary: true }
  });
  assert.equal(decision.status, "blocked");
  assert.equal(decision.executionAllowed, false);
  assert.equal(decision.selectedRoute, null);
  assert.match(decision.blockReasons.join(","), /mandate-not-configured/);
});

test("workflow event hash is deterministic and chained to previous hash", () => {
  const event = { workflowId: "w-1", sequence: 1, eventType: "workflow.created", actorId: "u-1" };
  const first = hashWorkflowEvent(event);
  assert.equal(first, hashWorkflowEvent(event));
  assert.notEqual(first, hashWorkflowEvent(event, "previous-hash"));
  assert.match(first, /^[a-f0-9]{64}$/);
});

test("API integration keeps AIF routes behind scoped permissions and has no execution endpoint", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/server.js", import.meta.url), "utf8");
  const routes = await readFile(new URL("../src/aif-routes.js", import.meta.url), "utf8");
  assert.match(source, /registerAifRoutes/);
  assert.match(routes, /aif:read/);
  assert.match(routes, /financial-routing:prepare/);
  assert.doesNotMatch(routes, /payments\.execute_approved/);
});

test("activated autonomy ceilings can tighten but never exceed the global production cap", () => {
  assert.equal(assertAutonomyWithinCeiling("L3.2", "L3.3"), true);
  assert.throws(() => assertAutonomyWithinCeiling("L3.3", "L2.3"), /active configuration ceiling/);
  assert.throws(() => assertAutonomyWithinCeiling("L4.1", "L3.3"), /active configuration ceiling/);
});

test("runtime configuration rejects unknown fields rather than silently ignoring them", () => {
  assert.throws(() => validateAifConfiguration({
    runtimeMode: "read_only", bankTransferEnabled: true
  }), /unsupported key/);
});

test("autonomous background job routes are scoped and never expose a financial execution endpoint", async () => {
  const { readFile } = await import("node:fs/promises");
  const routes = await readFile(new URL("../src/aif-routes.js", import.meta.url), "utf8");
  const migration = await readFile(new URL("../../sg-aif-execution-jobs.sql", import.meta.url), "utf8");
  const grants = await readFile(new URL("../../runtime-grants.template.sql", import.meta.url), "utf8");
  assert.match(routes, /requireScope\(request, reply, "aif:write"/);
  assert.match(routes, /\/api\/aif\/jobs/);
  assert.match(routes, /cancelExecutionJob/);
  assert.match(routes, /WHERE requester_user_id=\$1/);
  assert.match(migration, /ENABLE ROW LEVEL SECURITY/);
  assert.match(migration, /sg_has_organisation_membership/);
  assert.match(migration, /'read_only','reversible'/);
  assert.match(grants, /GRANT UPDATE \(status,worker_id,lease_until,attempts,result,last_error_code,updated_at,completed_at\)/);
  assert.doesNotMatch(routes, /payments\.execute_approved/);
});

test("AIF console exposes a one-command autonomous form with worker-state disclosure", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../../../aif-runtime.html", import.meta.url), "utf8");
  const client = await readFile(new URL("../../web/api-client.js", import.meta.url), "utf8");
  assert.match(html, /id="job-form"/);
  assert.match(html, /id="job-json"/);
  assert.match(html, /foreground execution or a verified persistent background worker/i);
  assert.match(html, /api\.submitAifCommand/);
  assert.match(client, /submitAifCommand:/);
  assert.match(client, /listAifJobs:/);
  assert.match(client, /cancelAifJob:/);
});

test("AIF console inline module script parses after the import declarations are removed", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../../../aif-runtime.html", import.meta.url), "utf8");
  const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(match, "AIF console module script exists");
  const source = match[1].replace(/^import .*;\s*/gm, "");
  assert.doesNotThrow(() => new Function(source));
  assert.match(source, /pendingCommandIdempotencyKey/);
});
