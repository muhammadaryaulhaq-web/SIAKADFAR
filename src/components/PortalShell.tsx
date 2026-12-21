import React, { useState } from 'react';
import {
  LayoutDashboard,
  UserCircle2,
  BookOpen,
  FileSpreadsheet,
  Award,
  CalendarClock,
  ClipboardCheck,
  CreditCard,
  MessageSquareText,
  Star,
  FileText,
  GraduationCap,
  Users,
  Database,
  Megaphone,
  LogOut,
  Menu,
  X,
  TrendingUp,
  Activity,
  Cloud,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { UserRole } from '../types/academic';
import { BrandLogo } from './BrandUI';
import { StudentDashboard, StudentTab } from './StudentDashboard';
import { LecturerDashboard, LecturerTab } from './LecturerDashboard';
import { AdminDashboard, AdminTab } from './AdminDashboard';
import { CloudAcademicServices } from './CloudAcademicServices';

const STUDENT_NAV: Array<{ id: StudentTab; label: string; icon: React.ElementType }> = [
  { id: 'beranda', label: 'Beranda', icon: LayoutDashboard },
  { id: 'performa', label: 'Analisis Performa', icon: TrendingUp },
  { id: 'biodata', label: 'Biodata', icon: UserCircle2 },
  { id: 'krs', label: 'KRS Online', icon: BookOpen },
  { id: 'khs', label: 'KHS', icon: FileSpreadsheet },
  { id: 'transkrip', label: 'Transkrip Nilai', icon: Award },
  { id: 'jadwal', label: 'Jadwal & Ujian', icon: CalendarClock },
  { id: 'presensi', label: 'Presensi', icon: ClipboardCheck },
  { id: 'keuangan', label: 'Tagihan / VA', icon: CreditCard },
  { id: 'perwalian', label: 'Perwalian Online', icon: MessageSquareText },
  { id: 'kuesioner', label: 'Kuesioner Dosen', icon: Star },
  { id: 'skripsi', label: 'Skripsi / KP', icon: FileText },
  { id: 'yudisium', label: 'Yudisium / Wisuda', icon: GraduationCap },
  { id: 'cloud' as StudentTab, label: 'Layanan Cloud', icon: Cloud },
];

const LECTURER_NAV: Array<{ id: LecturerTab; label: string; icon: React.ElementType }> = [
  { id: 'jadwal', label: 'Jadwal Mengajar', icon: CalendarClock },
  { id: 'monitoring', label: 'Monitoring Akademik', icon: Activity },
  { id: 'nilai', label: 'Input Nilai', icon: FileSpreadsheet },
  { id: 'presensi', label: 'Presensi Kelas', icon: ClipboardCheck },
  { id: 'perwalian', label: 'Perwalian KRS', icon: MessageSquareText },
  { id: 'kuesioner', label: 'Rekap Kuesioner', icon: Star },
  { id: 'bimbingan', label: 'Bimbingan Skripsi', icon: FileText },
  { id: 'cloud' as LecturerTab, label: 'Layanan Cloud', icon: Cloud },
];

const ADMIN_NAV: Array<{ id: AdminTab; label: string; icon: React.ElementType }> = [
  { id: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'monitoring', label: 'Monitoring Akademik', icon: Activity },
  { id: 'master', label: 'Master Data', icon: Users },
  { id: 'penjadwalan', label: 'Penjadwalan', icon: CalendarClock },
  { id: 'pmb', label: 'Seleksi PMB', icon: GraduationCap },
  { id: 'keuangan', label: 'Keuangan SPP', icon: CreditCard },
  { id: 'pddikti', label: 'Pelaporan PDDikti', icon: Database },
  { id: 'pengumuman', label: 'Pengumuman & User', icon: Megaphone },
  { id: 'cloud' as AdminTab, label: 'Layanan Cloud', icon: Cloud },
];

export function PortalShell() {
  const { activeRole, setView, authUser, signOutPortal } = useSiakad();
  const [studentTab, setStudentTab] = useState<StudentTab>('beranda');
  const [lecturerTab, setLecturerTab] = useState<LecturerTab>('jadwal');
  const [adminTab, setAdminTab] = useState<AdminTab>('ringkasan');
  const [mobileOpen, setMobileOpen] = useState(false);

  const roleMeta: Record<UserRole, { title: string; subtitle: string; icon: React.ElementType }> = {
    mahasiswa: { title: 'Portal Mahasiswa', subtitle: 'Akses Akademik Pribadi', icon: GraduationCap },
    dosen: { title: 'Portal Dosen', subtitle: 'Pengajaran & Perwalian', icon: BookOpen },
    admin: { title: 'Portal Admin / Tendik', subtitle: 'Administrasi Kampus', icon: Database },
  };
  const activeRoleMeta = roleMeta[activeRole];
  const ActiveRoleIcon = activeRoleMeta.icon;

  const navItems =
    activeRole === 'mahasiswa'
      ? STUDENT_NAV
      : activeRole === 'dosen'
      ? LECTURER_NAV
      : ADMIN_NAV;

  const currentTabId =
    activeRole === 'mahasiswa'
      ? studentTab
      : activeRole === 'dosen'
      ? lecturerTab
      : adminTab;

  const handleSelectNav = (id: string) => {
    if (activeRole === 'mahasiswa') setStudentTab(id as StudentTab);
    else if (activeRole === 'dosen') setLecturerTab(id as LecturerTab);
    else setAdminTab(id as AdminTab);
    setMobileOpen(false);
  };

  const activeNavLabel = navItems.find((n) => n.id === currentTabId)?.label || 'Dashboard';

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-[#e6eef9]">
      <div className="h-[72px] px-5 flex items-center justify-between border-b border-[#edf2f9] shrink-0">
        <BrandLogo onClick={() => setView('landing')} />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-[#f1f6fe]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Locked Role Identity (no cross-role switching inside workspace) */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#f1f6fe] border border-[#dce8f8]">
          <div className="w-8 h-8 rounded-lg bg-white text-[#2f609d] flex items-center justify-center shrink-0 border border-[#dce8f8]">
            <ActiveRoleIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-xs font-semibold text-[#111622] truncate">
              {activeRoleMeta.title}
            </p>
            <p className="text-[11px] text-[#64748b] truncate">
              {activeRoleMeta.subtitle}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.id === currentTabId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#eff5fe] text-[#2f609d]'
                  : 'text-[#526074] hover:bg-[#f8fbff] hover:text-[#111622]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#edf2f9] space-y-2.5">
        <div className="text-xs text-[#64748b] truncate">
          {authUser ? authUser.email : `Sesi ${activeRole}`}
        </div>
        <button
          type="button"
          onClick={signOutPortal}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#dce8f8] text-xs font-medium text-[#334155] hover:bg-[#f5f9ff]"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar Portal
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f9ff] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-[270px] h-full shadow-xl">{sidebarContent}</div>
          <div className="flex-1 bg-black/30" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[72px] bg-white/95 backdrop-blur-md border-b border-[#e6eef9] px-5 sm:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-[#f1f6fe]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#64748b] truncate">
              <span className="capitalize">{activeRole}</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#111622]">{activeNavLabel}</span>
            </div>
          </div>

          {activeRole === 'admin' ? (
            <button
              type="button"
              onClick={() => setView('pmb')}
              className="px-4 py-2 rounded-full border border-[#dce8f8] bg-white text-xs font-medium text-[#2f609d] hover:bg-[#f5f9ff] whitespace-nowrap shrink-0"
            >
              Portal PMB
            </button>
          ) : (
            <span className="text-xs font-medium text-[#64748b] whitespace-nowrap shrink-0">
              {activeRoleMeta.title}
            </span>
          )}
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1260px] w-full mx-auto">
          {(currentTabId as string) === 'cloud' ? (
            <CloudAcademicServices />
          ) : (
            <>
              {activeRole === 'mahasiswa' && (
                <StudentDashboard tab={studentTab} setTab={setStudentTab} />
              )}
              {activeRole === 'dosen' && <LecturerDashboard tab={lecturerTab} />}
              {activeRole === 'admin' && <AdminDashboard tab={adminTab} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
