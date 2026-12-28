export type Member = {
  id: string; name: string; number: string | null; enabled: boolean;
  status: "active" | "transferred" | "graduated" | "inactive"; date: string;
};
export type Roster = {
  name: string; year: string; teacher: string | null;
  members: Member[];
  targets: { id: string; name: string }[];
  available: { id: string; name: string; email: string | null }[];
};
export type HistoryItem = Pick<Member, "name" | "status" | "date"> & {
  year: string; changed: string | null;
};
export const statusNames = { active: "Aktif", transferred: "Pindah", graduated: "Lulus", inactive: "Nonaktif" };

export function memberMatches(member: Member, query: string, status: string) {
  const term = query.trim().toLowerCase();
  return (!status || member.status === status) &&
    (member.name.toLowerCase().includes(term) || !!member.number?.toLowerCase().includes(term));
}

export function parsePlacement(body: Record<string, unknown>, source: string, uuid: RegExp) {
  const { student_id, target_id, student_number } = body;
  if (typeof student_id !== "string" || !uuid.test(student_id)) return { error: "Pilih siswa yang valid." };
  if (Object.keys(body).some(key => !["student_id","target_id","student_number"].includes(key)))
    return { error: "Kolom penempatan tidak dikenal." };
  const number = typeof student_number === "string" ? student_number.trim() : "";
  if (student_number !== undefined && (typeof student_number !== "string" || number.length > 30))
    return { error: "Nomor induk maksimal 30 karakter." };
  if (target_id !== undefined) {
    if (typeof target_id !== "string" || !uuid.test(target_id) || target_id.toLowerCase() === source.toLowerCase())
      return { error: "Pilih kelas tujuan yang berbeda." };
    return { data: { p_student: student_id, p_class: target_id,
      p_input: { operation: "transfer", source_id: source, ...(number && { student_number: number }) } } };
  }
  return { data: { p_student: student_id, p_class: source,
    p_input: { operation: "assign", ...(number && { student_number: number }) } } };
}
