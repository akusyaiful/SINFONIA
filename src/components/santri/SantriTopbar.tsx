'use client';

import { useState } from 'react';
import {
  Bell,
  CalendarDays,
  HelpCircle,
  Menu,
  MessageSquare,
  Moon,
  Search,
} from 'lucide-react';
import { santriProfile } from '@/data/santriData';

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  onMenu: () => void;
  onAskUstadz: () => void;
  onNotify: (msg: string) => void;
}

export default function SantriTopbar({
  search,
  onSearchChange,
  onMenu,
  onAskUstadz,
  onNotify,
}: Props) {
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center gap-2.5 border-b border-line bg-white/95 px-3 backdrop-blur sm:px-6">
      <button
        type="button"
        aria-label="Buka menu"
        onClick={onMenu}
        className="rounded-lg p-2 text-navy hover:bg-soft lg:hidden"
      >
        <Menu size={18} />
      </button>

      {/* Search */}
      <div className="relative flex-1 max-w-[290px] min-w-0">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Cari materi pelajaran atau tugas"
          placeholder="Cari materi pelajaran atau tugas..."
          className="h-9 w-full rounded-xl border border-line bg-[#F8FAFC] pl-9 pr-3 text-[11px] text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-white"
        />
      </div>

      {/* Tanggal Masehi & Hijriah */}
      <div className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-line bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-medium text-ink">
        <CalendarDays size={13} className="text-[#2455A4]" />
        <span>Senin, 17 Februari 2025</span>
        <span className="text-muted">•</span>
        <span className="font-semibold text-[#2455A4]">18 Sya&apos;ban 1446 H</span>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        {/* Tombol Tanya Ustadz */}
        <button
          type="button"
          onClick={onAskUstadz}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F7655] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#0b5e43]"
        >
          <MessageSquare size={13} />
          <span className="hidden sm:inline">Tanya Ustadz</span>
        </button>

        {/* Notifikasi */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifikasi"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative rounded-lg p-2 text-ink/80 hover:bg-soft"
          >
            <Bell size={16} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#D94C65]" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-line bg-white p-2 shadow-xl">
              <p className="px-2.5 py-1.5 text-[11px] font-bold text-navy">
                Notifikasi Santri
              </p>
              <div className="space-y-1 text-[11px]">
                <div className="rounded-lg px-2.5 py-2 hover:bg-soft">
                  <p className="font-medium text-ink">
                    Tugas Fiqih Ibadah batas pengumpulan besok 15:00 WIB
                  </p>
                  <p className="text-[10px] text-muted">10 menit lalu</p>
                </div>
                <div className="rounded-lg px-2.5 py-2 hover:bg-soft">
                  <p className="font-medium text-ink">
                    Nilai Setoran Surah An-Naba keluar: 95/100
                  </p>
                  <p className="text-[10px] text-muted">2 jam lalu</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Bantuan"
          onClick={() => onNotify('Pusat panduan belajar santri siap digunakan.')}
          className="hidden rounded-lg p-2 text-ink/80 hover:bg-soft sm:inline-flex"
        >
          <HelpCircle size={16} />
        </button>

        <button
          type="button"
          aria-label="Mode tampilan"
          onClick={() => onNotify('Mode tampilan nyaman aktif.')}
          className="hidden rounded-lg p-2 text-ink/80 hover:bg-soft sm:inline-flex"
        >
          <Moon size={16} />
        </button>

        {/* Profil Kanan */}
        <div className="ml-1 flex items-center gap-2 border-l border-line pl-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2455A4] to-[#183F7A] text-[11px] font-bold text-white">
            {santriProfile.initials}
          </span>
          <div className="hidden leading-tight md:block">
            <p className="text-[11px] font-bold text-ink">
              {santriProfile.nama}
            </p>
            <p className="text-[9.5px] text-muted">
              {santriProfile.kelasShort}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
