
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";

import Link from "next/link";

import {
  AtSign,
  KeyRound,
  Copy,
  UserPlus,
  CircleCheck,
  LoaderCircle,
  Plus,
  Trash2,
  AlertCircle,
} from "lucide-react";

import Field, { inputCls } from "@/components/ui/Field";

import type {
  StudentMetadata,
  StudentMetadataResponse,
  ParentOption,
  ParentOptionsResponse,
  CreateStudentPayload,
  CreateStudentResponse,
} from "@/lib/siswa/types";

const LIST_PATH = "/admin/pengguna/siswa";

type ParentRelation = {
  parent_id: string;
  relationship: string;
};

type CreatedAccount = {
  name: string;
  email: string;
  password: string | null;
};

function Section({
  no,
  title,
  note,
  children,
}: {
  no: number;
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b border-primary/10 bg-surface px-6 py-4">
        <h2 className="flex items-center gap-3 font-heading text-lg font-bold">
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-sm text-white">
            {no}
          </span>

          {title}
        </h2>

        <span className="hidden text-xs text-neutral/70 sm:block">
          {note}
        </span>
      </header>

      <div className="grid gap-5 p-6 md:grid-cols-6">
        {children}
      </div>
    </section>
  );
}

export default function FormTambahSiswa() {
  // 1. Identitas siswa
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // 2. Penempatan akademik
  const [academicYearId, setAcademicYearId] =
    useState("");

  const [classId, setClassId] = useState("");

  const [studentNumber, setStudentNumber] =
    useState("");

  // 3. Relasi orang tua
  const [parentRelations, setParentRelations] =
    useState<ParentRelation[]>([]);

  // 4. Data pendukung
  const [metadata, setMetadata] =
    useState<StudentMetadata | null>(null);

  const [parentOptions, setParentOptions] =
    useState<ParentOption[]>([]);

  // 5. Loading dan error
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [submitError, setSubmitError] =
    useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string>
  >({});

  const [refreshKey, setRefreshKey] = useState(0);

  // 6. Informasi akun setelah berhasil dibuat
  const [createdAccount, setCreatedAccount] =
    useState<CreatedAccount | null>(null);

  const [copyMessage, setCopyMessage] =
    useState("");

  const submittingRef = useRef(false);

  // 7. Ambil metadata dan pilihan orang tua
  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      setLoading(true);
      setLoadError(null);

      try {
        const [metadataResponse, parentsResponse] =
          await Promise.all([
            fetch("/api/siswa/metadata", {
              credentials: "same-origin",
              cache: "no-store",
              signal: controller.signal,
            }),

            fetch("/api/siswa/parents", {
              credentials: "same-origin",
              cache: "no-store",
              signal: controller.signal,
            }),
          ]);

        const metadataResult: StudentMetadataResponse =
          await metadataResponse.json();

        const parentsResult: ParentOptionsResponse =
          await parentsResponse.json();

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
              "Gagal mengambil pilihan wali murid."
          );
        }

        if (!controller.signal.aborted) {
          setMetadata(metadataResult.data);

          setParentOptions(parentsResult.data);

          setAcademicYearId(
            metadataResult.data.active_academic_year
              ?.id ?? ""
          );

          setClassId("");
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Gagal memuat data pendukung."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadOptions();

    return () => controller.abort();
  }, [refreshKey]);

  // 8. Filter kelas berdasarkan tahun ajaran
  const availableClasses = (
    metadata?.classes ?? []
  ).filter(
    (item) =>
      item.academic_year_id === academicYearId
  );

  // 9. Tambah relasi orang tua
  function addParent() {
    if (
      parentRelations.length >= 5 ||
      parentRelations.length >= parentOptions.length
    ) {
      return;
    }

    const unusedParent = parentOptions.find(
      (parent) =>
        !parentRelations.some(
          (item) =>
            item.parent_id === parent.id
        )
    );

    if (!unusedParent) return;

    setParentRelations((previous) => [
      ...previous,
      {
        parent_id: unusedParent.id,
        relationship: "Wali",
      },
    ]);
  }

  // 10. Update relasi orang tua
  function updateParent(
    index: number,
    key: keyof ParentRelation,
    value: string
  ) {
    setParentRelations((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [key]: value,
            }
          : item
      )
    );
  }

  // 11. Hapus relasi orang tua
  function removeParent(index: number) {
    setParentRelations((previous) =>
      previous.filter(
        (_, itemIndex) => itemIndex !== index
      )
    );
  }

  // 12. Submit form
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      submittingRef.current ||
      loading ||
      loadError ||
      createdAccount
    ) {
      return;
    }

    setSubmitError(null);
    setFieldErrors({});

    if (fullName.trim().length < 2) {
      setSubmitError(
        "Nama lengkap minimal 2 karakter."
      );
      return;
    }

    if (!email.trim()) {
      setSubmitError(
        "Email login siswa wajib diisi."
      );
      return;
    }

    if (studentNumber.trim() && !classId) {
      setSubmitError(
        "Pilih kelas sebelum mengisi nomor induk."
      );
      return;
    }

    if (
      classId &&
      !availableClasses.some(
        (item) => item.id === classId
      )
    ) {
      setSubmitError("Pilihan kelas tidak valid.");
      return;
    }

    const parentIds = parentRelations.map(
      (item) => item.parent_id
    );

    if (
      new Set(parentIds).size !== parentIds.length
    ) {
      setSubmitError(
        "Akun wali tidak boleh dipilih lebih dari sekali."
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      // 13. Siapkan payload sesuai kontrak API
      const payload: CreateStudentPayload = {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || null,

        // Password dibuat otomatis oleh backend
        password: null,

        ...(classId
          ? {
              class_id: classId,
              student_number:
                studentNumber.trim() || null,
              class_status: "active" as const,
            }
          : {}),

        parents: parentRelations.map((item) => ({
          parent_id: item.parent_id,
          relationship:
            item.relationship.trim() || null,
        })),
      };

      // 14. Kirim request
      const response = await fetch("/api/siswa", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        credentials: "same-origin",
        cache: "no-store",

        body: JSON.stringify(payload),
      });

      const result: CreateStudentResponse =
        await response.json();

      if (
        !response.ok ||
        !result.success ||
        !result.data
      ) {
        setFieldErrors(result.errors ?? {});

        throw new Error(
          result.message ||
            "Gagal mendaftarkan siswa."
        );
      }

      // 15. Simpan kredensial hanya di state
      setCreatedAccount({
        name: result.data.full_name,
        email:
          result.data.email ?? payload.email,
        password:
          result.temporary_password ?? null,
      });

      setCopyMessage("");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan siswa."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  // 16. Salin kredensial
  async function copyCredentials() {
    if (!createdAccount?.password) return;

    const credentials = [
      "Akun SINFONIA",
      `Nama: ${createdAccount.name}`,
      `Email: ${createdAccount.email}`,
      `Password sementara: ${createdAccount.password}`,
      "",
      "Wajib mengganti password saat login pertama.",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(
        credentials
      );

      setCopyMessage(
        "Kredensial berhasil disalin."
      );
    } catch {
      setCopyMessage(
        "Gagal menyalin. Silakan salin secara manual."
      );
    }
  }

  // 17. Tampilan setelah berhasil
  if (createdAccount) {
    return (
      <div className="mt-8 rounded-2xl border border-secondary/20 bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto max-w-xl space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-secondary/15 text-secondary">
              <CircleCheck size={34} />
            </div>

            <h2 className="font-heading text-2xl font-extrabold">
              Siswa Berhasil Didaftarkan
            </h2>

            <p className="mt-2 text-sm text-neutral/70">
              Akun {createdAccount.name} berhasil dibuat.
            </p>
          </div>

          <div className="space-y-4 rounded-xl border border-primary/10 bg-surface p-5">
            <Field label="Email Login">
              <input
                readOnly
                value={createdAccount.email}
                className={inputCls}
              />
            </Field>

            <Field label="Password Sementara">
              <input
                readOnly
                value={
                  createdAccount.password ??
                  "Tidak tersedia"
                }
                className={`${inputCls} font-mono`}
              />
            </Field>

            <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              <AlertCircle
                size={20}
                className="shrink-0"
              />

              <p>
                Password sementara hanya ditampilkan
                pada halaman ini. Salin sebelum kembali
                ke daftar siswa dan berikan secara aman
                kepada siswa atau wali yang berwenang.
              </p>
            </div>

            {createdAccount.password && (
              <button
                type="button"
                onClick={copyCredentials}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
              >
                <Copy size={17} />
                Salin Kredensial
              </button>
            )}

            {copyMessage && (
              <p
                role="status"
                className="text-center text-sm text-primary"
              >
                {copyMessage}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              window.location.replace(LIST_PATH)
            }
            className="inline-flex w-full items-center justify-center rounded-lg border border-primary/20 px-4 py-3 text-sm font-semibold text-primary hover:bg-primary/5"
          >
            Kembali ke Daftar Siswa
          </button>
        </div>
      </div>
    );
  }

  // 18. Loading pilihan form
  if (loading) {
    return (
      <div className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-primary/10 bg-white p-12 text-sm text-neutral/70">
        <LoaderCircle
          size={22}
          className="animate-spin"
        />

        Memuat data pendaftaran...
      </div>
    );
  }

  // 19. Error data pendukung
  if (loadError) {
    return (
      <div
        role="alert"
        className="mt-8 space-y-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
      >
        <p>{loadError}</p>

        <button
          type="button"
          onClick={() =>
            setRefreshKey((value) => value + 1)
          }
          className="font-semibold underline"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  // 20. Render form pendaftaran
  return (
    <form
      className="mt-8 space-y-6"
      onSubmit={handleSubmit}
    >
      <fieldset
        disabled={submitting}
        className="space-y-6"
      >
        {/* Section 1: Identitas siswa */}
        <Section
          no={1}
          title="Identitas Pribadi Santri"
          note="Informasi dasar siswa"
        >
          <Field
            className="md:col-span-4"
            label="Nama Lengkap Santri"
            required
            hint="Gunakan nama lengkap siswa."
          >
            <input
              required
              minLength={2}
              maxLength={150}
              value={fullName}
              onChange={(e) =>
                setFullName(e.target.value)
              }
              placeholder="Masukkan nama lengkap"
              className={inputCls}
            />
          </Field>

          <Field
            className="md:col-span-2"
            label="Nomor Telepon"
            hint="Opsional"
          >
            <input
              type="tel"
              maxLength={20}
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value)
              }
              placeholder="08xxxxxxxxxx"
              className={inputCls}
            />
          </Field>
        </Section>

        {/* Section 2: Penempatan akademik */}
        <Section
          no={2}
          title="Penempatan Akademik & Rombel"
          note="Tahun ajaran dan kelas"
        >
          <Field
            className="md:col-span-3"
            label="Tahun Ajaran"
          >
            <select
              value={academicYearId}
              onChange={(e) => {
                setAcademicYearId(e.target.value);
                setClassId("");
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
            className="md:col-span-3"
            label="Rombongan Belajar"
            hint="Penempatan kelas bersifat opsional."
          >
            <select
              value={classId}
              disabled={!academicYearId}
              onChange={(e) =>
                setClassId(e.target.value)
              }
              className={`${inputCls} disabled:opacity-50`}
            >
              <option value="">
                Belum ditempatkan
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
            className="md:col-span-3"
            label="Nomor Induk Siswa"
            hint="Nomor induk pada penempatan kelas."
          >
            <input
              maxLength={30}
              value={studentNumber}
              disabled={!classId}
              onChange={(e) =>
                setStudentNumber(e.target.value)
              }
              placeholder="NF-2026-0013"
              className={`${inputCls} font-mono disabled:opacity-50`}
            />
          </Field>
        </Section>

        {/* Section 3: Orang tua */}
        <Section
          no={3}
          title="Data Orang Tua / Wali Murid"
          note="Hubungkan akun wali terdaftar"
        >
          {parentRelations.length === 0 && (
            <div className="rounded-xl bg-surface p-4 text-sm text-neutral/70 md:col-span-6">
              Belum ada akun wali yang dihubungkan.
              Relasi wali dapat ditambahkan sekarang
              atau pada tahap berikutnya.
            </div>
          )}

          {parentRelations.map((relation, index) => (
            <div
              key={index}
              className="grid gap-4 rounded-xl border border-primary/10 p-4 md:col-span-6 md:grid-cols-[1fr_180px_auto]"
            >
              <Field label="Akun Wali Murid">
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
                        !parentRelations.some(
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
                <select
                  value={relation.relationship}
                  onChange={(e) =>
                    updateParent(
                      index,
                      "relationship",
                      e.target.value
                    )
                  }
                  className={inputCls}
                >
                  <option value="Ayah">Ayah</option>
                  <option value="Ibu">Ibu</option>
                  <option value="Wali">Wali</option>
                  <option value="Lainnya">
                    Lainnya
                  </option>
                </select>
              </Field>

              <button
                type="button"
                aria-label="Hapus relasi wali"
                onClick={() => removeParent(index)}
                className="self-end rounded-lg p-3 text-red-600 hover:bg-red-50"
              >
                <Trash2 size={19} />
              </button>
            </div>
          ))}

          <div className="md:col-span-6">
            <button
              type="button"
              onClick={addParent}
              disabled={
                parentOptions.length === 0 ||
                parentRelations.length >= 5 ||
                parentRelations.length >=
                  parentOptions.length
              }
              className="inline-flex items-center gap-2 rounded-lg border border-primary/20 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={17} />
              Tambah Relasi Wali
            </button>

            {parentOptions.length === 0 && (
              <p className="mt-2 text-xs text-neutral/60">
                Belum ada akun wali aktif.
              </p>
            )}
          </div>
        </Section>

        {/* Section 4: Akun portal */}
        <Section
          no={4}
          title="Akses Portal & Autentikasi"
          note="Kredensial akun SINFONIA"
        >
          <Field
            className="md:col-span-6"
            label="Email Login Siswa"
            required
            hint="Email ini digunakan siswa untuk login."
          >
            <div className="relative">
              <AtSign
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral/50"
              />

              <input
                required
                type="email"
                maxLength={254}
                autoComplete="off"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="siswa@example.com"
                className={`${inputCls} pl-10`}
              />
            </div>
          </Field>

          <div className="flex items-start gap-3 rounded-xl bg-tertiary/10 p-4 md:col-span-6">
            <KeyRound
              size={22}
              className="shrink-0 text-primary"
            />

            <div className="text-sm">
              <p className="font-bold">
                Password Sementara Otomatis
              </p>

              <p className="mt-1 text-neutral/70">
                Sistem akan membuat password sementara
                yang aman setelah pendaftaran berhasil.
                Siswa wajib mengganti password ketika
                login pertama.
              </p>
            </div>
          </div>
        </Section>
      </fieldset>

      {/* Error validation */}
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p className="font-semibold">
            {submitError}
          </p>

          {Object.keys(fieldErrors).length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {Object.entries(fieldErrors).map(
                ([field, message]) => (
                  <li key={field}>{message}</li>
                )
              )}
            </ul>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/10 bg-white p-4 shadow-lg">
        <p className="text-sm text-neutral/70">
          {submitting
            ? "Sedang mendaftarkan siswa..."
            : "Pastikan informasi siswa sudah benar."}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          {!submitting && (
            <Link
              href={LIST_PATH}
              className="rounded-lg border border-primary/20 px-4 py-2.5 text-sm font-semibold hover:bg-primary/5"
            >
              Batal
            </Link>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <UserPlus size={17} />
            )}

            {submitting
              ? "Menyimpan..."
              : "Simpan & Daftarkan Santri"}
          </button>
        </div>
      </div>
    </form>
  );
}
