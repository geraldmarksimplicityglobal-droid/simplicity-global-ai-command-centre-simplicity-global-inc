# SG Financial Connectors Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a sandbox-first, least-privilege financial connector registry for the recommended banking, payments, accounting and crypto providers.

**Architecture:** An isolated Node.js 22 package exposes provider metadata, a deny-by-default operation policy and local synthetic fixtures. Provider-specific network adapters are deferred until official API documentation, sandbox access and least-privilege authorization are independently verified.

**Tech Stack:** Node.js 22, ECMAScript modules, built-in `node:test`, GitHub Actions.

**Spec:** `financial-connectors/README.md` and `financial-connectors/docs/connector-integration-gates.md`.

## Global Constraints

- Sandbox means local synthetic fixtures only until a provider sandbox is verified and connected.
- No provider credentials or personal financial data are stored in source control.
- Payments, payouts, transfers, trades, withdrawals, signing, broadcasts and ledger writes are denied.
- Unknown providers, resources, actions and environments fail closed.
- Existing branches, PRs, services and production resources are preserved.

## Review Focus

- Unknown provider IDs must be rejected.
- Unknown actions must be denied by default.
- Live environment requests must be rejected.
- Unsupported resources must be rejected.
- Synthetic fixtures must never imply provider connectivity or actual funds movement.

---

### Task 1: Provider registry and policy

**Files:**
- Create: `financial-connectors/src/registry.js`
- Create: `financial-connectors/src/policy.js`
- Create: `financial-connectors/src/index.js`
- Test: `financial-connectors/test/registry.test.js`

**Interfaces:**
- `listRecommendedProviders() -> Provider[]`
- `getProvider(providerId: string) -> Provider`
- `evaluateOperation({ action: string, environment?: string }) -> Decision`

- [x] Write the contract test first.
- [x] Observe expected RED failure from missing `src/index.js` in GitHub Actions run 46198938600.
- [x] Implement registry and policy.

### Task 2: Synthetic sandbox fixtures

**Files:**
- Create: `financial-connectors/src/sandbox.js`
- Test: `financial-connectors/test/registry.test.js`

**Interface:**
- `simulateSandboxRead({ providerId, resource, environment? }) -> Promise<FixtureResult>`

- [x] Contract test written before implementation.
- [x] Reject live environment and unsupported provider/resource pairs.
- [x] Return synthetic data with `externalSideEffect: false`, `fundsMoved: false` and `providerConnected: false`.

### Task 3: Provider integration gates and CI

**Files:**
- Create: `financial-connectors/README.md`
- Create: `financial-connectors/docs/connector-integration-gates.md`
- Create: `.github/workflows/financial-connectors.yml`

- [x] Add a focused Node.js 22 CI workflow.
- [x] Document provider-specific authorization and security gates.
- [ ] Verify green CI after the implementation commit.
