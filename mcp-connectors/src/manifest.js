const TOP_LEVEL_KEYS = new Set(['id', 'name', 'source', 'version', 'transport', 'tools', 'permissions']);
const SOURCE_KEYS = new Set(['repository', 'revision']);
const TOOL_KEYS = new Set(['name', 'description', 'readOnly']);
const PERMISSION_KEYS = new Set(['mode', 'networkHosts', 'filesystemReadOnlyPaths']);
const COMMIT_SHA = /^[a-f0-9]{40}$/i;
const SAFE_ID = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const SAFE_TOOL = /^[a-zA-Z][a-zA-Z0-9_.-]{0,127}$/;
const SAFE_HOST = /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

function unknownKeys(value, allowed, prefix, errors) {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) errors.push(`unknown property: ${prefix ? `${prefix}.` : ''}${key}`);
  }
}

export function validateMcpManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return { valid: false, errors: ['manifest must be an object'] };
  }
  unknownKeys(manifest, TOP_LEVEL_KEYS, '', errors);
  if (typeof manifest.id !== 'string' || !SAFE_ID.test(manifest.id)) errors.push('id must be a valid connector identifier');
  if (typeof manifest.name !== 'string' || !manifest.name.trim() || manifest.name.length > 120) errors.push('name must be a non-empty string of at most 120 characters');
  if (typeof manifest.version !== 'string' || !manifest.version.trim() || manifest.version.length > 80) errors.push('version must be a non-empty string of at most 80 characters');
  if (!['stdio', 'streamable-http'].includes(manifest.transport)) errors.push('transport must be stdio or streamable-http');

  const source = manifest.source;
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    errors.push('source must be an object');
  } else {
    unknownKeys(source, SOURCE_KEYS, 'source', errors);
    try {
      const url = new URL(source.repository);
      if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.username || url.password || url.hash || url.search) {
        errors.push('source.repository must be a credential-free HTTPS GitHub URL');
      }
    } catch {
      errors.push('source.repository must be a credential-free HTTPS GitHub URL');
    }
    if (typeof source.revision !== 'string' || !COMMIT_SHA.test(source.revision)) {
      errors.push('source.revision must be a 40-character commit SHA');
    }
  }

  if (!Array.isArray(manifest.tools) || manifest.tools.length === 0 || manifest.tools.length > 100) {
    errors.push('tools must contain between 1 and 100 entries');
  } else {
    const names = new Set();
    manifest.tools.forEach((tool, index) => {
      if (!tool || typeof tool !== 'object' || Array.isArray(tool)) {
        errors.push(`tools[${index}] must be an object`);
        return;
      }
      unknownKeys(tool, TOOL_KEYS, `tools[${index}]`, errors);
      if (typeof tool.name !== 'string' || !SAFE_TOOL.test(tool.name)) errors.push(`tools[${index}].name is invalid`);
      else if (names.has(tool.name)) errors.push(`tools[${index}].name must be unique`);
      else names.add(tool.name);
      if (typeof tool.description !== 'string' || tool.description.length > 1000) errors.push(`tools[${index}].description must be a string of at most 1000 characters`);
      if (tool.readOnly !== true) errors.push(`tools[${index}].readOnly must be true`);
    });
  }

  const permissions = manifest.permissions;
  if (!permissions || typeof permissions !== 'object' || Array.isArray(permissions)) {
    errors.push('permissions must be an object');
  } else {
    unknownKeys(permissions, PERMISSION_KEYS, 'permissions', errors);
    if (permissions.mode !== 'read-only') errors.push('permissions.mode must be read-only');
    if (!Array.isArray(permissions.networkHosts) || permissions.networkHosts.some((host) => typeof host !== 'string' || !SAFE_HOST.test(host))) {
      errors.push('permissions.networkHosts must contain valid hostnames');
    }
    if (!Array.isArray(permissions.filesystemReadOnlyPaths) || permissions.filesystemReadOnlyPaths.some((path) => typeof path !== 'string' || !path.startsWith('/') || path.includes('..'))) {
      errors.push('permissions.filesystemReadOnlyPaths must contain absolute, traversal-free paths');
    }
  }

  return { valid: errors.length === 0, errors };
}
