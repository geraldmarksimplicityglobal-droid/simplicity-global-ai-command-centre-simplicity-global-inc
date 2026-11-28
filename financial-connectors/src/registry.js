const providers = [
  {
    id: 'banklink',
    name: 'Banklink',
    domain: 'banking',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    providerConnected: false,
    providerSandbox: 'confirmed_v1',
    authentication: 'provider-issued sk_test key for v1 sandbox; not configured or stored',
    capabilities: ['accounts.read', 'balances.read', 'transactions.read'],
    permissions: ['read:accounts', 'read:balances', 'read:transactions'],
    evidence: 'https://docs.banklink.co.za/guides/sandbox',
    notes: 'Official v1 sandbox uses synthetic bank data and is unbilled. Banklink v2 currently has no sandbox; this registry targets v1 fixtures only.'
  },
  {
    id: 'paystack',
    name: 'Paystack',
    domain: 'payments',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    providerConnected: false,
    providerSandbox: 'confirmed_test_mode',
    authentication: 'provider-issued test API keys; not configured or stored',
    capabilities: ['payments.simulate', 'payouts.simulate', 'payments.status.read'],
    permissions: ['sandbox:payments', 'sandbox:payouts', 'read:payment-status'],
    evidence: 'https://paystack.com/docs/v2/api/authentication',
    notes: 'Test mode is documented for South Africa. Test transfers can be simulated; settlements are not processed in test mode. No provider API calls are made by this package.'
  },
  {
    id: 'peach-payments',
    name: 'Peach Payments',
    domain: 'payments',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    providerConnected: false,
    providerSandbox: 'confirmed_sandbox',
    authentication: 'provider-issued sandbox client credentials; not configured or stored',
    capabilities: ['payments.simulate', 'payouts.simulate', 'payments.status.read'],
    permissions: ['sandbox:payments', 'sandbox:payouts', 'read:payment-status'],
    evidence: 'https://developer.peachpayments.com/docs/dashboard-sandbox',
    notes: 'Official sandbox is separate from live and uses simulated processing. Payout sandbox and test bank accounts are documented; no payout API is called by this package.'
  },
  {
    id: 'sage-accounting',
    name: 'Sage Accounting',
    domain: 'accounting',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    providerConnected: false,
    providerSandbox: 'not_verified',
    authentication: 'Sage Business Cloud Accounting South Africa API key and company ID; not configured or stored',
    capabilities: ['customers.read', 'invoices.read', 'accounts.read', 'transactions.read'],
    permissions: ['read:customers', 'read:invoices', 'read:accounts', 'read:transactions'],
    evidence: 'https://www.sage.com/en-za/sage-business-cloud/accounting/developer-api/',
    notes: 'Official South Africa API documentation confirms API-key and company-ID access. A separate provider sandbox environment was not established from the reviewed documentation; local fixtures only.'
  },
  {
    id: 'luno',
    name: 'Luno',
    domain: 'crypto',
    lifecycle: 'discovered',
    environment: 'sandbox',
    connection: 'not_configured',
    integrationMode: 'fixture_only',
    providerConnected: false,
    providerSandbox: 'not_documented',
    authentication: 'Luno API key ID and secret using HTTP Basic authentication; not configured or stored',
    capabilities: ['markets.read', 'balances.read', 'transactions.read'],
    permissions: ['Perm_R_Balance', 'Perm_R_Transactions'],
    evidence: 'https://www.luno.com/en/developers/api',
    notes: 'Official API supports granular read permissions. The reviewed API documentation does not establish a sandbox; this package uses synthetic fixtures only. Do not grant send, order, withdrawal, transfer or write permissions.'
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
