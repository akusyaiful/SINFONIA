
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  Megaphone,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type Role = "admin" | "guru" | "siswa";

export type MenuChild = {
  label: string;
  href: string;
  disabled?: boolean;
};

export type MenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  disabled?: boolean;
  children?: MenuChild[];
};

export type MenuSection = {
  title?: string;
  items: MenuItem[];
};

const admin: MenuSection[] = [
  {
    title: "Navigasi Utama",
    items: [
      {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Pengguna",
    items: [
      {
        label: "Manajemen Pengguna",
        href: "/admin/pengguna",
        icon: Users,
        children: [
          {
            label: "Data Siswa",
            href: "/admin/pengguna/siswa",
          },
          {
            label: "Data Guru & TU",
            href: "/admin/pengguna/guru",
            disabled: true,
          },
          {
            label: "Wali Santri",
            href: "/admin/pengguna/wali",
            disabled: true,
          },
        ],
      },
    ],
  },
  {
    title: "Akademik",
    items: [
      {
        label: "Manajemen Akademik",
        href: "/admin/akademik",
        children: [
          { label: "Tahun Ajaran", href: "/admin/akademik" },
          { label: "Manajemen Kelas", href: "/admin/akademik/kelas" },
          { label: "Mata Pelajaran", href: "/admin/akademik/mapel" },
          { label: "Penugasan Guru", href: "/admin/akademik/penugasan-guru" },
        ],
        icon: GraduationCap,
      },
      {
        label: "Operasional Pembelajaran",
        href: "/admin/operasional",
        icon: BookOpen,
        disabled: true,
      },
      {
        label: "Monitoring & Evaluasi",
        href: "/admin/monitoring",
        icon: ClipboardCheck,
        disabled: true,
      },
      {
        label: "Komunikasi",
        href: "/admin/komunikasi",
        icon: Megaphone,
        disabled: true,
      },
      {
        label: "Pengaturan Sistem",
        href: "/admin/pengaturan",
        icon: Settings,
        disabled: true,
      },
    ],
  },
];

export const menuByRole: Record<Role, MenuSection[]> = {
  admin,
  guru: [],
  siswa: [],
};

export const roleLabel: Record<Role, string> = {
  admin: "Super Admin / TU",
  guru: "Guru",
  siswa: "Siswa",
};
