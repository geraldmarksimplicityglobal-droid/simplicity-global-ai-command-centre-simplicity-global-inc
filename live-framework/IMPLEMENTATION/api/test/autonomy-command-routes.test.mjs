import test from "node:test";
import assert from "node:assert/strict";
import { registerAutonomyCommandRoutes } from "../src/autonomy-command-routes.mjs";

function harness(adapters, onScopeComplete = () => {}) {
  const routes = new Map();
  const app = { post: (path, handler) => routes.set("POST " + path, handler), get: (path, handler) => routes.set("GET " + path, handler) };
  const client = { marker: "tenant-client" };
  const user = { userId: "user-1" };
  const scope = { organisationId: "00000000-0000-4000-8000-000000000001", legalEntityId: null };
  const requireScope = async (_request, _reply, permission, handler) => {
    assert.ok(["aif:write", "aif:read"].includes(permission));
    const result = await handler(client, user, null, scope);
    onScopeComplete();
    return result;
  };
  registerAutonomyCommandRoutes(app, requireScope, adapters);
  return { route: routes.get("POST /api/aif/commands"), statusRoute: routes.get("GET /api/aif/autonomy/status"), client, user, scope };
}

function replyHarness() {
  return {
    statusCode: 200,
    payload: null,
    code(value) { this.statusCode = value; return this; },
    send(value) { this.payload = value; this.sent = true; return value; }
  };
}

test("one-command route interprets, discovers and executes a short read-only task", async () => {
  const calls = [];
  const adapters = {
    interpretCommand: async ({ command, requester }) => {
      calls.push(["interpret", command, requester]);
      return { objective: "Inspect repository", capabilities: ["repository.read"], risk: "read_only", estimatedDurationMinutes: 2 };
    },
    discoverConnectors: async context => {
      calls.push(["discover", context.organisationId]);
      return [{ id: "github", provider: "github", capabilities: ["repository.read"], status: "healthy", authorized: true, apiKey: "must-not-leak" }];
    },
    runForeground: async task => {
      calls.push(["execute", task.connectorIds]);
      return { summary: "Repository inspected" };
    }
  };
  const { route, scope } = harness(adapters);
  const reply = replyHarness();
  const result = await route({ body: { command: "Inspect my repository" } }, reply);
  assert.equal(reply.statusCode, 200);
  assert.equal(result.status, "completed");
  assert.equal(result.executionMode, "foreground");
  assert.deepEqual(calls[2], ["execute", ["github"]]);
  assert.deepEqual(calls[0][2], { userId: "user-1", organisationId: scope.organisationId });
});

test("one-command route reports missing host adapters without pretending to execute", async () => {
  const { route } = harness(null);
  const reply = replyHarness();
  const result = await route({ body: { command: "Build my application" } }, reply);
  assert.equal(reply.statusCode, 503);
  assert.equal(result.error, "autonomy_host_adapter_unavailable");
});

test("one-command route rejects caller-supplied risk and capability overrides", async () => {
  const { route } = harness({});
  const reply = replyHarness();
  const result = await route({ body: { command: "Send a payout", risk: "read_only", capabilities: [] } }, reply);
  assert.equal(reply.statusCode, 400);
  assert.equal(result.error, "invalid_command_request");
});

test("one-command route requests authorization when a discovered connector is not authorized", async () => {
  let executed = false;
  const adapters = {
    interpretCommand: async () => ({ objective: "Send an email", capabilities: ["mail.send"], risk: "external_write" }),
    discoverConnectors: async () => [
      { id: "mail", provider: "mail", capabilities: ["mail.send"], status: "healthy", authorized: false }
    ],
    runForeground: async () => { executed = true; }
  };
  const { route } = harness(adapters);
  const reply = replyHarness();
  const result = await route({ body: { command: "Send the email" } }, reply);
  assert.equal(result.status, "authorization_required");
  assert.equal(executed, false);
});

test("one-command route queues only when host confirms a durable worker", async () => {
  let queued = false;
  const adapters = {
    interpretCommand: async () => ({ objective: "Build a long report", capabilities: [], risk: "read_only", estimatedDurationMinutes: 90 }),
    discoverConnectors: async () => [],
    isBackgroundWorkerReady: async () => true,
    enqueueBackground: async task => {
      queued = true;
      assert.equal(task.organisationId, "00000000-0000-4000-8000-000000000001");
      return { jobId: "durable-job-1" };
    }
  };
  const { route } = harness(adapters);
  const reply = replyHarness();
  const result = await route({ body: { command: "Prepare the long report" } }, reply);
  assert.equal(queued, true);
  assert.equal(result.status, "queued");
  assert.equal(result.jobId, "durable-job-1");
});

test("one-command route fails closed when command interpretation fails", async () => {
  const adapters = {
    interpretCommand: async () => { throw new Error("provider detail must not leak"); },
    discoverConnectors: async () => [],
    runForeground: async () => ({ summary: "unused" })
  };
  const { route } = harness(adapters);
  const reply = replyHarness();
  const result = await route({ body: { command: "Do the work" } }, reply);
  assert.equal(reply.statusCode, 502);
  assert.equal(result.error, "command_interpretation_failed");
});


test("does not let the language model downgrade a payment capability to read-only", async () => {
  let executed = false;
  const adapters = {
    interpretCommand: async () => ({
      objective: "Transfer funds",
      capabilities: ["payments.transfer"],
      risk: "read_only"
    }),
    discoverConnectors: async () => [
      { id: "bank", provider: "bank", capabilities: ["payments.transfer"], status: "healthy", authorized: true }
    ],
    runForeground: async () => { executed = true; }
  };
  const { route } = harness(adapters);
  const reply = replyHarness();
  const result = await route({ body: { command: "Transfer funds" } }, reply);
  assert.equal(result.status, "approval_required");
  assert.equal(executed, false);
});

test("derives high-impact risk from the objective even if the model omits it", async () => {
  let executed = false;
  const adapters = {
    interpretCommand: async () => ({
      objective: "Send a payout",
      capabilities: [],
      risk: "read_only"
    }),
    discoverConnectors: async () => [],
    runForeground: async () => { executed = true; }
  };
  const { route } = harness(adapters);
  const reply = replyHarness();
  const result = await route({ body: { command: "Send a payout" } }, reply);
  assert.equal(result.status, "approval_required");
  assert.equal(executed, false);
});


test("one-command route reuses a caller idempotency key as the operation identifier", async () => {
  let observedOperationId;
  const adapters = {
    interpretCommand: async () => ({ objective: "Inspect repository", capabilities: [], risk: "read_only" }),
    discoverConnectors: async () => [],
    runForeground: async task => {
      observedOperationId = task.operationId;
      return { summary: "inspected" };
    }
  };
  const { route } = harness(adapters);
  const reply = replyHarness();
  const idempotencyKey = "a1f2a3b4-c5d6-4789-8abc-1234567890ab";
  const result = await route({ body: { command: "Inspect repository", idempotencyKey } }, reply);
  assert.equal(result.status, "completed");
  assert.equal(observedOperationId, idempotencyKey);
});

test("one-command route rejects malformed idempotency keys", async () => {
  const { route } = harness({});
  const reply = replyHarness();
  const result = await route({ body: { command: "Inspect repository", idempotencyKey: "not-a-uuid" } }, reply);
  assert.equal(reply.statusCode, 400);
  assert.equal(result.error, "invalid_command_request");
});


test("one-command execution starts only after the organisation-scope transaction has completed", async () => {
  let scopeComplete = false;
  const adapters = {
    interpretCommand: async () => {
      assert.equal(scopeComplete, true);
      return { objective: "Inspect repository", capabilities: [], risk: "read_only" };
    },
    discoverConnectors: async () => [],
    runForeground: async () => ({ summary: "done" })
  };
  const { route } = harness(adapters, () => { scopeComplete = true; });
  const reply = replyHarness();
  const result = await route({ body: { command: "Inspect repository" } }, reply);
  assert.equal(result.status, "completed");
});


test("autonomy status reports missing host adapter without exposing configuration", async () => {
  const { statusRoute } = harness(null);
  const reply = replyHarness();
  const result = await statusRoute({}, reply);
  assert.deepEqual(result, {
    status: "not_configured",
    foregroundAvailable: false,
    backgroundAvailable: false,
    connectorDiscoveryAvailable: false,
    approvalVerifierAvailable: false,
    connectors: { discovered: 0, healthyAuthorized: 0, authorizationRequired: 0 }
  });
});

test("autonomy status reports foreground readiness and connector counts", async () => {
  const adapters = {
    interpretCommand: async () => ({}),
    discoverConnectors: async () => [
      { id: "github", provider: "github", capabilities: ["repository.read"], status: "healthy", authorized: true },
      { id: "mail", provider: "mail", capabilities: ["mail.send"], status: "healthy", authorized: false },
      { id: "cloud", provider: "cloud", capabilities: ["cloud.read"], status: "offline", authorized: true }
    ],
    runForeground: async () => ({}),
    verifyApproval: async () => ({})
  };
  const { statusRoute } = harness(adapters);
  const result = await statusRoute({}, replyHarness());
  assert.equal(result.status, "ready");
  assert.equal(result.foregroundAvailable, true);
  assert.equal(result.backgroundAvailable, false);
  assert.equal(result.connectorDiscoveryAvailable, true);
  assert.equal(result.approvalVerifierAvailable, true);
  assert.deepEqual(result.connectors, {
    discovered: 3,
    healthyAuthorized: 1,
    authorizationRequired: 1
  });
});

test("autonomy status reports background readiness only when a persistent queue is verified", async () => {
  const adapters = {
    interpretCommand: async () => ({}),
    discoverConnectors: async () => [],
    runForeground: async () => ({}),
    isBackgroundWorkerReady: async () => true,
    enqueueBackground: async () => ({ jobId: "unused" })
  };
  const { statusRoute } = harness(adapters);
  const result = await statusRoute({}, replyHarness());
  assert.equal(result.status, "ready");
  assert.equal(result.backgroundAvailable, true);
});

test("autonomy status fails closed when connector discovery errors", async () => {
  const adapters = {
    interpretCommand: async () => ({}),
    discoverConnectors: async () => { throw new Error("secret provider details"); },
    runForeground: async () => ({})
  };
  const { statusRoute } = harness(adapters);
  const result = await statusRoute({}, replyHarness());
  assert.equal(result.status, "degraded");
  assert.equal(result.connectorDiscoveryAvailable, false);
  assert.deepEqual(result.connectors, {
    discovered: 0,
    healthyAuthorized: 0,
    authorizationRequired: 0
  });
});
