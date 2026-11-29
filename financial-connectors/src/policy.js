import { getProvider } from './registry.js';

const READ_ONLY_ACTIONS = new Set([
  'accounts.read',
  'balances.read',
  'transactions.read',
  'markets.read',
  'customers.read',
  'invoices.read',
  'payments.status.read'
]);

const SIMULATION_ACTIONS = new Set([
  'payments.simulate',
  'payouts.simulate'
]);

const BLOCKED_ACTIONS = new Set([
  'payment.create',
  'payout.create',
  'transfer.create',
  'trade.execute',
  'withdrawal.create',
  'sign',
  'broadcast',
  'ledger.post',
  'invoice.create',
  'invoice.update',
  'beneficiary.create'
]);

function denied(reason) {
  return { allowed: false, reason, externalSideEffect: false, fundsMoved: false };
}

export function evaluateOperation({ providerId, action, environment = 'live' } = {}) {
  if (BLOCKED_ACTIONS.has(action)) {
    return denied('Financial writes and irreversible actions are disabled.');
  }

  if (environment === 'live') {
    if (!providerId) {
      return denied('A known provider ID is required for live read policy evaluation.');
    }

    let provider;
    try {
      provider = getProvider(providerId);
    } catch {
      return denied('Unknown provider; default deny.');
    }

    if (!READ_ONLY_ACTIONS.has(action) || !provider.capabilities.includes(action)) {
      return denied('Action is not in the selected provider\'s explicit live read allowlist.');
    }

    return {
      allowed: true,
      mode: 'live_read_only',
      providerId,
      providerConnected: provider.providerConnected,
      connectionRequired: true,
      executable: false,
      externalSideEffect: false,
      fundsMoved: false,
      reason: 'Policy permits this read capability, but no provider connection or executable adapter is configured.'
    };
  }

  if (environment !== 'sandbox') {
    return denied('Unknown environment; default deny.');
  }

  if (SIMULATION_ACTIONS.has(action)) {
    return { allowed: true, mode: 'local_simulation', externalSideEffect: false, fundsMoved: false };
  }
  if (READ_ONLY_ACTIONS.has(action)) {
    return { allowed: true, mode: 'sandbox_fixture', externalSideEffect: false, fundsMoved: false };
  }
  return denied('Unknown or unapproved operation; default deny.');
}
