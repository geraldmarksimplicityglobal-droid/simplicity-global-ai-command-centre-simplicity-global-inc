import test from "node:test";
import assert from "node:assert/strict";
import { loadAutonomyHostAdapter } from "../src/autonomy-host-adapter.mjs";

test("does not load a host adapter when no module path is configured", async () => {
  assert.equal(await loadAutonomyHostAdapter({ modulePath: "" }), null);
});

test("requires an absolute trusted adapter module path", async () => {
  await assert.rejects(
    loadAutonomyHostAdapter({ modulePath: "./adapter.mjs" }),
    /absolute path/
  );
});

test("requires the core host adapter exports", async () => {
  await assert.rejects(
    loadAutonomyHostAdapter({
      modulePath: "/opt/sg/adapter.mjs",
      importModule: async () => ({ interpretCommand: async () => ({}) })
    }),
    /discoverConnectors and runForeground/
  );
});

test("loads and freezes the trusted host adapter exports", async () => {
  const interpretCommand = async () => ({});
  const discoverConnectors = async () => [];
  const runForeground = async () => ({ summary: "ok" });
  const adapter = await loadAutonomyHostAdapter({
    modulePath: "/opt/sg/adapter.mjs",
    importModule: async url => {
      assert.equal(url, "file:///opt/sg/adapter.mjs");
      return { default: { interpretCommand, discoverConnectors, runForeground } };
    }
  });
  assert.equal(adapter.interpretCommand, interpretCommand);
  assert.equal(adapter.discoverConnectors, discoverConnectors);
  assert.equal(adapter.runForeground, runForeground);
  assert.equal(Object.isFrozen(adapter), true);
});
