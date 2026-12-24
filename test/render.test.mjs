// Render lato server dei componenti compilati (dist): eseguire dopo la build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CompanyInfo, ConsentScript, CookiePreferencesLink, Embed, SitoanormaConsent, useConsent } from '../dist/index.js';

test('SitoanormaConsent: script inline con nonce, config e default di Consent Mode', () => {
  const html = renderToStaticMarkup(h(SitoanormaConsent, { config: { policyVersion: '2026-12-01' }, consentMode: true, nonce: 'abc' }));
  assert.match(html, /^<script id="sitoanorma-consent" nonce="abc">window\.legalConsentConfig=\{"policyVersion":"2026-12-01","googleConsentMode":true\};window\.dataLayer=/);
  assert.match(html, /gtag\("consent","default"/);
  assert.match(html, /<\/script>$/);
});

test('ConsentScript non scrive nulla lato server', () => {
  assert.equal(renderToStaticMarkup(h(ConsentScript, { category: 'analytics', src: 'https://example.com/a.js' })), '');
});

test('CookiePreferencesLink', () => {
  assert.equal(renderToStaticMarkup(h(CookiePreferencesLink, { className: 'x' })), '<button type="button" data-legal-action="reopen" class="x">Preferenze cookie</button>');
  assert.equal(renderToStaticMarkup(h(CookiePreferencesLink, null, 'Cookie')), '<button type="button" data-legal-action="reopen">Cookie</button>');
});

test('CompanyInfo', () => {
  const html = renderToStaticMarkup(h(CompanyInfo, { name: 'Rossi', legalForm: 'S.r.l.', vat: '01234567890', pec: 'r@pec.it', as: 'address' }));
  assert.equal(
    html,
    '<address data-legal="company-info"><span data-legal-field="name">Rossi</span> <span data-legal-field="legal-form">S.r.l.</span> · P.IVA <span data-legal-field="vat">01234567890</span> · PEC <span data-legal-field="pec"><a href="mailto:r@pec.it">r@pec.it</a></span></address>',
  );
});

test('Embed: markup di sa-embed con escape', () => {
  const html = renderToStaticMarkup(h(Embed, { provider: 'youtube', videoId: 'dQw4w9WgXcQ', title: 'Il "video"', category: 'marketing' }));
  assert.equal(html, '<div style="display:contents"><sa-embed provider="youtube" video-id="dQw4w9WgXcQ" title="Il &quot;video&quot;" category="marketing"></sa-embed></div>');
});

test('Embed: le mappe chiedono preferences, il servizio dei contenuti generic è dichiarato', () => {
  const maps = renderToStaticMarkup(h(Embed, { provider: 'maps', q: 'Lodi', title: 'Sede' }));
  assert.match(maps, /<sa-embed provider="maps" q="Lodi" title="Sede" category="preferences">/);
  const generic = renderToStaticMarkup(h(Embed, { provider: 'generic', src: 'https://x.example/', title: 'X', service: 'prenotazioni' }));
  assert.match(generic, /data-legal-service="prenotazioni"/);
});

test('useConsent lato server: non pronto, niente concesso', () => {
  let v;
  const C = () => {
    v = useConsent();
    return null;
  };
  renderToStaticMarkup(h(C));
  assert.equal(v.ready, false);
  assert.equal(v.has('analytics'), false);
});

test('le direttive use client restano nei file compilati', () => {
  for (const f of ['use-consent.js', 'consent-script.js', 'embed.js', 'loader.js']) {
    const src = readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
    assert.match(src, /^['"]use client['"];/, f);
  }
  for (const f of ['index.js', 'consent.js', 'company.js', 'preferences-link.js']) {
    assert.doesNotMatch(readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8'), /^['"]use client['"];/m, f);
  }
});

test('ConsentScript: lo script inserito porta gli attributi dello standard', async () => {
  const { createScript } = await import('../dist/consent-script.js');
  const attrs = {};
  createScript({ createElement: () => ({ setAttribute: (k, v) => { attrs[k] = v; } }) }, { category: 'analytics', service: 'plausible', src: 'https://plausible.io/js/script.js', attributes: { 'data-domain': 'esempio.it' } });
  assert.deepEqual(attrs, { 'data-legal-category': 'analytics', 'data-legal-service': 'plausible', 'data-domain': 'esempio.it', 'data-legal-activated': '' });
});
