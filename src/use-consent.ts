'use client';
/** Hook client: stato del consenso aggiornato a ogni scelta. */
import { useMemo, useSyncExternalStore } from 'react';
import type { LegalConsentApi } from '@sitoanorma/cookie-banner';
import { consentValue, createConsentStore, type ConsentStore, type ConsentValue } from './store.ts';

const api = (): LegalConsentApi | undefined => (typeof window === 'undefined' ? undefined : window.legalConsent);

let store: ConsentStore | null = null;
const getStore = (): ConsentStore | null => {
  if (!store && typeof document !== 'undefined') store = createConsentStore(document, api);
  return store;
};
// Ascolta da subito, prima che il banner emetta legal:ready.
getStore();

const noop = () => () => {};
const server = { ready: false, state: null };

/** { ready, state, categories, has(cat), open(), set() } dagli eventi legal:ready e legal:consent. */
export function useConsent(): ConsentValue {
  const s = getStore();
  const snap = useSyncExternalStore(s ? s.subscribe : noop, s ? s.getSnapshot : () => server, () => server);
  return useMemo(() => consentValue(snap, api), [snap]);
}
