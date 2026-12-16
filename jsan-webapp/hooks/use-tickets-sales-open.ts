'use client';

import { useEffect, useState } from 'react';

/** null = chargement ; fermé (false) si l’API échoue : on n’affiche « ouvert » que si la base le confirme. */
export function useTicketsSalesOpen(): boolean | null {
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/tickets-sales/status', { cache: 'no-store' })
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

export function useTicketsSalesStatus(): { open: boolean | null; message: string } {
  const [open, setOpen] = useState<boolean | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    fetch('/api/tickets-sales/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { open: false, message: '' }))
      .then((data: { open?: boolean; message?: string }) => {
        if (cancelled) return;
        setOpen(data.open === true);
        setMessage((data.message ?? '').trim());
      })
      .catch(() => {
        if (!cancelled) {
          setOpen(false);
          setMessage('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { open, message };
}
