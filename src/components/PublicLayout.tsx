import React, { useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import { AppView, useSiakad } from '../context/SiakadContext';
import { UserRole } from '../types/academic';
import { ArrowPillButton, BrandLogo } from './BrandUI';

const NAV_ITEMS: Array<{ label: string; view: AppView }> = [
  { label: 'Beranda', view: 'landing' },
  { label: 'Fitur', view: 'fitur' },
  { label: 'Pengumuman', view: 'pengumuman' },
  { label: 'Dosen', view: 'dosen' },
  { label: 'Portal PMB', view: 'pmb' },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { view, setView, isLoggedIn, activeRole, openLogin, showToast } = useSiakad();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const roleLabel = (role: UserRole) =>
    role === 'mahasiswa' ? 'Mahasiswa' : role === 'dosen' ? 'Dosen' : 'Admin / Tendik';

  const requireRoleAccess = (role: UserRole, label: string) => {
    if (!isLoggedIn) {
      openLogin(role, `Silakan login terlebih dahulu untuk mengakses ${label}.`);
      return;
    }
    if (activeRole !== role) {
      showToast(
        `Anda sedang login sebagai ${roleLabel(activeRole)}. Keluar portal terlebih dahulu untuk mengakses ${label}.`
      );
      return;
    }
    setView('dashboard');
  };

  const requireLoginAction = (role: UserRole, label: string, onAuthed: () => void) => {
    if (!isLoggedIn) {
      openLogin(role, `Silakan login terlebih dahulu untuk mengakses ${label}.`);
      return;
    }
    onAuthed();
  };

  const handleNav = (target: AppView) => {
    setMobileMenuOpen(false);
    setView(target);
  };

  return (
    <div className="min-h-screen bg-white text-[#111622] flex flex-col">
      {/* Shared Top Navigation Bar: Every menu switches to its own page */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#edf2f9]">
        <div className="max-w-[1280px] mx-auto px-6 h-[72px] flex items-center justify-between gap-6">
          <BrandLogo onClick={() => handleNav('landing')} />

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-[#526074]">
            {NAV_ITEMS.map((item) => {
              const active = view === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3.5 py-2 rounded-full whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#2f609d] font-semibold bg-[#f1f6fe]'
                      : 'text-[#526074] hover:text-[#111622] hover:bg-[#f8fbff]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <ArrowPillButton
                onClick={() => (isLoggedIn ? setView('dashboard') : openLogin('mahasiswa'))}
              >
                {isLoggedIn ? 'Buka Dashboard' : 'Masuk Portal'}
              </ArrowPillButton>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 rounded-full border border-[#e3ecf9] bg-[#f8fbff] text-[#111622] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#edf2f9] bg-white px-6 py-4 space-y-2 page-enter">
            {NAV_ITEMS.map((item) => {
              const active = view === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#f1f6fe] text-[#2f609d] font-semibold'
                      : 'text-[#526074] hover:bg-[#f8fbff] hover:text-[#111622]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-2">
              <ArrowPillButton
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (isLoggedIn) setView('dashboard');
                  else openLogin('mahasiswa');
                }}
              >
                {isLoggedIn ? 'Buka Dashboard' : 'Masuk Portal'}
              </ArrowPillButton>
            </div>
          </div>
        )}
      </header>

      <div key={view} className="flex-1 page-enter">
        {children}
      </div>

      {/* Shared Footer with Auth-Gated Portal Akademik & Layanan Utama */}
      <footer className="border-t border-[#ebf1f8] mt-8 bg-white">
        <div className="max-w-[1280px] mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <BrandLogo onClick={() => handleNav('landing')} />
            <p className="text-sm text-[#64748b] leading-relaxed">
              Sistem Informasi Akademik Kampus terpadu untuk civitas akademika Institut Teknologi
              &amp; Bisnis FAR.
            </p>
          </div>

          <div className="space-y-3">
            <p className="font-display text-sm font-semibold text-[#111622]">Portal Akademik</p>
            <ul className="space-y-2 text-sm text-[#64748b]">
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('mahasiswa', 'Dashboard Mahasiswa')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Dashboard Mahasiswa</span>
                  {!isLoggedIn && (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  )}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('dosen', 'Dashboard Dosen')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Dashboard Dosen</span>
                  {!isLoggedIn && (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  )}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('admin', 'Panel Admin / Tendik')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Panel Admin / Tendik</span>
                  {!isLoggedIn && (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  )}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireLoginAction('mahasiswa', 'Portal PMB FAR', () => handleNav('pmb'))}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Portal PMB FAR</span>
                  {!isLoggedIn && (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  )}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-display text-sm font-semibold text-[#111622]">Layanan Utama</p>
            <ul className="space-y-2 text-sm text-[#64748b]">
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('mahasiswa', 'KRS & Perwalian Online')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>KRS &amp; Perwalian Online</span>
                  {!isLoggedIn && (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  )}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('mahasiswa', 'KHS & Transkrip Nilai')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>KHS &amp; Transkrip Nilai</span>
                  {!isLoggedIn && (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  )}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    requireLoginAction(activeRole, 'Pengumuman Kampus', () => handleNav('pengumuman'))
                  }
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Pengumuman Kampus</span>
                  {!isLoggedIn && (
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  )}
                </button>
              </li>
              <li>
                {isLoggedIn ? (
                  <a
                    href="https://ojs2.pnb.ac.id"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                  >
                    <span>Referensi Jurnal OJS</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openLogin('mahasiswa', 'Silakan login terlebih dahulu untuk mengakses Referensi Jurnal OJS.')
                    }
                    className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                  >
                    <span>Referensi Jurnal OJS</span>
                    <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />
                  </button>
                )}
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-display text-sm font-semibold text-[#111622]">Kontak Biro</p>
            <ul className="space-y-2 text-sm text-[#64748b]">
              <li>akademik@far.ac.id</li>
              <li>pmb@far.ac.id</li>
              <li className="tabular-nums">(022) 731-4402</li>
              <li>Senin–Jumat · 08:00–16:00 WIB</li>
            </ul>
          </div>
        </div>

        <div className="bg-[#eaf2fd] border-t border-[#dce8f8]">
          <div className="max-w-[1280px] mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#526074]">
            <span>© 2026 SIAKAD FAR. Seluruh hak cipta dilindungi.</span>
            <span>Kebijakan Privasi &amp; Tata Kelola Akademik</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
