# SG-AUTO-ENV-LIFECYCLE-001 — Development and Production AUTO_PROCESS

**Status:** Proposed implementation specification  
**Parent:** SG-AUTO-001 one-command orchestration  
**Branch:** `codex/sg-auto-dev-prod-lifecycle-001`  
**Baseline:** Development and production are separate trust, data, credential, deployment, and approval boundaries.

## 1. Objective

Extend the one-command workflow so a single user objective can be planned and carried through development, validation, release preparation, approved production promotion, monitoring, and recovery. The system must report evidence-backed completion per stage; it must never label an unexecuted or unverified stage complete.

## 2. Environment model

| Environment | Purpose | Data | Credentials | Permitted automation |
|---|---|---|---|---|
| Local / CI | Fast isolated development and tests | Synthetic fixtures | Ephemeral test credentials | Automatic |
| Development | Shared integration and feature validation | Synthetic or explicitly approved masked data | Development-only scoped credentials | Automatic for reversible changes |
| Staging / pre-production | Release candidate verification using production-like configuration | Synthetic or approved masked data | Staging-only credentials | Automatic within approved budgets and scope |
| Production | Customer-facing service | Production data | Production secrets managed by the host | Observe and diagnose automatically; deploy and mutate only under operation-specific authorization |

No environment may inherit another environment's secrets, database, storage bucket, queues, OAuth grants, webhook signing keys, or service identity. Production data must not be copied into lower environments. Use synthetic fixtures by default.

## 3. One-command lifecycle

For every request, the orchestrator creates a durable execution record with a unique idempotency key, requester, tenant, objective, environment scope, policy version, plan, approvals, timestamps, stage results, artifact digests, and audit events.

1. **Discover:** inventory repositories, branches, applications, connectors, infrastructure, tests, policies, and available host capabilities.
2. **Classify:** determine affected systems, data sensitivity, environment, risk, reversibility, required permissions, and whether external effects are possible.
3. **Plan:** create a dependency graph, acceptance criteria, test plan, estimated resource requirements, and explicit approval gates.
4. **Develop:** create an isolated feature branch; write failing tests first; implement the smallest change; lint, type-check, scan dependencies/secrets, and run focused tests.
5. **Integrate:** run full unit and integration suites, migrations against ephemeral databases, contract tests, and build reproducibility checks.
6. **Deploy to development:** use only an authorized development target and development secrets; deploy automatically only when policy allows; run smoke and end-to-end tests.
7. **Stage release:** produce an immutable release candidate with source commit, artifact digest, SBOM, test evidence, migration plan, configuration diff, and rollback instructions.
8. **Pre-production verify:** run staging smoke, E2E, security, performance, migration compatibility, observability, and recovery checks.
9. **Production approval:** present the exact artifact digest, target, region, change set, data migration, expected downtime, cost impact, risk, monitoring plan, and rollback plan. A trusted host verifier must issue an approval bound to this exact operation, requester, target, artifact, and expiry.
10. **Promote:** after approval, deploy the exact tested artifact (never rebuild different source for production); use canary or rolling release where supported; enforce health thresholds and automatic abort.
11. **Verify production:** test critical journeys, error rates, latency, saturation, database health, queue lag, and business invariants. Read-only monitoring and diagnosis may continue automatically.
12. **Recover:** automatically stop or roll back only where the rollback is pre-authorized, safe, and data-compatible. Otherwise halt, preserve evidence, alert an authorized operator, and request a decision.
13. **Close:** record evidence, actual outcomes, unresolved risks, approvals, costs, and the next eligible task. A task is complete only when all mandatory acceptance criteria pass.

## 4. Approval and execution policy

### Automatic without additional approval
- Repository and infrastructure discovery in read-only mode.
- Branch-local code changes, tests, static analysis, dependency review, and documentation.
- Ephemeral test databases and synthetic fixtures.
- Development/staging actions only when the target, permissions, and spending limits have already been authorized.
- Read-only production health checks, logs, metrics, and diagnostics.
- Draft pull requests and release-candidate preparation.

### Always require operation-specific approval
- Production deployment, database migration, DNS/domain changes, production configuration or secret rotation.
- Creating paid resources, increasing quotas, selecting paid tiers, or accepting recurring costs.
- Financial transactions, transfers, payouts, trades, signing, broadcasting, or ledger writes.
- Destructive data changes, deletion, irreversible migrations, or customer-impacting bulk actions.
- Changes to identity, access control, OAuth grants, security policy, or credential permissions.

Approval must not be inferred from a general instruction to “complete everything.” The approval record must identify the precise action and scope. Caller-supplied JSON or UI text is not proof of approval; authorization must be verified by a trusted host component. No approval may be reused for a different artifact, amount, beneficiary, environment, or operation.

## 5. Release safety requirements

- Build once and promote the same content-addressed artifact through environments.
- Pin dependencies and actions; produce an SBOM and provenance record.
- Keep production secrets in a host-managed secret store; never commit or print them.
- Use least-privilege, environment-specific workload identities and short-lived credentials.
- Require branch protection, code review, passing CI, and signed release evidence according to repository policy.
- Use backward-compatible expand/contract database migrations; never assume application rollback reverses data changes.
- Use health checks, readiness gates, bounded retries, circuit breakers, idempotency, and rate limits.
- Separate deploy, migration, and feature-flag controls.
- Maintain append-only audit records with tenant/requester scope and redacted error summaries.
- Prevent development workers from accessing production queues or databases.

## 6. Production operations

Production automation is continuous only where the host provides a persistent worker, durable queue, authenticated workload identity, monitoring, and alerting. The orchestrator must not claim background operation when these are absent.

Required operational capabilities:
- service and dependency health, synthetic checks, metrics, structured logs, traces, and alert routing;
- SLO/error-budget tracking and deployment correlation;
- incident detection, severity classification, evidence capture, and runbook suggestions;
- safe automated mitigation limited to pre-authorized reversible actions;
- release pause, canary abort, and rollback where pre-approved;
- backup/restore verification and disaster-recovery exercises;
- queue retry/dead-letter management and resumable jobs;
- incident and change audit trails.

## 7. Required execution state machine

`DISCOVERED → CLASSIFIED → PLANNED → APPROVAL_PENDING (if required) → DEVELOPING → TESTING → DEV_DEPLOYED → STAGING_VERIFIED → RELEASE_READY → PRODUCTION_APPROVAL_PENDING → DEPLOYING → PRODUCTION_VERIFYING → COMPLETED`

Any stage may transition to `BLOCKED`, `FAILED`, or `CANCELLED`. Deployment failure transitions to `ROLLBACK_PENDING` or `INCIDENT`, never directly to `COMPLETED`. Terminal outcomes must be durable and idempotent. A blocked approval must not be retried as though it were a transient error.

## 8. Completion gates

A workstream is **100% complete** only when all applicable gates are evidenced:

- requirements and acceptance criteria mapped;
- implementation reviewed and merged under repository policy;
- focused and full test suites pass;
- security, dependency, secret, and configuration scans pass;
- migrations and backup/restore procedures verified;
- development deployment and end-to-end tests pass;
- staging release candidate and production readiness checks pass;
- production approval is recorded where production change is requested;
- exact artifact is deployed and production smoke/SLO checks pass;
- monitoring, alerts, rollback, runbooks, ownership, and audit records are operational;
- user-visible documentation and remaining risks are accurate.

If production access, authorization, infrastructure, or approval is absent, the system reports **production-ready but not production-deployed** (or the exact blocked stage), not 100% complete.

## 9. Required test matrix

- Environment isolation: no cross-environment secret, database, queue, storage, or workload-identity access.
- Policy: production writes and deployments denied without exact trusted approval.
- Approval binding: altered artifact, target, requester, expiry, or operation invalidates approval.
- Artifact promotion: staging and production receive identical digest.
- Idempotency: repeated requests do not duplicate jobs, migrations, deployments, or financial operations.
- Worker safety: lease expiry, retries, cancellation, crash recovery, and tenant isolation.
- Release safety: failed readiness, unhealthy canary, migration incompatibility, and failed smoke tests halt promotion.
- Rollback: only pre-authorized, compatible rollback runs automatically; otherwise incident escalation.
- Audit: every state transition and approval is attributable, append-only, and redacted.
- Observability: alert delivery, SLO calculation, synthetic checks, and incident evidence are verified.

## 10. Current host prerequisites and non-claims

This specification does not itself provision infrastructure, connect providers, create production secrets, launch workers, apply migrations, deploy applications, or activate monitoring. Before implementation can be activated, the host must supply and verify:
- selected hosting provider, region, and approved budget;
- durable database and queue with tenant isolation;
- secret manager and OIDC/workload identity;
- persistent worker and authenticated executor adapter;
- CI/CD deployment identity with environment-specific least privilege;
- monitoring, alerting, backup, and restore destinations;
- human approval verifier and audit storage.

Existing Render inspection found no services, databases, Key Value instances, or workflows; the connected Supabase organization has no projects; Vercel currently has no projects. Therefore production and development runtimes are not yet verified as provisioned. These are blockers, not completed integrations.

## 11. Implementation sequence

1. Add environment-aware policy and lifecycle state guards to SG-AUTO-001 — **implemented as a pure policy module; trusted host integration remains pending**.
2. Add tests for environment isolation, approval binding, and blocked transitions — **implemented; focused CI and full API suite pass**.
3. Add environment-specific connector resolution and secret-reference lookup (never secret values) — pending.
4. Add release artifact/provenance manifest and promotion-by-digest.
5. Add staging and production deployment adapters behind explicit capability contracts.
6. Add production verification, SLO/alert adapters, and safe rollback orchestration.
7. Add host integration tests using ephemeral resources and provider sandboxes.
8. Complete independent security review and non-production end-to-end validation.
9. Request separate approval for production infrastructure and deployment.
10. Verify the live release and operations before marking production complete.

**Current status:** specification and an isolated environment-lifecycle policy module are committed on the feature branch. Focused lifecycle CI passed, and the full API suite passed (130 tests), including the worker image build, ephemeral PostgreSQL migrations, and tenant-isolation/append-only audit contracts. The module is not yet wired into the trusted orchestration/host adapter. Development/staging host provisioning, integration verification, production approval, and deployment remain outstanding.
