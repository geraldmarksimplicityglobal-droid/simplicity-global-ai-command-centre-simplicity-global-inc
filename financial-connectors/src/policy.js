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

export function evaluateOperation({ action, environment = 'live' } = {}) {
  if (BLOCKED_ACTIONS.has(action)) {
    return { allowed: false, reason: 'Financial writes and irreversible actions are disabled.' };
  }

  if (environment === 'live') {
    if (READ_ONLY_ACTIONS.has(action)) {
      return {
        allowed: true,
        mode: 'live_read_only',
        externalSideEffect: false,
        fundsMoved: false
      };
    }
    return { allowed: false, reason: 'Live mode permits only explicitly allowlisted read operations.' };
  }

  if (environment !== 'sandbox') {
    return { allowed: false, reason: 'Unknown environment; default deny.' };
  }

  if (SIMULATION_ACTIONS.has(action)) {
    return { allowed: true, mode: 'local_simulation', externalSideEffect: false, fundsMoved: false };
  }
  if (READ_ONLY_ACTIONS.has(action)) {
    return { allowed: true, mode: 'sandbox_fixture', externalSideEffect: false, fundsMoved: false };
  }
  return { allowed: false, reason: 'Unknown or unapproved operation; default deny.' };
}
