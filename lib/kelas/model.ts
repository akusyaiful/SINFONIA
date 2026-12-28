import type { StudentClass } from "@/lib/siswa/types";

export type ClassRow = StudentClass & {
  homeroom_teacher_id: string | null;
  teacher_name: string | null;
  students: number;
};
export type ClassData = {
  classes: ClassRow[];
  years: { id: string; name: string; is_active: boolean }[];
  teachers: { id: string; name: string }[];
};

export const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function parseClass(body: Record<string, unknown>) {
  const { name, grade_level, academic_year_id, homeroom_teacher_id } = body;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 60)
    return { error: "Nama kelas wajib diisi dan maksimal 60 karakter." };
  if (typeof grade_level !== "number" || !Number.isInteger(grade_level) || grade_level < 1 || grade_level > 6)
    return { error: "Pilih tingkat 1 sampai 6." };
  if (typeof academic_year_id !== "string" || !uuid.test(academic_year_id))
    return { error: "Pilih tahun ajaran yang valid." };
  if (homeroom_teacher_id !== null && (typeof homeroom_teacher_id !== "string" || !uuid.test(homeroom_teacher_id)))
    return { error: "Pilih guru atau kosongkan wali kelas." };
  return { data: { name: name.trim().replace(/\s+/g, " "), grade_level, academic_year_id, homeroom_teacher_id } };
}

export function filterClasses(rows: ClassRow[], year: string, grade: string, query: string) {
  const term = query.trim().toLowerCase();
  return rows.filter(row =>
    (!year || row.academic_year_id === year) &&
    (!grade || String(row.grade_level) === grade) &&
    [row.name, row.teacher_name].some(value => value?.toLowerCase().includes(term))
  );
}
