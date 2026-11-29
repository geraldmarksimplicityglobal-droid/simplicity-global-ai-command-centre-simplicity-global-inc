const ENVIRONMENTS = Object.freeze(["local", "development", "staging", "production"]);
const RESOURCE_REFERENCES = Object.freeze([
  "databaseRef", "queueRef", "storageRef", "identityRef", "secretNamespace"
]);
const SHA256 = /^sha256:[a-f0-9]{64}$/;\nconst VERIFIED_PROMOTIONS = new WeakSet();
const STATES = new Set([
  "DISCOVERED", "CLASSIFIED", "PLANNED", "APPROVAL_PENDING",
  "DEVELOPING", "TESTING", "DEV_DEPLOYED", "STAGING_VERIFIED",
  "RELEASE_READY", "PRODUCTION_APPROVAL_PENDING", "DEPLOYING",
  "PRODUCTION_VERIFYING", "COMPLETED", "BLOCKED", "FAILED", "CANCELLED"
]);
const TRANSITIONS = Object.freeze({
  DISCOVERED: ["CLASSIFIED"],
  CLASSIFIED: ["PLANNED"],
  PLANNED: ["APPROVAL_PENDING", "DEVELOPING"],
  APPROVAL_PENDING: ["DEVELOPING", "BLOCKED", "CANCELLED"],
  DEVELOPING: ["TESTING", "FAILED", "BLOCKED", "CANCELLED"],
  TESTING: ["DEV_DEPLOYED", "FAILED", "BLOCKED", "CANCELLED"],
  DEV_DEPLOYED: ["STAGING_VERIFIED", "FAILED", "BLOCKED", "CANCELLED"],
  STAGING_VERIFIED: ["RELEASE_READY", "FAILED", "BLOCKED", "CANCELLED"],
  RELEASE_READY: ["PRODUCTION_APPROVAL_PENDING", "BLOCKED", "CANCELLED"],
  PRODUCTION_APPROVAL_PENDING: ["DEPLOYING", "BLOCKED", "CANCELLED"],
  DEPLOYING: ["PRODUCTION_VERIFYING", "FAILED", "BLOCKED"],
  PRODUCTION_VERIFYING: ["COMPLETED", "FAILED", "BLOCKED"],
  BLOCKED: ["PLANNED", "CANCELLED"],
  FAILED: [],
  CANCELLED: [],
  COMPLETED: []
});

function requiredString(value, field, max = 256) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new TypeError(field + " must be a non-empty string of at most " + max + " characters");
  }
  return value.trim();
}

function validReference(value, field) {
  const reference = requiredString(value, field, 256);
  if (/\s|^sk[-_]|^eyJ[A-Za-z0-9_-]+\./i.test(reference) ||
      /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(reference)) {
    throw new TypeError(field + " must be an opaque secret reference, not a secret value");
  }
  return reference;
}

/**
 * Validate strict per-environment resource separation. This accepts references,
 * never credential material. The caller resolves each reference in the host.
 */
export function validateEnvironmentBindings(bindings) {
  if (!bindings || typeof bindings !== "object" || Array.isArray(bindings)) {
    throw new TypeError("environment bindings must be an object");
  }
  const normalized = {};
  for (const environment of ENVIRONMENTS) {
    const binding = bindings[environment];
    if (!binding || typeof binding !== "object" || Array.isArray(binding)) {
      throw new TypeError("missing environment bindings for " + environment);
    }
    normalized[environment] = {};
    for (const field of RESOURCE_REFERENCES) {
      normalized[environment][field] = field === "secretNamespace"
        ? validReference(binding[field], environment + "." + field)
        : requiredString(binding[field], environment + "." + field, 256);
    }
  }
  for (const field of RESOURCE_REFERENCES) {
    const seen = new Set();
    for (const environment of ENVIRONMENTS) {
      const reference = normalized[environment][field];
      if (seen.has(reference)) {
        throw new TypeError("environment isolation violation: shared " + field);
      }
      seen.add(reference);
    }
  }
  return Object.freeze({
    valid: true,
    environments: ENVIRONMENTS,
    bindings: Object.freeze(Object.fromEntries(
      ENVIRONMENTS.map(environment => [environment, Object.freeze(normalized[environment])])
    ))
  });
}

/** Build the exact immutable tuple a trusted host approval must authorize. */
export function createPromotionRequest({
  operationId, requesterId, artifactDigest, target, expiresAt
} = {}) {
  const operation = requiredString(operationId, "operationId", 200);
  const requester = requiredString(requesterId, "requesterId", 200);
  if (typeof artifactDigest !== "string" || !SHA256.test(artifactDigest)) {
    throw new TypeError("artifactDigest must be a sha256 digest");
  }
  if (target !== "production") {
    throw new TypeError("target must be production");
  }
  const expiry = requiredString(expiresAt, "expiresAt", 64);
  if (!Number.isFinite(Date.parse(expiry)) || new Date(expiry).toISOString() !== expiry) {
    throw new TypeError("expiresAt must be a canonical ISO-8601 timestamp");
  }
  return Object.freeze({
    operationId: operation,
    requesterId: requester,
    artifactDigest,
    target,
    expiresAt: expiry
  });
}

/**
 * Production approval is valid only when a trusted host verifier confirms the
 * exact immutable operation tuple and an independent, unexpired approver.
 */
export async function authorizePromotion({ request, verifyApproval, now = new Date().toISOString() } = {}) {
  if (!request || typeof request !== "object" ||
      typeof verifyApproval !== "function" ||
      !Number.isFinite(Date.parse(now))) {
    return Object.freeze({ allowed: false, status: "approval_required" });
  }
  if (Date.parse(now) >= Date.parse(request.expiresAt)) {
    return Object.freeze({ allowed: false, status: "approval_required", reason: "approval_expired" });
  }
  let attestation;
  try {
    attestation = await verifyApproval(Object.freeze({ ...request }));
  } catch {
    return Object.freeze({ allowed: false, status: "approval_required", reason: "approval_verifier_unavailable" });
  }
  const exact = attestation && attestation.verified === true &&
    attestation.approved === true &&
    attestation.operationId === request.operationId &&
    attestation.requesterId === request.requesterId &&
    typeof attestation.approverId === "string" &&
    attestation.approverId.trim() !== request.requesterId &&
    attestation.artifactDigest === request.artifactDigest &&
    attestation.target === request.target &&
    attestation.expiresAt === request.expiresAt;
  if (!exact) return Object.freeze({ allowed: false, status: "approval_required", reason: "approval_binding_mismatch" });\n  const authorization = Object.freeze({ allowed: true, status: "approved" });\n  VERIFIED_PROMOTIONS.add(authorization);\n  return authorization;
}

/** Pure lifecycle state transition guard; it never performs deployment itself. */
export function transitionLifecycle({
  current, next, target, promotionAuthorized = false
} = {}) {
  if (!STATES.has(current) || !STATES.has(next)) {
    return Object.freeze({ allowed: false, status: "invalid_transition" });
  }
  if (next === "DEPLOYING" && !VERIFIED_PROMOTIONS.has(promotionAuthorization)) {
    return Object.freeze({ allowed: false, status: "approval_required" });
  }
  const allowed = TRANSITIONS[current]?.includes(next) === true;
  return allowed
    ? Object.freeze({ allowed: true, status: "transitioned", current, next })
    : Object.freeze({ allowed: false, status: "invalid_transition", current, next });
}
