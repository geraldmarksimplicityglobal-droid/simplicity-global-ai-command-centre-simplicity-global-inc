# SG Financial Connector Layer — Production Live Mode

**Configuration ID:** SG-FIN-001  
**Target environment:** Production-capable integrations  
**Operating state:** Live mode requested; provider connectivity not yet verified  
**Default transaction policy:** Approval required; no autonomous money movement

## 1. Scope

This workstream covers four connector domains:

- Banking and account data
- Payments, collections and payouts
- Accounting and reconciliation
- Digital assets and exchange data

Production mode means integrations are designed for provider production endpoints and real authorized accounts. It does not mean credentials have been supplied, OAuth has completed, providers have approved production access, or any connector is currently connected.

## 2. Independent lifecycle gates

Each provider integration must move through these states independently:

1. DISCOVERED — provider identified and official integration documentation located.
2. REVIEWED — API capability, geography, account type, licensing, data handling and permissions assessed.
3. IMPLEMENTED — adapter and contract tests exist.
4. PRODUCTION_READY — production endpoint configuration and operational controls reviewed.
5. AUTHORIZATION_PENDING — user must authorize through the provider's official OAuth or secure authorization flow.
6. CONNECTED_READ_ONLY — authorized production account data can be read; write scopes remain absent.
7. WRITE_ACCESS_PENDING — requested write scopes and exact use cases are presented for approval.
8. WRITE_ENABLED — only specifically approved write capabilities are enabled.
9. SUSPENDED or REVOKED — access is disabled following revocation, incident or failed control.

A state must never be inferred from an earlier state. Discovery is not installation; installation is not authorization; authorization is not transaction approval.

## 3. Transaction safety policy

The following remain disabled by default, even in production mode:

- Bank transfers and beneficiary changes
- Payment creation, capture, refunds and payouts
- Crypto orders, sales, withdrawals, transfers, signing and broadcasting
- Changes to accounting records that post or settle financial entries

Before any transaction, the approval record must identify:

- Provider and connected account
- Operation and asset/currency
- Exact amount and currency
- Recipient/destination and ownership verification where applicable
- Fees, exchange rate and expected net amount
- Expiry or quote timestamp
- Idempotency key and duplicate-submission protection
- User's explicit approval for that exact operation

A general instruction such as “live mode on”, “work”, or “all assets” is not transaction-specific approval. Never execute an operation based on those phrases alone.

## 4. Least-privilege requirements

- Begin with read-only scopes wherever supported.
- Request write scopes only for a named feature and only after explicit approval.
- Never request custody, private-key export, seed phrases or unrestricted wallet signing.
- Keep credentials in the provider's approved secret store or OAuth vault; never commit them or place them in logs, manifests, issues or chat.
- Separate development, preview and production credentials.
- Use short-lived tokens, rotation, revocation and auditable access.
- Redact account identifiers and personal data from diagnostics.

## 5. Provider discovery register

These are candidates for verification, not claims of installed or connected integrations.

| Domain | Candidate | Verification required |
|---|---|---|
| South African banking | Banklink / supported open-banking aggregator | Official API, bank coverage, production access, consent model and data permissions |
| Payments and payouts | Paystack | South African entity/account eligibility, payout rails, production onboarding and permissions |
| Payments and payouts | Peach Payments | Merchant eligibility, payout/settlement API, production approval and supported account types |
| Payments and payouts | Ozow | Current product/API availability, merchant onboarding and payout capabilities |
| Merchant acquiring | Yoco | Supported API operations, settlement access and production approval |
| Accounting | Sage Accounting | Current API product, OAuth scopes, region and accounting write semantics |
| Accounting | QuickBooks Online | App approval, regional support, OAuth scopes and production review |
| Cross-border money services | Wise Business API | Business eligibility, supported corridors, account permissions and API access |
| Digital assets | Luno | South African account eligibility, API permissions, trading/withdrawal controls and current fee schedule |

Existing connected-platform tools may include Stripe, PayPal, Xero, Aave, Binance, CoinGecko, CoinMarketCap, MoonPay, Etherscan, Alchemy, Gate and Token Terminal. Their presence in the ChatGPT tool catalog does not prove that a particular user's provider account is connected or that production permissions are enabled.

## 6. Required implementation components

- Provider-neutral connector interfaces and typed normalized records
- Provider-specific adapters isolated behind those interfaces
- OAuth callback/state validation and secure token storage
- Read-only account, balance, transaction and settlement ingestion
- Webhook signature validation, replay protection and event deduplication
- Reconciliation and exception queues
- Immutable audit events for authorization, configuration and approvals
- Policy engine enforcing read-only defaults and transaction approvals
- Health checks, rate-limit handling, retries and idempotency
- Contract tests using fixtures; no real-money calls in automated tests

## 7. Acceptance criteria

- Provider capability claims are backed by current official documentation.
- Each adapter declares supported countries, account types, scopes and read/write operations.
- Production credentials are never stored in source control.
- Read-only access is independently testable from write access.
- All write operations fail closed without a matching, unexpired approval.
- Duplicate requests are prevented with stable idempotency keys.
- Webhooks are authenticated and replay-safe.
- Audit records contain actor, provider, operation, decision and timestamp without secrets.
- Automated tests use mocks or provider sandbox fixtures; production financial operations are never used as test cases.
- No provider is marked CONNECTED until an actual authorization and health check succeed.

## 8. Current execution status

- [x] Production/live target recorded for this workstream.
- [x] Approval-gated transaction policy defined.
- [x] Provider discovery candidates recorded for verification.
- [ ] Repository stack and existing architecture fully inspected.
- [ ] Official provider documentation and eligibility verified.
- [ ] Connector interfaces and adapters implemented.
- [ ] Automated tests executed.
- [ ] Production OAuth/app approvals completed by the account owner.
- [ ] Any write capability separately reviewed and explicitly approved.

**Important:** This document records the intended configuration and engineering gates. It does not activate provider production access, create credentials, connect accounts, or authorize financial transactions.
