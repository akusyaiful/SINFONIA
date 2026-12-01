
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

const ALLOWED_ROLES = [
  "admin",
  "teacher",
  "student",
  "parent",
] as const;

const NO_STORE = {
  "Cache-Control": "private, no-store",
};

export async function PATCH(request: Request) {
  try {
    // 1. Validasi autentikasi, status akun, dan role
    const auth = await requireRole([...ALLOWED_ROLES]);

    if (!auth.authorized) {
      return auth.response;
    }

    const { supabase, user } = auth;

    // 2. Baca request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format JSON tidak valid.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Data yang dikirim tidak valid.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    const input = body as Record<string, unknown>;

    // 3. Validasi field yang diperbolehkan
    const allowedFields = [
      "current_password",
      "new_password",
      "confirm_password",
    ];

    const invalidFields = Object.keys(input).filter(
      (key) => !allowedFields.includes(key)
    );

    if (invalidFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Terdapat field yang tidak diperbolehkan.",
          invalidFields,
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 4. Ambil data password
    const currentPassword = input.current_password;
    const newPassword = input.new_password;
    const confirmPassword = input.confirm_password;

    // 5. Validasi tipe dan kelengkapan password
    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      !currentPassword.trim() ||
      !newPassword.trim() ||
      !confirmPassword.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Semua field password wajib diisi.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 6. Validasi panjang password baru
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

    // 7. Validasi konfirmasi password
    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Konfirmasi password baru tidak cocok.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 8. Pastikan password baru berbeda
    if (newPassword === currentPassword) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password baru harus berbeda dari password lama.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 9. Pastikan email pengguna tersedia
    if (!user.email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email pengguna tidak ditemukan.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 10. Buat client sementara untuk verifikasi
    const verifyClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );

    // 11. Verifikasi password lama
    const {
      data: verifiedUser,
      error: verifyError,
    } = await verifyClient.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (
      verifyError ||
      !verifiedUser.user ||
      verifiedUser.user.id !== user.id
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Password lama yang dimasukkan tidak benar.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 12. Akhiri session sementara
    const { error: signOutError } =
      await verifyClient.auth.signOut({
        scope: "local",
      });

    if (signOutError) {
      console.error(
        "Verification session cleanup error:",
        signOutError.message
      );

      return NextResponse.json(
        {
          success: false,
          message: "Gagal menyelesaikan verifikasi password.",
        },
        { status: 500, headers: NO_STORE }
      );
    }

    // 13. Perbarui password menggunakan session utama
    const { error: updatePasswordError } =
      await supabase.auth.updateUser({
        password: newPassword,
      });

    if (updatePasswordError) {
      return NextResponse.json(
        {
          success: false,
          message: "Gagal memperbarui password.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    // 14. Kirim response berhasil
    return NextResponse.json(
      {
        success: true,
        message: "Password berhasil diperbarui.",
        data: {
          must_change_password: false,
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
