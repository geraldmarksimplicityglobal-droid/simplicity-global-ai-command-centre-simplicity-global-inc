import { getMcpIntegration } from './registry.js';

export function evaluateMcpConnection({
  integrationId,
  mode,
  userAuthorized = false
} = {}) {
  if (!integrationId) {
    return { allowed: false, reason: 'A registered integration ID is required.', providerConnected: false };
  }

  let integration;
  try {
    integration = getMcpIntegration(integrationId);
  } catch {
    return { allowed: false, reason: 'Unknown MCP integration; default deny.', providerConnected: false };
  }

  if (integration.sourceType === 'protocol_reference_collection') {
    return {
      allowed: false,
      reason: 'This repository is a collection of reference implementations, not a single production endpoint. Select and review an individual server package first.',
      providerConnected: false,
      executable: false
    };
  }

  if (!integration.supportedModes.includes(mode)) {
    return {
      allowed: false,
      reason: 'Connection mode is not in the integration allowlist.',
      providerConnected: false,
      executable: false
    };
  }

  if (!userAuthorized) {
    return {
      allowed: false,
      reason: 'User authorization through the MCP host is required before connection.',
      providerConnected: false,
      connectionRequired: true,
      executable: false
    };
  }

  return {
    allowed: true,
    mode,
    providerConnected: false,
    connectionRequired: true,
    connectionReady: false,
    executable: false,
    writeActionsEnabled: false,
    reason: 'Connection profile is eligible, but the MCP host OAuth handshake and server health check have not been completed.'
  };
}
