import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

// ─── Server Client ────────────────────────────────────────────────────────────
// Uses the service role key. ONLY call this in:
//   - API Routes (src/app/api/**)
//   - Server Components
//   - Server Actions
// NEVER import into a "use client" file.
let serverInstance: SupabaseClient<Database> | null = null;

export function getServerClient(): SupabaseClient<Database> {
  if (!serverInstance) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      throw new Error(
        'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.'
      );
    }
    serverInstance = createClient<Database>(url, key, {
      auth: { persistSession: false },
      db: { timeout: 30000 },
      global: {
        fetch: (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(30000) })
      }
    });

  }

  return serverInstance;
}

// ─── Browser Client ───────────────────────────────────────────────────────────
// Uses the anon key. Safe to use in Client Components ("use client").
// Automatically uses the user's session from cookies.
let browserInstance: SupabaseClient<Database> | null = null;

export function getBrowserClient(): SupabaseClient<Database> {
  if (typeof window === 'undefined') {
    throw new Error(
      'getBrowserClient() called on the server. Use getServerClient() instead.'
    );
  }
  if (!browserInstance) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      throw new Error(
        'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.'
      );
    }
    browserInstance = createClient<Database>(url, key);
  }
  return browserInstance;
}

// ─── Legacy Alias (backward compatibility for ingest pipeline) ────────────────
// @deprecated — Use getServerClient() or getBrowserClient() directly.
export const getSupabaseClient = getServerClient;

// ─── Action Client ────────────────────────────────────────────────────────────
// Uses the anon key and user cookies. Call this in Server Actions when dealing with the user session (e.g. login).
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function getActionClient() {
  const cookieStore = await cookies();
  
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (error) {
            // The `set` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing user sessions.
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch (error) {
            // The `delete` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing user sessions.
          }
        },
      },
    }
  );
}
