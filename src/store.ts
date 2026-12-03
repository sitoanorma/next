/** Stato del consenso letto dagli eventi legal:ready e legal:consent. Senza React, testabile con un EventTarget. */
import type { Categories, Category, ConsentState, LegalConsentApi } from '@sitoanorma/cookie-banner';

export interface ConsentSnapshot {
  /** true dopo legal:ready (o se il banner era già avviato). */
  ready: boolean;
  /** Scelta valida, o null se non c'è ancora. */
  state: ConsentState | null;
}

export interface ConsentStore {
  subscribe(listener: () => void): () => void;
  getSnapshot(): ConsentSnapshot;
  getServerSnapshot(): ConsentSnapshot;
}

const SERVER: ConsentSnapshot = Object.freeze({ ready: false, state: null });

export function createConsentStore(target: EventTarget, api: () => LegalConsentApi | undefined): ConsentStore {
  let snap: ConsentSnapshot = SERVER;
  let heard = false;
  const listeners = new Set<() => void>();
  const update = (state: ConsentState | null) => {
    heard = true;
    snap = { ready: true, state };
    for (const l of listeners) l();
  };
  const onEvent = (e: Event) => update(((e as CustomEvent<ConsentState | null>).detail ?? null) as ConsentState | null);
  target.addEventListener('legal:ready', onEvent);
  target.addEventListener('legal:consent', onEvent);

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot() {
      // Banner avviato prima che questo modulo ascoltasse: legge lo stato una volta.
      if (!heard) {
        const a = api();
        if (a) {
          heard = true;
          snap = { ready: true, state: a.get() };
        }
      }
      return snap;
    },
    getServerSnapshot: () => SERVER,
  };
}

export interface ConsentValue {
  ready: boolean;
  state: ConsentState | null;
  /** Categorie concesse; tutte false (tranne necessary) prima della scelta. */
  categories: Categories;
  /** true solo se c'è una scelta valida e la categoria è concessa. */
  has(category: Category): boolean;
  /** Apre le preferenze del banner. */
  open(): void;
  /** Salva una scelta (le categorie non indicate restano come sono). */
  set(categories: Partial<Categories>): void;
}

const NONE: Categories = Object.freeze({ necessary: true, preferences: false, analytics: false, marketing: false });

export function consentValue(snap: ConsentSnapshot, api: () => LegalConsentApi | undefined): ConsentValue {
  const categories = snap.state?.categories ?? NONE;
  return {
    ready: snap.ready,
    state: snap.state,
    categories,
    has: (c) => !!snap.state && categories[c] === true,
    open: () => api()?.open(),
    set: (c) => {
      api()?.set(c);
    },
  };
}
