import test from "node:test";
import assert from "node:assert/strict";
import { getHostIntegration, listHostIntegrations } from "../src/index.js";

test("host connector inventory includes the five requested integrations", () => {
  const items = listHostIntegrations();
  assert.deepEqual(items.map((item) => item.id), [
    "host.github",
    "host.postman",
    "host.supabase",
    "host.parallel",
    "host.plugin-management"
  ]);
  assert.ok(items.every((item) => item.sessionAccess === "verified"));
});

test("host session access is not misrepresented as an application MCP connection", () => {
  for (const item of listHostIntegrations()) {
    assert.equal(item.applicationMcpConnection, "not_configured");
  }
});

test("Supabase remains blocked from project operations while no project is visible", () => {
  const supabase = getHostIntegration("host.supabase");
  assert.equal(supabase.resourceState, "organization-visible-no-projects");
  assert.ok(!supabase.capabilities.includes("database-write"));
  assert.ok(!supabase.capabilities.includes("deploy"));
});

test("connector policy preserves per-operation gates", () => {
  const github = getHostIntegration("host.github");
  const postman = getHostIntegration("host.postman");
  const plugins = getHostIntegration("host.plugin-management");
  assert.match(github.policy, /separately gated/);
  assert.match(postman.policy, /reviewed/);
  assert.match(plugins.policy, /explicit action request/);
});

test("catalog returns defensive copies", () => {
  const item = getHostIntegration("host.github");
  item.capabilities.push("unapproved");
  assert.ok(!getHostIntegration("host.github").capabilities.includes("unapproved"));
  assert.equal(getHostIntegration("missing"), null);
});
