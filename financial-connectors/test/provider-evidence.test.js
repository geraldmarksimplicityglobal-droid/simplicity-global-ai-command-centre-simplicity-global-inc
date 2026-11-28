import test from 'node:test';
import assert from 'node:assert/strict';
import { getProvider } from '../src/index.js';

test('provider sandbox availability reflects documented provider environments', () => {
  assert.equal(getProvider('banklink').providerSandbox, 'confirmed_v1');
  assert.equal(getProvider('paystack').providerSandbox, 'confirmed_test_mode');
  assert.equal(getProvider('peach-payments').providerSandbox, 'confirmed_sandbox');
  assert.equal(getProvider('sage-accounting').providerSandbox, 'not_verified');
  assert.equal(getProvider('luno').providerSandbox, 'not_documented');
});

test('live-read-only mode is not reported as an authenticated provider connection', () => {
  for (const provider of ['banklink', 'paystack', 'peach-payments', 'sage-accounting', 'luno']) {
    const record = getProvider(provider);
    assert.equal(record.environment, 'live');
    assert.equal(record.integrationMode, 'live_read_only_pending_connection');
    assert.equal(record.connection, 'not_configured');
    assert.equal(record.providerConnected, false);
  }
});
