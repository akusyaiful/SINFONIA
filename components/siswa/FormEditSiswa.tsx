
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Save,
  Plus,
  Trash2,
  LoaderCircle,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  User,
  School,
  Users,
  ShieldCheck,
} from "lucide-react";

import Field, { inputCls } from "@/components/ui/Field";

import type {
  Student,
  StudentDetailResponse,
  StudentMetadata,
  StudentMetadataResponse,
  ParentOption,
  ParentOptionsResponse,
  UpdateStudentPayload,
  UpdateStudentResponse,
} from "@/lib/siswa/types";

type ParentRelation = {
  parent_id: string;
  relationship: string;
};

type FormValues = {
  fullName: string;
  email: string;
  phone: string;
  academicYearId: string;
  classId: string;
  studentNumber: string;
  parents: ParentRelation[];
};

const LIST_PATH = "/admin/pengguna/siswa";

const outline =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-primary/15 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50";

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
      <header className="flex items-center gap-3 border-b border-primary/10 bg-surface px-6 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>

        <div>
          <h2 className="font-heading text-lg font-bold">
            {title}
          </h2>

          <p className="mt-0.5 text-xs text-neutral/70">
            {description}
          </p>
        </div>
      </header>

      <div className="grid gap-5 p-6 md:grid-cols-6">
        {children}
      </div>
    </section>
  );
}

export default function FormEditSiswa({
  id,
}: {
  id: string;
}) {
  const router = useRouter();

  const detailPath =
    `${LIST_PATH}/${encodeURIComponent(id)}`;

  const [student, setStudent] =
    useState<Student | null>(null);

  const [metadata, setMetadata] =
    useState<StudentMetadata | null>(null);

  const [parentOptions, setParentOptions] =
    useState<ParentOption[]>([]);

  const [initialValues, setInitialValues] =
    useState<FormValues | null>(null);

  const [values, setValues] =
    useState<FormValues | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [submitError, setSubmitError] =
    useState<string | null>(null);

  const [fieldErrors, setFieldErrors] =
    useState<Record<string, string>>({});

  const [refreshKey, setRefreshKey] =
    useState(0);

  const submittingRef = useRef(false);

  // 1. Ambil data siswa dan pilihan form
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setLoading(true);
      setLoadError(null);

      try {
        const options: RequestInit = {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        };

        const [
          studentResponse,
          metadataResponse,
          parentsResponse,
        ] = await Promise.all([
          fetch(
            `/api/siswa/${encodeURIComponent(id)}`,
            options
          ),

          fetch("/api/siswa/metadata", options),

          fetch("/api/siswa/parents", options),
        ]);

        const studentResult: StudentDetailResponse =
          await studentResponse.json();

        const metadataResult: StudentMetadataResponse =
          await metadataResponse.json();

        const parentsResult: ParentOptionsResponse =
          await parentsResponse.json();

        if (
          !studentResponse.ok ||
          !studentResult.success ||
          !studentResult.data
        ) {
          throw new Error(
            studentResult.message ||
              "Gagal mengambil data siswa."
          );
        }

        if (
          !metadataResponse.ok ||
          !metadataResult.success
        ) {
          throw new Error(
            metadataResult.message ||
              "Gagal mengambil data akademik."
          );
        }

        if (
          !parentsResponse.ok ||
          !parentsResult.success
        ) {
          throw new Error(
            parentsResult.message ||
              "Gagal mengambil data wali."
          );
        }

        const currentStudent = studentResult.data;
        const currentMetadata = metadataResult.data;

        // Penempatan pada tahun ajaran aktif
        const activeEnrollment =
          currentStudent.enrollments.find(
            (item) =>
              item.status === "active" &&
              item.class?.academic_year_id ===
                currentMetadata.active_academic_year?.id
          );

        // Pertahankan wali lama meskipun akun wali
        // tersebut tidak ada pada pilihan wali aktif.
        const mergedParents = new Map<
          string,
          ParentOption
        >();

        for (const parent of parentsResult.data) {
          mergedParents.set(parent.id, parent);
        }

        for (const relation of currentStudent.parents ?? []) {
          if (!mergedParents.has(relation.parent_id)) {
            mergedParents.set(relation.parent_id, {
              id: relation.parent_id,
              full_name:
                relation.parent?.full_name ??
                "Wali tidak tersedia",
              email: relation.parent?.email ?? null,
              phone: relation.parent?.phone ?? null,
            });
          }
        }

        const formValues: FormValues = {
          fullName: currentStudent.full_name,
          email: currentStudent.email ?? "",
          phone: currentStudent.phone ?? "",

          academicYearId:
            activeEnrollment?.class?.academic_year_id ??
            currentMetadata.active_academic_year?.id ??
            "",

          classId:
            activeEnrollment?.class_id ?? "",

          studentNumber:
            activeEnrollment?.student_number ?? "",

          parents: (currentStudent.parents ?? []).map(
            (item) => ({
              parent_id: item.parent_id,
              relationship: item.relationship ?? "",
            })
          ),
        };

        if (controller.signal.aborted) return;

        setStudent(currentStudent);
        setMetadata(currentMetadata);

        setParentOptions(
          Array.from(mergedParents.values())
        );

        setInitialValues(formValues);
        setValues(formValues);
      } catch (error) {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Gagal memuat formulir edit."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => controller.abort();
  }, [id, refreshKey]);

  // 2. Update field
  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) {
    setValues((previous) =>
      previous
        ? { ...previous, [field]: value }
        : previous
    );
  }

  // 3. Tambahkan relasi wali
  function addParent() {
    if (!values || values.parents.length >= 5) {
      return;
    }

    const availableParent = parentOptions.find(
      (parent) =>
        !values.parents.some(
          (item) => item.parent_id === parent.id
        )
    );

    if (!availableParent) return;

    updateField("parents", [
      ...values.parents,
      {
        parent_id: availableParent.id,
        relationship: "Wali",
      },
    ]);
  }

  // 4. Ubah relasi wali
  function updateParent(
    index: number,
    field: keyof ParentRelation,
    value: string
  ) {
    setValues((previous) =>
      previous
        ? {
            ...previous,
            parents: previous.parents.map(
              (item, itemIndex) =>
                itemIndex === index
                  ? { ...item, [field]: value }
                  : item
            ),
          }
        : previous
    );
  }

  // 5. Hapus relasi wali dari form
  function removeParent(index: number) {
    setValues((previous) =>
      previous
        ? {
            ...previous,
            parents: previous.parents.filter(
              (_, itemIndex) =>
                itemIndex !== index
            ),
          }
        : previous
    );
  }

  // 6. Deteksi perubahan
  const isDirty =
    values !== null &&
    initialValues !== null &&
    JSON.stringify(values) !==
      JSON.stringify(initialValues);

  const availableClasses = (
    metadata?.classes ?? []
  ).filter(
    (item) =>
      item.academic_year_id === values?.academicYearId
  );

  // 7. Submit perubahan
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      submittingRef.current ||
      !values ||
      !initialValues ||
      !isDirty
    ) {
      return;
    }

    setSubmitError(null);
    setFieldErrors({});

    const fullName = values.fullName.trim();
    const email = values.email.trim().toLowerCase();
    const phone = values.phone.trim() || null;

    if (fullName.length < 2) {
      setSubmitError(
        "Nama lengkap minimal 2 karakter."
      );
      return;
    }

    if (!email) {
      setSubmitError(
        "Email login wajib diisi."
      );
      return;
    }

    const payload: UpdateStudentPayload = {};

    // Kirim hanya field yang berubah
    if (fullName !== initialValues.fullName.trim()) {
      payload.full_name = fullName;
    }

    if (
      email !==
      initialValues.email.trim().toLowerCase()
    ) {
      payload.email = email;
    }

    if (
      phone !==
      (initialValues.phone.trim() || null)
    ) {
      payload.phone = phone;
    }

    const classChanged =
      values.classId !== initialValues.classId ||
      values.academicYearId !==
        initialValues.academicYearId;

    const numberChanged =
      values.studentNumber.trim() !==
      initialValues.studentNumber.trim();

    // Backend tidak mendukung penghapusan
    // penempatan melalui class_id kosong.
    if (!values.classId && initialValues.classId) {
      setSubmitError(
        "Penempatan kelas lama tidak dapat dikosongkan. Pilih kelas pengganti."
      );
      return;
    }

    if (
      !values.classId &&
      (numberChanged || classChanged)
    ) {
      setSubmitError(
        "Pilih kelas terlebih dahulu."
      );
      return;
    }

    if (
      values.classId &&
      (classChanged || numberChanged)
    ) {
      if (
        !availableClasses.some(
          (item) => item.id === values.classId
        )
      ) {
        setSubmitError(
          "Pilihan kelas tidak valid."
        );
        return;
      }

      payload.class_id = values.classId;

      payload.student_number =
        values.studentNumber.trim() || null;

      payload.class_status = "active";
    }

    // Sinkronisasi relasi wali hanya jika berubah
    if (
      JSON.stringify(values.parents) !==
      JSON.stringify(initialValues.parents)
    ) {
      const ids = values.parents.map(
        (item) => item.parent_id
      );

      if (new Set(ids).size !== ids.length) {
        setSubmitError(
          "Akun wali tidak boleh dipilih dua kali."
        );
        return;
      }

      payload.parents = values.parents.map(
        (item) => ({
          parent_id: item.parent_id,
          relationship:
            item.relationship.trim() || null,
        })
      );
    }

    if (Object.keys(payload).length === 0) {
      setSubmitError(
        "Tidak ada perubahan yang perlu disimpan."
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch(
        `/api/siswa/${encodeURIComponent(id)}`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "same-origin",
          cache: "no-store",

          body: JSON.stringify(payload),
        }
      );

      const result: UpdateStudentResponse =
        await response.json();

      if (
        !response.ok ||
        !result.success
      ) {
        setFieldErrors(result.errors ?? {});

        throw new Error(
          result.message ||
            "Gagal memperbarui data siswa."
        );
      }

      router.replace(detailPath);
      router.refresh();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan."
      );

      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  // 8. Loading
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 rounded-2xl border border-primary/10 bg-white p-12 text-sm text-neutral/70">
        <LoaderCircle
          size={22}
          className="animate-spin text-primary"
        />

        Memuat data siswa...
      </div>
    );
  }

  // 9. Error ketika mengambil data
  if (loadError || !student || !values) {
    return (
      <div className="space-y-4 rounded-2xl border border-red-200 bg-white p-8 text-center">
        <AlertCircle
          size={32}
          className="mx-auto text-red-600"
        />

        <h2 className="font-heading text-lg font-bold">
          Form Edit Tidak Tersedia
        </h2>

        <p className="text-sm text-neutral/70">
          {loadError ?? "Data siswa tidak ditemukan."}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href={LIST_PATH}
            className={outline}
          >
            <ArrowLeft size={16} />
            Kembali
          </Link>

          <button
            type="button"
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
            className={outline}
          >
            <RefreshCw size={16} />
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  // 10. Render form
  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Informasi siswa */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-primary font-heading text-xl font-bold text-white">
            {student.full_name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((word) =>
                word.charAt(0).toUpperCase()
              )
              .join("")}
          </span>

          <div>
            <h2 className="font-heading text-xl font-bold">
              {student.full_name}
            </h2>

            <p className="mt-1 text-sm text-neutral/70">
              {student.email ?? "—"}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
            student.is_active
              ? "bg-secondary/15 text-emerald-800"
              : "bg-red-100 text-red-700"
          }`}
        >
          {student.is_active
            ? "Akun Aktif"
            : "Akun Nonaktif"}
        </span>
      </section>

      <fieldset
        disabled={submitting}
        className="space-y-6"
      >
        {/* Identitas siswa */}
        <Section
          icon={<User size={20} />}
          title="Identitas Pribadi Santri"
          description="Perbarui informasi dasar siswa."
        >
          <Field
            label="Nama Lengkap"
            required
            className="md:col-span-4"
          >
            <input
              required
              minLength={2}
              maxLength={150}
              value={values.fullName}
              onChange={(e) =>
                updateField(
                  "fullName",
                  e.target.value
                )
              }
              className={inputCls}
            />
          </Field>

          <Field
            label="Nomor Telepon"
            hint="Opsional"
            className="md:col-span-2"
          >
            <input
              type="tel"
              maxLength={21}
              value={values.phone}
              onChange={(e) =>
                updateField(
                  "phone",
                  e.target.value
                )
              }
              placeholder="08xxxxxxxxxx"
              className={inputCls}
            />
          </Field>
        </Section>

        {/* Penempatan akademik */}
        <Section
          icon={<School size={20} />}
          title="Penempatan Akademik & Rombel"
          description="Perbarui kelas dan nomor induk siswa."
        >
          <Field
            label="Tahun Ajaran"
            className="md:col-span-3"
          >
            <select
              value={values.academicYearId}
              onChange={(e) => {
                setValues((previous) =>
                  previous
                    ? {
                        ...previous,
                        academicYearId: e.target.value,
                        classId: "",
                      }
                    : previous
                );
              }}
              className={inputCls}
            >
              <option value="">
                Pilih tahun ajaran
              </option>

              {metadata?.academic_years.map(
                (year) => (
                  <option
                    key={year.id}
                    value={year.id}
                  >
                    {year.name}
                    {year.is_active
                      ? " (Aktif)"
                      : ""}
                  </option>
                )
              )}
            </select>
          </Field>

          <Field
            label="Rombongan Belajar"
            className="md:col-span-3"
          >
            <select
              disabled={!values.academicYearId}
              value={values.classId}
              onChange={(e) =>
                updateField(
                  "classId",
                  e.target.value
                )
              }
              className={inputCls}
            >
              <option value="">
                Pilih kelas
              </option>

              {availableClasses.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Nomor Induk Siswa"
            className="md:col-span-3"
          >
            <input
              disabled={!values.classId}
              maxLength={30}
              value={values.studentNumber}
              onChange={(e) =>
                updateField(
                  "studentNumber",
                  e.target.value
                )
              }
              className={`${inputCls} font-mono`}
            />
          </Field>

          {initialValues?.classId &&
            values.classId &&
            values.classId !==
              initialValues.classId && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 md:col-span-6">
                <p className="font-semibold">
                  Perubahan Penempatan Kelas
                </p>

                <p className="mt-1">
                  Jika kelas baru berada pada tahun
                  ajaran yang sama, penempatan
                  sebelumnya akan tercatat sebagai
                  pindah kelas.
                </p>
              </div>
            )}
        </Section>

        {/* Wali murid */}
        <Section
          icon={<Users size={20} />}
          title="Orang Tua / Wali Murid"
          description="Kelola relasi siswa dengan akun wali."
        >
          {values.parents.length === 0 && (
            <div className="rounded-xl bg-surface p-4 text-sm text-neutral/70 md:col-span-6">
              Belum ada akun wali yang dihubungkan.
            </div>
          )}

          {values.parents.map(
            (relation, index) => (
              <div
                key={index}
                className="grid gap-4 rounded-xl border border-primary/10 p-4 md:col-span-6 md:grid-cols-[1fr_180px_auto]"
              >
                <Field label="Akun Wali">
                  <select
                    required
                    value={relation.parent_id}
                    onChange={(e) =>
                      updateParent(
                        index,
                        "parent_id",
                        e.target.value
                      )
                    }
                    className={inputCls}
                  >
                    {parentOptions
                      .filter(
                        (parent) =>
                          parent.id ===
                            relation.parent_id ||
                          !values.parents.some(
                            (item) =>
                              item.parent_id ===
                              parent.id
                          )
                      )
                      .map((parent) => (
                        <option
                          key={parent.id}
                          value={parent.id}
                        >
                          {parent.full_name}
                          {parent.email
                            ? ` — ${parent.email}`
                            : ""}
                        </option>
                      ))}
                  </select>
                </Field>

                <Field label="Hubungan Keluarga">
                  <input
                    maxLength={30}
                    placeholder="Ayah / Ibu / Wali"
                    value={relation.relationship}
                    onChange={(e) =>
                      updateParent(
                        index,
                        "relationship",
                        e.target.value
                      )
                    }
                    className={inputCls}
                  />
                </Field>

                <button
                  type="button"
                  aria-label="Hapus relasi wali"
                  onClick={() =>
                    removeParent(index)
                  }
                  className="self-end rounded-lg p-3 text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )
          )}

          <div className="md:col-span-6">
            <button
              type="button"
              onClick={addParent}
              disabled={
                values.parents.length >= 5 ||
                values.parents.length >=
                  parentOptions.length
              }
              className={outline}
            >
              <Plus size={17} />
              Tambah Relasi Wali
            </button>
          </div>
        </Section>

        {/* Informasi akun */}
        <Section
          icon={<ShieldCheck size={20} />}
          title="Akses Portal & Autentikasi"
          description="Kelola identitas login siswa."
        >
          <Field
            label="Email Login"
            required
            className="md:col-span-6"
            hint="Perubahan email juga akan mengubah email yang digunakan untuk login."
          >
            <input
              type="email"
              required
              maxLength={254}
              value={values.email}
              onChange={(e) =>
                updateField(
                  "email",
                  e.target.value
                )
              }
              className={inputCls}
            />
          </Field>

          <div className="rounded-xl bg-tertiary/10 p-4 text-sm text-neutral/70 md:col-span-6">
            Perubahan data siswa tidak akan
            mengubah kata sandi maupun status
            aktif akun.
          </div>
        </Section>
      </fieldset>

      {/* Pesan error */}
      {submitError && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">
            {submitError}
          </p>

          {Object.keys(fieldErrors).length > 0 && (
            <ul className="list-disc space-y-1 pl-5">
              {Object.entries(fieldErrors).map(
                ([field, message]) => (
                  <li key={field}>
                    {message}
                  </li>
                )
              )}
            </ul>
          )}
        </div>
      )}

      {/* Form actions */}
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/10 bg-white p-4 shadow-lg">
        <p
          className={`text-sm ${
            isDirty
              ? "font-medium text-amber-700"
              : "text-neutral/60"
          }`}
        >
          {submitting
            ? "Menyimpan perubahan..."
            : isDirty
              ? "Ada perubahan yang belum disimpan."
              : "Belum ada perubahan data."}
        </p>

        <div className="flex flex-wrap gap-3">
          {!submitting && (
            <Link
              href={detailPath}
              className={outline}
            >
              Batal
            </Link>
          )}

          <button
            type="button"
            disabled={!isDirty || submitting}
            onClick={() => {
              setValues(initialValues);
              setSubmitError(null);
              setFieldErrors({});
            }}
            className={outline}
          >
            <RefreshCw size={16} />
            Reset Form
          </button>

          <button
            type="submit"
            disabled={!isDirty || submitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {submitting
              ? "Menyimpan..."
              : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </form>
  );
}
