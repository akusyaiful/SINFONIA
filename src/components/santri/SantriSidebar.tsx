'use client';

import {
  ArrowUpRight,
  Award,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  ClipboardList,
  FileCheck,
  GraduationCap,
  HelpCircle,
  Home,
  Library,
  LogOut,
  Megaphone,
  User,
  UserCheck,
} from 'lucide-react';
import { santriNavItems, santriProfile, type SantriNavItem } from '@/data/santriData';
import { cn } from '@/lib/utils';

const iconMap: Record<SantriNavItem['icon'], typeof Home> = {
  Home,
  BookOpen,
  Library,
  ClipboardList,
  FileCheck,
  CalendarDays,
  UserCheck,
  Award,
  Megaphone,
  User,
};

interface Props {
  open: boolean;
  onClose: () => void;
  activeMenu: string;
  pendingTaskCount: number;
  onSelectMenu: (id: string, label: string) => void;
  onOpenDoa: () => void;
  onOpenBantuan: () => void;
  onLogout: () => void;
}

export default function SantriSidebar({
  open,
  onClose,
  activeMenu,
  pendingTaskCount,
  onSelectMenu,
  onOpenDoa,
  onOpenBantuan,
  onLogout,
}: Props) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[228px] flex-col border-r border-line bg-white transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 pt-4 pb-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#183F7A] text-white">
            <GraduationCap size={18} />
          </span>
          <div className="leading-tight">
            <p className="text-[15px] font-extrabold text-[#183F7A]">
              SINfonia LMS
            </p>
            <p className="text-[10px] text-muted">MI Nashrul Fajar</p>
          </div>
        </div>

        {/* Kartu Profil Santri */}
        <div className="mx-3 mb-2 rounded-xl border border-line bg-[#F8FAFD] p-2.5">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2455A4] to-[#183F7A] text-[12px] font-bold text-white">
              {santriProfile.initials}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#159B78]" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold text-ink">
                {santriProfile.nama}
              </p>
              <span className="mt-0.5 inline-block max-w-full truncate rounded-md bg-[#1E4D8C] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                {santriProfile.kelas}
              </span>
              <p className="mt-0.5 text-[9px] text-muted">
                NISN: {santriProfile.nisn}
              </p>
            </div>
          </div>
        </div>

        {/* Navigasi Utama */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {santriNavItems.map((item) => {
            const Icon = iconMap[item.icon];
            const isActive = activeMenu === item.id;
            const badgeValue =
              item.id === 'tugas' ? pendingTaskCount : item.badge;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectMenu(item.id, item.label);
                  onClose();
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[11.5px] font-semibold transition-colors',
                  isActive
                    ? 'bg-[#1E4D8C] text-white shadow-sm'
                    : 'text-[#3a4153] hover:bg-[#F4F7FC] hover:text-[#183F7A]'
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    size={15}
                    className={cn('shrink-0', isActive ? 'text-white' : 'text-muted')}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {isActive && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6EE7B7]" />
                )}

                {!isActive && badgeValue !== undefined && badgeValue > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D94C65] px-1 text-[9px] font-bold text-white">
                    {badgeValue}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Menu Bawah */}
        <div className="space-y-0.5 border-t border-line px-3 py-3">
          <button
            type="button"
            onClick={() => {
              onOpenDoa();
              onClose();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-semibold text-[#159B78] transition-colors hover:bg-[#EAF8F2]"
          >
            <BookOpenCheck size={15} className="shrink-0" />
            <span>Doa &amp; Dzikir Harian</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenBantuan();
              onClose();
            }}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[11.5px] font-semibold text-[#2455A4] transition-colors hover:bg-[#EDF3FD]"
          >
            <span className="flex items-center gap-2.5">
              <HelpCircle size={15} className="shrink-0" />
              <span>Bantuan Guru &amp; Wali</span>
            </span>
            <ArrowUpRight size={13} className="shrink-0 text-muted" />
          </button>

          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-semibold text-[#D94C65] transition-colors hover:bg-[#FDEEF1]"
          >
            <LogOut size={15} className="shrink-0" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>
    </>
  );
}
