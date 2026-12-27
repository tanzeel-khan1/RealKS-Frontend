import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { createInstance } from 'i18next';

const src = new URL('../src/', import.meta.url);
const read = path => readFileSync(new URL(path, src), 'utf8');
const catalog = lang => JSON.parse(read('i18n/locales/' + lang + '/translation.json'));
const en = catalog('en');
const ar = catalog('ar');

test('English and Arabic have matching sections and no empty translations', () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ar).sort());
  for (const section of Object.keys(en)) {
    assert.deepEqual(Object.keys(en[section]).sort(), Object.keys(ar[section]).sort(), section);
    for (const key of Object.keys(en[section])) {
      for (const language of [en, ar]) {
        assert.ok(language[section][key].trim(), section + '.' + key);
      }
    }
  }
});

test('static UI translation keys resolve without English fallback', async () => {
  const instance = createInstance();
  await instance.init({ lng: 'ar', fallbackLng: false, resources: { ar: { translation: ar } } });
  for (const file of readdirSync(src, { recursive: true })) {
    if (!file.endsWith('.jsx')) continue;
    const source = read(file.replaceAll('\\', '/'));
    for (const [, key] of source.matchAll(/(?:\b(?:t|tr)\(\s*|i18nKey=)['"]([\w.]+\.[\w]+)['"](?!\s*\+)/g)) {
      assert.ok(instance.exists(key), file + ' ' + key);
    }
  }
});

test('each onboarding step has a translated heading and body', () => {
  for (let i = 0; i < 4; i++) {
    assert.ok(ar.welcome['heading' + i]);
    assert.ok(ar.welcome['body' + i]);
  }
});

test('property and pipeline option values retain their English identifiers', () => {
  const labels = {
    Available: 'متاح', Reserved: 'محجوز', Sold: 'مباع', Rented: 'مؤجر',
    New: 'جديد', Contacted: 'تم التواصل', Viewing: 'معاينة',
    Negotiating: 'تفاوض', Closed: 'مغلق', Lost: 'ملغي',
  };
  for (const [id, label] of Object.entries(labels)) {
    assert.equal(en.options[id], id);
    assert.equal(ar.options[id], label);
  }
});
