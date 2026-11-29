# SG Financial Connectors Implementation Plan

**Goal:** Build a production-oriented, least-privilege financial connector foundation for the approved banking, payments, accounting and digital-asset providers.

**Operating mode:** Production/live policy with read-only capabilities only. "Live" selects the intended provider environment; it does not imply that any provider is authenticated, connected or executable.

**Architecture:** An isolated Node.js 22 package exposes provider metadata, provider-specific read allowlists, a deny-by-default operation policy and local synthetic fixtures for offline tests. Provider network adapters are added only after the official API, country/account eligibility, exact read scopes and secure authorization flow are verified.

**Tech Stack:** Node.js 22, ECMAScript modules, built-in `node:test`, GitHub Actions.

**Specifications:**
- `financial-connectors/README.md`
- `financial-connectors/docs/connector-integration-gates.md`
- `financial-connectors/docs/provider-evidence.md`
- `docs/financial-connectors/production-live-mode.md`

## Global constraints

- No provider credentials, OAuth tokens, personal financial data or wallet secrets in source control, prompts, fixtures or logs.
- Provider connection state must remain separate from environment selection and policy permission.
- A policy-allowed read is not executable until an authorized provider connection and reviewed adapter exist.
- Payments, payouts, transfers, trades, withdrawals, signing, broadcasting, beneficiary changes and ledger writes remain denied.
- Unknown providers, actions, resources and environments fail closed.
- Automated tests use synthetic fixtures and must never call production financial endpoints.
- Preserve existing branches, pull requests, services and production resources.
- No merge, deployment, paid provisioning, external plugin installation or account authorization is performed by this implementation plan.

## Review focus

- Unknown provider IDs and unsupported provider/action pairs are rejected.
- Live mode permits only provider-specific declared read capabilities.
- Live mode never reports a disconnected provider as executable.
- All financial writes and irreversible actions are denied in every environment.
- Synthetic fixtures never imply provider connectivity or actual funds movement.
- No secrets or customer financial data enter source control.

---

### Task 1: Provider registry and policy

**Files:**
- `financial-connectors/src/registry.js`
- `financial-connectors/src/policy.js`
- `financial-connectors/src/index.js`
- `financial-connectors/test/registry.test.js`

**Interfaces:**
- `listRecommendedProviders() -> Provider[]`
- `getProvider(providerId: string) -> Provider`
- `evaluateOperation({ providerId, action, environment? }) -> Decision`

- [x] Contract tests cover provider inventory, unknown providers, provider-specific live read allowlists and default-deny writes.
- [x] Live decisions explicitly report `providerConnected: false`, `connectionRequired: true` and `executable: false` until connection and adapter gates pass.
- [x] Sandbox simulation remains local-fixture-only.

### Task 2: Provider evidence and authorization gates

**Files:**
- `financial-connectors/docs/provider-evidence.md`
- `financial-connectors/docs/connector-integration-gates.md`
- `docs/financial-connectors/production-live-mode.md`

- [x] Record official documentation and provider-specific capability boundaries for Banklink, Paystack, Peach Payments, Sage Accounting and Luno.
- [x] Record unresolved region, account eligibility, API-version, scope and authorization gates.
- [x] Keep every provider in discovered / not-configured state.
- [x] Define the independent lifecycle from discovery through verified read-only connection.
- [x] Define transaction-specific approval requirements for any future write capability.

### Task 3: Focused CI and regression verification

**Files:**
- `.github/workflows/financial-connectors.yml`
- `financial-connectors/package.json`
- `financial-connectors/test/*.test.js`

- [x] Add focused Node.js 22 CI.
- [x] Verify the current PR merge ref with GitHub Actions run #50.
- [x] Confirm all 12 tests passed and zero failed.
- [ ] Re-run CI after subsequent source changes.

### Task 4: Provider adapter implementation — next

For each provider, implement only after its account owner has completed the secure authorization flow and the exact production read scope is confirmed.

1. Banklink: decide between the current customer-held-key V2 workflow and a documented V1 migration plan; account for the stated 10 December 2026 V1 saved-login/Pulses retirement.
2. Paystack: implement known-reference transaction status/retrieval reads only; do not implement transaction initialization or transfers.
3. Peach Payments: confirm the merchant's active API product, then implement known-payment status reads only.
4. Sage Accounting: confirm exact South African product/edition and compatible API version before selecting GET-only resources.
5. Luno: use narrow balance/transaction read permissions and public market data; do not request trade, send, withdrawal, transfer or beneficiary-write permissions.

Adapter acceptance criteria:
- Explicit provider/account/environment binding.
- HTTPS-only transport, bounded timeouts and safe retry policy.
- Strict response validation and redaction of personal/financial identifiers.
- No secrets in logs, errors, tests or repository files.
- Pagination and provider rate-limit handling.
- Contract tests with mocks; no real production calls in CI.
- A non-destructive health check only after provider authorization.
- Registry connection state changes only after evidence-backed verification.

### Task 5: Independent activation gates — not included in this implementation approval

- Provider OAuth/API authorization and secret-manager configuration.
- Third-party plugin installation or account connection.
- Paid infrastructure provisioning or production deployment.
- Pull request merge or release.
- Any financial write, money movement, trading, withdrawal, signing or broadcast.

These actions remain separate approval gates. A general "WORK" or "live mode" instruction is not a transaction-specific authorization.
