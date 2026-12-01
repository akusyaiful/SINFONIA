import { randomInt } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError } from "./errors";
import type {
  CreateStudentInput,
  EnrollmentInput,
  ListParams,
  ParentLink,
  UpdateStudentInput,
} from "./validation";

/*
 * Model data siswa di database SINFONIA (tidak ada tabel `students`):
 *
 *   auth.users        -> akun login (email + password)
 *   profiles          -> identitas dasar (full_name, email, phone, is_active, ...)
 *   user_roles        -> role = 'student'
 *   class_students    -> penempatan di kelas (class_id, student_number, status, ...)
 *   parent_student    -> relasi siswa <-> orang tua/wali (role 'parent')
 *
 * Semua akses di file ini memakai service role (melewati RLS), karena policy
 * RLS saat ini hanya mengizinkan pengguna membaca/mengubah barisnya sendiri.
 * Pemanggil WAJIB sudah memverifikasi role admin lewat `requireRole`.
 */

type AdminClient = ReturnType<typeof createAdminClient>;

/* -------------------------------------------------------------------------- */
/*  Tipe hasil                                                                */
/* -------------------------------------------------------------------------- */

type ClassRef = {
  id: string;
  name: string;
  grade_level: number;
  academic_year_id: string;
};

type EnrollmentRow = {
  id: string;
  class_id: string;
  student_number: string | null;
  enrolled_at: string;
  status: string;
  classes: ClassRef | null;
};

type ParentRow = {
  id: string;
  parent_id: string;
  relationship: string | null;
  parent: { id: string; full_name: string; email: string | null; phone: string | null } | null;
};

type StudentRow = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  must_change_password: boolean;
  created_at: string;
  updated_at: string;
  class_students?: EnrollmentRow[];
  parent_student?: ParentRow[];
};

export type Student = Omit<StudentRow, "class_students" | "parent_student"> & {
  enrollments: Array<Omit<EnrollmentRow, "classes"> & { class: ClassRef | null }>;
  parents?: Array<Omit<ParentRow, "parent"> & { parent: ParentRow["parent"] }>;
};

function toStudent(row: StudentRow): Student {
  const { class_students, parent_student, ...profile } = row;
  return {
    ...profile,
    enrollments: (class_students ?? []).map(({ classes, ...e }) => ({ ...e, class: classes })),
    ...(parent_student ? { parents: parent_student } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/*  Helper                                                                    */
/* -------------------------------------------------------------------------- */

const PROFILE_COLUMNS =
  "id, full_name, email, phone, avatar_url, is_active, must_change_password, created_at, updated_at";
const ENROLLMENT_COLUMNS =
  "id, class_id, student_number, enrolled_at, status, classes(id, name, grade_level, academic_year_id)";
// parent_student punya dua FK ke profiles, jadi relasinya harus disebut eksplisit.
const PARENT_COLUMNS =
  "id, parent_id, relationship, parent:profiles!parent_student_parent_id_fkey(id, full_name, email, phone)";

type DbError = { code?: string; message: string };

function dbError(error: DbError, context: string): HttpError {
  console.error(`[siswa] ${context}:`, error);
  if (error.code === "23505") return new HttpError(409, "Data sudah ada (duplikat).");
  if (error.code === "23503") return new HttpError(422, "Data merujuk ke record yang tidak ada.");
  return new HttpError(500, "Terjadi kesalahan pada database.");
}

const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function generateTemporaryPassword(length = 12) {
  return Array.from({ length }, () => PASSWORD_ALPHABET[randomInt(PASSWORD_ALPHABET.length)]).join("");
}

function isEmailTaken(error: { code?: string; message?: string; status?: number }) {
  return (
    error.code === "email_exists" ||
    error.code === "user_already_exists" ||
    /already (been )?registered|already exists/i.test(error.message ?? "")
  );
}

async function writeAudit(
  admin: AdminClient,
  actorId: string,
  action: string,
  recordId: string,
  details: Record<string, unknown>
) {
  // Audit bersifat best-effort: kegagalan mencatat tidak boleh menggagalkan operasi utama.
  const { error } = await admin.from("audit_logs").insert({
    actor_id: actorId,
    action,
    table_name: "profiles",
    record_id: recordId,
    details,
  });
  if (error) console.error("[siswa] audit log gagal:", error.message);
}

async function getRoles(admin: AdminClient, userId: string): Promise<string[]> {
  const { data, error } = await admin.from("user_roles").select("role").eq("user_id", userId);
  if (error) throw dbError(error, "getRoles");
  return (data ?? []).map((r: { role: string }) => r.role);
}

/** Pastikan id adalah akun siswa; kembalikan role lain yang dimilikinya. */
async function assertStudent(admin: AdminClient, id: string) {
  const roles = await getRoles(admin, id);
  if (!roles.includes("student")) {
    throw new HttpError(404, "Siswa tidak ditemukan.");
  }
  return roles.filter((r) => r !== "student");
}

/* -------------------------------------------------------------------------- */
/*  READ                                                                      */
/* -------------------------------------------------------------------------- */


export async function listStudents(params: ListParams) {
  const admin = createAdminClient();

  // 1. Tentukan jenis relasi penempatan kelas
  const filterByEnrollment = Boolean(
    params.class_id || params.status
  );

  const enrollmentEmbed =
    `class_students${filterByEnrollment ? "!inner" : ""}(${ENROLLMENT_COLUMNS})`;

  const parentEmbed =
    `parent_student!parent_student_student_id_fkey(${PARENT_COLUMNS})`;

  // 2. Ambil profil siswa beserta kelas dan orang tua
  let query = admin
    .from("profiles")
    .select(
      `${PROFILE_COLUMNS},
      user_roles!inner(role),
      ${enrollmentEmbed},
      ${parentEmbed}`,
      {
        count: "exact",
      }
    )
    .eq("user_roles.role", "student");

  // 3. Filter kelas
  if (params.class_id) {
    query = query.eq(
      "class_students.class_id",
      params.class_id
    );
  }

  // 4. Filter status penempatan
  if (params.status) {
    query = query.eq(
      "class_students.status",
      params.status
    );
  }

  // 5. Filter status akun
  if (params.is_active !== undefined) {
    query = query.eq(
      "is_active",
      params.is_active
    );
  }

  // 6. Pencarian nama dan email
  if (params.search) {
    const term = params.search
      .replace(/[,()%*\\]/g, " ")
      .trim();

    if (term) {
      query = query.or(
        `full_name.ilike.%${term}%,email.ilike.%${term}%`
      );
    }
  }

  // 7. Pagination
  const from =
    (params.page - 1) * params.per_page;

  const to =
    from + params.per_page - 1;

  const { data, count, error } = await query
    .order("full_name", {
      ascending: true,
    })
    .order("id", {
      ascending: true,
    })
    .range(from, to);

  // 8. Penanganan error
  if (error) {
    throw dbError(error, "listStudents");
  }

  const total = count ?? 0;

  // 9. Return data dan pagination
  return {
    items: (
      (data ?? []) as unknown as StudentRow[]
    ).map(toStudent),

    pagination: {
      page: params.page,
      per_page: params.per_page,
      total,
      total_pages: Math.max(
        1,
        Math.ceil(total / params.per_page)
      ),
    },
  };
}


export async function getStudent(id: string): Promise<Student> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("profiles")
    .select(
      `${PROFILE_COLUMNS}, user_roles!inner(role), class_students(${ENROLLMENT_COLUMNS}), parent_student!parent_student_student_id_fkey(${PARENT_COLUMNS})`
    )
    .eq("id", id)
    .eq("user_roles.role", "student")
    .maybeSingle();

  if (error) throw dbError(error, "getStudent");
  if (!data) throw new HttpError(404, "Siswa tidak ditemukan.");

  return toStudent(data as unknown as StudentRow);
}

/* -------------------------------------------------------------------------- */
/*  Sub-operasi: kelas & orang tua                                            */
/* -------------------------------------------------------------------------- */

async function assignClass(admin: AdminClient, studentId: string, input: EnrollmentInput) {
  const { data: cls, error: clsError } = await admin
    .from("classes")
    .select("id, academic_year_id")
    .eq("id", input.class_id)
    .maybeSingle();
  if (clsError) throw dbError(clsError, "assignClass:class");
  if (!cls) {
    throw new HttpError(422, "Kelas tidak ditemukan.", { class_id: "Kelas tidak ditemukan." });
  }

  if (input.student_number) {
    const { data: dup, error: dupError } = await admin
      .from("class_students")
      .select("id")
      .eq("class_id", input.class_id)
      .eq("student_number", input.student_number)
      .neq("student_id", studentId)
      .limit(1);
    if (dupError) throw dbError(dupError, "assignClass:dup");
    if (dup && dup.length > 0) {
      throw new HttpError(409, "Nomor induk sudah dipakai siswa lain di kelas ini.", {
        student_number: "Nomor induk sudah dipakai siswa lain di kelas ini.",
      });
    }
  }

  const patch: Record<string, unknown> = {};
  if (input.student_number !== undefined) patch.student_number = input.student_number;
  if (input.enrolled_at !== undefined) patch.enrolled_at = input.enrolled_at;
  if (input.class_status !== undefined) patch.status = input.class_status;

  const { data: existing, error: existingError } = await admin
    .from("class_students")
    .select("id, status")
    .eq("class_id", input.class_id)
    .eq("student_id", studentId)
    .maybeSingle();
  if (existingError) throw dbError(existingError, "assignClass:existing");

  if (existing) {
    if (Object.keys(patch).length > 0) {
      const { error } = await admin.from("class_students").update(patch).eq("id", existing.id);
      if (error) throw dbError(error, "assignClass:update");
    }
  } else {
    const { error } = await admin
      .from("class_students")
      .insert({ class_id: input.class_id, student_id: studentId, ...patch });
    if (error) throw dbError(error, "assignClass:insert");
  }

  // Pindah kelas: penempatan aktif lain pada tahun ajaran yang sama ditandai 'transferred'.
  const finalStatus = (patch.status as string | undefined) ?? existing?.status ?? "active";
  if (finalStatus === "active") {
    const { data: others, error: othersError } = await admin
      .from("class_students")
      .select("id, classes!inner(academic_year_id)")
      .eq("student_id", studentId)
      .eq("status", "active")
      .neq("class_id", input.class_id)
      .eq("classes.academic_year_id", cls.academic_year_id);
    if (othersError) throw dbError(othersError, "assignClass:others");

    const ids = (others ?? []).map((o: { id: string }) => o.id);
    if (ids.length > 0) {
      const { error } = await admin.from("class_students").update({ status: "transferred" }).in("id", ids);
      if (error) throw dbError(error, "assignClass:transfer");
    }
  }
}

/** Menyamakan daftar orang tua siswa dengan `parents` (tambah yang baru, hapus yang tidak ada). */
async function syncParents(admin: AdminClient, studentId: string, parents: ParentLink[]) {
  const ids = parents.map((p) => p.parent_id);

  if (ids.length > 0) {
    if (ids.includes(studentId)) {
      throw new HttpError(422, "Siswa tidak bisa menjadi orang tuanya sendiri.", {
        parents: "Siswa tidak bisa menjadi orang tuanya sendiri.",
      });
    }

    const { data: roles, error: rolesError } = await admin
      .from("user_roles")
      .select("user_id")
      .eq("role", "parent")
      .in("user_id", ids);
    if (rolesError) throw dbError(rolesError, "syncParents:roles");

    const valid = new Set((roles ?? []).map((r: { user_id: string }) => r.user_id));
    const invalid = ids.filter((id) => !valid.has(id));
    if (invalid.length > 0) {
      throw new HttpError(422, "Sebagian akun orang tua tidak ditemukan atau bukan role parent.", {
        parents: `parent_id tidak valid: ${invalid.join(", ")}`,
      });
    }

    const { error } = await admin.from("parent_student").upsert(
      parents.map((p) => ({ parent_id: p.parent_id, student_id: studentId, relationship: p.relationship })),
      { onConflict: "parent_id,student_id" }
    );
    if (error) throw dbError(error, "syncParents:upsert");
  }

  let del = admin.from("parent_student").delete().eq("student_id", studentId);
  if (ids.length > 0) del = del.not("parent_id", "in", `(${ids.join(",")})`);
  const { error } = await del;
  if (error) throw dbError(error, "syncParents:delete");
}

/* -------------------------------------------------------------------------- */
/*  CREATE                                                                    */
/* -------------------------------------------------------------------------- */

export async function createStudent(input: CreateStudentInput, actorId: string) {
  const admin = createAdminClient();

  const generated = input.password === null;
  const password = input.password ?? generateTemporaryPassword();

  // 1. Akun login
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: input.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: input.full_name },
  });

  if (createError || !created.user) {
    if (createError && isEmailTaken(createError)) {
      throw new HttpError(409, "Email sudah terdaftar.", { email: "Email sudah terdaftar." });
    }
    console.error("[siswa] createUser:", createError);
    throw new HttpError(500, "Gagal membuat akun siswa.");
  }

  const id = created.user.id;

  try {
    // 2. Profil (tidak ada trigger otomatis di auth.users, jadi dibuat di sini)
    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id,
        full_name: input.full_name,
        email: input.email,
        phone: input.phone,
        is_active: true,
        must_change_password: true,
      },
      { onConflict: "id" }
    );
    if (profileError) throw dbError(profileError, "createStudent:profile");

    // 3. Role
    const { error: roleError } = await admin
      .from("user_roles")
      .upsert({ user_id: id, role: "student" }, { onConflict: "user_id,role" });
    if (roleError) throw dbError(roleError, "createStudent:role");

    // 4. Kelas (opsional)
    if (input.enrollment) await assignClass(admin, id, input.enrollment);

    // 5. Orang tua (opsional)
    if (input.parents.length > 0) await syncParents(admin, id, input.parents);
  } catch (error) {
    // Menghapus akun auth ikut menghapus profil, role, kelas, dan relasi (ON DELETE CASCADE).
    const { error: rollbackError } = await admin.auth.admin.deleteUser(id);
    if (rollbackError) console.error("[siswa] rollback gagal untuk", id, rollbackError);
    throw error;
  }

  await writeAudit(admin, actorId, "create", id, { email: input.email, full_name: input.full_name });

  return {
    student: await getStudent(id),
    // Hanya dikembalikan jika dibuat otomatis; tampilkan sekali ke admin lalu jangan disimpan.
    ...(generated ? { temporary_password: password } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/*  UPDATE                                                                    */
/* -------------------------------------------------------------------------- */

export async function updateStudent(id: string, input: UpdateStudentInput, actorId: string) {
  if (id === actorId && input.is_active === false) {
    throw new HttpError(
      400,
      "Anda tidak bisa menonaktifkan akun Anda sendiri."
    );
  }
  const admin = createAdminClient();

  const { data: current, error: currentError } = await admin
    .from("profiles")
    .select("email")
    .eq("id", id)
    .maybeSingle();
  if (currentError) throw dbError(currentError, "updateStudent:current");

  const otherRoles = await assertStudent(admin, id);

  if (input.is_active === false && otherRoles.length > 0) {
    throw new HttpError(409, "Akun ini memiliki role lain selain siswa, sehingga tidak bisa dinonaktifkan dari sini.");
  }

  // 1. Auth: email dan/atau password
  let temporaryPassword: string | undefined;
  const authPatch: { email?: string; email_confirm?: boolean; password?: string } = {};
  if (input.email && input.email !== current?.email) {
    authPatch.email = input.email;
    authPatch.email_confirm = true;
  }
  if (input.reset_password) {
    temporaryPassword = generateTemporaryPassword();
    authPatch.password = temporaryPassword;
  }

  const emailChanged = authPatch.email !== undefined;
  if (Object.keys(authPatch).length > 0) {
    const { error } = await admin.auth.admin.updateUserById(id, authPatch);
    if (error) {
      if (isEmailTaken(error)) {
        throw new HttpError(409, "Email sudah dipakai akun lain.", { email: "Email sudah dipakai akun lain." });
      }
      console.error("[siswa] updateUserById:", error);
      throw new HttpError(500, "Gagal memperbarui akun siswa.");
    }
  }

  // 2. Profil
  const profilePatch: Record<string, unknown> = {};
  if (input.full_name !== undefined) profilePatch.full_name = input.full_name;
  if (input.email !== undefined) profilePatch.email = input.email;
  if (input.phone !== undefined) profilePatch.phone = input.phone;
  if (input.is_active !== undefined) profilePatch.is_active = input.is_active;
  if (input.reset_password) profilePatch.must_change_password = true;

  if (Object.keys(profilePatch).length > 0) {
    const { error } = await admin.from("profiles").update(profilePatch).eq("id", id);
    if (error) {
      // Kembalikan email auth agar tetap sinkron dengan profiles.
      if (emailChanged && current?.email) {
        await admin.auth.admin.updateUserById(id, { email: current.email, email_confirm: true });
      }
      throw dbError(error, "updateStudent:profile");
    }
  }

  // 3. Kelas & orang tua
  if (input.enrollment) await assignClass(admin, id, input.enrollment);
  if (input.parents) await syncParents(admin, id, input.parents);

  await writeAudit(admin, actorId, "update", id, {
    fields: Object.keys(input).filter((k) => k !== "reset_password"),
    ...(input.reset_password ? { password_reset: true } : {}),
  });

  return {
    student: await getStudent(id),
    ...(temporaryPassword ? { temporary_password: temporaryPassword } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/*  DELETE                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Default: nonaktifkan akun (is_active = false) — riwayat nilai, presensi, tugas,
 * kuis, dan rapor tetap tersimpan.
 *
 * permanent = true: hapus akun beserta SELURUH datanya. Karena FK-nya ON DELETE CASCADE,
 * grades, attendance_records, submissions, quiz_attempts, report_cards, class_students,
 * dan parent_student milik siswa ini ikut terhapus dan tidak bisa dikembalikan.
 */
export async function deleteStudent(id: string, actorId: string, permanent: boolean) {
  if (id === actorId) {
    throw new HttpError(400, "Anda tidak bisa menghapus atau menonaktifkan akun Anda sendiri.");
  }

  const admin = createAdminClient();
  const otherRoles = await assertStudent(admin, id);
  if (otherRoles.length > 0) {
    throw new HttpError(409, "Akun ini memiliki role lain selain siswa, sehingga tidak bisa dihapus dari sini.");
  }

  if (permanent) {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) {
      console.error("[siswa] deleteUser:", error);
      throw new HttpError(500, "Gagal menghapus akun siswa.");
    }
    await writeAudit(admin, actorId, "delete", id, { permanent: true });
    return { permanent: true as const };
  }

  const { error } = await admin.from("profiles").update({ is_active: false }).eq("id", id);
  if (error) throw dbError(error, "deleteStudent:deactivate");

  await writeAudit(admin, actorId, "deactivate", id, {});
  return { permanent: false as const };
}
