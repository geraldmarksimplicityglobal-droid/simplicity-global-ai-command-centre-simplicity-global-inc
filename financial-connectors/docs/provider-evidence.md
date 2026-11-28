# Provider sandbox and API evidence

Research snapshot: 2026-11-29. This document records official provider documentation reviewed for the recommended first batch. It does not prove an account has been created, authorized or connected.

| Provider | Provider sandbox evidence | Authentication / least privilege | Build decision |
| --- | --- | --- | --- |
| Banklink | Confirmed for API v1. Test keys use synthetic data on the same base URL and are not billed. Banklink v2 currently has no sandbox. | Test API key for v1; keep it in a host-managed secret store. Read accounts, balances and transactions only. | Candidate for a real provider sandbox adapter after a test key is authorized. |
| Paystack | Confirmed. South Africa documentation describes test mode; test payments and transfers are simulated. Test mode does not process settlements. | Test API keys only. Webhook verification and idempotency are required for future provider-backed flows. | Candidate for payment/payout test adapter, but no provider API call is made by this package. |
| Peach Payments | Confirmed. Sandbox dashboard is separate from live and simulates payment processing. Payout API docs provide sandbox endpoints and test bank accounts. | Sandbox client credentials only. Future payout testing must use provider test beneficiaries and signature validation. | Candidate for sandbox payments and payouts; production payouts are irreversible and remain disabled. |
| Sage Accounting (South Africa) | Not verified from the reviewed official South Africa developer API page; it documents an API key and company ID but does not establish a separate sandbox here. | Product-specific API key and company ID; read-only data access first. | Keep local fixtures only until Sage confirms an appropriate test company/environment and scopes. |
| Luno | Not documented in the reviewed official API reference. | API key ID/secret with granular permissions. If an account connection is separately approved later, request only balance and transaction read permissions; market data can be read without trading. | Keep local fixtures only. Do not grant send, order, withdrawal, transfer or write permissions. |

## Provider-specific cautions

### Banklink
- v1 sandbox: `sk_test_…` key against the documented API base URL, synthetic per-organisation data and no billing.
- v2 uses customer-held keys but currently does not provide a sandbox; do not silently switch this connector to v2.
- Banklink documentation says stored-bank-login/Pulse support is scheduled to end on 10 December 2026. Prefer the documented customer-key workflow for any future live design, after reviewing the migration and security material.
- Verify signed webhooks using the raw request body and documented HMAC-SHA256 signature scheme before accepting events.

Official references:
- [Banklink API v1 sandbox](https://docs.banklink.co.za/guides/sandbox)
- [Banklink API overview](https://docs.banklink.co.za/api)
- [Banklink v2](https://docs.banklink.co.za/v2)

### Paystack
- South Africa docs support test-mode payment flows and document disbursements to South African bank accounts.
- The test/live API keys are separate; test mode does not process settlements.
- Paystack's transfer tutorial says account resolution is not available for South African bank accounts; use its documented account-validation flow where required.
- Do not use test mode as proof of live payout eligibility.

Official references:
- [Paystack South Africa documentation](https://paystack.com/docs/v2/za/)
- [Paystack test/live authentication](https://paystack.com/docs/v2/api/authentication)
- [Paystack South Africa disbursements](https://paystack.com/docs/v2/za/disbursements)
- [Paystack first transfer guide](https://paystack.com/docs/v2/za/disbursements/get-started)

### Peach Payments
- Sandbox dashboard and live dashboard are separate; sandbox transactions use fake money.
- Payout API provides sandbox endpoints, but production payouts cannot be reversed.
- Provider docs recommend bank-account verification before first payout, especially for high-risk/high-value destinations.
- The payout process has funding, source-of-funds and processing-window requirements that must be checked before any later live integration.

Official references:
- [Peach Payments sandbox](https://developer.peachpayments.com/docs/dashboard-sandbox)
- [Peach Payments payouts API](https://developer.peachpayments.com/docs/payouts-api-1)
- [Peach Payments payout process and limitations](https://developer.peachpayments.com/docs/peach-payouts)
- [Peach Payments test and go-live procedure](https://developer.peachpayments.com/docs/reference-test-and-go-live)

### Sage Accounting South Africa
- The official South Africa API page identifies JSON, API key and company ID requirements.
- The reviewed page does not establish a separate sandbox, so the implementation remains fixture-only.

Official reference:
- [Sage Business Cloud Accounting developer API — South Africa](https://www.sage.com/en-za/sage-business-cloud/accounting/developer-api/)

### Luno
- The official API supports market data and account operations and provides granular API key permissions.
- The API reference describes a read-only permission set, plus separate write permissions for sending, orders and withdrawals.
- The reviewed official API page does not establish a sandbox. Do not mistake a read-only production API key for a sandbox key.

Official references:
- [Luno API reference](https://www.luno.com/en/developers/api)
- [Luno South Africa API and MCP overview](https://www.luno.com/en-za/api)

## State and approval

All five records remain `discovered`, `not_configured`, `fixture_only` and `providerConnected: false`. The evidence status above is documentation research only. No provider account was authenticated, no test key was configured, and no provider endpoint was called.
