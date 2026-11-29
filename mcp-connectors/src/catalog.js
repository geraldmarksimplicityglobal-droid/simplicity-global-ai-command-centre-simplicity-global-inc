export const MCP_CATALOG_SOURCE = "https://github.com/modelcontextprotocol/servers";
export const MCP_REGISTRY_URL = "https://registry.modelcontextprotocol.io/";

const entries = [
  {
    id: "mcp.github",
    name: "GitHub MCP Server",
    source: "https://github.com/github/github-mcp-server",
    endpoint: "https://api.githubcopilot.com/mcp/",
    transports: ["streamable-http", "stdio"],
    authentication: "host-managed-oauth-or-token",
    risk: "repository-access-with-possible-writes",
    state: "discovered",
    productionReady: false
  },
  { id: "mcp.fetch", name: "Fetch", risk: "network-read", state: "discovered", productionReady: false },
  { id: "mcp.git", name: "Git", risk: "repository-read-write", state: "discovered", productionReady: false },
  { id: "mcp.filesystem", name: "Filesystem", risk: "filesystem-read-write", state: "discovered", productionReady: false },
  { id: "mcp.memory", name: "Memory", risk: "persistent-memory", state: "discovered", productionReady: false },
  { id: "mcp.time", name: "Time", risk: "local-utility", state: "discovered", productionReady: false },
  { id: "mcp.sequential-thinking", name: "Sequential Thinking", risk: "reasoning-support", state: "discovered", productionReady: false }
];

function cloneEntry(entry) {
  return entry ? { ...entry, ...(entry.transports ? { transports: [...entry.transports] } : {}) } : null;
}

export function listMcpConnectors() {
  return entries.map(cloneEntry);
}

export function getMcpConnector(id) {
  return cloneEntry(entries.find((candidate) => candidate.id === id));
}
