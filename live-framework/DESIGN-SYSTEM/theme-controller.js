export const THEME_STORAGE_KEY = "sg_theme_preference";
export const THEME_PREFERENCES = Object.freeze(["system", "dark", "light"]);

export function isThemePreference(value) {
  return THEME_PREFERENCES.includes(value);
}

export function resolveTheme(preference, systemPrefersDark = false) {
  if (preference === "dark" || preference === "light") return preference;
  return systemPrefersDark ? "dark" : "light";
}

export function readThemePreference(storage) {
  try {
    const saved = storage?.getItem(THEME_STORAGE_KEY);
    return isThemePreference(saved) ? saved : "system";
  } catch {
    return "system";
  }
}

export function writeThemePreference(preference, storage) {
  if (!isThemePreference(preference) || !storage) return false;
  try {
    storage.setItem(THEME_STORAGE_KEY, preference);
    return true;
  } catch {
    return false;
  }
}

export function initThemeController({
  documentRef = document,
  windowRef = window,
  storage
} = {}) {
  let safeStorage = storage;
  if (safeStorage === undefined) {
    try { safeStorage = windowRef.localStorage; } catch { safeStorage = null; }
  }
  const root = documentRef.documentElement;
  const toggle = documentRef.getElementById("themeToggle");
  const themeColor = documentRef.querySelector('meta[name="theme-color"]');
  const media = windowRef.matchMedia?.("(prefers-color-scheme: dark)");
  let preference = readThemePreference(safeStorage);

  const apply = () => {
    const resolved = resolveTheme(preference, media?.matches === true);
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
    if (themeColor) themeColor.setAttribute("content", resolved === "dark" ? "#090909" : "#ffffff");
    if (toggle) {
      const label = preference === "system" ? "System" : preference === "dark" ? "Black / Dark" : "White / Light";
      toggle.textContent = "◐ " + label;
      toggle.setAttribute("aria-label", "Appearance preference: " + label);
      toggle.title = "Change appearance (currently " + label + ")";
    }
    return resolved;
  };

  if (toggle) {
    toggle.addEventListener("click", () => {
      const next = { system: "dark", dark: "light", light: "system" };
      preference = next[preference] || "system";
      writeThemePreference(preference, safeStorage);
      apply();
    });
  }

  media?.addEventListener?.("change", () => {
    if (preference === "system") apply();
  });

  apply();
  return {
    getPreference: () => preference,
    getResolvedTheme: () => resolveTheme(preference, media?.matches === true),
    setPreference: (next) => {
      if (!isThemePreference(next)) return false;
      preference = next;
      writeThemePreference(preference, safeStorage);
      apply();
      return true;
    }
  };
}

if (typeof document !== "undefined" && typeof window !== "undefined") {
  initThemeController();
}
