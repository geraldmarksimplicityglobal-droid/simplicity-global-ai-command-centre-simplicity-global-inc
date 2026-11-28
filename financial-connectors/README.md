# SG Financial Connectors

Sandbox-first connector catalogue for Simplicity Global.

## Recommended integration batch

| Provider | Domain | Initial capability boundary | Current state |
| --- | --- | --- | --- |
| Banklink | South African banking data | Synthetic account, balance and transaction reads | Discovered; fixture only |
| Paystack | Payments and payouts | Local payment/payout scenario simulation | Discovered; fixture only |
| Peach Payments | Payments and payouts | Local payment/payout scenario simulation | Discovered; fixture only |
| Sage Accounting | Accounting | Synthetic customer, invoice, account and transaction reads | Discovered; fixture only |
| Luno | Crypto | Synthetic market, balance and transaction reads | Discovered; fixture only |

## What is implemented

- A provider-neutral registry with lifecycle and connection states.
- A default-deny policy for financial writes, transfers, trading, withdrawals, signing and broadcasts.
- Synthetic local fixtures for sandbox development.
- A Node.js 22 test suite.

## Important environment distinction

The word `sandbox` in this package currently means **local synthetic fixtures and simulations**. It does not mean a provider account is connected, a provider sandbox is authenticated, or an API request has been made. No live or sandbox provider credentials are configured.

## Safety guarantees

- No network client or provider API request is implemented.
- No credentials, access tokens, bank login details or wallet secrets are accepted or stored.
- All financial writes and irreversible actions are denied.
- Local fixtures explicitly report `externalSideEffect: false` and `fundsMoved: false`.
- Unknown providers, resources and actions fail closed.

## Next integration gate

Before adding a provider-specific sandbox adapter, verify its official API specification, supported South African product/region, sandbox availability, authentication flow, exact least-privilege scopes, rate limits, webhook signature requirements and data-retention terms. Then obtain provider-specific authorization through the provider's secure connection flow. Keep the adapter read-only until its own tests and security review pass.

## Development

```sh
npm test
```
