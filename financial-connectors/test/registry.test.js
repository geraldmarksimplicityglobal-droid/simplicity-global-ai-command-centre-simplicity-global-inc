import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listRecommendedProviders,
  getProvider,
  evaluateOperation,
  simulateSandboxRead
} from '../src/index.js';

test('recommended provider catalogue contains the five approved integration targets', () => {
  const providers = listRecommendedProviders();
  assert.deepEqual(
    providers.map((provider) => provider.id),
    ['banklink', 'paystack', 'peach-payments', 'sage-accounting', 'luno']
  );
});

test('provider records expose lifecycle and environment without credentials', () => {
  const provider = getProvider('banklink');
  assert.equal(provider.lifecycle, 'discovered');
  assert.equal(provider.environment, 'sandbox');
  assert.equal('credentials' in provider, false);
  assert.equal('apiKey' in provider, false);
});

test('unknown providers fail closed', () => {
  assert.throws(() => getProvider('unknown-provider'), /Unknown provider/);
});

test('money movement and live operations are denied', () => {
  for (const action of ['payment.create', 'payout.create', 'transfer.create', 'trade.execute', 'withdrawal.create', 'sign', 'broadcast']) {
    const decision = evaluateOperation({ action, environment: 'sandbox' });
    assert.equal(decision.allowed, false, action);
  }
});

test('only local read-only sandbox fixtures can be simulated', async () => {
  const result = await simulateSandboxRead({ providerId: 'banklink', resource: 'accounts' });
  assert.equal(result.environment, 'sandbox');
  assert.equal(result.externalSideEffect, false);
  assert.equal(result.fundsMoved, false);
  assert.ok(Array.isArray(result.data));
});

test('sandbox simulator rejects unknown resources and live environment requests', async () => {
  await assert.rejects(
    simulateSandboxRead({ providerId: 'banklink', resource: 'payments' }),
    /Unsupported sandbox resource/
  );
  await assert.rejects(
    simulateSandboxRead({ providerId: 'banklink', resource: 'accounts', environment: 'live' }),
    /Live environment is disabled/
  );
});
