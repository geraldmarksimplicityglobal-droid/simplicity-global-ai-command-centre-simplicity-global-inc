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

test('provider records expose live target mode and lifecycle without credentials', () => {
  const provider = getProvider('banklink');
  assert.equal(provider.lifecycle, 'discovered');
  assert.equal(provider.environment, 'live');
  assert.equal(provider.integrationMode, 'live_read_only_pending_connection');
  assert.equal(provider.connection, 'not_configured');
  assert.equal('credentials' in provider, false);
  assert.equal('apiKey' in provider, false);
});

test('unknown providers fail closed', () => {
  assert.throws(() => getProvider('unknown-provider'), /Unknown provider/);
});

test('money movement and live writes remain denied in every environment', () => {
  for (const environment of ['sandbox', 'live']) {
    for (const action of ['payment.create', 'payout.create', 'transfer.create', 'trade.execute', 'withdrawal.create', 'sign', 'broadcast', 'ledger.post', 'invoice.create', 'invoice.update', 'beneficiary.create']) {
      const decision = evaluateOperation({ action, environment });
      assert.equal(decision.allowed, false, `${environment}: ${action}`);
    }
  }
});

test('live mode permits only provider-specific declared read capabilities', () => {
  const cases = [
    ['banklink', 'accounts.read'],
    ['banklink', 'balances.read'],
    ['banklink', 'transactions.read'],
    ['paystack', 'payments.status.read'],
    ['peach-payments', 'payments.status.read'],
    ['sage-accounting', 'customers.read'],
    ['sage-accounting', 'invoices.read'],
    ['sage-accounting', 'accounts.read'],
    ['sage-accounting', 'transactions.read'],
    ['luno', 'markets.read'],
    ['luno', 'balances.read'],
    ['luno', 'transactions.read']
  ];
  for (const [providerId, action] of cases) {
    const decision = evaluateOperation({ providerId, action, environment: 'live' });
    assert.equal(decision.allowed, true, action);
    assert.equal(decision.mode, 'live_read_only');
    assert.equal(decision.externalSideEffect, false);
    assert.equal(decision.fundsMoved, false);
    assert.equal(decision.providerConnected, false);
    assert.equal(decision.connectionRequired, true);
    assert.equal(decision.executable, false);
  }
});

test('live mode requires a provider ID', () => {
  const decision = evaluateOperation({ action: 'accounts.read', environment: 'live' });
  assert.equal(decision.allowed, false);
});

test('live mode denies capabilities not declared for the selected provider', () => {
  for (const [providerId, action] of [
    ['luno', 'accounts.read'],
    ['paystack', 'balances.read'],
    ['banklink', 'payments.status.read'],
    ['unknown-provider', 'accounts.read']
  ]) {
    const decision = evaluateOperation({ providerId, action, environment: 'live' });
    assert.equal(decision.allowed, false, `${providerId}: ${action}`);
  }
});

test('live mode does not permit local simulation actions', () => {
  for (const action of ['payments.simulate', 'payouts.simulate']) {
    const decision = evaluateOperation({ action, environment: 'live' });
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
