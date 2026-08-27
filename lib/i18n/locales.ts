// lib/i18n/locales.ts
// Single source of truth for how a language is labelled.
// - localeLabel(): short chip label (native script where it exists)
// - localeName():  full name for menus/dropdowns
// Both fall back gracefully for anything unlisted.

const CHIP: Record<string, string> = {
  en: "EN",
  es: "ES",
  fr: "FR",
  de: "DE",
  nl: "NL",
  pt: "PT",
  ja: "日本語",
  zh: "中文",
  ko: "한국어",
};

const NAME: Record<string, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  nl: "Nederlands",
  pt: "Português",
  ja: "日本語",
  zh: "中文",
  ko: "한국어",
};

export function localeLabel(code: string): string {
  return CHIP[code] ?? code.toUpperCase();
}

export function localeName(code: string): string {
  return NAME[code] ?? code.toUpperCase();
}
