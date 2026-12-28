export type Subject = {
  id: string;
  name: string;
  description: string | null;
  assignments: number;
  classes: number;
  teachers: number;
  sessions: number;
};

export type SubjectInput = Partial<Pick<Subject, "name" | "description">>;

export function parseSubject(body: Record<string, unknown>, editing = false) {
  const data: SubjectInput = {};
  const fields = Object.keys(body);
  if (!fields.length || fields.some(key => key !== "name" && key !== "description")) {
    return { error: "Kirim nama atau deskripsi mata pelajaran." };
  }
  if (!editing || "name" in body) {
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
    if (!name || name.length > 100) return { error: "Nama wajib diisi dan maksimal 100 karakter." };
    data.name = name;
  }
  if ("description" in body) {
    const value = body.description;
    if (value !== null && (typeof value !== "string" || value.trim().length > 1000)) {
      return { error: "Deskripsi harus berupa teks maksimal 1.000 karakter." };
    }
    data.description = value?.trim() || null;
  }
  return { data };
}

export function inUse(subject: Subject) {
  return subject.assignments > 0 || subject.sessions > 0;
}

export function filterSubjects(items: Subject[], query: string, status: string) {
  const term = query.trim().toLowerCase();
  return items.filter(item =>
    (!status || (status === "assigned") === (item.assignments > 0)) &&
    [item.name, item.description].some(value => value?.toLowerCase().includes(term))
  );
}
