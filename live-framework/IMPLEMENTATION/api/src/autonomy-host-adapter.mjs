import { isAbsolute, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Load a deployment-supplied, trusted host adapter. The module path must come
 * from protected deployment configuration, never from an API request.
 */
export async function loadAutonomyHostAdapter({
  modulePath = process.env.SG_AUTONOMY_ADAPTER_MODULE,
  importModule = url => import(url)
} = {}) {
  if (modulePath == null || modulePath === "") return null;
  if (typeof modulePath !== "string" || !isAbsolute(modulePath)) {
    throw new TypeError("SG_AUTONOMY_ADAPTER_MODULE must be an absolute path to a trusted host adapter");
  }

  const loaded = await importModule(pathToFileURL(resolve(modulePath)).href);
  const candidate = loaded?.default ?? loaded;
  if (!candidate || typeof candidate !== "object" ||
      typeof candidate.interpretCommand !== "function" ||
      typeof candidate.discoverConnectors !== "function" ||
      typeof candidate.runForeground !== "function") {
    throw new TypeError("trusted host adapter must export interpretCommand, discoverConnectors and runForeground");
  }
  if ((candidate.isBackgroundWorkerReady === undefined) !==
      (candidate.enqueueBackground === undefined) ||
      (candidate.isBackgroundWorkerReady !== undefined &&
        (typeof candidate.isBackgroundWorkerReady !== "function" ||
         typeof candidate.enqueueBackground !== "function"))) {
    throw new TypeError("background execution requires both isBackgroundWorkerReady and enqueueBackground");
  }
  if (candidate.verifyApproval !== undefined && typeof candidate.verifyApproval !== "function") {
    throw new TypeError("verifyApproval must be a trusted function when provided");
  }

  return Object.freeze({
    interpretCommand: candidate.interpretCommand,
    discoverConnectors: candidate.discoverConnectors,
    runForeground: candidate.runForeground,
    ...(candidate.verifyApproval ? { verifyApproval: candidate.verifyApproval } : {}),
    ...(candidate.isBackgroundWorkerReady ? {
      isBackgroundWorkerReady: candidate.isBackgroundWorkerReady,
      enqueueBackground: candidate.enqueueBackground
    } : {})
  });
}
