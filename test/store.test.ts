import { test } from 'node:test';
import assert from 'node:assert/strict';
import { consentValue, createConsentStore } from '../src/store.ts';
import { headScript, safeJson } from '../src/head.ts';

const state = (analytics: boolean) => ({
  v: '0.1',
  id: 'x',
  at: '2026-12-01T00:00:00Z',
  policy: '1',
  categories: { necessary: true, preferences: false, analytics, marketing: false },
});

test('store: legal:ready e legal:consent aggiornano lo stato e avvisano', () => {
  const t = new EventTarget();
  const s = createConsentStore(t, () => undefined);
  let calls = 0;
  const off = s.subscribe(() => calls++);
  assert.deepEqual(s.getSnapshot(), { ready: false, state: null });
  t.dispatchEvent(new CustomEvent('legal:ready', { detail: null }));
  assert.deepEqual(s.getSnapshot(), { ready: true, state: null });
  const first = s.getSnapshot();
  assert.equal(s.getSnapshot(), first, 'stesso oggetto se nulla cambia');
  t.dispatchEvent(new CustomEvent('legal:consent', { detail: state(true) }));
  assert.equal(s.getSnapshot().state?.categories.analytics, true);
  assert.equal(calls, 2);
  off();
  t.dispatchEvent(new CustomEvent('legal:consent', { detail: state(false) }));
  assert.equal(calls, 2);
  assert.deepEqual(s.getServerSnapshot(), { ready: false, state: null });
});

test('store: banner già avviato prima dell\'ascolto', () => {
  const api = { get: () => state(true) } as unknown as NonNullable<Window['legalConsent']>;
  const s = createConsentStore(new EventTarget(), () => api);
  assert.equal(s.getSnapshot().ready, true);
  assert.equal(s.getSnapshot().state?.categories.analytics, true);
});

test('consentValue: has() falso prima della scelta, open e set chiamano l\'API', () => {
  const calls: unknown[] = [];
  const api = { open: () => calls.push('open'), set: (c: unknown) => calls.push(c) } as unknown as NonNullable<Window['legalConsent']>;
  const none = consentValue({ ready: true, state: null }, () => api);
  assert.equal(none.has('necessary'), false);
  assert.equal(none.categories.necessary, true);
  const v = consentValue({ ready: true, state: state(true) }, () => api);
  assert.equal(v.has('analytics'), true);
  assert.equal(v.has('marketing'), false);
  v.open();
  v.set({ marketing: true });
  assert.deepEqual(calls, ['open', { marketing: true }]);
  // senza banner non lancia errori
  consentValue({ ready: false, state: null }, () => undefined).open();
});

test('headScript e safeJson', () => {
  const js = headScript({ policyVersion: '1', onConsent: () => {} }, true);
  assert.match(js, /^window\.legalConsentConfig=\{"policyVersion":"1","googleConsentMode":true\};window\.dataLayer/);
  assert.match(js, /gtag\("consent","default"/);
  assert.equal(headScript({}), 'window.legalConsentConfig={};');
  assert.doesNotMatch(safeJson('</script>'), /</);
  assert.equal(JSON.parse(safeJson('</script>')), '</script>');
});
