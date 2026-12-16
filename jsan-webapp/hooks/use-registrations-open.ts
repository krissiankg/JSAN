'use client';

import { useEffect, useState } from 'react';

/** null = chargement en cours ; fermé (false) si l’API échoue : on n’affiche « ouvert » que si la base le confirme. */
export function useRegistrationsOpen(): boolean | null {
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/registrations/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { open: false }))
      .then((data: { open?: boolean }) => {
        if (!cancelled) setOpen(data.open === true);
      })
      .catch(() => {
        if (!cancelled) setOpen(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return open;
}
