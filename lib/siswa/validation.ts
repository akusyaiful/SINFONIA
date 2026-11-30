import { HttpError } from "./errors";

export const ENROLLMENT_STATUSES = [
  "active",
  "transferred",
  "graduated",
  "inactive",
] as const;

export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-()]{4,18}[0-9]$/;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidDate(value: string) {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/* -------------------------------------------------------------------------- */
/*  Tipe input                                                                */
/* -------------------------------------------------------------------------- */

export type ParentLink = {
  parent_id: string;
  relationship: string | null;
};

/** Field dari tabel `class_students` (penempatan siswa di kelas). */
export type EnrollmentInput = {
  class_id: string;
  student_number?: string | null;
  enrolled_at?: string;
  class_status?: EnrollmentStatus;
};

export type CreateStudentInput = {
  full_name: string;
  email: string;
  phone: string | null;
  password: string | null; // null = dibuatkan password sementara
  enrollment: EnrollmentInput | null;
  parents: ParentLink[];
};

export type UpdateStudentInput = {
  full_name?: string;
  email?: string;
  phone?: string | null;
  is_active?: boolean;
  reset_password?: boolean;
  enrollment?: EnrollmentInput;
  parents?: ParentLink[];
};

/* -------------------------------------------------------------------------- */
/*  Parser body                                                               */
/* -------------------------------------------------------------------------- */

type Errors = Record<string, string>;

function parseParents(value: unknown, errors: Errors): ParentLink[] | undefined {
  if (!Array.isArray(value) || value.length > 5) {
    errors.parents = "parents harus berupa array (maksimal 5 orang tua/wali).";
    return undefined;
  }

  const seen = new Set<string>();
  const result: ParentLink[] = [];

  for (const item of value) {
    if (!isRecord(item) || !isUuid(item.parent_id)) {
      errors.parents = "Setiap item parents wajib memiliki parent_id (UUID) yang valid.";
      return undefined;
    }
    if (seen.has(item.parent_id)) {
      errors.parents = "parent_id tidak boleh duplikat.";
      return undefined;
    }
    seen.add(item.parent_id);

    let relationship: string | null = null;
    if (item.relationship !== undefined && item.relationship !== null) {
      if (typeof item.relationship !== "string" || item.relationship.trim().length > 30) {
        errors.parents = "relationship maksimal 30 karakter.";
        return undefined;
      }
      relationship = item.relationship.trim() || null;
    }

    result.push({ parent_id: item.parent_id, relationship });
  }

  return result;
}

type Parsed = {
  full_name?: string;
  email?: string;
  phone?: string | null;
  password?: string;
  is_active?: boolean;
  reset_password?: boolean;
  class_id?: string | null;
  student_number?: string | null;
  enrolled_at?: string;
  class_status?: EnrollmentStatus;
  parents?: ParentLink[];
};

function parseBody(raw: unknown, mode: "create" | "update"): Parsed {
  if (!isRecord(raw)) {
    throw new HttpError(400, "Body request harus berupa objek JSON.");
  }

  const errors: Errors = {};
  const out: Parsed = {};
  const present = (key: string) => raw[key] !== undefined;

  // full_name
  if (mode === "create" || present("full_name")) {
    const v = raw.full_name;
    const name = typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "";
    if (name.length < 2 || name.length > 150) {
      errors.full_name = "Nama lengkap wajib diisi (2–150 karakter).";
    } else {
      out.full_name = name;
    }
  }

  // email
  if (mode === "create" || present("email")) {
    const v = raw.email;
    const email = typeof v === "string" ? v.trim().toLowerCase() : "";
    if (!EMAIL_RE.test(email) || email.length > 254) {
      errors.email = "Email tidak valid.";
    } else {
      out.email = email;
    }
  }

  // phone (boleh kosong / null)
  if (present("phone")) {
    const v = raw.phone;
    if (v === null || (typeof v === "string" && v.trim() === "")) {
      out.phone = null;
    } else if (typeof v === "string" && PHONE_RE.test(v.trim())) {
      out.phone = v.trim();
    } else {
      errors.phone = "Nomor telepon tidak valid.";
    }
  }

  // password (hanya saat create)
  if (mode === "create" && present("password") && raw.password !== null) {
    const v = raw.password;
    if (typeof v !== "string" || v.length < 8 || v.length > 72) {
      errors.password = "Password harus 8–72 karakter.";
    } else {
      out.password = v;
    }
  }

  // is_active & reset_password (hanya saat update)
  if (mode === "update") {
    if (present("is_active")) {
      if (typeof raw.is_active !== "boolean") errors.is_active = "is_active harus boolean.";
      else out.is_active = raw.is_active;
    }
    if (present("reset_password")) {
      if (typeof raw.reset_password !== "boolean") errors.reset_password = "reset_password harus boolean.";
      else out.reset_password = raw.reset_password;
    }
  }

  // penempatan kelas (class_students)
  if (present("class_id") && raw.class_id !== null) {
    if (!isUuid(raw.class_id)) errors.class_id = "class_id harus UUID yang valid.";
    else out.class_id = raw.class_id;
  }

  if (present("student_number")) {
    const v = raw.student_number;
    if (v === null || (typeof v === "string" && v.trim() === "")) {
      out.student_number = null;
    } else if (typeof v === "string" && v.trim().length <= 30) {
      out.student_number = v.trim();
    } else {
      errors.student_number = "Nomor induk maksimal 30 karakter.";
    }
  }

  if (present("enrolled_at")) {
    if (typeof raw.enrolled_at !== "string" || !isValidDate(raw.enrolled_at)) {
      errors.enrolled_at = "enrolled_at harus berformat YYYY-MM-DD yang valid.";
    } else {
      out.enrolled_at = raw.enrolled_at;
    }
  }

  if (present("class_status")) {
    if (!ENROLLMENT_STATUSES.includes(raw.class_status as EnrollmentStatus)) {
      errors.class_status = `class_status harus salah satu dari: ${ENROLLMENT_STATUSES.join(", ")}.`;
    } else {
      out.class_status = raw.class_status as EnrollmentStatus;
    }
  }

  const hasEnrollmentDetail =
    out.student_number !== undefined || out.enrolled_at !== undefined || out.class_status !== undefined;
  if (hasEnrollmentDetail && !out.class_id && !errors.class_id) {
    errors.class_id = "class_id wajib diisi jika mengirim student_number, enrolled_at, atau class_status.";
  }

  // orang tua / wali (parent_student)
  if (present("parents")) {
    out.parents = parseParents(raw.parents, errors);
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(422, "Data tidak valid.", errors);
  }

  return out;
}

function toEnrollment(p: Parsed): EnrollmentInput | undefined {
  if (!p.class_id) return undefined;
  return {
    class_id: p.class_id,
    ...(p.student_number !== undefined ? { student_number: p.student_number } : {}),
    ...(p.enrolled_at !== undefined ? { enrolled_at: p.enrolled_at } : {}),
    ...(p.class_status !== undefined ? { class_status: p.class_status } : {}),
  };
}

export function parseCreateStudent(raw: unknown): CreateStudentInput {
  const p = parseBody(raw, "create");
  return {
    full_name: p.full_name as string,
    email: p.email as string,
    phone: p.phone ?? null,
    password: p.password ?? null,
    enrollment: toEnrollment(p) ?? null,
    parents: p.parents ?? [],
  };
}

export function parseUpdateStudent(raw: unknown): UpdateStudentInput {
  const p = parseBody(raw, "update");
  const input: UpdateStudentInput = {
    ...(p.full_name !== undefined ? { full_name: p.full_name } : {}),
    ...(p.email !== undefined ? { email: p.email } : {}),
    ...(p.phone !== undefined ? { phone: p.phone } : {}),
    ...(p.is_active !== undefined ? { is_active: p.is_active } : {}),
    ...(p.reset_password !== undefined ? { reset_password: p.reset_password } : {}),
    ...(p.parents !== undefined ? { parents: p.parents } : {}),
  };
  const enrollment = toEnrollment(p);
  if (enrollment) input.enrollment = enrollment;

  if (Object.keys(input).length === 0) {
    throw new HttpError(400, "Tidak ada field yang diubah.");
  }
  return input;
}

/* -------------------------------------------------------------------------- */
/*  Query string untuk daftar siswa                                           */
/* -------------------------------------------------------------------------- */

export type ListParams = {
  search?: string;
  class_id?: string;
  status?: EnrollmentStatus;
  is_active?: boolean;
  page: number;
  per_page: number;
};

export function parseListParams(sp: URLSearchParams): ListParams {
  const errors: Errors = {};

  const page = Number(sp.get("page") ?? 1);
  const perPage = Number(sp.get("per_page") ?? 20);
  if (!Number.isInteger(page) || page < 1) errors.page = "page harus bilangan bulat ≥ 1.";
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 100) {
    errors.per_page = "per_page harus bilangan bulat 1–100.";
  }

  const classId = sp.get("class_id");
  if (classId && !isUuid(classId)) errors.class_id = "class_id harus UUID yang valid.";

  const status = sp.get("status");
  if (status && !ENROLLMENT_STATUSES.includes(status as EnrollmentStatus)) {
    errors.status = `status harus salah satu dari: ${ENROLLMENT_STATUSES.join(", ")}.`;
  }

  const isActive = sp.get("is_active");
  if (isActive && isActive !== "true" && isActive !== "false") {
    errors.is_active = "is_active harus true atau false.";
  }

  const search = sp.get("search")?.trim();
  if (search && search.length > 100) errors.search = "search maksimal 100 karakter.";

  if (Object.keys(errors).length > 0) {
    throw new HttpError(422, "Parameter query tidak valid.", errors);
  }

  return {
    page,
    per_page: perPage,
    ...(search ? { search } : {}),
    ...(classId ? { class_id: classId } : {}),
    ...(status ? { status: status as EnrollmentStatus } : {}),
    ...(isActive ? { is_active: isActive === "true" } : {}),
  };
}
