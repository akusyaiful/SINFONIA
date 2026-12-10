import { HttpError } from "@/lib/http/errors";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9][0-9\s\-()]{4,18}[0-9]$/;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export type ManagedProfilePatch = {
  full_name?: string;
  email?: string;
  phone?: string | null;
  is_active?: boolean;
};

export type CreateManagedAccountInput = {
  full_name: string;
  email: string;
  phone: string | null;
};

export type ManagedAccountListParams = {
  search?: string;
  is_active?: boolean;
  page: number;
  per_page: number;
};

export function validateAccountId(id: string, label: string) {
  if (!UUID.test(id)) throw new HttpError(400, `ID ${label} tidak valid.`);
  return id.toLowerCase();
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "Body request bukan JSON yang valid.");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Body request harus berupa objek JSON.");
  }
  return body as Record<string, unknown>;
}

function parseProfileFields(body: Record<string, unknown>): ManagedProfilePatch {
  const errors: Record<string, string> = {};
  const fields: ManagedProfilePatch = {};

  if ("full_name" in body) {
    const name = typeof body.full_name === "string"
      ? body.full_name.trim().replace(/\s+/g, " ")
      : "";
    if (name.length < 2 || name.length > 150) {
      errors.full_name = "Nama lengkap wajib diisi (2–150 karakter).";
    } else {
      fields.full_name = name;
    }
  }

  if ("email" in body) {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 254 || !EMAIL.test(email)) errors.email = "Email tidak valid.";
    else fields.email = email;
  }

  if ("phone" in body) {
    const phone = typeof body.phone === "string" ? body.phone.trim() : undefined;
    if (body.phone === null || phone === "") fields.phone = null;
    else if (phone && PHONE.test(phone)) fields.phone = phone;
    else errors.phone = "Nomor telepon tidak valid.";
  }

  if ("is_active" in body) {
    if (typeof body.is_active === "boolean") fields.is_active = body.is_active;
    else errors.is_active = "is_active harus boolean.";
  }

  if (Object.keys(errors).length) throw new HttpError(422, "Data tidak valid.", errors);
  return fields;
}

export function parseCreateManagedAccount(body: Record<string, unknown>): CreateManagedAccountInput {
  const { full_name, email, phone } = parseProfileFields({
    full_name: body.full_name,
    email: body.email,
    phone: Object.hasOwn(body, "phone") ? body.phone : null,
  });
  return { full_name: full_name!, email: email!, phone: phone ?? null };
}

export function parseUpdateManagedAccount(body: Record<string, unknown>) {
  const profile = parseProfileFields(body);
  if ("reset_password" in body && typeof body.reset_password !== "boolean") {
    throw new HttpError(422, "Data tidak valid.", { reset_password: "reset_password harus boolean." });
  }

  if (body.reset_password === true) {
    if (Object.keys(profile).length) {
      throw new HttpError(422, "Kirim reset password dalam request terpisah.");
    }
    return { resetPassword: true as const };
  }

  if (!Object.keys(profile).length) throw new HttpError(400, "Tidak ada field yang diubah.");
  return { resetPassword: false as const, profile };
}

export function parseManagedAccountListParams(query: URLSearchParams): ManagedAccountListParams {
  const page = Number(query.get("page") ?? 1);
  const perPage = Number(query.get("per_page") ?? 20);
  const isActive = query.get("is_active");
  const search = query.get("search")?.trim();
  const errors: Record<string, string> = {};

  if (!Number.isSafeInteger(page) || page < 1 || page * perPage > 2_147_483_647) {
    errors.page = "Nomor halaman di luar rentang yang didukung.";
  }
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 100) {
    errors.per_page = "per_page harus bilangan bulat 1–100.";
  }
  if (isActive !== null && isActive !== "true" && isActive !== "false") {
    errors.is_active = "is_active harus true atau false.";
  }
  if (search && search.length > 100) errors.search = "search maksimal 100 karakter.";

  if (Object.keys(errors).length) {
    throw new HttpError(422, "Parameter query tidak valid.", errors);
  }
  return {
    page,
    per_page: perPage,
    search,
    is_active: isActive === null ? undefined : isActive === "true",
  };
}
