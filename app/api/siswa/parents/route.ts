
import { NextResponse } from "next/server";

import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleError, NO_STORE } from "@/lib/siswa/errors";

export async function GET() {
  // 1. Validasi akses admin
  const auth = await requireRole(["admin"]);

  if (!auth.authorized) {
    return auth.response;
  }

  try {
    // 2. Inisialisasi admin client
    const supabase = createAdminClient();

    // 3. Ambil akun orang tua yang aktif
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, full_name, email, phone, user_roles!inner(role)"
      )
      .eq("user_roles.role", "parent")
      .eq("is_active", true)
      .order("full_name", {
        ascending: true,
      });

    if (error) {
      console.error(
        "Student parent options error:",
        error
      );

      throw new Error(
        "Gagal mengambil daftar orang tua."
      );
    }

    // 4. Siapkan pilihan akun orang tua
    const parents = (data ?? []).map((parent) => ({
      id: parent.id,
      full_name: parent.full_name,
      email: parent.email,
      phone: parent.phone,
    }));

    // 5. Return response
    return NextResponse.json(
      {
        success: true,
        data: parents,
      },
      {
        status: 200,
        headers: NO_STORE,
      }
    );
  } catch (error) {
    return handleError(
      error,
      "GET /api/siswa/parents"
    );
  }
}
