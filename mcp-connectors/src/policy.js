const DENIED_TOOL_NAMES = new Set([
  'delete', 'remove', 'write', 'edit', 'update', 'create', 'execute',
  'run_command', 'shell', 'terminal', 'transfer', 'payment', 'payout',
  'withdraw', 'trade', 'sign', 'broadcast', 'send'
]);

export function evaluateMcpTool({ connection, toolName, allowedTools = [], declaredReadOnly = false } = {}) {
  const deny = (reason) => ({ allowed: false, executable: false, reason });
  if (!connection || connection.state !== 'connected' || connection.authenticated !== true) return deny('connection_not_verified');
  if (typeof toolName !== 'string' || !toolName.trim()) return deny('invalid_tool_name');
  if (!allowedTools.includes(toolName)) return deny('tool_not_allowlisted');
  if (declaredReadOnly !== true) return deny('read_only_declaration_required');
  const normalized = toolName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  if ([...DENIED_TOOL_NAMES].some((term) => normalized.split('_').includes(term))) return deny('potential_write_tool_denied');
  return { allowed: true, executable: true, reason: 'verified_read_only_tool_allowlisted' };
}
