const REGISTRY_BASE_URL = 'https://registry.modelcontextprotocol.io/v0.1/servers';
const MAX_RESPONSE_BYTES = 1_000_000;

function validateSearch(search) {
  if (typeof search !== 'string' || search.trim().length < 3 || search.trim().length > 100) {
    throw new Error('search must contain 3 to 100 characters');
  }
  return search.trim();
}

function validateLimit(limit) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('limit must be an integer between 1 and 100');
  }
  return limit;
}

function toDiscoveredRecord(record) {
  const server = record?.server;
  if (!server || typeof server.name !== 'string' || typeof server.version !== 'string') return null;
  const official = record?._meta?.['io.modelcontextprotocol.registry/official'] ?? {};
  return {
    name: server.name,
    description: typeof server.description === 'string' ? server.description.slice(0, 2000) : '',
    version: server.version,
    status: typeof official.status === 'string' ? official.status : 'unknown',
    isLatest: official.isLatest === true,
    state: 'discovered',
    configured: false,
    authenticated: false,
    installable: false
  };
}

/**
 * Read-only search against the official MCP Registry.
 * This function discovers metadata only; it never installs, launches,
 * authenticates, or invokes an MCP server.
 */
export async function searchMcpRegistry({
  search,
  limit = 20,
  cursor,
  fetchImpl = globalThis.fetch,
  timeoutMs = 8000
} = {}) {
  const term = validateSearch(search);
  const pageSize = validateLimit(limit);
  if (cursor !== undefined && (typeof cursor !== 'string' || cursor.length > 2048)) {
    throw new Error('cursor must be an opaque string of at most 2048 characters');
  }
  if (typeof fetchImpl !== 'function') throw new Error('fetch implementation is required');
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 30000) {
    throw new Error('timeoutMs must be between 100 and 30000');
  }

  const url = new URL(REGISTRY_BASE_URL);
  url.searchParams.set('search', term);
  url.searchParams.set('version', 'latest');
  url.searchParams.set('limit', String(pageSize));
  if (cursor) url.searchParams.set('cursor', cursor);

  const response = await fetchImpl(url, {
    method: 'GET',
    headers: { accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response?.ok) throw new Error(`MCP Registry request failed: HTTP ${response?.status ?? 'unknown'}`);

  const declaredLength = Number(response.headers?.get?.('content-length') ?? 0);
  if (declaredLength > MAX_RESPONSE_BYTES) throw new Error('MCP Registry response exceeds size limit');
  const body = await response.text();
  if (new TextEncoder().encode(body).byteLength > MAX_RESPONSE_BYTES) {
    throw new Error('MCP Registry response exceeds size limit');
  }

  let payload;
  try { payload = JSON.parse(body); } catch { throw new Error('MCP Registry returned invalid JSON'); }
  if (!payload || !Array.isArray(payload.servers) || !payload.metadata || typeof payload.metadata !== 'object') {
    throw new Error('MCP Registry response schema is invalid');
  }

  const servers = payload.servers.map(toDiscoveredRecord).filter(Boolean);
  return Object.freeze({
    source: 'official-mcp-registry',
    readOnly: true,
    servers,
    nextCursor: typeof payload.metadata.nextCursor === 'string' ? payload.metadata.nextCursor : null
  });
}
