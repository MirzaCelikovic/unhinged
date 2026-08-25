// Trust tests for the i18n locale resource files (key parity, plural completeness,
// placeholder integrity). Run via `npm test` (node + tsc, no external test runner).

import assert from 'node:assert/strict';
import en from './locales/en.json';
import de from './locales/de.json';

type Locale = Record<string, string>;

const locales: Record<string, Locale> = { en, de };
const localeNames = Object.keys(locales);

const PLURAL_SUFFIXES = ['zero', 'one', 'two', 'few', 'many', 'other'];
const PLURAL_SUFFIX_RE = new RegExp(`_(${PLURAL_SUFFIXES.join('|')})$`);

const baseKey = (key: string) => key.replace(PLURAL_SUFFIX_RE, '');
const isPluralForm = (key: string) => PLURAL_SUFFIX_RE.test(key);

// Base keys that appear with a plural-category suffix in at least one locale.
const pluralBaseKeys = new Set<string>();
for (const locale of localeNames) {
  for (const key of Object.keys(locales[locale])) {
    if (isPluralForm(key)) pluralBaseKeys.add(baseKey(key));
  }
}

const nonPluralKeys = (locale: Locale) =>
  new Set(Object.keys(locale).filter((key) => !pluralBaseKeys.has(baseKey(key))));

const placeholdersIn = (value: string) => {
  const matches = value.match(/\{\{\s*[a-zA-Z0-9_]+\s*\}\}|<[a-zA-Z][a-zA-Z0-9]*>|<\/[a-zA-Z][a-zA-Z0-9]*>/g) ?? [];
  return new Set(matches.map((m) => m.replace(/\s+/g, '')));
};

// Union of placeholders across every form (plural categories, or the single
// non-plural value) a base key has within one locale.
const placeholdersForBase = (locale: Locale, base: string): Set<string> => {
  const tokens = new Set<string>();
  if (base in locale) {
    for (const t of placeholdersIn(locale[base])) tokens.add(t);
  }
  for (const suffix of PLURAL_SUFFIXES) {
    const key = `${base}_${suffix}`;
    if (key in locale) {
      for (const t of placeholdersIn(locale[key])) tokens.add(t);
    }
  }
  return tokens;
};

type Case = { name: string; fn: () => void };
const cases: Case[] = [];
const test = (name: string, fn: () => void) => cases.push({ name, fn });

// --- (a) key parity: every locale has the identical set of non-plural keys ---

test('every locale has a non-empty set of non-plural keys', () => {
  for (const locale of localeNames) {
    assert.ok(nonPluralKeys(locales[locale]).size > 0, `${locale} has no non-plural keys`);
  }
});

test('non-plural key sets are identical across all locales', () => {
  const [first, ...rest] = localeNames;
  const reference = nonPluralKeys(locales[first]);
  for (const locale of rest) {
    const keys = nonPluralKeys(locales[locale]);
    const missing = [...reference].filter((k) => !keys.has(k));
    const extra = [...keys].filter((k) => !reference.has(k));
    assert.deepEqual(missing, [], `${locale} is missing keys present in ${first}: ${missing.join(', ')}`);
    assert.deepEqual(extra, [], `${locale} has extra keys not present in ${first}: ${extra.join(', ')}`);
  }
});

// --- (b) plural completeness: each locale carries exactly its own CLDR categories ---

test('each locale carries exactly its own CLDR plural categories for every pluralized key', () => {
  for (const locale of localeNames) {
    const expectedCategories = new Set<string>(
      new Intl.PluralRules(locale).resolvedOptions().pluralCategories
    );
    for (const base of pluralBaseKeys) {
      const actualCategories = new Set<string>(
        PLURAL_SUFFIXES.filter((suffix) => `${base}_${suffix}` in locales[locale])
      );
      const missing = [...expectedCategories].filter((c) => !actualCategories.has(c));
      const extra = [...actualCategories].filter((c) => !expectedCategories.has(c));
      assert.deepEqual(
        missing,
        [],
        `${locale}/${base} is missing plural categories required by CLDR: ${missing.join(', ')}`
      );
      assert.deepEqual(
        extra,
        [],
        `${locale}/${base} has plural categories not required by CLDR for ${locale}: ${extra.join(', ')}`
      );
    }
  }
});

// --- (c) placeholder integrity: tokens match across locales, per base key ---

test('placeholders/tags are identical across all locales for every base key', () => {
  const allBaseKeys = new Set<string>();
  for (const locale of localeNames) {
    for (const key of nonPluralKeys(locales[locale])) allBaseKeys.add(key);
  }
  for (const base of pluralBaseKeys) allBaseKeys.add(base);

  const [first, ...rest] = localeNames;
  for (const base of allBaseKeys) {
    const reference = placeholdersForBase(locales[first], base);
    for (const locale of rest) {
      const tokens = placeholdersForBase(locales[locale], base);
      const missing = [...reference].filter((t) => !tokens.has(t));
      const extra = [...tokens].filter((t) => !reference.has(t));
      assert.deepEqual(
        missing,
        [],
        `${locale}/${base} is missing placeholders present in ${first}: ${missing.join(', ')}`
      );
      assert.deepEqual(
        extra,
        [],
        `${locale}/${base} has placeholders not present in ${first}: ${extra.join(', ')}`
      );
    }
  }
});

// --- extra: no empty or non-string values ---

test('no empty or non-string values in any locale', () => {
  for (const locale of localeNames) {
    for (const [key, value] of Object.entries(locales[locale])) {
      assert.equal(typeof value, 'string', `${locale}/${key} is not a string`);
      assert.ok(value.length > 0, `${locale}/${key} is empty`);
    }
  }
});

// --- runner -------------------------------------------------------------------

(() => {
  let failed = 0;
  for (const c of cases) {
    try {
      c.fn();
      console.log(`  ✓ ${c.name}`);
    } catch (err) {
      failed++;
      console.error(`  ✗ ${c.name}`);
      console.error(err instanceof Error ? err.message : err);
    }
  }
  const total = cases.length;
  console.log(`\n${total - failed}/${total} passed`);
  if (failed > 0) process.exit(1);
})();
