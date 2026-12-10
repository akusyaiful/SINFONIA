import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { handleError, HttpError, NO_STORE } from "@/lib/http/errors";
import { resetManagedAccountPassword, updateManagedAccount } from "@/lib/managed-accounts/service";
import { getGuardian } from "@/lib/wali/service";
import { parseUpdateManagedAccount, readJsonObject, validateAccountId } from "@/lib/managed-accounts/validation";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = validateAccountId((await params).id, "wali");
    const wali = await getGuardian(id);
    return NextResponse.json({ success: true, data: wali }, { headers: NO_STORE });
  } catch (error) {
    return handleError(error, "GET /api/wali/[id]");
  }
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const id = validateAccountId((await params).id, "wali");
    const input = parseUpdateManagedAccount(await readJsonObject(request));

    if (input.resetPassword) {
      const { account: wali, temporary_password } = await resetManagedAccountPassword("parent", id, auth.user.id);
      return NextResponse.json(
        { success: true, message: "Password wali berhasil direset.", data: wali, temporary_password },
        { headers: NO_STORE }
      );
    }

    const wali = await updateManagedAccount("parent", id, input.profile, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Data wali berhasil diperbarui.", data: wali },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "PATCH /api/wali/[id]");
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    if (request.nextUrl.searchParams.has("permanent")) {
      throw new HttpError(400, "Penghapusan permanen akun wali tidak didukung.");
    }
    const id = validateAccountId((await params).id, "wali");
    const wali = await updateManagedAccount("parent", id, { is_active: false }, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Akun wali berhasil dinonaktifkan.", data: wali },
      { headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "DELETE /api/wali/[id]");
  }
}
