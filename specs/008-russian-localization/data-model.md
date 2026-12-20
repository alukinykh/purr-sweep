# Data Model: Russian Localization

**Feature**: `008-russian-localization` | **Date**: 2026-12-20

## `i18n` Module (`src/i18n.js`)

- `SUPPORTED_LANGS`: `['ru', 'en']`
- `STORAGE_KEY`: `'purr_sweep_lang'`
- `STRINGS`: `{ ru: Record<string, string | Function>, en: Record<string, string | Function> }`
- Public API:
  - `getLang(): 'ru' | 'en'`
  - `setLang(lang: 'ru' | 'en'): 'ru' | 'en'`
  - `t(key: string, params?: Record<string, string | number>): string`
