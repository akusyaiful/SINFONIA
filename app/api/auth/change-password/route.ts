
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const NO_STORE = {
  "Cache-Control": "private, no-store",
};

export async function POST(request: Request) {
  try {
    // 1. Periksa session pengguna
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Silakan login terlebih dahulu.",
        },
        { status: 401, headers: NO_STORE }
      );
    }

    // 2. Validasi format JSON
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format request tidak valid.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Format data tidak valid.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    const input = body as Record<string, unknown>;
    const { newPassword, confirmPassword } = input;

    // 3. Validasi input password
    if (
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      !newPassword.trim() ||
      !confirmPassword.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Password baru dan konfirmasi wajib diisi.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    if (
      newPassword.length < 8 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password minimal 8 karakter dan maksimal 72 byte.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Konfirmasi password tidak cocok.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 4. Ambil profil pengguna
    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, is_active, must_change_password")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      return NextResponse.json(
        {
          success: false,
          message: "Gagal memeriksa profil pengguna.",
        },
        { status: 500, headers: NO_STORE }
      );
    }

    if (!profile) {
      return NextResponse.json(
        {
          success: false,
          message: "Profil pengguna tidak ditemukan.",
        },
        { status: 404, headers: NO_STORE }
      );
    }

    if (!profile.is_active) {
      return NextResponse.json(
        {
          success: false,
          message: "Akun pengguna tidak aktif.",
        },
        { status: 403, headers: NO_STORE }
      );
    }

    // 5. Pastikan pengguna wajib mengganti password
    if (!profile.must_change_password) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Pengguna tidak diwajibkan mengganti password sementara.",
        },
        { status: 403, headers: NO_STORE }
      );
    }

    // 6. Siapkan admin client sebelum mengubah password
    const admin = createAdminClient();

    // 7. Ubah password melalui session pengguna
    const { error: passwordError } =
      await supabase.auth.updateUser({
        password: newPassword,
      });

    if (passwordError) {
      return NextResponse.json(
        {
          success: false,
          message: "Gagal mengubah password.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 8. Perbarui kolom sensitif melalui admin client
    const {
      data: updatedProfile,
      error: updateProfileError,
    } = await admin
      .from("profiles")
      .update({
        must_change_password: false,
      })
      .eq("id", user.id)
      .eq("is_active", true)
      .eq("must_change_password", true)
      .select("id, must_change_password")
      .maybeSingle();

    if (updateProfileError || !updatedProfile) {
      console.error(
        "Update password status error:",
        updateProfileError
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Password sudah berubah, tetapi status profil gagal diperbarui. Silakan hubungi administrator.",
        },
        { status: 500, headers: NO_STORE }
      );
    }

    // 9. Kirim response berhasil
    return NextResponse.json(
      {
        success: true,
        message: "Password berhasil diubah.",
        data: {
          must_change_password:
            updatedProfile.must_change_password,
        },
      },
      { status: 200, headers: NO_STORE }
    );
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan pada server.",
      },
      { status: 500, headers: NO_STORE }
    );
  }
}
