import "server-only";
import { HttpError } from "@/lib/http/errors";
import type { createAdminClient } from "@/lib/supabase/admin";

export async function placeStudent(admin: ReturnType<typeof createAdminClient>, args: {
  p_student: string; p_class: string; p_input: Record<string, unknown>;
}) {
  const { data, error } = await admin.rpc("admin_place_student", args);
  if (!error) return data;
  switch (error.code) {
    case "P0002": throw new HttpError(404, "Kelas tidak ditemukan.");
    case "P0001": throw new HttpError(409, "Penempatan sudah berubah atau kelas berbeda tahun ajaran. Muat ulang daftar.");
    case "22023": throw new HttpError(422, "Periksa akun siswa dan nomor induk.");
    case "23505": throw new HttpError(409, "Nomor induk sudah dipakai di kelas tujuan.", {
      student_number: "Nomor induk sudah dipakai di kelas ini.",
    });
    default: throw error;
  }
}
