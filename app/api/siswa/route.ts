import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { HttpError, NO_STORE, handleError } from "@/lib/siswa/errors";
import { createStudent, listStudents } from "@/lib/siswa/service";
import { parseCreateStudent, parseListParams } from "@/lib/siswa/validation";

/**
 * GET /api/siswa?search=&class_id=&status=&is_active=&page=1&per_page=20
 * Daftar siswa (admin).
 */
export async function GET(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const params = parseListParams(request.nextUrl.searchParams);
    const { items, pagination } = await listStudents(params);

    return NextResponse.json(
      { success: true, data: items, pagination },
      { status: 200, headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "GET /api/siswa");
  }
}

/**
 * POST /api/siswa
 * Membuat akun siswa: auth user + profiles + user_roles(student)
 * (+ class_students dan parent_student jika dikirim).
 */
export async function POST(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Body request bukan JSON yang valid.");
    }

    const input = parseCreateStudent(body);
    const { student, temporary_password } = await createStudent(input, auth.user.id);

    return NextResponse.json(
      {
        success: true,
        message: "Siswa berhasil dibuat.",
        data: student,
        ...(temporary_password ? { temporary_password } : {}),
      },
      { status: 201, headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "POST /api/siswa");
  }
}
