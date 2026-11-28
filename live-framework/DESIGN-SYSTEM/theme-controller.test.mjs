import test from "node:test";
import assert from "node:assert/strict";
import {
  THEME_STORAGE_KEY,
  isThemePreference,
  resolveTheme,
  readThemePreference,
  writeThemePreference,
  initThemeController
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

test("controller applies system mode and cycles through dark, light, and system", () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const handlers = {};
  const toggle = { addEventListener: (event, fn) => { handlers[event] = fn; }, setAttribute() {}, textContent: "", title: "" };
  const root = { dataset: {}, style: {} };
  const meta = { setAttribute() {} };
  const media = { matches: true, addEventListener: (event, fn) => { handlers.media = fn; } };
  const documentRef = { documentElement: root, getElementById: () => toggle, querySelector: () => meta };
  const windowRef = { localStorage: storage, matchMedia: () => media };
  const controller = initThemeController({ documentRef, windowRef });
  assert.equal(controller.getPreference(), "system");
  assert.equal(root.dataset.theme, "dark");
  handlers.click();
  assert.equal(controller.getPreference(), "dark");
  assert.equal(root.dataset.theme, "dark");
  handlers.click();
  assert.equal(controller.getPreference(), "light");
  assert.equal(root.dataset.theme, "light");
  handlers.click();
  assert.equal(controller.getPreference(), "system");
  assert.equal(root.dataset.theme, "dark");
  media.matches = false;
  handlers.media();
  assert.equal(root.dataset.theme, "light");
});

test("controller tolerates local storage being unavailable", () => {
  const root = { dataset: {}, style: {} };
  const documentRef = { documentElement: root, getElementById: () => null, querySelector: () => null };
  const windowRef = { get localStorage() { throw new Error("blocked"); }, matchMedia: () => ({ matches: false }) };
  const controller = initThemeController({ documentRef, windowRef });
  assert.equal(controller.getPreference(), "system");
  assert.equal(root.dataset.theme, "light");
  assert.equal(controller.setPreference("dark"), true);
  assert.equal(root.dataset.theme, "dark");
  assert.equal(controller.setPreference("sepia"), false);
});
