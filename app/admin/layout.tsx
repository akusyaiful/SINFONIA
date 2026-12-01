
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

import { requireRole } from "@/lib/auth/authorization";
import { homePathForRoles } from "@/lib/auth/redirect";
import { getCurrentAcademicPeriod } from "@/lib/academic/current";

async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  // 1. Tunggu request pengguna
  await connection();

  // 2. Validasi autentikasi dan role admin
  const auth = await requireRole(["admin"]);

  if (!auth.authorized) {
    const status = auth.response.status;

    if (status === 401) {
      redirect("/login");
    }

    const body = await auth.response.json();

    if (body.code === "PASSWORD_CHANGE_REQUIRED") {
      redirect("/change-password");
    }

    if (auth.roles.length > 0) {
      redirect(homePathForRoles(auth.roles));
    }

    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-xl font-bold">
            Akses tidak tersedia
          </h1>

          <p className="mt-2 text-sm text-neutral/70">
            Anda tidak memiliki izin atau terjadi
            kesalahan saat memeriksa akses.
          </p>
        </div>
      </div>
    );
  }

  // 3. Ambil Supabase client dan pengguna
  const { supabase, user, roles } = auth;

  // 4. Ambil data profil pengguna dari database
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("id, full_name, email, avatar_url")
      .eq("id", user.id)
      .maybeSingle();

  if (profileError || !profile) {
    console.error(
      "Admin layout profile error:",
      profileError
    );

    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-xl font-bold">
            Gagal memuat profil
          </h1>

          <p className="mt-2 text-sm text-neutral/70">
            Silakan muat ulang halaman.
          </p>
        </div>
      </div>
    );
  }

  // 5. Mapping label role
  const roleLabels: Record<string, string> = {
    admin: "Administrator",
    principal: "Kepala Madrasah",
    teacher: "Guru",
    student: "Siswa",
    parent: "Wali Santri",
  };

  // 6. Siapkan data pengguna untuk Topbar
  const topbarUser = {
    name: profile.full_name,
    role: roles
      .map((role) => roleLabels[role] ?? role)
      .join(" / "),
  };

  const academicPeriod = await getCurrentAcademicPeriod();

  // 7. Render layout admin
  return (
    <div className="flex min-h-screen">
      <Sidebar role="admin" />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar 
          user={topbarUser}
          academicPeriod={academicPeriod.label} 
        />

        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="animate-pulse text-sm text-neutral/70">
            Memuat informasi pengguna...
          </p>
        </div>
      }
    >
      <ProtectedAdminLayout>
        {children}
      </ProtectedAdminLayout>
    </Suspense>
  );
}
