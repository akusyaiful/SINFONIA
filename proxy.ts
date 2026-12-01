
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  ROLE_HOME_PATHS,
  canAccessRolePath,
  homePathForRoles,
  resolveLoginDestination,
  safeRedirectPath,
} from "@/lib/auth/redirect";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // 1. Inisialisasi Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(
            ({ name, value, options }) => {
              supabaseResponse.cookies.set(
                name,
                value,
                options
              );
            }
          );

          Object.entries(headers ?? {}).forEach(
            ([key, value]) => {
              supabaseResponse.headers.set(key, value);
            }
          );
        },
      },
    }
  );

  // 2. Validasi session pengguna
  const { data, error: authError } =
    await supabase.auth.getClaims();

  const userId = data?.claims?.sub;

  const pathname = request.nextUrl.pathname;

  const currentPath =
    pathname + request.nextUrl.search;

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/forgot-password";

  const isChangePasswordPage =
    pathname === "/change-password";

  const isUnauthorizedPage =
    pathname === "/unauthorized";

  // Helper redirect yang mempertahankan cookie session
  function redirectTo(path: string) {
    const response = NextResponse.redirect(
      new URL(path, request.url)
    );

    supabaseResponse.cookies.getAll().forEach(
      (cookie) => {
        response.cookies.set(cookie);
      }
    );

    response.headers.set(
      "Cache-Control",
      "private, no-store"
    );

    return response;
  }

  // 3. Pengguna belum login
  if (authError || !userId) {
    if (isAuthPage) {
      return supabaseResponse;
    }

    const loginUrl = new URL("/login", request.url);

    const safePath = safeRedirectPath(currentPath);

    if (safePath && !isUnauthorizedPage) {
      loginUrl.searchParams.set(
        "redirectTo",
        safePath
      );
    }

    return redirectTo(
      loginUrl.pathname + loginUrl.search
    );
  }

  // 4. Ambil profil pengguna
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("is_active, must_change_password")
      .eq("id", userId)
      .maybeSingle();

  // Jangan hapus session jika database sementara bermasalah
  if (profileError) {
    console.error(
      "Proxy profile error:",
      profileError
    );

    return new NextResponse(
      "Gagal memeriksa profil pengguna.",
      {
        status: 503,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  }

  // 5. Akun tidak tersedia atau tidak aktif
  if (!profile || !profile.is_active) {
    await supabase.auth.signOut({
      scope: "local",
    });

    return redirectTo(
      "/login?error=account-unavailable"
    );
  }

  // 6. Wajib mengganti password sementara
  if (profile.must_change_password) {
    if (isChangePasswordPage) {
      return supabaseResponse;
    }

    return redirectTo("/change-password");
  }

  // 7. Ambil role pengguna dari database
  const { data: roleData, error: roleError } =
    await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);

  if (roleError) {
    console.error("Proxy role error:", roleError);

    return new NextResponse(
      "Gagal memeriksa role pengguna.",
      {
        status: 503,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  }

  const roles = (roleData ?? [])
    .map((item) => item.role)
    .filter(
      (role): role is string =>
        typeof role === "string" &&
        Object.hasOwn(ROLE_HOME_PATHS, role)
    );

  // 8. Pengguna tidak memiliki role yang valid
  if (roles.length === 0) {
    await supabase.auth.signOut({
      scope: "local",
    });

    return redirectTo(
      "/login?error=account-unavailable"
    );
  }

  const homePath = homePathForRoles(roles);

  // 9. Redirect halaman auth ke dashboard sesuai role
  if (
    isAuthPage ||
    isChangePasswordPage ||
    pathname === "/" ||
    pathname === "/dashboard"
  ) {
    const destination = resolveLoginDestination(
      roles,
      false,
      request.nextUrl.searchParams.get("redirectTo")
    );

    return redirectTo(destination);
  }

  // 10. Identifikasi halaman khusus role
  const isRolePage = Object.values(
    ROLE_HOME_PATHS
  ).some(
    (path) =>
      pathname === path ||
      pathname.startsWith(`${path}/`)
  );

  // 11. Cegah akses dashboard role lain
  if (
    isRolePage &&
    !canAccessRolePath(currentPath, roles)
  ) {
    return redirectTo(homePath);
  }

  // 12. Lanjutkan request
  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)",
  ],
};
