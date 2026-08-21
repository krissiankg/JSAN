import { createBrowserClient } from '@supabase/ssr';
import { AUTH_COOKIE_MAX_AGE, getRememberMePreference } from '@/lib/auth-remember';

function parseDocumentCookies(): { name: string; value: string }[] {
  if (typeof document === 'undefined') return [];
  return document.cookie
    .split(';')
    .map((part) => {
      const idx = part.indexOf('=');
      if (idx === -1) return { name: part.trim(), value: '' };
      return {
        name: part.slice(0, idx).trim(),
        value: part.slice(idx + 1),
      };
    })
    .filter((cookie) => cookie.name);
}

function serializeCookie(
  name: string,
  value: string,
  options: {
    path?: string;
    sameSite?: string;
    secure?: boolean;
    maxAge?: number;
    expires?: Date;
  }
): string {
  const parts = [`${name}=${value}`];
  parts.push(`Path=${options.path || '/'}`);
  parts.push(`SameSite=${options.sameSite || 'Lax'}`);
  if (options.secure) parts.push('Secure');
  if (typeof options.maxAge === 'number') parts.push(`Max-Age=${options.maxAge}`);
  if (options.expires instanceof Date) parts.push(`Expires=${options.expires.toUTCString()}`);
  return parts.join('; ');
}

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: parseDocumentCookies,
        setAll(cookiesToSet) {
          if (typeof document === 'undefined') return;
          const remember = getRememberMePreference();
          const secure =
            typeof window !== 'undefined' && window.location.protocol === 'https:';

          cookiesToSet.forEach(({ name, value, options }) => {
            const next: {
              path?: string;
              sameSite?: string;
              secure?: boolean;
              maxAge?: number;
              expires?: Date;
            } = {
              path: options?.path ?? '/',
              sameSite: (options?.sameSite as string | undefined) ?? 'Lax',
              secure: options?.secure ?? secure,
            };

            if (!value) {
              next.maxAge = 0;
            } else if (remember) {
              next.maxAge = AUTH_COOKIE_MAX_AGE;
            }
            // remember === false → cookie de session (pas de Max-Age)

            document.cookie = serializeCookie(name, value, next);
          });
        },
      },
    }
  );
}
