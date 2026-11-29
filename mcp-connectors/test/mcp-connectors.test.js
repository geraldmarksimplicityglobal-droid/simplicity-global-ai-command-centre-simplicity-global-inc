import test from "node:test";
import assert from "node:assert/strict";
import { createConnectionDescriptor, evaluateMcpTool, getMcpConnector, listMcpConnectors } from "../src/index.js";

test("catalog candidates remain discovery-only", () => {
  const items = listMcpConnectors();
  assert.equal(items.length, 6);
  assert.ok(items.every((item) => item.state === "discovered" && item.productionReady === false));
  assert.equal(getMcpConnector("missing"), null);
});

test("stdio descriptor stores environment variable names, not values, and cannot execute", () => {
  const descriptor = createConnectionDescriptor({
    connectorId: "mcp.fetch", transport: "stdio", command: "uvx",
    args: ["mcp-server-fetch"], envVarNames: ["FETCH_API_KEY", "bad-name"]
  });
  assert.equal(descriptor.state, "not_configured");
  assert.equal(descriptor.authenticated, false);
  assert.equal(descriptor.executable, false);
  assert.deepEqual(descriptor.envVarNames, ["FETCH_API_KEY"]);
});

test("remote HTTP requires HTTPS and endpoint URLs cannot carry credentials or query values", () => {
  assert.throws(() => createConnectionDescriptor({ connectorId: "mcp.fetch", transport: "streamable-http", url: "http://example.com/mcp" }), /HTTPS/);
  assert.throws(() => createConnectionDescriptor({ connectorId: "mcp.fetch", transport: "streamable-http", url: "https://user:pass@example.com/mcp" }), /Credentials/);
  assert.throws(() => createConnectionDescriptor({ connectorId: "mcp.fetch", transport: "streamable-http", url: "https://example.com/mcp?token=secret" }), /query strings/);
});

test("loopback HTTP is allowed only as an unconfigured local descriptor", () => {
  const descriptor = createConnectionDescriptor({ connectorId: "mcp.fetch", transport: "streamable-http", url: "http://localhost:3001/mcp" });
  assert.equal(descriptor.authenticated, false);
  assert.equal(descriptor.executable, false);
});

test("policy denies unverified connections and server identities", () => {
  assert.equal(evaluateMcpTool({ toolName: "search" }).reason, "connection_not_verified");
  const connection = { state: "connected", authenticated: true, serverIdentityVerified: false, serverId: "mcp.fetch", serverVersion: "1.0.0", discoveredTools: [] };
  assert.equal(evaluateMcpTool({ connection, toolName: "search" }).reason, "server_identity_not_verified");
});

test("policy requires exact locally approved server version and independently approved tool", () => {
  const connection = {
    state: "connected", authenticated: true, serverIdentityVerified: true,
    serverId: "mcp.fetch", serverVersion: "1.0.0",
    discoveredTools: [{ name: "search", inputSchema: { type: "object" } }]
  };
  const serverPolicy = { approved: true, serverId: "mcp.fetch", version: "1.0.0", tools: { search: { approved: true, readOnly: true } } };
  assert.equal(evaluateMcpTool({ connection, serverPolicy, toolName: "search" }).allowed, true);
  assert.equal(evaluateMcpTool({ connection, serverPolicy: { ...serverPolicy, version: "latest" }, toolName: "search" }).reason, "server_or_version_not_allowlisted");
  assert.equal(evaluateMcpTool({ connection, serverPolicy: { ...serverPolicy, tools: { search: { approved: true, readOnly: false } } }, toolName: "search" }).reason, "tool_not_independently_approved_read_only");
});

test("tool metadata supplied by server cannot grant read-only permission", () => {
  const connection = {
    state: "connected", authenticated: true, serverIdentityVerified: true,
    serverId: "mcp.fetch", serverVersion: "1.0.0",
    discoveredTools: [{ name: "search", inputSchema: { type: "object" }, annotations: { readOnlyHint: true } }]
  };
  assert.equal(evaluateMcpTool({ connection, toolName: "search" }).reason, "server_or_version_not_allowlisted");
});

test("potential write tool names fail closed", () => {
  const connection = {
    state: "connected", authenticated: true, serverIdentityVerified: true,
    serverId: "mcp.fetch", serverVersion: "1.0.0",
    discoveredTools: [{ name: "delete_file", inputSchema: { type: "object" } }]
  };
  const serverPolicy = { approved: true, serverId: "mcp.fetch", version: "1.0.0", tools: { delete_file: { approved: true, readOnly: true } } };
  assert.equal(evaluateMcpTool({ connection, serverPolicy, toolName: "delete_file" }).reason, "potential_write_tool_denied");
});
