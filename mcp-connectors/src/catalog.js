export const MCP_CATALOG_SOURCE = 'https://github.com/modelcontextprotocol/servers';

const entries = [
  { id: 'mcp.github', name: 'GitHub MCP Server', source: 'https://github.com/github/github-mcp-server', endpoint: 'https://api.githubcopilot.com/mcp/', package: null, transport: ['streamable-http', 'stdio'], risk: 'repository-read-write', state: 'discovered', productionReady: false },
  { id: 'mcp.fetch', name: 'Fetch', package: 'mcp-server-fetch', transport: ['stdio', 'streamable-http'], risk: 'network-read', state: 'discovered', productionReady: false },
  { id: 'mcp.git', name: 'Git', package: 'mcp-server-git', transport: ['stdio', 'streamable-http'], risk: 'repository-read-write', state: 'discovered', productionReady: false },
  { id: 'mcp.filesystem', name: 'Filesystem', package: '@modelcontextprotocol/server-filesystem', transport: ['stdio', 'streamable-http'], risk: 'filesystem-read-write', state: 'discovered', productionReady: false },
  { id: 'mcp.memory', name: 'Memory', package: '@modelcontextprotocol/server-memory', transport: ['stdio', 'streamable-http'], risk: 'persistent-memory', state: 'discovered', productionReady: false },
  { id: 'mcp.time', name: 'Time', package: 'mcp-server-time', transport: ['stdio', 'streamable-http'], risk: 'local-utility', state: 'discovered', productionReady: false },
  { id: 'mcp.sequential-thinking', name: 'Sequential Thinking', package: '@modelcontextprotocol/server-sequential-thinking', transport: ['stdio', 'streamable-http'], risk: 'reasoning-support', state: 'discovered', productionReady: false }
];

export function listMcpConnectors() {
  return entries.map((entry) => ({ ...entry, transport: [...entry.transport] }));
}

export function getMcpConnector(id) {
  const entry = entries.find((candidate) => candidate.id === id);
  return entry ? { ...entry, transport: [...entry.transport] } : null;
}
