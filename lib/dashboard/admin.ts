
import "server-only";

import { connection } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";

export type AdminDashboardStats = {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  totalUsers: number;
  activeAcademicYear: string | null;
};

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await connection();

  // 1. Validasi akses admin
  const auth = await requireRole(["admin"]);

  if (!auth.authorized) {
    throw new Error("Akses dashboard tidak diizinkan.");
  }

  // 2. Inisialisasi admin client
  const supabase = createAdminClient();

  // 3. Ambil statistik secara paralel
  const [
    students,
    teachers,
    users,
    academicYear,
  ] = await Promise.all([
    supabase
      .from("user_roles")
      .select("user_id, profiles!inner(is_active)", {
        count: "exact",
        head: true,
      })
      .eq("role", "student")
      .eq("profiles.is_active", true),

    supabase
      .from("user_roles")
      .select("user_id, profiles!inner(is_active)", {
        count: "exact",
        head: true,
      })
      .eq("role", "teacher")
      .eq("profiles.is_active", true),

    supabase
      .from("profiles")
      .select("id", {
        count: "exact",
        head: true,
      }),

    supabase
      .from("academic_years")
      .select("id, name")
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  // 4. Validasi hasil query
  const results = [
    students,
    teachers,
    users,
    academicYear,
  ];

  for (const result of results) {
    if (result.error) {
      console.error(
        "Admin dashboard query error:",
        result.error
      );

      throw new Error(
        "Gagal mengambil statistik dashboard."
      );
    }
  }

  // 5. Hitung kelas pada tahun ajaran aktif
  let totalClasses = 0;

  if (academicYear.data) {
    const { count, error } = await supabase
      .from("classes")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq(
        "academic_year_id",
        academicYear.data.id
      );

    if (error) {
      console.error("Dashboard class error:", error);

      throw new Error(
        "Gagal mengambil jumlah kelas."
      );
    }

    totalClasses = count ?? 0;
  }

  // 6. Return statistik
  return {
    totalStudents: students.count ?? 0,
    totalTeachers: teachers.count ?? 0,
    totalUsers: users.count ?? 0,
    totalClasses,
    activeAcademicYear:
      academicYear.data?.name ?? null,
  };
}
