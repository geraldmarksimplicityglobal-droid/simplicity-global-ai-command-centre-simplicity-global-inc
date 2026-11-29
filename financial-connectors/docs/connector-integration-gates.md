# SG Financial Connector Integration Gates

## Current operating mode

Production (`live`) mode is selected for the connector registry. This enables policy evaluation for an explicit allowlist of read-only operations only. It does not establish provider connectivity, configure credentials, or prove production API access.

## Lifecycle

Each provider moves through these independent states:

`DISCOVERED -> NORMALIZED -> UNDER_REVIEW -> VERIFIED -> INSTALL_APPROVED -> INSTALLED -> CONNECTION_APPROVED -> CONNECTED -> RUNTIME_ENABLED`

A state transition requires evidence. Discovery is not verification; verification is not installation; installation is not authentication; authentication is not runtime approval.

## Provider-specific gates

### Banklink
- Verify current official production API product, South African bank coverage and customer-key authorization.
- Confirm exact production read-only scopes and provider consent requirements.
- Start with accounts, balances and transaction reads only.
- Never collect or persist bank usernames, passwords or one-time codes.

### Paystack
- Verify South African merchant eligibility and production read-only API scopes.
- Restrict the initial adapter to payment-status and settlement-status reads where supported.
- Payment creation, transfer initiation, payouts and settlement calls remain disabled.
- Verify webhook signatures and idempotency before accepting asynchronous status updates.

### Peach Payments
- Verify South African merchant onboarding, production API availability and exact read-only scopes.
- Restrict the initial adapter to payment-status reads where supported.
- Beneficiary creation, payment creation and payout initiation remain disabled.
- Verify signed notifications and idempotency.

### Sage Accounting
- Confirm the exact Sage product and South African country edition before choosing API resources.
- Use OAuth and minimum production read scopes.
- Begin with customers, invoices, chart of accounts and transaction reads.
- Ledger posting, invoice creation and updates remain disabled.

### Luno
- Verify official production API/MCP availability, South African account eligibility and exact read scopes.
- Begin with market, balance and transaction reads only.
- Trading, deposits, withdrawals, transfers, signing and broadcasts remain disabled.

## Security and operational requirements

- Provider secrets belong only in a host-managed secret store or provider-managed OAuth connection.
- No secrets in Git, plugin manifests, prompts, logs, fixtures or registry metadata.
- Verify publisher and repository provenance before installing third-party MCP servers.
- Record provider version, source URL, API version, scope list, data classification and last verification time.
- Use TLS, request timeouts, bounded retries and strict response validation.
- Verify webhook signatures against the raw request body.
- Redact financial identifiers and personal data from logs.
- Keep an auditable disconnect/revocation path.
- Unknown provider state or uncertain transaction outcome must fail closed and require status lookup, never blind retry.

## Approval boundary

This project authorization covers source preparation and live-read-only policy configuration only. It does not authorize installing external plugins, granting OAuth scopes, creating provider accounts, configuring production credentials, enabling provider API calls, provisioning paid infrastructure, or moving money.

All payment creation, payouts, transfers, trades, withdrawals, signing, broadcasts, beneficiary changes and ledger writes remain denied. A separate explicit approval must identify the exact provider, operation, account, amount, currency, beneficiary and environment before any future financial write can be considered.
