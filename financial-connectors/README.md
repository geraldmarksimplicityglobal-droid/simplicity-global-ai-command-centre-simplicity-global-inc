# SG Financial Connectors

Live-mode connector registry for Simplicity Global, configured for **production read-only access only**.

## Recommended integration batch

| Provider | Domain | Live-mode capability boundary | Current state |
| --- | --- | --- | --- |
| Banklink | South African banking data | Accounts, balances and transaction reads | Discovered; not connected |
| Paystack | Payments and payouts | Payment-status reads only | Discovered; not connected |
| Peach Payments | Payments and payouts | Payment-status reads only | Discovered; not connected |
| Sage Accounting | Accounting | Customers, invoices, accounts and transaction reads | Discovered; not connected |
| Luno | Crypto | Markets, balances and transaction reads | Discovered; not connected |

## What is implemented

- A provider-neutral registry with independent lifecycle and connection states.
- Provider-specific live read allowlists: an action is permitted only when declared by the selected provider.
- Policy decisions explicitly report `providerConnected: false`, `connectionRequired: true` and `executable: false` until a verified production connection and adapter exist.
- Production-mode operating contract: `docs/financial-connectors/production-live-mode.md`.
- Official provider evidence and unresolved eligibility gates: `docs/provider-evidence.md`.
- Default-deny controls for payments, payouts, transfers, trades, withdrawals, signing, broadcasts, beneficiary changes and ledger writes.
- Local synthetic fixtures retained for offline development and tests.
- A Node.js 22 test suite.

## Live mode does not mean connected

`environment: live` selects the production-read-only policy. Every provider remains `lifecycle: discovered` and `connection: not_configured`. No provider-specific network client, OAuth session, production credential, or API request is implemented or configured. Therefore, this package does **not** currently retrieve live provider data and must not be represented as connected or operational.

## Safety guarantees

- Production policy allows only the explicit read-only action allowlist.
- All financial writes and irreversible actions are denied in every environment.
- No credentials, access tokens, bank login details or wallet secrets are accepted or stored.
- Local fixtures explicitly report `externalSideEffect: false` and `fundsMoved: false`.
- Unknown providers, resources, actions and environments fail closed.
- Existing production resources are not modified by this package.

## Next integration gate

For each provider, independently verify the official production API, South African product/region eligibility, exact read-only scopes, authentication flow, rate limits, webhook requirements and data-retention terms. Obtain account authorization through the provider's secure OAuth or connection flow. Implement and security-review a provider adapter before marking it connected. Payment initiation, payout, trading, withdrawal and ledger-write capabilities require a separate explicit transaction authorization and remain disabled.

## Development

```sh
npm test
```
