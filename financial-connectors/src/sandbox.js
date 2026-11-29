import { getProvider } from './registry.js';

const FIXTURES = {
  banklink: {
    accounts: [{ id: 'sandbox-account-001', currency: 'ZAR', accountType: 'current', masked: true }],
    balances: [{ accountId: 'sandbox-account-001', currency: 'ZAR', available: '125000.00', asOf: '2026-11-29T00:00:00Z' }],
    transactions: [{ id: 'sandbox-txn-001', currency: 'ZAR', amount: '-250.00', status: 'posted', description: 'Synthetic sandbox transaction' }]
  },
  paystack: {
    payments: [{ id: 'sandbox-payment-001', currency: 'ZAR', amount: '100.00', status: 'test_success' }],
    payouts: [{ id: 'sandbox-payout-001', currency: 'ZAR', amount: '100.00', status: 'simulation_only' }]
  },
  'peach-payments': {
    payments: [{ id: 'sandbox-payment-002', currency: 'ZAR', amount: '100.00', status: 'test_success' }],
    payouts: [{ id: 'sandbox-payout-002', currency: 'ZAR', amount: '100.00', status: 'simulation_only' }]
  },
  'sage-accounting': {
    customers: [{ id: 'sandbox-customer-001', displayName: 'Synthetic Test Customer' }],
    invoices: [{ id: 'sandbox-invoice-001', currency: 'ZAR', total: '100.00', status: 'draft_fixture' }],
    accounts: [{ id: 'sandbox-ledger-001', code: 'TEST', name: 'Synthetic test ledger account' }],
    transactions: []
  },
  luno: {
    markets: [{ pair: 'ETHZAR', base: 'ETH', quote: 'ZAR', price: '0.00', source: 'synthetic_fixture' }],
    balances: [{ asset: 'XBT', balance: '0.00000000', source: 'synthetic_fixture' }],
    transactions: []
  }
};

export async function simulateSandboxRead({ providerId, resource, environment = 'sandbox' } = {}) {
  if (environment !== 'sandbox') throw new Error('Live environment is disabled.');
  const provider = getProvider(providerId);
  const fixture = FIXTURES[providerId]?.[resource];
  if (!Array.isArray(fixture)) throw new Error(`Unsupported sandbox resource: ${resource}`);
  return {
    providerId,
    environment: 'sandbox',
    resource,
    data: fixture.map((row) => ({ ...row })),
    externalSideEffect: false,
    fundsMoved: false,
    source: 'local_synthetic_fixture',
    providerConnected: false
  };
}
