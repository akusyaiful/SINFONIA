import { HttpError } from "@/lib/http/errors";
import { databaseError, findManagedAccount, recordAudit } from "@/lib/managed-accounts/service";
import { createAdminClient } from "@/lib/supabase/admin";

const LINK_COLUMNS = "id, student_id, relationship, created_at";
const STUDENT_COLUMNS = "student:profiles!parent_student_student_id_fkey(id, full_name, is_active)";

export async function getGuardian(id: string) {
  const admin = createAdminClient();
  const account = await findManagedAccount(admin, "parent", id);
  const { data, error } = await admin.from("parent_student")
    .select(`${LINK_COLUMNS}, ${STUDENT_COLUMNS}`)
    .eq("parent_id", id)
    .order("created_at")
    .order("id");

  if (error) throw databaseError(error, "list guardian students");
  return { ...account, students: data ?? [] };
}

export function parseRelationship(body: Record<string, unknown>) {
  const { relationship } = body;
  if (relationship === undefined || relationship === null) return null;
  if (typeof relationship === "string" && relationship.trim().length <= 30) {
    return relationship.trim() || null;
  }
  throw new HttpError(422, "Data relasi tidak valid.", {
    relationship: "Hubungan dengan siswa maksimal 30 karakter.",
  });
}

export async function linkGuardianStudent(
  parentId: string,
  studentId: string,
  relationship: string | null,
  actorId: string
) {
  if (parentId === studentId) {
    throw new HttpError(422, "Wali dan siswa harus menggunakan akun yang berbeda.");
  }

  const admin = createAdminClient();
  await findManagedAccount(admin, "parent", parentId);

  const { data: student, error: studentError } = await admin.from("user_roles")
    .select("user_id")
    .eq("user_id", studentId)
    .eq("role", "student")
    .maybeSingle();
  if (studentError) throw databaseError(studentError, "check linked student role");
  if (!student) throw new HttpError(404, "Siswa tidak ditemukan.");

  const { data, error } = await admin.from("parent_student")
    .upsert(
      { parent_id: parentId, student_id: studentId, relationship },
      { onConflict: "parent_id,student_id" }
    )
    .select(LINK_COLUMNS)
    .single();

  if (error) throw databaseError(error, "save guardian student link");
  await recordAudit(admin, actorId, data.id, "update", { parent_id: parentId, student_id: studentId }, "parent_student");
  return data;
}

export async function unlinkGuardianStudent(parentId: string, studentId: string, actorId: string) {
  const admin = createAdminClient();
  await findManagedAccount(admin, "parent", parentId);

  const { data, error } = await admin.from("parent_student")
    .delete()
    .eq("parent_id", parentId)
    .eq("student_id", studentId)
    .select("id")
    .maybeSingle();

  if (error) throw databaseError(error, "remove guardian student link");
  if (data) {
    await recordAudit(admin, actorId, data.id, "delete", { parent_id: parentId, student_id: studentId }, "parent_student");
  }
}
