
import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/authorization";
import { homePathForRoles } from "@/lib/auth/redirect";
import { createAdminClient } from "@/lib/supabase/admin";

import type { StudentDashboardProfile } from "./types";

export const getStudentDashboard = cache(
  async (): Promise<StudentDashboardProfile> => {
    // Hindari prerender untuk data pengguna
    await connection();

    // 1. Validasi role siswa
    const auth = await requireRole(["student"]);

    if (!auth.authorized) {
      if (auth.response.status === 401) {
        redirect("/login?redirectTo=/student");
      }

      const body = await auth.response.json();

      if (body.code === "PASSWORD_CHANGE_REQUIRED") {
        redirect("/change-password");
      }

      if (auth.roles.length > 0) {
        redirect(homePathForRoles(auth.roles));
      }

      throw new Error(
        "Akses dashboard siswa tidak diizinkan."
      );
    }

    // 2. Ambil profil pengguna sendiri
    const { data: profile, error: profileError } =
      await auth.supabase
        .from("profiles")
        .select("id, full_name, email, avatar_url")
        .eq("id", auth.user.id)
        .maybeSingle();

    if (profileError || !profile) {
      console.error(
        "Student profile error:",
        profileError
      );

      throw new Error(
        "Gagal mengambil profil siswa."
      );
    }

    // Admin client hanya digunakan di server
    // setelah role pengguna divalidasi.
    const admin = createAdminClient();

    // 3. Ambil tahun ajaran aktif
    const {
      data: academicYear,
      error: academicYearError,
    } = await admin
      .from("academic_years")
      .select("id, name")
      .eq("is_active", true)
      .maybeSingle();

    if (academicYearError) {
      throw new Error(
        "Gagal mengambil tahun ajaran."
      );
    }

    let className: string | null = null;
    let studentNumber: string | null = null;

    // 4. Ambil penempatan kelas milik siswa
    if (academicYear) {
      const { data: enrollment, error } =
        await admin
          .from("class_students")
          .select(
            `student_number,
            classes!inner(
              id,
              name,
              academic_year_id
            )`
          )
          .eq("student_id", auth.user.id)
          .eq("status", "active")
          .eq(
            "classes.academic_year_id",
            academicYear.id
          )
          .order("enrolled_at", {
            ascending: false,
          })
          .limit(1)
          .maybeSingle();

      if (error) {
        console.error(
          "Student enrollment error:",
          error
        );

        throw new Error(
          "Gagal mengambil penempatan kelas siswa."
        );
      }

      if (enrollment) {
        const classData = Array.isArray(
          enrollment.classes
        )
          ? enrollment.classes[0]
          : enrollment.classes;

        className = classData?.name ?? null;

        studentNumber =
          enrollment.student_number ?? null;
      }
    }

    // 5. Return data dashboard
    return {
      id: profile.id,
      fullName: profile.full_name,
      email: profile.email,
      avatarUrl: profile.avatar_url,
      className,
      studentNumber,
      academicYear: academicYear?.name ?? null,
    };
  }
);
