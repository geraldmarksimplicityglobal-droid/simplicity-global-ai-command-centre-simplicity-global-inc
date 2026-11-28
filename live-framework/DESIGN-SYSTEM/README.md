# Design System

## Appearance

The live framework uses the SG-AI-UIUX-001 black-and-white appearance system. The default preference is `system`, which follows the operating system's light/dark preference. Users can manually choose `dark` or `light`; their preference is stored in browser local storage.

Implementation: [theme-controller.js](./theme-controller.js)  
Tests: [theme-controller.test.mjs](./theme-controller.test.mjs)  
Specification: [SG-AI-UIUX-001-THEME-PREFERENCE.md](./SG-AI-UIUX-001-THEME-PREFERENCE.md)

Run the focused tests from the repository root:

```bash
node --experimental-default-type=module --test live-framework/DESIGN-SYSTEM/theme-controller.test.mjs
```
