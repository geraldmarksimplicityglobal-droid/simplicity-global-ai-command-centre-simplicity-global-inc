import { getMcpIntegration } from './registry.js';

const commonRequirements = Object.freeze({
  reviewRequiredBeforeActivation: true,
  identityVerificationRequired: true,
  immutableVersionPinRequired: true,
  permissionReviewRequired: true,
  dependencyAndLicenseReviewRequired: true,
  networkAndDataEgressReviewRequired: true,
  secretHandlingReviewRequired: true,
  isolationAndRollbackReviewRequired: true,
  productionActivationAllowed: false
});

const requirementsBySource = Object.freeze({
  'github-mcp-server': Object.freeze({
    ...commonRequirements,
    hostAuthorizationRequired: true,
    packageSelectionRequired: false,
    bulkInstallationAllowed: false,
    notes: 'Use the host-managed authorization flow. Review the selected server release and exact tool permissions before activation.'
  }),
  'mcp-reference-servers': Object.freeze({
    ...commonRequirements,
    hostAuthorizationRequired: true,
    packageSelectionRequired: true,
    bulkInstallationAllowed: false,
    notes: 'Select one reference package at a time. The repository collection is not a deployable server and must never be installed wholesale.'
  })
});

export function getMcpReviewRequirements(integrationId) {
  const integration = getMcpIntegration(integrationId);
  const requirements = requirementsBySource[integration.id];
  if (!requirements) {
    throw new Error(`No review policy registered for MCP integration: ${integrationId}`);
  }
  return { ...requirements };
}
