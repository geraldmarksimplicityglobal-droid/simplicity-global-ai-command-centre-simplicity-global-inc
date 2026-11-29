import test from 'node:test';
import assert from 'node:assert/strict';
import { getMcpReviewRequirements } from '../src/index.js';

test('every MCP source requires identity and immutable version review before activation', () => {
  for (const id of ['github-mcp-server', 'mcp-reference-servers']) {
    const requirements = getMcpReviewRequirements(id);
    assert.equal(requirements.reviewRequiredBeforeActivation, true);
    assert.equal(requirements.identityVerificationRequired, true);
    assert.equal(requirements.immutableVersionPinRequired, true);
    assert.equal(requirements.permissionReviewRequired, true);
    assert.equal(requirements.dependencyAndLicenseReviewRequired, true);
    assert.equal(requirements.networkAndDataEgressReviewRequired, true);
  }
});

test('reference collection requires package-level selection and cannot be activated wholesale', () => {
  const requirements = getMcpReviewRequirements('mcp-reference-servers');
  assert.equal(requirements.packageSelectionRequired, true);
  assert.equal(requirements.bulkInstallationAllowed, false);
  assert.equal(requirements.productionActivationAllowed, false);
});

test('GitHub official server still requires host authorization and explicit deployment review', () => {
  const requirements = getMcpReviewRequirements('github-mcp-server');
  assert.equal(requirements.hostAuthorizationRequired, true);
  assert.equal(requirements.productionActivationAllowed, false);
});

test('unknown MCP integrations fail closed during review lookup', () => {
  assert.throws(() => getMcpReviewRequirements('unregistered-server'), /Unknown MCP integration/);
});
