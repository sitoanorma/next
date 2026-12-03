'use client';
import { useConsent } from '@sitoanorma/next';

export function Status() {
  const { ready, has, open } = useConsent();
  if (!ready) return null;
  return (
    <p>
      Statistiche {has('analytics') ? 'attive' : 'non attive'}.{' '}
      <button type="button" onClick={open}>
        Cambia
      </button>
    </p>
  );
}
