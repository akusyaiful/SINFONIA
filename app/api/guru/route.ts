import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { handleError, NO_STORE } from "@/lib/http/errors";
import { createManagedAccount, listManagedAccounts } from "@/lib/managed-accounts/service";
import { parseCreateManagedAccount, parseManagedAccountListParams, readJsonObject } from "@/lib/managed-accounts/validation";

export async function GET(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const params = parseManagedAccountListParams(request.nextUrl.searchParams);
    const { items, pagination } = await listManagedAccounts("teacher", params);
    return NextResponse.json({ success: true, data: items, pagination }, { headers: NO_STORE });
  } catch (error) {
    return handleError(error, "GET /api/guru");
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return auth.response;

  try {
    const input = parseCreateManagedAccount(await readJsonObject(request));
    const { account: teacher, temporary_password } = await createManagedAccount("teacher", input, auth.user.id);
    return NextResponse.json(
      { success: true, message: "Akun guru berhasil dibuat.", data: teacher, temporary_password },
      { status: 201, headers: NO_STORE }
    );
  } catch (error) {
    return handleError(error, "POST /api/guru");
  }
}
