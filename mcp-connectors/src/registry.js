const integrations = [
  {
    id: 'github-mcp-server',
    name: 'GitHub MCP Server',
    repository: 'github/github-mcp-server',
    sourceType: 'official_maintained_server',
    trustClass: 'official_vendor',
    lifecycle: 'discovered',
    connection: 'not_configured',
    productionReady: true,
    remoteEndpoint: 'https://api.githubcopilot.com/mcp/',
    supportedModes: ['remote_http_oauth', 'remote_http_pat', 'local_stdio_oauth', 'local_stdio_github_app'],
    defaultMode: 'remote_http_oauth',
    authentication: 'Host-managed OAuth 2.1 recommended; host must obtain and supply authorization.',
    providerConnected: false,
    writeActionsEnabled: false,
    notes: 'Official GitHub-maintained MCP server. Connection requires an MCP host and a separate user-controlled authorization flow.'
  },
  {
    id: 'mcp-reference-servers',
    name: 'MCP Reference Servers',
    repository: 'modelcontextprotocol/servers',
    sourceType: 'protocol_reference_collection',
    trustClass: 'protocol_maintained_reference',
    lifecycle: 'catalogued',
    connection: 'not_configured',
    productionReady: false,
    autoInstall: false,
    supportedModes: ['local_stdio', 'streamable_http'],
    defaultMode: 'local_stdio',
    authentication: 'Varies by individual reference package and deployment.',
    providerConnected: false,
    writeActionsEnabled: false,
    notes: 'A collection of reference implementations for learning and development, not one deployable production server. Evaluate each package and its security boundary independently.'
  }
];

function clone(item) {
  return { ...item, supportedModes: [...item.supportedModes] };
}

export function listMcpIntegrations() {
  return integrations.map(clone);
}

export function getMcpIntegration(integrationId) {
  const item = integrations.find((candidate) => candidate.id === integrationId);
  if (!item) throw new Error(`Unknown MCP integration: ${integrationId}`);
  return clone(item);
}
