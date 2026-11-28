import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_STORAGE_KEY,
  isThemePreference,
  resolveTheme,
  readThemePreference,
  writeThemePreference
} from "./theme-controller.js";

test("system preference follows the operating-system colour scheme", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
});

test("explicit preferences override the operating-system colour scheme", () => {
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("light", true), "light");
});

test("only the three supported preferences are accepted", () => {
  assert.equal(isThemePreference("system"), true);
  assert.equal(isThemePreference("dark"), true);
  assert.equal(isThemePreference("light"), true);
  assert.equal(isThemePreference("sepia"), false);
});

test("preference is persisted and read from storage", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  assert.equal(writeThemePreference("system", storage), true);
  assert.equal(values.get(THEME_STORAGE_KEY), "system");
  assert.equal(readThemePreference(storage), "system");
});

test("invalid or inaccessible storage safely falls back to system", () => {
  assert.equal(readThemePreference({ getItem: () => "sepia" }), "system");
  assert.equal(readThemePreference({ getItem: () => { throw new Error("blocked"); } }), "system");
  assert.equal(writeThemePreference("sepia", { setItem() {} }), false);
});
