
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireRole } from "@/lib/auth/authorization";

export type CurrentAcademicPeriod = {
  academicYear: {
    id: string;
    name: string;
  } | null;
  semester: {
    id: string;
    name: string;
  } | null;
  label: string;
};

export async function getCurrentAcademicPeriod(): Promise<CurrentAcademicPeriod> {
  const fallback: CurrentAcademicPeriod = {
    academicYear: null,
    semester: null,
    label: "Tahun ajaran belum tersedia",
  };

  // 1. Pastikan pengguna memiliki akses admin
  const auth = await requireRole(["admin"]);

  if (!auth.authorized) {
    return fallback;
  }

  // 2. Inisialisasi admin client
  const supabase = createAdminClient();

  // 3. Ambil tahun ajaran aktif
  const {
    data: academicYear,
    error: academicYearError,
  } = await supabase
    .from("academic_years")
    .select("id, name")
    .eq("is_active", true)
    .maybeSingle();

  if (academicYearError) {
    console.error(
      "Academic year error:",
      academicYearError
    );

    return fallback;
  }

  if (!academicYear) {
    return fallback;
  }

  // 4. Ambil tanggal berdasarkan zona waktu Jakarta
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  // 5. Ambil semester yang sedang berjalan
  const { data: semester, error: semesterError } =
    await supabase
      .from("semesters")
      .select("id, name")
      .eq("academic_year_id", academicYear.id)
      .lte("start_date", today)
      .gte("end_date", today)
      .maybeSingle();

  if (semesterError) {
    console.error("Semester error:", semesterError);
  }

  // 6. Jika belum ada semester berjalan
  if (semesterError || !semester) {
    return {
      academicYear,
      semester: null,
      label: `TA ${academicYear.name} • Semester belum tersedia`,
    };
  }

  // 7. Format nama semester
  const semesterName =
    semester.name.charAt(0).toUpperCase() +
    semester.name.slice(1);

  return {
    academicYear,
    semester,
    label: `TA ${academicYear.name} ${semesterName}`,
  };
}
