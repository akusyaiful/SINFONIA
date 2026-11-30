
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error("Environment variable Supabase belum lengkap.");
}

if (
  new URL(url).hostname !==
  "qbdzlpntwhdjabaxpjvn.supabase.co"
) {
  throw new Error("Project Supabase tidak sesuai.");
}

const supabase = createClient(url, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

const accounts = [];
const credentials = [];

function generatePassword() {
  return `Sf!9${randomBytes(12).toString("hex")}`;
}

function checkError(error, context) {
  if (error) {
    throw new Error(`${context}: ${error.message}`);
  }
}

// 1. Daftar akun demo
const adminAccount = {
  full_name: "Administrator Demo",
  email: "admin@example.com",
  role: "admin",
};

const principalAccount = {
  full_name: "Kepala Madrasah Demo",
  email: "kepala@example.com",
  role: "principal",
};

const teacherNames = [
  "Ahmad Ridwan",
  "Siti Rahmawati",
  "Nur Hidayati",
];

const studentNames = [
  "Muhammad Alif",
  "Aisyah Putri",
  "Rizky Ramadhan",
  "Nabila Zahra",
  "Fathan Akbar",
  "Annisa Safitri",
  "Daffa Pratama",
  "Hana Aulia",
  "Farhan Hakim",
  "Zahra Amelia",
  "Rafi Maulana",
  "Kirana Aziza",
];

const parentNames = [
  "Abdul Rahman",
  "Dewi Lestari",
  "Agus Setiawan",
];

const teachers = teacherNames.map((name, index) => ({
  full_name: name,
  email: `guru${String(index + 1).padStart(2, "0")}@example.com`,
  role: "teacher",
}));

const students = studentNames.map((name, index) => ({
  full_name: name,
  email: `siswa${String(index + 1).padStart(2, "0")}@example.com`,
  role: "student",
}));

const parents = parentNames.map((name, index) => ({
  full_name: name,
  email: `wali${String(index + 1).padStart(2, "0")}@example.com`,
  role: "parent",
}));

const users = [
  adminAccount,
  principalAccount,
  ...teachers,
  ...students,
  ...parents,
];

// 2. Ambil akun yang sudah ada
async function getExistingUsers() {
  const existing = new Map();
  let page = 1;

  while (true) {
    const { data, error } =
      await supabase.auth.admin.listUsers({
        page,
        perPage: 100,
      });

    checkError(error, "List auth users");

    for (const user of data.users) {
      if (user.email) {
        existing.set(user.email.toLowerCase(), user);
      }
    }

    if (data.users.length < 100) break;

    page++;
  }

  return existing;
}

// 3. Simpan kredensial akun baru secara lokal
async function saveCredentials() {
  if (!credentials.length) return;

  await writeFile(
    "demo-credentials.local.json",
    JSON.stringify(credentials, null, 2),
    { mode: 0o600 }
  );
}

// 4. Buat akun Auth, profil, dan role
async function createAccount(account, existingUsers) {
  const existingUser = existingUsers.get(
    account.email.toLowerCase()
  );

  let user = existingUser;

  if (user) {
    if (user.app_metadata?.sinfonia_demo !== true) {
      throw new Error(
        `Email ${account.email} sudah digunakan akun non-demo.`
      );
    }
  }

  if (!user) {
    const password = generatePassword();

    const { data, error } =
      await supabase.auth.admin.createUser({
        email: account.email,
        password,
        email_confirm: true,
        app_metadata: {
          sinfonia_demo: true,
        },
        user_metadata: {
          full_name: account.full_name,
        },
      });

    checkError(error, `Create user ${account.email}`);

    user = data.user;

    if (!user) {
      throw new Error("Auth user gagal dibuat.");
    }

    credentials.push({
      email: account.email,
      password,
      role: account.role,
    });

    await saveCredentials();
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        full_name: account.full_name,
        email: account.email,
        is_active: true,
        must_change_password: account.role === "student",
      },
      {
        onConflict: "id",
        ignoreDuplicates: true,
      }
    );

  checkError(profileError, "Create profile");

  const { error: roleError } = await supabase
    .from("user_roles")
    .upsert(
      {
        user_id: user.id,
        role: account.role,
      },
      {
        onConflict: "user_id,role",
        ignoreDuplicates: true,
      }
    );

  checkError(roleError, "Create role");

  accounts.push({
    ...account,
    id: user.id,
  });

  console.log(`OK: ${account.email} (${account.role})`);
}

// 5. Ambil master data akademik
async function getAcademicData() {
  const { data: year, error: yearError } =
    await supabase
      .from("academic_years")
      .select("id, name")
      .eq("name", "2026/2027")
      .single();

  checkError(yearError, "Academic year");

  const { data: classes, error: classError } =
    await supabase
      .from("classes")
      .select("id, name, grade_level")
      .eq("academic_year_id", year.id)
      .order("grade_level");

  checkError(classError, "Classes");

  if (classes.length !== 6) {
    throw new Error("Data enam kelas belum lengkap.");
  }

  const { data: semester, error: semesterError } =
    await supabase
      .from("semesters")
      .select("id")
      .eq("academic_year_id", year.id)
      .eq("name", "ganjil")
      .single();

  checkError(semesterError, "Semester");

  const { data: subjects, error: subjectError } =
    await supabase
      .from("subjects")
      .select("id, name")
      .in("name", [
        "Matematika",
        "Bahasa Indonesia",
        "PJOK",
      ]);

  checkError(subjectError, "Subjects");

  if (subjects.length !== 3) {
    throw new Error("Data mata pelajaran belum lengkap.");
  }

  return { classes, semester, subjects };
}

// 6. Masukkan siswa ke kelas
async function seedClassStudents(classes) {
  const studentAccounts = accounts.filter(
    (account) => account.role === "student"
  );

  const rows = studentAccounts.map((student, index) => ({
    student_id: student.id,
    class_id: classes[Math.floor(index / 2)].id,
    student_number: `DEMO-${String(index + 1).padStart(4, "0")}`,
    enrolled_at: "2026-07-13",
    status: "active",
  }));

  const { error } = await supabase
    .from("class_students")
    .upsert(rows, {
      onConflict: "class_id,student_id",
      ignoreDuplicates: true,
    });

  checkError(error, "Student enrollment");

  console.log("OK: Penempatan 12 siswa ke 6 kelas");
}

// 7. Hubungkan orang tua dengan siswa
async function seedParentStudent() {
  const studentAccounts = accounts.filter(
    (account) => account.role === "student"
  );

  const parentAccounts = accounts.filter(
    (account) => account.role === "parent"
  );

  const rows = parentAccounts.flatMap((parent, index) =>
    studentAccounts
      .slice(index * 4, index * 4 + 4)
      .map((student) => ({
        parent_id: parent.id,
        student_id: student.id,
        relationship: index === 1 ? "Ibu" : "Ayah",
      }))
  );

  const { error } = await supabase
    .from("parent_student")
    .upsert(rows, {
      onConflict: "parent_id,student_id",
      ignoreDuplicates: true,
    });

  checkError(error, "Parent student relationship");

  console.log("OK: Relasi orang tua dan siswa");
}

// 8. Atur wali kelas dan penugasan guru
async function seedTeachers(classes, semester, subjects) {
  const teacherAccounts = accounts.filter(
    (account) => account.role === "teacher"
  );

  for (let index = 0; index < classes.length; index++) {
    const classItem = classes[index];
    const teacher = teacherAccounts[index % 3];

    const { error } = await supabase
      .from("classes")
      .update({
        homeroom_teacher_id: teacher.id,
      })
      .eq("id", classItem.id)
      .is("homeroom_teacher_id", null);

    checkError(error, "Homeroom teacher");
  }

  const rows = classes.flatMap((classItem) =>
    subjects.map((subject, index) => ({
      class_id: classItem.id,
      subject_id: subject.id,
      teacher_id: teacherAccounts[index].id,
      semester_id: semester.id,
    }))
  );

  const { error } = await supabase
    .from("teaching_assignments")
    .upsert(rows, {
      onConflict: "class_id,subject_id,teacher_id,semester_id",
      ignoreDuplicates: true,
    });

  checkError(error, "Teaching assignments");

  console.log("OK: Wali kelas dan 18 penugasan guru");
}

// 9. Jalankan seluruh seeder
async function main() {
  console.log("=== SINFONIA DEMO SEEDER ===");

  const { classes, semester, subjects } =
    await getAcademicData();

  const existingUsers = await getExistingUsers();

  for (const account of users) {
    await createAccount(account, existingUsers);
  }

  await seedClassStudents(classes);
  await seedParentStudent();
  await seedTeachers(classes, semester, subjects);

  console.log("\n=== SEEDING SELESAI ===");
  console.log(`Total akun diproses: ${accounts.length}`);
  console.log(`Akun baru: ${credentials.length}`);

  if (credentials.length) {
    console.log(
      "Kredensial baru: demo-credentials.local.json"
    );
  }
}

main().catch((error) => {
  console.error("Seeder gagal:", error.message);
  process.exitCode = 1;
});
