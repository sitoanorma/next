'use client';
/**
 * Video o mappa che si carica solo dopo il consenso: wrapper di <sa-embed> (@sitoanorma/embed, da installare a parte).
 * L'elemento è scritto come HTML in un contenitore con display: contents, così React non gli assegna proprietà.
 * Il CSS si importa una volta nel layout: import '@sitoanorma/embed/css'.
 */
import { useEffect } from 'react';
import { escapeHtml } from './company-data.ts';

export interface EmbedProps {
  provider: 'youtube' | 'vimeo' | 'maps' | 'generic';
  videoId?: string;
  src?: string;
  /** Ricerca per Google Maps. */
  q?: string;
  title: string;
  category?: 'preferences' | 'analytics' | 'marketing';
  poster?: string;
  /** Proporzioni, es. "16/9". */
  aspect?: string;
  start?: number;
  lang?: string;
  className?: string;
}

/** Markup di <sa-embed>; separato per i test e per il rendering lato server. */
export function embedHtml(p: EmbedProps): string {
  const attrs: [string, string | number | undefined][] = [
    ['provider', p.provider],
    ['video-id', p.videoId],
    ['src', p.src],
    ['q', p.q],
    ['title', p.title],
    ['category', p.category],
    ['poster', p.poster],
    ['aspect', p.aspect],
    ['start', p.start],
    ['lang', p.lang],
    ['class', p.className],
  ];
  const s = attrs
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => ` ${k}="${escapeHtml(String(v))}"`)
    .join('');
  return `<sa-embed${s}></sa-embed>`;
}

export function Embed(props: EmbedProps) {
  useEffect(() => {
    void import('@sitoanorma/embed');
  }, []);
  return <div style={{ display: 'contents' }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: embedHtml(props) }} />;
}
