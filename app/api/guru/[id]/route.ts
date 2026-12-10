import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { handleError, HttpError, NO_STORE } from "@/lib/http/errors";
import { getManagedAccount, resetManagedAccountPassword, updateManagedAccount } from "@/lib/managed-accounts/service";
import { parseUpdateManagedAccount, readJsonObject, validateAccountId } from "@/lib/managed-accounts/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = validateAccountId((await params).id, "guru");
    const teacher = await getManagedAccount("teacher", id);
    return NextResponse.json({ success: true, data: teacher }, { headers: NO_STORE });
  } catch (error) {
    return handleError(error, "GET /api/guru/[id]");
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = validateAccountId((await params).id, "guru");
    const input = parseUpdateManagedAccount(await readJsonObject(request));

    if (input.resetPassword) {
      const { account: teacher, temporary_password } = await resetManagedAccountPassword("teacher", id, auth.user.id);
      return NextResponse.json(
        { success: true, message: "Password guru berhasil direset.", data: teacher, temporary_password },
        { headers: NO_STORE }
      );
    }

    const teacher = await updateManagedAccount("teacher", id, input.profile, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Data guru berhasil diperbarui.", data: teacher },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "PATCH /api/guru/[id]");
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    if (request.nextUrl.searchParams.has("permanent")) {
      throw new HttpError(400, "Penghapusan permanen akun guru tidak didukung.");
    }
    const id = validateAccountId((await params).id, "guru");
    const teacher = await updateManagedAccount("teacher", id, { is_active: false }, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Akun guru berhasil dinonaktifkan.", data: teacher },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "DELETE /api/guru/[id]");
  }
}
