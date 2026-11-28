# Form Builder

**Live demo:** https://herusdianto.github.io/form-builder/ · **Source:** https://github.com/herusdianto/form-builder

A visual drag-and-drop form builder for popular **CSS frameworks**. Design the form once, pick a CSS framework, and export markup that uses that framework's own classes.

**CSS frameworks:** Bootstrap 5 · Tailwind CSS · Bulma · Foundation 6 · UIkit 3 · DaisyUI · Plain CSS
**Output:** standalone HTML + vanilla JS, or a component for React · Vue 3 · Angular · Svelte 5 · JSON schema

## Features

- 13 field types: text, email, password, number, phone, URL, date, textarea, select, radio group, checkbox, checkbox group, file upload
- Drag from the palette or click to add; drag to reorder; duplicate / delete (Delete key works too)
- Per-field properties: label, name, placeholder, help text, default value, required, full/half width, min/max length, min/max value, regex pattern, options
- Live preview renders the exported HTML with the real framework CSS (from CDN) in a sandboxed iframe, so the preview is exactly what you export
- Code view with per-file tabs, copy and download
- Templates (Contact, Registration), JSON import/export, and autosave to `localStorage`
- Light / Dark / System theme (`src/theme.ts`, colors as CSS variables in `src/styles.css`)
- UI in English and Bahasa Indonesia (`src/i18n.tsx`); auto-detected from the browser, switchable in the top bar
- Validation messages in the generated code can be English or Indonesian ("Messages" selector in the Code view); the preview follows the UI language

### Adding a language

1. Add the code to the `Lang` type in `src/types.ts`.
2. Add a UI dictionary to `src/i18n.tsx` typed as `Dict` (TypeScript flags any missing key) and register it in `LANGUAGES`, `LANGUAGE_NAMES` and `DICTS`.
3. Add generated-code messages to `MESSAGES` in `src/generators/messages.ts`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # compiles generated code with the real Vue/Svelte/Babel compilers
npm run build
```

## Project layout

```
src/
  fields.ts            field type definitions, templates, helpers
  state.ts             reducer, persistence, schema import
  components/          Palette, Canvas, Properties, Preview, CodeView
  generators/
    common.ts          shared validator source, rules, markup renderer + Adapter interface
    kits.ts            class maps per CSS framework
    html.ts react.ts vue.ts angular.ts svelte.ts
tests/generators.test.ts
```

## Adding a CSS framework

Add an entry to `KITS` in `src/generators/kits.ts` (class names for each element, CDN `<link>` in `head`) and add its key to the `StyleKit` type in `src/types.ts`. The tests compile every framework × CSS kit combination automatically.

## Adding a JS framework

Create `src/generators/<name>.ts`. Implement an `Adapter` (how to bind values, show errors, and toggle invalid classes), then call `renderForm()` for the markup. Register it in `src/generators/index.ts`.
