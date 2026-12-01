
import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleError, NO_STORE } from "@/lib/siswa/errors";

export async function GET() {
  // 1. Validasi akses admin
  const auth = await requireRole(["admin"]);

  if (!auth.authorized) {
    return auth.response;
  }

  try {
    // 2. Inisialisasi Supabase admin client
    const supabase = createAdminClient();

    // 3. Base query statistik siswa
    const studentQuery = () =>
      supabase
        .from("profiles")
        .select("id, user_roles!inner(role)", {
          count: "exact",
          head: true,
        })
        .eq("user_roles.role", "student");

    // 4. Ambil metadata secara paralel
    const [
      totalStudents,
      activeStudents,
      inactiveStudents,
      passwordChangeRequired,
      academicYears,
      classes,
    ] = await Promise.all([
      // Total siswa
      studentQuery(),

      // Akun aktif
      studentQuery()
        .eq("is_active", true),

      // Akun nonaktif
      studentQuery()
        .eq("is_active", false),

      // Akun aktif yang wajib mengganti password
      studentQuery()
        .eq("is_active", true)
        .eq("must_change_password", true),

      // Tahun ajaran
      supabase
        .from("academic_years")
        .select(
          "id, name, is_active, start_date, end_date"
        )
        .order("start_date", {
          ascending: false,
        }),

      // Daftar kelas
      supabase
        .from("classes")
        .select(
          "id, name, grade_level, academic_year_id"
        )
        .order("grade_level", {
          ascending: true,
        })
        .order("name", {
          ascending: true,
        }),
    ]);

    // 5. Validasi hasil query
    const results = [
      totalStudents,
      activeStudents,
      inactiveStudents,
      passwordChangeRequired,
      academicYears,
      classes,
    ];

    for (const result of results) {
      if (result.error) {
        console.error(
          "Student metadata query error:",
          result.error
        );

        throw new Error(
          "Gagal mengambil metadata siswa."
        );
      }
    }

    // 6. Tentukan tahun ajaran aktif
    const activeAcademicYear =
      academicYears.data?.find(
        (year) => year.is_active
      ) ?? null;

    // 7. Return metadata
    return NextResponse.json(
      {
        success: true,
        data: {
          statistics: {
            total: totalStudents.count ?? 0,
            active: activeStudents.count ?? 0,
            inactive: inactiveStudents.count ?? 0,
            must_change_password:
              passwordChangeRequired.count ?? 0,
          },

          active_academic_year:
            activeAcademicYear,

          academic_years:
            academicYears.data ?? [],

          classes:
            classes.data ?? [],
        },
      },
      {
        status: 200,
        headers: NO_STORE,
      }
    );
  } catch (error) {
    return handleError(
      error,
      "GET /api/siswa/metadata"
    );
  }
}
