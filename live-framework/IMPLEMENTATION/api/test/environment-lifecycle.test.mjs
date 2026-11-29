import test from "node:test";
import assert from "node:assert/strict";
import {
  validateEnvironmentBindings,
  createPromotionRequest,
  authorizePromotion,
  transitionLifecycle
} from "../src/environment-lifecycle.mjs";

const bindings = {
  local: { databaseRef: "local-db", queueRef: "local-queue", storageRef: "local-storage", identityRef: "local-identity", secretNamespace: "local-secrets" },
  development: { databaseRef: "dev-db", queueRef: "dev-queue", storageRef: "dev-storage", identityRef: "dev-identity", secretNamespace: "dev-secrets" },
  staging: { databaseRef: "stage-db", queueRef: "stage-queue", storageRef: "stage-storage", identityRef: "stage-identity", secretNamespace: "stage-secrets" },
  production: { databaseRef: "prod-db", queueRef: "prod-queue", storageRef: "prod-storage", identityRef: "prod-identity", secretNamespace: "prod-secrets" }
};

test("accepts distinct references for every environment boundary", () => {
  const result = validateEnvironmentBindings(bindings);
  assert.equal(result.valid, true);
  assert.deepEqual(result.environments, ["local", "development", "staging", "production"]);
});

test("rejects shared production and development database or identity references", () => {
  const unsafe = structuredClone(bindings);
  unsafe.production.databaseRef = unsafe.development.databaseRef;
  unsafe.production.identityRef = unsafe.development.identityRef;
  assert.throws(() => validateEnvironmentBindings(unsafe), /environment isolation/);
});

test("rejects secret values and accepts only opaque secret references", () => {
  const unsafe = structuredClone(bindings);
  unsafe.production.secretNamespace = "sk_live_this_is_a_secret_value";
  assert.throws(() => validateEnvironmentBindings(unsafe), /secret reference/);
});

test("rejects missing environment bindings rather than silently inheriting another environment", () => {
  const unsafe = structuredClone(bindings);
  delete unsafe.staging.queueRef;
  assert.throws(() => validateEnvironmentBindings(unsafe), /queueRef/);
});

test("creates a promotion request bound to one exact artifact, target, requester and operation", () => {
  const request = createPromotionRequest({
    operationId: "release-2026-11-29-001",
    requesterId: "user-1",
    artifactDigest: "sha256:" + "a".repeat(64),
    target: "production",
    expiresAt: "2026-11-30T00:00:00.000Z"
  });
  assert.equal(request.target, "production");
  assert.equal(request.artifactDigest, "sha256:" + "a".repeat(64));
});

test("denies promotion when the host approval verifier is absent", async () => {
  const request = createPromotionRequest({
    operationId: "release-1", requesterId: "user-1",
    artifactDigest: "sha256:" + "b".repeat(64),
    target: "production", expiresAt: "2026-11-30T00:00:00.000Z"
  });
  const result = await authorizePromotion({ request });
  assert.equal(result.allowed, false);
  assert.equal(result.status, "approval_required");
});

test("requires independent, exact and unexpired host-verified promotion approval", async () => {
  const request = createPromotionRequest({
    operationId: "release-2", requesterId: "user-1",
    artifactDigest: "sha256:" + "c".repeat(64),
    target: "production", expiresAt: "2026-11-30T00:00:00.000Z"
  });
  const result = await authorizePromotion({
    request,
    now: "2026-11-29T12:00:00.000Z",
    verifyApproval: async exact => ({
      verified: true, approved: true,
      operationId: exact.operationId, requesterId: exact.requesterId,
      approverId: "reviewer-2", artifactDigest: exact.artifactDigest,
      target: exact.target, expiresAt: exact.expiresAt
    })
  });
  assert.equal(result.allowed, true);
  assert.equal(result.status, "approved");
});

test("rejects an approval for a different artifact or target", async () => {
  const request = createPromotionRequest({
    operationId: "release-3", requesterId: "user-1",
    artifactDigest: "sha256:" + "d".repeat(64),
    target: "production", expiresAt: "2026-11-30T00:00:00.000Z"
  });
  const result = await authorizePromotion({
    request,
    now: "2026-11-29T12:00:00.000Z",
    verifyApproval: async exact => ({
      verified: true, approved: true,
      operationId: exact.operationId, requesterId: exact.requesterId,
      approverId: "reviewer-2", artifactDigest: "sha256:" + "e".repeat(64),
      target: "staging", expiresAt: exact.expiresAt
    })
  });
  assert.equal(result.allowed, false);
  assert.equal(result.status, "approval_required");
});

test("prevents the requester from approving their own production release", async () => {
  const request = createPromotionRequest({
    operationId: "release-4", requesterId: "user-1",
    artifactDigest: "sha256:" + "f".repeat(64),
    target: "production", expiresAt: "2026-11-30T00:00:00.000Z"
  });
  const result = await authorizePromotion({
    request,
    now: "2026-11-29T12:00:00.000Z",
    verifyApproval: async exact => ({
      verified: true, approved: true,
      operationId: exact.operationId, requesterId: exact.requesterId,
      approverId: exact.requesterId, artifactDigest: exact.artifactDigest,
      target: exact.target, expiresAt: exact.expiresAt
    })
  });
  assert.equal(result.allowed, false);
});

test("requires production approval before the lifecycle enters deployment", () => {
  const result = transitionLifecycle({
    current: "RELEASE_READY",
    next: "DEPLOYING",
    target: "production",
    evidence: { artifactDigest: "sha256:" + "a".repeat(64) }
  });
  assert.equal(result.allowed, false);
  assert.equal(result.status, "approval_required");
});

test("allows only valid sequential lifecycle transitions", () => {
  const result = transitionLifecycle({
    current: "DISCOVERED",
    next: "CLASSIFIED"
  });
  assert.equal(result.allowed, true);
  assert.equal(result.status, "transitioned");
});

test("blocks skipping required validation stages", () => {
  const result = transitionLifecycle({
    current: "DEVELOPING",
    next: "PRODUCTION_VERIFYING"
  });
  assert.equal(result.allowed, false);
  assert.equal(result.status, "invalid_transition");
});

test("does not permit deployment failure to transition directly to completed", () => {
  const result = transitionLifecycle({
    current: "FAILED",
    next: "COMPLETED"
  });
  assert.equal(result.allowed, false);
  assert.equal(result.status, "invalid_transition");
});

test("does not bypass the production approval gate when target metadata is omitted", () => {
  const result = transitionLifecycle({
    current: "PRODUCTION_APPROVAL_PENDING",
    next: "DEPLOYING"
  });
  assert.equal(result.allowed, false);
  assert.equal(result.status, "approval_required");
});

test("rejects expired approval even if the host verifier returns an approval", async () => {
  const request = createPromotionRequest({
    operationId: "release-expired", requesterId: "user-1",
    artifactDigest: "sha256:" + "1".repeat(64),
    target: "production", expiresAt: "2026-11-29T11:00:00.000Z"
  });
  const result = await authorizePromotion({
    request,
    now: "2026-11-29T12:00:00.000Z",
    verifyApproval: async () => { throw new Error("should not be called"); }
  });
  assert.equal(result.allowed, false);
  assert.equal(result.reason, "approval_expired");
});

test("rejects caller-supplied boolean or forged object as production promotion authority", () => {
  const booleanAttempt = transitionLifecycle({
    current: "PRODUCTION_APPROVAL_PENDING", next: "DEPLOYING",
    promotionAuthorized: true
  });
  const forgedAttempt = transitionLifecycle({
    current: "PRODUCTION_APPROVAL_PENDING", next: "DEPLOYING",
    promotionAuthorization: { allowed: true, status: "approved" }
  });
  assert.equal(booleanAttempt.status, "approval_required");
  assert.equal(forgedAttempt.status, "approval_required");
});

test("accepts the opaque authorization returned by the trusted verifier", async () => {
  const request = createPromotionRequest({
    operationId: "release-authorized", requesterId: "user-1",
    artifactDigest: "sha256:" + "2".repeat(64),
    target: "production", expiresAt: "2026-11-30T00:00:00.000Z"
  });
  const authorization = await authorizePromotion({
    request,
    now: "2026-11-29T12:00:00.000Z",
    verifyApproval: async exact => ({
      verified: true, approved: true,
      operationId: exact.operationId, requesterId: exact.requesterId,
      approverId: "reviewer-2", artifactDigest: exact.artifactDigest,
      target: exact.target, expiresAt: exact.expiresAt
    })
  });
  const result = transitionLifecycle({
    current: "PRODUCTION_APPROVAL_PENDING", next: "DEPLOYING",
    promotionAuthorization: authorization
  });
  assert.equal(result.allowed, true);
  assert.equal(result.status, "transitioned");
});
