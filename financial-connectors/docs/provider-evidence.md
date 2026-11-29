# Provider Evidence Register — SG Financial Connectors

**Last reviewed:** 2026-11-29  
**Purpose:** record provider-documented capabilities and unresolved production gates.  
**Rule:** documentation evidence does not establish account ownership, provider approval, an authorized API key, OAuth consent, or a live connection.

## 1. Banklink — South African banking data

**Official sources**
- API overview: https://docs.banklink.co.za/api
- Authentication: https://docs.banklink.co.za/guides/authentication
- V2: https://docs.banklink.co.za/v2
- Main API reference: https://www.banklink.co.za/api

**Documented facts**
- V1 exposes account, balance and transaction reads, alongside sync and hosted-link/access-request operations.
- V1 uses a bearer API key; live keys access real bank integrations and transaction fetches consume credits.
- V1 and V2 are materially different. V2 is the customer-held-key workflow and currently has no sandbox, hosted-link page, Pulses or webhook/email delivery.
- Banklink states that saved Banklink-key logins and Pulses end on **10 December 2026**; migration to customer keys is required for recurring connections.
- Live hosted link/access requests require a verified link profile. The docs describe organisation branding, domain control and privacy-policy verification.

**Implementation decision**
- Prefer a separately reviewed V2 design for new own-account access, subject to the account owner's ability to complete the customer-key workflow securely.
- Do not build a new production workflow around V1 saved logins/Pulses without an explicit migration plan before 10 December 2026.
- No bank login credentials, customer keys or API keys belong in source control or chat.
- No Banklink account is connected by this registry.

## 2. Paystack — payment-status evidence

**Official sources**
- API reference: https://paystack.com/docs/api/
- Transaction API: https://paystack.com/docs/api/transaction/
- Verify payments: https://paystack.com/docs/payments/verify-payments/
- South Africa transfer guide: https://paystack.com/docs/v2/za/disbursements/transfers/single-transfers

**Documented facts**
- Paystack's API uses HTTPS and bearer secret-key authentication; test/live mode is selected by the API key.
- The transaction API documents GET verification and transaction retrieval endpoints.
- The API reference lists ZAR as a supported transaction currency.
- Transfer initiation is a POST operation that sends money to a beneficiary. Transfer APIs also expose read endpoints, but those do not make transfer initiation a read operation.

**Implementation decision**
- Restrict the first adapter to transaction verification/status reads for known references and read-only transaction retrieval.
- Keep transaction initialization, transfer recipient creation, transfer initiation/finalization and all payout writes denied.
- Confirm the account's country, merchant eligibility, permitted currencies, settlement account and exact secret-key access with Paystack before production connection.
- No Paystack account is connected by this registry.

## 3. Peach Payments — payment-status evidence

**Official sources**
- Payments API overview: https://developer.peachpayments.com/docs/payments-api-overview
- Query payment status: https://developer.peachpayments.com/docs/query-payment
- Payments API flows: https://developer.peachpayments.com/docs/payments-api-flows

**Documented facts**
- Peach documents distinct live and sandbox API hosts.
- The classic Payments API supports transaction execution, status queries and refunds; Peach recommends its Orchestration Server-to-Server API for new integrations.
- Payment Links documents a GET status-query flow for an existing payment ID.
- The classic Payments API uses merchant credentials; service activation may be required on the merchant account.

**Implementation decision**
- Select the current recommended API product only after confirming the merchant account's enabled services.
- Restrict initial functionality to status reads for already-known payment IDs.
- Payment creation, refunds, beneficiary changes and payout execution remain denied.
- No Peach Payments account is connected by this registry.

## 4. Sage Accounting — accounting evidence

**Official sources**
- Accounting API overview: https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/overview
- Client app registration: https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/getting-started/client_app_registration

**Documented facts**
- Sage describes a REST Accounting API with CRUD resources including chart of accounts, contacts, transactions, sales/purchase transactions, banking, payments/receipts, currencies and taxes.
- The API uses three-legged OAuth 2.0 so a business user authorizes the client without sharing their Sage credentials.
- Sage documents different API versions and regional/product compatibility. The retrieved overview does not establish that the intended South African Sage product/account is eligible for the same API version.

**Implementation decision**
- Confirm the exact Sage product, country edition, API version and account eligibility before implementing an adapter.
- Start with GET-only resources after OAuth authorization; do not request posting or mutation scopes.
- Ledger posting, invoice creation/update, payment creation and tax filing remain denied.
- No Sage account is connected by this registry.

## 5. Luno — digital-asset account and market evidence

**Official sources**
- Luno API reference: https://www.luno.com/en/developers/api
- Luno South Africa API page: https://www.luno.com/en-za/api

**Documented facts**
- Luno API keys are permissioned; the documentation lists separate read and write permissions.
- Read permissions include balance and transaction access; other read permissions cover addresses, orders, withdrawals, user information, beneficiaries, transfers and staking.
- Write permissions include sending, creating addresses, creating orders, withdrawals, beneficiary changes, transfers and staking.
- The API supports ZAR and documents account balance and transaction endpoints. Market data endpoints are also documented.

**Implementation decision**
- Use only the narrowest account-read permissions needed for balances and transaction history, plus public market data where appropriate.
- Do not grant trading, send, withdrawal, transfer, beneficiary-write, address-write or staking-write permissions.
- Treat any market quote as indicative until the exchange supplies a current quote and fee details for a separately approved transaction.
- No Luno account is connected by this registry.

## 6. Discovery backlog — not yet verified

Wise Business API, Ozow, Yoco and QuickBooks Online remain discovery candidates in the wider architecture. This evidence register does not yet establish current official API scope, South African account eligibility, production onboarding, or live read capabilities for them.

## 7. Global production gate

A provider may be marked connected only after all of the following are evidenced:

1. Current official API documentation and supported region/account type are confirmed.
2. The exact read-only scopes or API-key permissions are identified.
3. The account owner completes the provider's secure authorization flow.
4. Credentials are stored in an approved secret manager, not source control or chat.
5. A provider-specific read adapter passes contract tests and a non-destructive production health check.
6. The registry is updated with the verified provider, API version, permission set, authorization date and connection status.

This evidence register does not activate API access, create keys, grant OAuth consent, install external plugins, or authorize any payment, payout, trade, withdrawal, transfer, signing or broadcast.
