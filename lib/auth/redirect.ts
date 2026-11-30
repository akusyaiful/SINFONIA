/**
 * Menentukan tujuan setelah login. Dipisah dari komponen agar mudah diuji.
 */

const AUTH_PAGES = /^\/(login|forgot-password|change-password)(\/|$)/;

/**
 * Hanya menerima path internal (mis. "/admin/pengguna/siswa").
 * Menolak URL absolut, "//host", dan halaman auth supaya tidak terjadi open redirect / redirect loop.
 */
export function safeRedirectPath(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const base = "http://localhost";
    const url = new URL(value, base);
    if (url.origin !== base) return null;

    const path = url.pathname + url.search + url.hash;
    if (!path.startsWith("/") || path.startsWith("//")) return null;
    if (AUTH_PAGES.test(url.pathname)) return null;

    return path;
  } catch {
    return null;
  }
}

/** Halaman awal per role. Role lain mengikuti tujuan default yang dipakai `proxy.ts`. */
export function homePathForRoles(roles: readonly string[]): string {
  if (roles.includes("admin")) return "/admin";
  return "/dashboard";
}
