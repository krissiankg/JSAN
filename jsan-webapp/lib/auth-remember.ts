/** Préférence « Se souvenir de moi » (login). */

const PREF_KEY = 'jsan_remember_me';
const EMAIL_KEY = 'jsan_remembered_email';

/** Aligné sur le défaut @supabase/ssr (~400 jours). */
export const AUTH_COOKIE_MAX_AGE = 400 * 24 * 60 * 60;

/** Par défaut true = comportement actuel (session persistante). */
export function getRememberMePreference(): boolean {
  if (typeof window === 'undefined') return true;
  const value = window.localStorage.getItem(PREF_KEY);
  if (value === null) return true;
  return value === '1';
}

export function setRememberMePreference(remember: boolean): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(PREF_KEY, remember ? '1' : '0');
}

export function getRememberedEmail(): string {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(EMAIL_KEY)?.trim() ?? '';
}

export function setRememberedEmail(email: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) {
    window.localStorage.removeItem(EMAIL_KEY);
    return;
  }
  window.localStorage.setItem(EMAIL_KEY, trimmed);
}

export function clearRememberedEmail(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(EMAIL_KEY);
}
