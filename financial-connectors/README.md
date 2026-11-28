# SG Financial Connectors

Sandbox-first connector catalogue for Simplicity Global.

## Recommended first integration batch

| Provider | Domain | Provider sandbox evidence | Current state |
| --- | --- | --- | --- |
| Banklink | South African banking data | Confirmed for API v1; v2 has no sandbox | Discovered; local fixture only |
| Paystack | Payments and payouts | Confirmed test mode; settlements are not processed | Discovered; local fixture only |
| Peach Payments | Payments and payouts | Confirmed sandbox dashboard and payout sandbox | Discovered; local fixture only |
| Sage Accounting | Accounting | Separate provider sandbox not verified | Discovered; local fixture only |
| Luno | Crypto | Sandbox not documented in reviewed API reference | Discovered; local fixture only |

See [provider sandbox and API evidence](docs/provider-evidence.md) for the official documentation references and integration decisions.

## What is implemented

- Provider-neutral registry with lifecycle, environment, provider sandbox evidence and connection state.
- Default-deny policy for financial writes, transfers, trading, withdrawals, signing and broadcasts.
- Synthetic local fixtures for accounts, balances, transactions, payments, payouts, invoices and market data.
- Node.js 22 test suite and focused GitHub Actions workflow.

## Environment distinction

The package runs only against **local synthetic fixtures**. A provider's documented sandbox may exist, but no provider sandbox has been authenticated or called by this code. Every provider remains `discovered`, `not_configured`, `fixture_only`, and `providerConnected: false`.

## Safety guarantees

- No network client or provider API request is implemented.
- No credentials, access tokens, bank login details or wallet secrets are accepted or stored.
- Payment creation, payout initiation, transfers, trades, withdrawals, signing, broadcasts and ledger writes are denied.
- Local fixtures explicitly report `externalSideEffect: false` and `fundsMoved: false`.
- Unknown providers, resources, actions and environments fail closed.

## Next integration gate

For each provider separately: verify the official API/version and supported country/product, confirm its actual sandbox, approve exact least-privilege scopes, configure provider-issued test credentials through a host-managed secret store, implement signature verification/idempotency/timeouts, add adapter-specific tests, and complete a security review. A provider connection and any live capability require separate authorization.

## Development

```sh
npm test
```
