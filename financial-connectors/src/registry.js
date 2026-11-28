const providers = [
  {
    id: 'banklink',
    name: 'Banklink',
    domain: 'banking',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    authentication: 'provider-managed customer authorization; exact method pending provider verification',
    capabilities: ['accounts.read', 'balances.read', 'transactions.read'],
    permissions: ['read:accounts', 'read:balances', 'read:transactions'],
    notes: 'South African bank-data connector candidate. No bank login, credential, or account data is stored here.'
  },
  {
    id: 'paystack',
    name: 'Paystack',
    domain: 'payments',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    authentication: 'provider-managed sandbox credentials; not configured',
    capabilities: ['payments.simulate', 'payouts.simulate', 'payments.status.read'],
    permissions: ['sandbox:payments', 'sandbox:payouts', 'read:payment-status'],
    notes: 'Sandbox scenario support only. No API requests or financial operations are executed.'
  },
  {
    id: 'peach-payments',
    name: 'Peach Payments',
    domain: 'payments',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    authentication: 'provider-managed sandbox credentials; not configured',
    capabilities: ['payments.simulate', 'payouts.simulate', 'payments.status.read'],
    permissions: ['sandbox:payments', 'sandbox:payouts', 'read:payment-status'],
    notes: 'Sandbox scenario support only. Beneficiary validation and provider approval are prerequisites to any future payout integration.'
  },
  {
    id: 'sage-accounting',
    name: 'Sage Accounting',
    domain: 'accounting',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    authentication: 'provider-managed OAuth/API authorization; exact product and scopes pending verification',
    capabilities: ['customers.read', 'invoices.read', 'accounts.read', 'transactions.read'],
    permissions: ['read:customers', 'read:invoices', 'read:accounts', 'read:transactions'],
    notes: 'Read-only accounting connector candidate. No ledger posting or invoice mutation.'
  },
  {
    id: 'luno',
    name: 'Luno',
    domain: 'crypto',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    authentication: 'provider-managed API authorization; exact sandbox availability and scopes pending verification',
    capabilities: ['markets.read', 'balances.read', 'transactions.read'],
    permissions: ['read:markets', 'read:balances', 'read:transactions'],
    notes: 'Read-only crypto data candidate. Trading, withdrawals, transfers, signing and broadcasts are disabled.'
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
