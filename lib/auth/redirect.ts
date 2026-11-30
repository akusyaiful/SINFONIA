
const AUTH_PAGES =
  /^\/(login|forgot-password|change-password)(\/|$)/;

export const ROLE_HOME_PATHS = {
  admin: "/admin",
  principal: "/principal",
  teacher: "/teacher",
  student: "/student",
  parent: "/parent",
} as const;

export type RedirectRole = keyof typeof ROLE_HOME_PATHS;

// Prioritas untuk pengguna yang memiliki beberapa role
const ROLE_PRIORITY: RedirectRole[] = [
  "admin",
  "principal",
  "teacher",
  "student",
  "parent",
];

// Validasi redirect internal
export function safeRedirectPath(
  value: string | null | undefined
): string | null {
  if (!value) return null;

  if (!value.startsWith("/") || value.startsWith("//")) {
    return null;
  }

  try {
    const base = "http://localhost";
    const url = new URL(value, base);

    // Cegah redirect ke website eksternal
    if (url.origin !== base) return null;

    // Root harus menggunakan dashboard berdasarkan role
    if (url.pathname === "/") return null;

    // Cegah redirect loop
    if (AUTH_PAGES.test(url.pathname)) return null;

    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

// Tentukan halaman utama berdasarkan role
export function homePathForRoles(
  roles: readonly string[]
): string {
  for (const role of ROLE_PRIORITY) {
    if (roles.includes(role)) {
      return ROLE_HOME_PATHS[role];
    }
  }

  return "/unauthorized";
}

// Periksa apakah tujuan redirect sesuai role
export function canAccessRolePath(
  path: string,
  roles: readonly string[]
): boolean {
  const safePath = safeRedirectPath(path);

  if (!safePath) return false;

  const pathname = new URL(
    safePath,
    "http://localhost"
  ).pathname;

  return ROLE_PRIORITY.some((role) => {
    const homePath = ROLE_HOME_PATHS[role];

    return (
      roles.includes(role) &&
      (
        pathname === homePath ||
        pathname.startsWith(`${homePath}/`)
      )
    );
  });
}

// Tentukan tujuan akhir setelah login
export function resolveLoginDestination(
  roles: readonly string[],
  mustChangePassword: boolean,
  redirectTo?: string | null
): string {
  if (mustChangePassword) {
    return "/change-password";
  }

  const safePath = safeRedirectPath(redirectTo);

  if (safePath && canAccessRolePath(safePath, roles)) {
    return safePath;
  }

  return homePathForRoles(roles);
}
