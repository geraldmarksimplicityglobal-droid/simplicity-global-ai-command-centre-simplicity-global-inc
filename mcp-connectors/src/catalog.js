export const MCP_CATALOG_SOURCE = "https://github.com/modelcontextprotocol/servers";

const entries = [
  { id: "mcp.fetch", name: "Fetch", risk: "network-read", state: "discovered", productionReady: false },
  { id: "mcp.git", name: "Git", risk: "repository-read-write", state: "discovered", productionReady: false },
  { id: "mcp.filesystem", name: "Filesystem", risk: "filesystem-read-write", state: "discovered", productionReady: false },
  { id: "mcp.memory", name: "Memory", risk: "persistent-memory", state: "discovered", productionReady: false },
  { id: "mcp.time", name: "Time", risk: "local-utility", state: "discovered", productionReady: false },
  { id: "mcp.sequential-thinking", name: "Sequential Thinking", risk: "reasoning-support", state: "discovered", productionReady: false }
];

export function listMcpConnectors() {
  return entries.map((entry) => ({ ...entry }));
}

export function getMcpConnector(id) {
  const entry = entries.find((candidate) => candidate.id === id);
  return entry ? { ...entry } : null;
}
