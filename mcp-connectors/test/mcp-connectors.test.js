import test from 'node:test';
import assert from 'node:assert/strict';
import { createConnectionDescriptor, evaluateMcpTool, getMcpConnector, listMcpConnectors } from '../src/index.js';

test('catalog entries remain discovered and unconnected', () => {
  const items = listMcpConnectors();
  assert.ok(items.length >= 5);
  assert.ok(items.every((item) => item.state === 'discovered' && item.productionReady === false));
  assert.equal(getMcpConnector('missing'), null);
});

test('stdio descriptor stores environment variable names, never values', () => {
  const descriptor = createConnectionDescriptor({
    connectorId: 'mcp.fetch', transport: 'stdio', command: 'uvx',
    args: ['mcp-server-fetch'], envVarNames: ['FETCH_API_KEY', 'not-valid']
  });
  assert.equal(descriptor.state, 'not_configured');
  assert.equal(descriptor.authenticated, false);
  assert.deepEqual(descriptor.envVarNames, ['FETCH_API_KEY']);
});

test('remote HTTP requires HTTPS and rejects URL credentials', () => {
  assert.throws(() => createConnectionDescriptor({ connectorId: 'mcp.fetch', transport: 'streamable-http', url: 'http://example.com/mcp' }), /HTTPS/);
  assert.throws(() => createConnectionDescriptor({ connectorId: 'mcp.fetch', transport: 'streamable-http', url: 'https://user:pass@example.com/mcp' }), /Credentials/);
});

test('local HTTP is allowed for development only', () => {
  const descriptor = createConnectionDescriptor({ connectorId: 'mcp.fetch', transport: 'streamable-http', url: 'http://localhost:3001/mcp' });
  assert.equal(descriptor.authenticated, false);
});

test('tool policy denies missing connection, unlisted tools and write declarations', () => {
  assert.equal(evaluateMcpTool({ toolName: 'search' }).reason, 'connection_not_verified');
  const connection = { state: 'connected', authenticated: true };
  assert.equal(evaluateMcpTool({ connection, toolName: 'search', allowedTools: ['search'], declaredReadOnly: true }).allowed, true);
  assert.equal(evaluateMcpTool({ connection, toolName: 'delete_file', allowedTools: ['delete_file'], declaredReadOnly: true }).reason, 'potential_write_tool_denied');
  assert.equal(evaluateMcpTool({ connection, toolName: 'search', allowedTools: ['search'] }).reason, 'read_only_declaration_required');
});
