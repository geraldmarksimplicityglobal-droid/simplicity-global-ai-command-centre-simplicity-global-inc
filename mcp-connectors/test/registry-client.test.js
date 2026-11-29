import test from 'node:test';
import assert from 'node:assert/strict';
import { searchMcpRegistry } from '../src/registry-client.js';

function jsonResponse(payload, options = {}) {
  return {
    ok: options.ok ?? true,
    status: options.status ?? 200,
    headers: new Headers({ 'content-type': 'application/json' }),
    text: async () => JSON.stringify(payload)
  };
}

test('registry search uses official endpoint and requests latest versions only', async () => {
  let requestedUrl;
  let requestedOptions;
  const fetchImpl = async (url, options) => {
    requestedUrl = new URL(url);
    requestedOptions = options;
    return jsonResponse({
      servers: [{ server: { name: 'io.github.example/weather', description: 'Weather tools', version: '1.2.0' },
        _meta: { 'io.modelcontextprotocol.registry/official': { status: 'active', isLatest: true } } }],
      metadata: { nextCursor: 'opaque-next-page' }
    });
  };
  const result = await searchMcpRegistry({ search: 'weather', limit: 10, fetchImpl });
  assert.equal(requestedUrl.origin, 'https://registry.modelcontextprotocol.io');
  assert.equal(requestedUrl.pathname, '/v0.1/servers');
  assert.equal(requestedUrl.searchParams.get('version'), 'latest');
  assert.equal(requestedUrl.searchParams.get('limit'), '10');
  assert.equal(requestedOptions.method, 'GET');
  assert.equal(result.servers[0].state, 'discovered');
  assert.equal(result.servers[0].installable, false);
  assert.equal(result.servers[0].authenticated, false);
  assert.equal(result.nextCursor, 'opaque-next-page');
});

test('registry search passes opaque pagination cursor unchanged', async () => {
  let requestedUrl;
  await searchMcpRegistry({ search: 'filesystem', cursor: 'cursor:/opaque?value', fetchImpl: async (url) => {
    requestedUrl = new URL(url);
    return jsonResponse({ servers: [], metadata: { nextCursor: null } });
  } });
  assert.equal(requestedUrl.searchParams.get('cursor'), 'cursor:/opaque?value');
});

test('registry search rejects short terms and invalid page limits before network access', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return jsonResponse({ servers: [], metadata: {} }); };
  await assert.rejects(searchMcpRegistry({ search: 'ab', fetchImpl }), /3 to 100/);
  await assert.rejects(searchMcpRegistry({ search: 'weather', limit: 101, fetchImpl }), /between 1 and 100/);
  assert.equal(calls, 0);
});

test('registry search rejects failed HTTP responses and invalid schemas', async () => {
  await assert.rejects(searchMcpRegistry({ search: 'weather', fetchImpl: async () => jsonResponse({}, { ok: false, status: 503 }) }), /HTTP 503/);
  await assert.rejects(searchMcpRegistry({ search: 'weather', fetchImpl: async () => ({ ok: true, headers: new Headers(), text: async () => '{bad json' }) }), /invalid JSON/);
  await assert.rejects(searchMcpRegistry({ search: 'weather', fetchImpl: async () => jsonResponse({ servers: [] }) }), /schema is invalid/);
});

test('registry records without valid server identity are discarded', async () => {
  const result = await searchMcpRegistry({ search: 'weather', fetchImpl: async () => jsonResponse({
    servers: [{ server: { name: 'missing-version' } }, { server: { name: 'valid/name', version: '1.0.0' } }],
    metadata: {}
  }) });
  assert.equal(result.servers.length, 1);
  assert.equal(result.servers[0].status, 'unknown');
});
