import { randomBytes } from "node:crypto";
import { HttpError } from "@/lib/http/errors";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  CreateTeacherInput,
  TeacherListParams,
  TeacherProfilePatch,
} from "./validation";

type AdminClient = ReturnType<typeof createAdminClient>;

const PROFILE_COLUMNS =
  "id, full_name, email, phone, avatar_url, is_active, must_change_password, created_at, updated_at";
const TEACHER_COLUMNS = `${PROFILE_COLUMNS}, user_roles()`;

function databaseError(error: { code?: string; message: string }, operation: string) {
  console.error("[guru] " + operation + ":", error.code);
  if (error.code === "23505") return new HttpError(409, "Data guru sudah terdaftar.");
  return new HttpError(500, "Terjadi kesalahan pada database.");
}

function accountError(error: { code?: string; message: string } | null, message: string) {
  if (
    error?.code === "email_exists" ||
    error?.code === "user_already_exists" ||
    /already (been )?registered|already exists/i.test(error?.message ?? "")
  ) {
    return new HttpError(409, "Email sudah terdaftar.", { email: "Email sudah terdaftar." });
  }
  console.error("[guru] " + message, error?.code);
  return new HttpError(500, message);
}

function generatePassword() {
  return "Sf!9" + randomBytes(12).toString("hex");
}

async function recordAudit(
  admin: AdminClient,
  actorId: string,
  teacherId: string,
  action: "create" | "update" | "deactivate",
  details: Record<string, unknown>
) {
  const { error } = await admin.from("audit_logs").insert({
    actor_id: actorId,
    action,
    table_name: "profiles",
    record_id: teacherId,
    details,
  });
  if (error) console.error("[guru] Audit gagal:", error.code);
}

export async function listTeachers(params: TeacherListParams) {
  const admin = createAdminClient();
  const { search, is_active, page, per_page } = params;

  const searchTerm = search
    ?.replace(/\*/g, "%")
    .replace(/[\\%_]/g, "\\$&")
    .replace(/[\\"]/g, "\\$&");
  const buildQuery = (head = false) => {
    let query = admin.from("profiles")
      .select(TEACHER_COLUMNS, { count: "exact", head })
      .eq("user_roles.role", "teacher")
      .not("user_roles", "is", null);

    if (is_active !== undefined) query = query.eq("is_active", is_active);
    if (searchTerm) {
      const pattern = `"%${searchTerm}%"`;
      query = query.or("full_name.ilike." + pattern + ",email.ilike." + pattern);
    }
    return query;
  };

  const start = (page - 1) * per_page;
  const { data, error, count } = await buildQuery()
    .order("full_name")
    .order("id")
    .range(start, start + per_page - 1);

  let total = count ?? 0;
  if (error?.code === "PGRST103") {
    const result = await buildQuery(true);
    if (result.error) throw databaseError(result.error, "count");
    total = result.count ?? 0;
  } else if (error) {
    throw databaseError(error, "list");
  }

  return {
    items: data ?? [],
    pagination: { page, per_page, total, total_pages: Math.max(1, Math.ceil(total / per_page)) },
  };
}

async function findTeacher(admin: AdminClient, id: string) {
  const { data, error } = await admin.from("profiles")
    .select(TEACHER_COLUMNS)
    .eq("id", id)
    .eq("user_roles.role", "teacher")
    .not("user_roles", "is", null)
    .maybeSingle();

  if (error) throw databaseError(error, "detail");
  if (!data) throw new HttpError(404, "Guru tidak ditemukan.");
  return data;
}

export function getTeacher(id: string) {
  return findTeacher(createAdminClient(), id);
}

async function assertTeacherAccount(admin: AdminClient, id: string, actorId: string) {
  if (id === actorId) {
    throw new HttpError(409, "Pengaturan akses akun sendiri tidak dapat diubah dari sini.");
  }

  const { data, error } = await admin.from("user_roles").select("role").eq("user_id", id);
  if (error) throw databaseError(error, "roles");
  if (!data?.some(({ role }) => role === "teacher")) {
    throw new HttpError(404, "Guru tidak ditemukan.");
  }
  if (data.some(({ role }) => role !== "teacher")) {
    throw new HttpError(409, "Akun guru ini memiliki role lain. Pengaturan aksesnya tidak dapat diubah dari sini.");
  }
}

export async function createTeacher(input: CreateTeacherInput, actorId: string) {
  const admin = createAdminClient();
  const temporary_password = generatePassword();
  const { data, error } = await admin.auth.admin.createUser({
    email: input.email,
    password: temporary_password,
    email_confirm: true,
    user_metadata: { full_name: input.full_name },
  });
  if (error || !data.user) throw accountError(error, "Gagal membuat akun guru.");

  const id = data.user.id;
  let teacher;
  try {
    const { data: profile, error: profileError } = await admin.from("profiles")
      .upsert({ id, ...input, is_active: true, must_change_password: true }, { onConflict: "id" })
      .select(PROFILE_COLUMNS)
      .single();
    if (profileError) throw databaseError(profileError, "create profile");

    const { error: roleError } = await admin.from("user_roles")
      .upsert({ user_id: id, role: "teacher" }, { onConflict: "user_id,role" });
    if (roleError) throw databaseError(roleError, "create role");
    teacher = profile;
  } catch (error) {
    const { error: rollbackError } = await admin.auth.admin.deleteUser(id);
    if (rollbackError) console.error("[guru] Rollback akun gagal:", id, rollbackError.code);
    throw error;
  }

  await recordAudit(admin, actorId, id, "create", {});
  return { teacher, temporary_password };
}

async function saveProfile(
  admin: AdminClient,
  id: string,
  patch: TeacherProfilePatch & { must_change_password?: boolean },
  expectedEmail?: string | null
) {
  let query = admin.from("profiles").update(patch).eq("id", id);
  if (expectedEmail === null) query = query.is("email", null);
  else if (expectedEmail !== undefined) query = query.eq("email", expectedEmail);

  const { data, error } = await query.select(PROFILE_COLUMNS).maybeSingle();

  if (error) throw databaseError(error, "update profile");
  if (!data && expectedEmail !== undefined) {
    throw new HttpError(409, "Email guru sudah berubah. Muat ulang data sebelum mencoba lagi.");
  }
  if (!data) throw new HttpError(404, "Guru tidak ditemukan.");
  return data;
}

export async function updateTeacher(id: string, patch: TeacherProfilePatch, actorId: string) {
  const admin = createAdminClient();
  const current = await findTeacher(admin, id);
  const { email, ...profilePatch } = patch;
  const emailChanged = email !== undefined && email !== current.email;
  if (emailChanged || patch.is_active !== undefined) {
    await assertTeacherAccount(admin, id, actorId);
  }
  if (!emailChanged && !Object.keys(profilePatch).length) return current;

  let previousAuthEmail: string | undefined;
  if (emailChanged) {
    const { data, error } = await admin.auth.admin.getUserById(id);
    if (error || !data.user?.email) throw accountError(error, "Gagal memeriksa email akun guru.");
    previousAuthEmail = data.user.email;

    const result = await admin.auth.admin.updateUserById(id, { email, email_confirm: true });
    if (result.error) throw accountError(result.error, "Gagal mengubah email akun guru.");
  }

  let teacher;
  try {
    teacher = emailChanged
      ? await saveProfile(admin, id, { ...profilePatch, email }, current.email)
      : await saveProfile(admin, id, profilePatch);
  } catch (error) {
    if (previousAuthEmail) {
      const { data: profile, error: profileError } = await admin.from("profiles")
        .select("email").eq("id", id).maybeSingle();
      const { data: auth, error: readError } = await admin.auth.admin.getUserById(id);
      if (profileError || readError) {
        console.error("[guru] Gagal memeriksa email untuk rollback:", id);
      } else if (auth.user?.email === email) {
        const expectedEmail = profile?.email ?? previousAuthEmail;
        if (expectedEmail !== email) {
          const result = await admin.auth.admin.updateUserById(id, {
            email: expectedEmail,
            email_confirm: true,
          });
          if (result.error) console.error("[guru] Rollback email gagal:", id, result.error.code);
        }
      }
    }
    throw error;
  }

  const action = patch.is_active === false ? "deactivate" : "update";
  await recordAudit(admin, actorId, id, action, { fields: Object.keys(patch) });
  return teacher;
}

export async function resetTeacherPassword(id: string, actorId: string) {
  const admin = createAdminClient();
  await assertTeacherAccount(admin, id, actorId);

  const temporary_password = generatePassword();
  // Tandai dulu agar password sementara tidak dapat dipakai untuk mengakses fitur.
  const teacher = await saveProfile(admin, id, { must_change_password: true });
  const { error } = await admin.auth.admin.updateUserById(id, { password: temporary_password });
  if (error) throw accountError(error, "Gagal mereset password guru. Silakan coba lagi.");

  await recordAudit(admin, actorId, id, "update", { password_reset: true });
  return { teacher, temporary_password };
}
