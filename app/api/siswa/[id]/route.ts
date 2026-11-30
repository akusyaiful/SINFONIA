import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { HttpError, NO_STORE, handleError } from "@/lib/siswa/errors";
import { deleteStudent, getStudent, updateStudent } from "@/lib/siswa/service";
import { isUuid, parseUpdateStudent } from "@/lib/siswa/validation";

type Context = { params: Promise<{ id: string }> };

async function resolveId(ctx: Context) {
  const { id } = await ctx.params;
  if (!isUuid(id)) throw new HttpError(400, "ID siswa tidak valid.");
  return id;
}

/** GET /api/siswa/:id — detail siswa beserta kelas dan orang tua. */
export async function GET(_request: NextRequest, ctx: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = await resolveId(ctx);
    const student = await getStudent(id);

    return NextResponse.json({ success: true, data: student }, { status: 200, headers: NO_STORE });
  } catch (error) {
    return handleError(error, "GET /api/siswa/[id]");
  }
}

/**
 * PATCH /api/siswa/:id
 * Mengubah sebagian field: full_name, email, phone, is_active, reset_password,
 * penempatan kelas (class_id [+ student_number, enrolled_at, class_status]), dan parents.
 */
export async function PATCH(request: NextRequest, ctx: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = await resolveId(ctx);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Body request bukan JSON yang valid.");
    }

    const input = parseUpdateStudent(body);
    const { student, temporary_password } = await updateStudent(id, input, auth.user.id);

    return NextResponse.json(
      {
        success: true,
        message: "Data siswa berhasil diperbarui.",
        data: student,
        ...(temporary_password ? { temporary_password } : {}),
      },
      { status: 200, headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "PATCH /api/siswa/[id]");
  }
}

/**
 * DELETE /api/siswa/:id            -> menonaktifkan akun (aman, data tetap ada)
 * DELETE /api/siswa/:id?permanent=true -> menghapus akun dan seluruh datanya
 */
export async function DELETE(request: NextRequest, ctx: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = await resolveId(ctx);
    const permanent = request.nextUrl.searchParams.get("permanent") === "true";
    const result = await deleteStudent(id, auth.user.id, permanent);

    return NextResponse.json(
      {
        success: true,
        message: result.permanent
          ? "Siswa dan seluruh datanya berhasil dihapus permanen."
          : "Siswa berhasil dinonaktifkan.",
      },
      { status: 200, headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "DELETE /api/siswa/[id]");
  }
}
