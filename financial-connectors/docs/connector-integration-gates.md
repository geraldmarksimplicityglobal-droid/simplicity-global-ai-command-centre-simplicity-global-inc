# SG Financial Connector Integration Gates

## Lifecycle

Each provider moves through these independent states:

`DISCOVERED -> NORMALIZED -> UNDER_REVIEW -> VERIFIED -> INSTALL_APPROVED -> INSTALLED -> CONNECTION_APPROVED -> CONNECTED -> RUNTIME_ENABLED`

A state transition requires evidence. Discovery is not verification; verification is not installation; installation is not authentication; authentication is not runtime approval.

## Provider-specific gates

### Banklink
- Verify current official API product, regional bank coverage and current customer-key authorization.
- Confirm whether an isolated sandbox tenant or documented test fixtures are available.
- Start with accounts, balances and transaction reads only.
- Never collect or persist bank usernames, passwords or one-time codes.

### Paystack
- Verify South African merchant eligibility, sandbox credentials, supported bank payout rails and current transfer restrictions.
- Keep payment and payout testing within the provider's test environment.
- Verify webhook signatures and idempotency before accepting asynchronous status updates.
- Do not enable a live transfer or settlement call.

### Peach Payments
- Verify South African merchant onboarding, test account availability, payout product approval and beneficiary verification.
- Keep payment and payout testing in test mode.
- Treat beneficiary creation and payout initiation as separately approval-gated future capabilities.
- Verify signed notifications and idempotency.

### Sage Accounting
- Confirm the exact Sage product and country edition before choosing API resources.
- Use OAuth and minimum read scopes.
- Begin with customers, invoices, chart of accounts and transaction reads.
- Ledger posting, invoice creation and updates remain disabled.

### Luno
- Verify official API/MCP availability, South African account eligibility and any documented sandbox/test environment.
- Begin with market, balance and transaction reads only.
- Trading, deposits, withdrawals, transfers, signing and broadcasts remain disabled.

## Security and operational requirements

- Provider secrets belong only in a host-managed secret store or provider-managed OAuth connection.
- No secrets in Git, plugin manifests, prompts, logs, fixtures or registry metadata.
- Verify publisher and repository provenance before installing third-party MCP servers.
- Record provider version, source URL, API version, scope list, data classification and last verification time.
- Use TLS, request timeouts, bounded retries, idempotency keys and strict response validation.
- Verify webhook signatures against the raw request body.
- Redact financial identifiers and personal data from logs.
- Keep an auditable disconnect/revocation path.
- Unknown provider state or uncertain transaction outcome must fail closed and require status lookup, never blind retry.

## Approval boundary

This project authorization covers source preparation and local sandbox fixtures. It does not authorize installing external plugins, granting OAuth scopes, creating provider accounts, configuring live credentials, enabling provider API calls, provisioning paid infrastructure, or moving money.
