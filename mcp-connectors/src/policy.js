const DENIED_SEGMENTS = new Set([
  "create", "delete", "remove", "write", "edit", "update", "execute",
  "shell", "terminal", "command", "transfer", "payment", "payout",
  "withdraw", "trade", "sign", "broadcast", "send", "publish"
]);

const validId = (value) => typeof value === "string" && /^[a-z0-9][a-z0-9._-]{1,63}$/.test(value);
const deniedName = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "_")
  .split("_").some((part) => DENIED_SEGMENTS.has(part));

/**
 * Policy is evaluated against a runtime-authenticated connection and a
 * locally reviewed policy record. MCP tool annotations/descriptions are
 * informational only and never establish read-only status.
 */
export function evaluateMcpTool({ connection, serverPolicy, toolName } = {}) {
  const deny = (reason) => ({ allowed: false, executable: false, reason });

  if (!connection || connection.state !== "connected" || connection.authenticated !== true) {
    return deny("connection_not_verified");
  }
  if (connection.serverIdentityVerified !== true || !validId(connection.serverId) ||
      typeof connection.serverVersion !== "string" || !connection.serverVersion.trim()) {
    return deny("server_identity_not_verified");
  }
  if (!serverPolicy || serverPolicy.approved !== true ||
      serverPolicy.serverId !== connection.serverId ||
      serverPolicy.version !== connection.serverVersion) {
    return deny("server_or_version_not_allowlisted");
  }
  if (typeof toolName !== "string" || !toolName.trim()) return deny("invalid_tool_name");
  if (deniedName(toolName)) return deny("potential_write_tool_denied");

  const approvedTool = serverPolicy.tools?.[toolName];
  if (!approvedTool || approvedTool.readOnly !== true || approvedTool.approved !== true) {
    return deny("tool_not_independently_approved_read_only");
  }
  const discovered = Array.isArray(connection.discoveredTools)
    ? connection.discoveredTools.find((tool) => tool?.name === toolName)
    : null;
  if (!discovered || typeof discovered.inputSchema !== "object" || discovered.inputSchema === null) {
    return deny("tool_not_present_in_verified_server_inventory");
  }
  return { allowed: true, executable: true, reason: "verified_server_and_locally_approved_tool" };
}
