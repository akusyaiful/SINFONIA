import type { ClassData } from "@/lib/kelas/model";

export const fields = ["teacher_id", "class_id", "semester_id", "subject_id"] as const;
export type TeachingInput = Record<typeof fields[number], string>;
export type TeachingRow = TeachingInput & {
  id: string; teacher: string; class_name: string; semester: string; year: string;
  academic_year_id: string; subject: string; usage: string[];
};
export type TeachingData = ClassData & {
  semesters: { id: string; name: string; academic_year_id: string; current: boolean }[];
  subjects: { id: string; name: string }[];
  items: TeachingRow[];
};

export function validTeaching(body: Record<string, unknown>, uuid: RegExp): body is TeachingInput {
  return Object.keys(body).length === fields.length &&
    fields.every(key => typeof body[key] === "string" && uuid.test(body[key]));
}

export function filterTeaching(items: TeachingRow[], year: string, semester: string, query: string) {
  const term = query.trim().toLowerCase();
  return items.filter(row =>
    (!year || row.academic_year_id === year) &&
    (!semester || row.semester_id === semester) &&
    [row.teacher, row.class_name, row.subject].some(value => value.toLowerCase().includes(term))
  );
}

export function forYear<T extends { academic_year_id: string }>(items: T[], year: string) {
  return items.filter(item => item.academic_year_id === year);
}

export function duplicateTeaching(items: TeachingRow[], input: TeachingInput, id?: string) {
  return items.some(row => row.id !== id && fields.every(key => row[key] === input[key]));
}
