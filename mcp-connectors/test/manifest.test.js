import test from 'node:test';
import assert from 'node:assert/strict';
import { validateMcpManifest } from '../src/manifest.js';

const validManifest = {
  id: 'mcp.github',
  name: 'GitHub MCP Server',
  source: {
    repository: 'https://github.com/github/github-mcp-server',
    revision: '0123456789abcdef0123456789abcdef01234567'
  },
  version: 'review-required',
  transport: 'streamable-http',
  tools: [{ name: 'get_file_contents', description: 'Read repository file contents', readOnly: true }],
  permissions: {
    mode: 'read-only',
    networkHosts: ['api.githubcopilot.com'],
    filesystemReadOnlyPaths: []
  }
};

test('accepts a pinned, read-only connector manifest', () => {
  assert.deepEqual(validateMcpManifest(validManifest), { valid: true, errors: [] });
});

test('requires an immutable 40-character source revision', () => {
  const manifest = structuredClone(validManifest);
  manifest.source.revision = 'main';
  const result = validateMcpManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('source.revision must be a 40-character commit SHA'));
});

test('rejects tools that are not explicitly read-only', () => {
  const manifest = structuredClone(validManifest);
  manifest.tools[0].readOnly = false;
  const result = validateMcpManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('tools[0].readOnly must be true'));
});

test('rejects non-read-only permission modes', () => {
  const manifest = structuredClone(validManifest);
  manifest.permissions.mode = 'read-write';
  const result = validateMcpManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('permissions.mode must be read-only'));
});

test('rejects non-GitHub source hosts and credential-bearing URLs', () => {
  for (const repository of ['https://evil.example/server', 'https://user:token@github.com/org/repo']) {
    const manifest = structuredClone(validManifest);
    manifest.source.repository = repository;
    assert.equal(validateMcpManifest(manifest).valid, false);
  }
});

test('rejects unknown manifest properties', () => {
  const manifest = { ...validManifest, token: 'must-not-be-stored' };
  const result = validateMcpManifest(manifest);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unknown property: token'));
});
