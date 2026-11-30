import { createClient } from "@supabase/supabase-js";

/**
 * Supabase client dengan service role key.
 *
 * PENTING:
 * - Client ini MELEWATI Row Level Security. Hanya gunakan di server
 *   (route handler / server action), dan SELALU panggil `requireRole`
 *   lebih dulu sebelum memakainya.
 * - Jangan pernah mengimpor file ini dari komponen "use client".
 * - SUPABASE_SERVICE_ROLE_KEY tidak boleh memakai prefix NEXT_PUBLIC_.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diatur di .env.local."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
