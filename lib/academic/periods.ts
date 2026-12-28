import type { AcademicYear } from "@/lib/siswa/types";

export type Semester = {
  id: string;
  academic_year_id: string;
  name: string;
  start_date: string;
  end_date: string;
};

export function groupPeriods(years: AcademicYear[], semesters: Semester[], today: string) {
  return years.map((year) => ({
    ...year,
    semesters: semesters
      .filter((semester) => semester.academic_year_id === year.id)
      .map((semester) => ({
        ...semester,
        is_current: year.is_active && semester.start_date <= today && today <= semester.end_date,
      })),
  }));
}

export type Period = ReturnType<typeof groupPeriods>[number];
export const dateKeys = [
  "start_date", "end_date", "ganjil_start", "ganjil_end", "genap_start", "genap_end",
] as const;
export type PeriodInput = Record<typeof dateKeys[number] | "name", string>;

export function validatePeriod(data: Record<string, unknown>): string | null {
  for (const key of dateKeys) {
    const value = data[key];
    if (typeof value !== "string" || !/^[1-9]\d{3}-\d\d-\d\d$/.test(value)
      || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) {
      return "Lengkapi semua tanggal dengan tanggal yang valid.";
    }
  }
  const { name, start_date, end_date, ganjil_start, ganjil_end, genap_start, genap_end } = data as PeriodInput;
  const first = Number(start_date.slice(0,4));
  if (Number(end_date.slice(0,4)) !== first + 1 || name !== first + "/" + (first + 1)) {
    return "Nama harus sesuai dengan dua tahun berurutan pada tanggal mulai dan selesai, misalnya 2026/2027.";
  }
  if (ganjil_start > ganjil_end || genap_start > genap_end) return "Tanggal selesai semester mendahului tanggal mulai.";
  if (ganjil_end >= genap_start) return "Semester genap harus dimulai setelah semester ganjil berakhir.";
  if (ganjil_start < start_date || genap_end > end_date) return "Kedua semester harus berada dalam rentang tahun ajaran.";
  return null;
}
