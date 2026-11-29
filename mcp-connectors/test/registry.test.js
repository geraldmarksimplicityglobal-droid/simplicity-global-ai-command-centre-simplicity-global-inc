import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listMcpIntegrations,
  getMcpIntegration,
  evaluateMcpConnection,
  getGitHubHostConfig
} from '../src/index.js';

test('catalogue includes GitHub maintained server and MCP reference collection', () => {
  const items = listMcpIntegrations();
  assert.deepEqual(items.map((item) => item.id), [
    'github-mcp-server',
    'mcp-reference-servers'
  ]);
});

test('GitHub MCP entry describes official remote endpoint without credentials', () => {
  const item = getMcpIntegration('github-mcp-server');
  assert.equal(item.repository, 'github/github-mcp-server');
  assert.equal(item.remoteEndpoint, 'https://api.githubcopilot.com/mcp/');
  assert.equal(item.providerConnected, false);
  assert.equal(item.writeActionsEnabled, false);
  assert.equal('token' in item, false);
});

test('reference server collection is catalogued as examples, not production-ready', () => {
  const item = getMcpIntegration('mcp-reference-servers');
  assert.equal(item.repository, 'modelcontextprotocol/servers');
  assert.equal(item.productionReady, false);
  assert.equal(item.autoInstall, false);
});

test('connection is denied until the user authorizes the host OAuth flow', () => {
  const result = evaluateMcpConnection({
    integrationId: 'github-mcp-server',
    mode: 'remote_http_oauth'
  });
  assert.equal(result.allowed, false);
  assert.equal(result.providerConnected, false);
});

test('authorized GitHub connection remains pending host handshake and never enables writes', () => {
  const result = evaluateMcpConnection({
    integrationId: 'github-mcp-server',
    mode: 'remote_http_oauth',
    userAuthorized: true
  });
  assert.equal(result.allowed, true);
  assert.equal(result.connectionReady, false);
  assert.equal(result.providerConnected, false);
  assert.equal(result.executable, false);
  assert.equal(result.writeActionsEnabled, false);
});

test('reference implementations cannot be treated as a single remote production endpoint', () => {
  const result = evaluateMcpConnection({
    integrationId: 'mcp-reference-servers',
    mode: 'remote_http_oauth',
    userAuthorized: true
  });
  assert.equal(result.allowed, false);
});

test('GitHub host configuration contains the public endpoint and no secret material', () => {
  const config = getGitHubHostConfig();
  assert.equal(config.servers.github.type, 'http');
  assert.equal(config.servers.github.url, 'https://api.githubcopilot.com/mcp/');
  assert.equal('headers' in config.servers.github, false);
  assert.equal('inputs' in config, false);
});

test('catalogue callers cannot mutate the registered connection mode allowlist', () => {
  const first = getMcpIntegration('github-mcp-server');
  first.supportedModes.push('unreviewed_mode');
  const second = getMcpIntegration('github-mcp-server');
  assert.equal(second.supportedModes.includes('unreviewed_mode'), false);
});
