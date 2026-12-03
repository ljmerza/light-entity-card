# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Light Entity Card is a custom Home Assistant Lovelace card for controlling lights, switches, and group entities. Built with Lit 3 + TypeScript and distributed via HACS.

## Build & Development Commands

```bash
npm run build      # Production build (Rollup → dist/light-entity-card.js, minified)
npm run watch      # Rebuild on change, with source maps
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint on src/
npm run format     # Prettier on src/
npm run check      # typecheck + lint + build (what CI runs)
```

No test framework is configured. `dist/light-entity-card.js` is committed; rebuild and commit it with any source change (CI fails if it is stale).

## Architecture

A single ES-module bundle built with Rollup 4 + @rollup/plugin-typescript, with Lit bundled in.

**Key source files:**
- `src/light-entity-card.ts` — `LightEntityCard` (entry; registers the element and the `window.customCards` entry, guarded against double loading). Also holds the visual editor as `static getConfigForm()`.
- `src/defaults.ts` — Typed config (`LightEntityCardConfig`) and default values for every option
- `src/styles.ts` — Lit CSS
- `src/entity-name.ts` — Header name via `hass.formatEntityName` (HA 2026.4+) with a friendly_name fallback
- `src/types.ts` / `src/lovelace.ts` — Minimal HA types from the shared frontend template

**Key patterns:**
- Only HA elements on the allowed list are used: ha-card, ha-switch, ha-slider, ha-icon, state-badge, ha-hs-color-picker. The effects list is a native `<select>`; no `mwc-*`, `ha-formfield` or `ha-select`.
- `ha-hs-color-picker` is lazy-loaded by HA, so the card opens a hidden more-info dialog once per page to load it (`ignore_popup_card` keeps Browser Mod from intercepting it)
- Feature controls (brightness, color_temp, color_picker, effects, etc.) are conditionally rendered based on entity capabilities and card config; `getCardSize()` reuses those render helpers to size the card
- The `hass` property is set by Home Assistant and provides entity state access

## Code Style

- ESLint 10 flat config (`eslint.config.mjs`): @eslint/js + typescript-eslint + eslint-plugin-lit recommended
- Prettier: single quotes, trailing commas (all), 100 char width

## Deployment

GitHub Actions: `ci.yaml` runs typecheck, lint, build and checks the committed dist on push/PR. `release.yaml` builds on a version tag (must match package.json `version`) and creates a GitHub Release with the built JS. HACS validation runs on every push/PR.
