import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../../../aif-runtime.html", import.meta.url), "utf8");

test("autonomous task console accepts one natural-language command without asking the user to classify risk", () => {
  const form = html.match(/<form id="job-form">([\s\S]*?)<\/form>/)?.[1] ?? "";
  assert.match(form, /textarea name="objective"/);
  assert.doesNotMatch(form, /select name="risk"|name="capabilities"/);
  assert.match(form, /Execute command/);
  assert.match(html, /api\.submitAifCommand\(form\.objective, undefined, pendingCommandIdempotencyKey\)/);
  assert.doesNotMatch(html, /api\.createAifJob\(/);\n  assert.match(html, /pendingCommandText !== form\.objective/);
});

test("console explains automatic capability discovery and foreground/background routing", () => {
  assert.match(html, /discovers authorised capabilities/);
  assert.match(html, /foreground execution or a verified persistent background worker/);
  assert.match(html, /appropriate approval/);
});
