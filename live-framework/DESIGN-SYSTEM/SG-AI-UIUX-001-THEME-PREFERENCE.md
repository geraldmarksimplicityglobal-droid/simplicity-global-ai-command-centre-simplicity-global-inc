# SG-AI-UIUX-001 — Black and White Theme Preference

**Default preference:** `system`  
**Supported preferences:** `system`, `dark`, `light`

## Behaviour

- `system` resolves to dark when the operating system requests dark appearance, otherwise light.
- `dark` selects the black/dark palette.
- `light` selects the white/light palette.
- The header appearance control cycles System → Black / Dark → White / Light → System.
- The selected preference is stored under `sg_theme_preference` in browser local storage.
- When System is selected, changes to the operating-system colour preference are applied without a page reload.
- If browser storage is unavailable or blocked, the interface still follows System and remains usable; the preference simply cannot be persisted.

## Palette

| Token | Dark | Light |
|---|---|---|
| Background | `#0d1219` | `#ffffff` |
| Panel | `#151d28` | `#f7f7f7` |
| Secondary panel | `#1b2633` | `#eeeeee` |
| Border | `#2a3747` | `#d9d9d9` |
| Text | `#eaf0f6` | `#171717` |

The interface remains monochrome-first. Existing status colours remain semantic indicators, not decorative theme accents.

## Files

- `theme-controller.js` — preference resolution, persistence, OS change listener, and header toggle.
- `theme-controller.test.mjs` — unit coverage for preference resolution, persistence, cycling, and storage failure.
- `../index.html` — dashboard palette overrides and appearance control.

## Verification

Run the focused tests from the repository root:

```bash
node --experimental-default-type=module --test live-framework/DESIGN-SYSTEM/theme-controller.test.mjs
```

No production deployment is performed by this change.
