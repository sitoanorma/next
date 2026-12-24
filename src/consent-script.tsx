'use client';
/**
 * Sostituto di next/script per gli script di terze parti: non scrive nulla nella pagina finché la categoria non è
 * concessa, poi inserisce lo script una sola volta. Revocare il consenso ricarica la pagina (comportamento del banner).
 */
import { useEffect } from 'react';
import type { Category } from '@sitoanorma/cookie-banner';
import { useConsent } from './use-consent.ts';

export interface ConsentScriptProps {
  category: Exclude<Category, 'necessary'>;
  /** Id del servizio (data-legal-service), es. "google-analytics". */
  service?: string;
  /** Script esterno. */
  src?: string;
  /** Codice inline, in alternativa a src. */
  children?: string;
  /** Identifica lo script per non inserirlo due volte; predefinito src o service. */
  id?: string;
  type?: 'module' | 'text/javascript';
  async?: boolean;
  defer?: boolean;
  nonce?: string;
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** Altri attributi dello script (es. data-domain). */
  attributes?: Record<string, string>;
  onLoad?: () => void;
  onError?: () => void;
}

const inserted = new Set<string>();

/** Crea l'elemento <script> da inserire; separata per i test. */
export function createScript(doc: Document, p: ConsentScriptProps): HTMLScriptElement {
  const s = doc.createElement('script');
  if (p.type) s.type = p.type;
  if (p.nonce) s.nonce = p.nonce;
  if (p.crossOrigin) s.crossOrigin = p.crossOrigin;
  s.setAttribute('data-legal-category', p.category);
  if (p.service) s.setAttribute('data-legal-service', p.service);
  for (const [k, v] of Object.entries(p.attributes ?? {})) s.setAttribute(k, v);
  s.setAttribute('data-legal-activated', '');
  if (p.src) {
    s.async = p.async ?? true;
    if (p.defer) s.defer = true;
    s.src = p.src;
  } else if (p.children) s.text = p.children;
  return s;
}

export function ConsentScript(props: ConsentScriptProps): null {
  const { has } = useConsent();
  const allowed = has(props.category);
  const key = props.id ?? props.src ?? props.service ?? props.children ?? '';
  useEffect(() => {
    if (!allowed || inserted.has(key)) return;
    inserted.add(key);
    const s = createScript(document, props);
    if (props.onLoad) s.addEventListener('load', props.onLoad);
    if (props.onError) s.addEventListener('error', props.onError);
    document.body.appendChild(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed, key]);
  return null;
}
