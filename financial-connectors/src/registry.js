const providers = [
  {
    id: 'banklink',
    name: 'Banklink',
    domain: 'banking',
    lifecycle: 'discovered',
    environment: 'live',
    connection: 'not_configured',
    integrationMode: 'live_read_only_pending_connection',
    providerSandbox: 'confirmed_v1',
    providerConnected: false,
    authentication: 'provider-managed customer authorization; exact method pending provider verification',
    capabilities: ['accounts.read', 'balances.read', 'transactions.read'],
    permissions: ['read:accounts', 'read:balances', 'read:transactions'],
    notes: 'South African bank-data connector candidate. Production read-only mode selected; no account is connected and no bank login, credential, or account data is stored here.'
  },
  {
    id: 'paystack',
    name: 'Paystack',
    domain: 'payments',
    lifecycle: 'discovered',
    environment: 'live',
    connection: 'not_configured',
    integrationMode: 'live_read_only_pending_connection',
    providerSandbox: 'confirmed_test_mode',
    providerConnected: false,
    authentication: 'provider-managed OAuth/API authorization; exact production read scopes pending verification',
    capabilities: ['payments.status.read'],
    permissions: ['read:payment-status'],
    notes: 'Production status-read mode selected. Payment creation, transfers, payouts and settlements remain disabled.'
  },
  {
    id: 'peach-payments',
    name: 'Peach Payments',
    domain: 'payments',
    lifecycle: 'discovered',
    environment: 'live',
    connection: 'not_configured',
    integrationMode: 'live_read_only_pending_connection',
    providerSandbox: 'confirmed_sandbox',
    providerConnected: false,
    authentication: 'provider-managed OAuth/API authorization; exact production read scopes pending verification',
    capabilities: ['payments.status.read'],
    permissions: ['read:payment-status'],
    notes: 'Production status-read mode selected. Payment creation, beneficiary changes and payout initiation remain disabled.'
  },
  {
    id: 'sage-accounting',
    name: 'Sage Accounting',
    domain: 'accounting',
    lifecycle: 'discovered',
    environment: 'live',
    connection: 'not_configured',
    integrationMode: 'live_read_only_pending_connection',
    providerSandbox: 'not_verified',
    providerConnected: false,
    authentication: 'provider-managed OAuth/API authorization; exact product and production read scopes pending verification',
    capabilities: ['customers.read', 'invoices.read', 'accounts.read', 'transactions.read'],
    permissions: ['read:customers', 'read:invoices', 'read:accounts', 'read:transactions'],
    notes: 'Production read-only accounting mode selected. No ledger posting or invoice mutation.'
  },
  {
    id: 'luno',
    name: 'Luno',
    domain: 'crypto',
    lifecycle: 'discovered',
    environment: 'live',
    connection: 'not_configured',
    integrationMode: 'live_read_only_pending_connection',
    providerSandbox: 'not_documented',
    providerConnected: false,
    authentication: 'provider-managed API authorization; exact production read scopes pending verification',
    capabilities: ['markets.read', 'balances.read', 'transactions.read'],
    permissions: ['read:markets', 'read:balances', 'read:transactions'],
    notes: 'Production read-only crypto mode selected. Trading, deposits, withdrawals, transfers, signing and broadcasts are disabled.'
  }
];

export function listRecommendedProviders() {
  return providers.map((provider) => ({ ...provider, capabilities: [...provider.capabilities], permissions: [...provider.permissions] }));
}

export function getProvider(providerId) {
  const provider = providers.find((candidate) => candidate.id === providerId);
  if (!provider) throw new Error(`Unknown provider: ${providerId}`);
  return { ...provider, capabilities: [...provider.capabilities], permissions: [...provider.permissions] };
}
