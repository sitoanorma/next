import { fileURLToPath } from 'node:url';

/** Radice di Turbopack: la cartella che contiene anche il banner collegato con file:. */
export default {
  turbopack: { root: fileURLToPath(new URL('../../../..', import.meta.url)) },
};
