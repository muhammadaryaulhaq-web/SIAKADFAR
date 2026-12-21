import React, { useState } from 'react';
import {
  CheckCircle2,
  BookOpen,
  FileSpreadsheet,
  CalendarClock,
  CreditCard,
  GraduationCap,
  MessageSquareText,
  ShieldCheck,
  Database,
  Star,
  ArrowLeft,
  ArrowRight,
  Users,
  Award,
  BarChart3,
  Lock,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { IMAGES } from '../data/seedData';
import { AnnouncementCategory, UserRole } from '../types/academic';
import { ArrowPillButton, BrandLogo, ResilientImage } from './BrandUI';

const TESTIMONIALS = [
  {
    title: 'Pengisian KRS dan perwalian jauh lebih cepat',
    quote:
      'Sebelumnya saya harus antre ke ruang dosen wali hanya untuk tanda tangan KRS. Sekarang konsultasi, cek bentrok jadwal, sampai cetak KHS dan kwitansi VA selesai dari satu portal.',
    name: 'Nabila Putri Maharani',
    role: 'Mahasiswa S1 Teknik Informatika · Angkatan 2023',
    photo: IMAGES.ctaCampus,
  },
  {
    title: 'Input nilai dan rekap kuesioner tertata rapi',
    quote:
      'Perhitungan bobot tugas, quiz, UTS, dan UAS berjalan otomatis begitu disimpan. Persetujuan KRS mahasiswa wali dan pemantauan bimbingan skripsi juga bisa langsung saya lakukan.',
    name: 'Dr. Hendra Wijaya, M.Kom.',
    role: 'Dosen Wali & Koordinator Skripsi TI',
    photo: IMAGES.lecturer2,
  },
  {
    title: 'Pelaporan PDDikti tanpa input ulang dua kali',
    quote:
      'Data mahasiswa aktif, KRS, serta hasil studi siap diekspor ke format Neo Feeder PDDikti dalam hitungan detik. Verifikasi pembayaran VA dan seleksi PMB terpantau dari satu layar.',
    name: 'Dr. Ratna Sari Dewi, M.Kom.',
    role: 'Kepala Program Studi Teknik Informatika',
    photo: IMAGES.lecturer1,
  },
];

const ANNOUNCEMENT_FILTERS: Array<'Semua' | AnnouncementCategory> = [
  'Semua',
  'KRS',
  'Jadwal',
  'Keuangan',
  'PMB',
  'Yudisium',
];

export function LandingPage() {
  const { setView, isLoggedIn, activeRole, openLogin, showToast, state } = useSiakad();
  const [heroEmail, setHeroEmail] = useState('');
  const [annFilter, setAnnFilter] = useState<'Semua' | AnnouncementCategory>('Semua');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const filteredAnnouncements =
    annFilter === 'Semua'
      ? state.announcements
      : state.announcements.filter((a) => a.category === annFilter);

  const activeTestimonial = TESTIMONIALS[testimonialIdx];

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

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggedIn) {
      setView('dashboard');
      return;
    }
    if (heroEmail.trim()) {
      openLogin('mahasiswa', `Silakan lengkapi login untuk akun ${heroEmail.trim()}.`);
    } else {
      openLogin('mahasiswa');
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111622]">
      {/* Top Bar Contract: 3 clean single-line zones */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#edf2f9]">
        <div className="max-w-[1280px] mx-auto px-6 h-[72px] flex items-center justify-between gap-8">
          <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526074]">
            <a href="#beranda" className="hover:text-[#111622] transition-colors whitespace-nowrap shrink-0">
              Beranda
            </a>
            <a href="#fitur" className="hover:text-[#111622] transition-colors whitespace-nowrap shrink-0">
              Fitur
            </a>
            <a href="#pengumuman" className="hover:text-[#111622] transition-colors whitespace-nowrap shrink-0">
              Pengumuman
            </a>
            <a href="#dosen" className="hover:text-[#111622] transition-colors whitespace-nowrap shrink-0">
              Dosen
            </a>
            <button
              type="button"
              onClick={() => setView('pmb')}
              className="hover:text-[#111622] transition-colors whitespace-nowrap shrink-0"
            >
              Portal PMB
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <ArrowPillButton onClick={() => (isLoggedIn ? setView('dashboard') : openLogin('mahasiswa'))}>
              {isLoggedIn ? 'Buka Dashboard' : 'Masuk Portal'}
            </ArrowPillButton>
          </div>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-20">
        {/* Hero Container (Learngo Style) */}
        <section
          id="beranda"
          className="learngo-hero-bg rounded-[28px] border border-[#e3edf9] p-6 sm:p-10 lg:p-14"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2 text-xs text-[#526074]">
                <span>Semester Ganjil 2026/2027</span>
                <span aria-hidden="true">·</span>
                <span>6 Program Studi</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#2f609d]">Terintegrasi PDDikti</span>
              </div>

              <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.85rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#111622]">
                Kelola{' '}
                <span className="text-[#2f609d] font-semibold">Akademik</span>
                <br />
                Kampus{' '}
                <span className="text-[#2f609d] font-semibold">FAR</span>
              </h1>

              <p className="text-[16px] leading-relaxed text-[#526074] max-w-lg">
                Satu sistem informasi terpadu untuk KRS, KHS, transkrip nilai, jadwal kuliah & ujian,
                presensi, keuangan Virtual Account, perwalian daring, hingga Portal PMB mahasiswa baru.
              </p>

              <form
                onSubmit={handleHeroSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white border border-[#dce7f7] rounded-full p-1.5 max-w-md shadow-[0_8px_24px_-12px_rgba(47,96,157,0.18)]"
              >
                <input
                  type="text"
                  value={heroEmail}
                  onChange={(e) => setHeroEmail(e.target.value)}
                  placeholder="Masukkan NIM atau email kampus"
                  className="flex-1 bg-transparent px-4 py-2 text-sm text-[#111622] placeholder:text-[#8695aa] focus:outline-none min-w-0"
                />
                <ArrowPillButton type="submit">Masuk SIAKAD</ArrowPillButton>
              </form>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#526074]">
                <button
                  type="button"
                  onClick={() => requireRoleAccess('mahasiswa', 'Dashboard Mahasiswa')}
                  className="underline underline-offset-4 hover:text-[#2f609d] transition-colors"
                >
                  Login Mahasiswa
                </button>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('dosen', 'Dashboard Dosen')}
                  className="underline underline-offset-4 hover:text-[#2f609d] transition-colors"
                >
                  Login Dosen
                </button>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('admin', 'Panel Admin / Tendik')}
                  className="underline underline-offset-4 hover:text-[#2f609d] transition-colors"
                >
                  Login Admin
                </button>
              </div>
            </div>

            {/* Right Visual Card */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-[24px] overflow-hidden border border-white shadow-[0_24px_60px_-24px_rgba(25,55,109,0.28)] aspect-[4/3] bg-[#e9f2fe]">
                <ResilientImage
                  src={IMAGES.heroStudent}
                  alt="Mahasiswa FAR menggunakan portal SIAKAD di perpustakaan kampus"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Trust Callouts matching Learngo */}
              <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-sm border border-[#e3ecf8] rounded-xl px-4 py-2.5 shadow-[0_12px_28px_-14px_rgba(25,55,109,0.25)] absolute top-6 -left-6">
                <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                <span className="text-xs font-medium text-[#111622] whitespace-nowrap">
                  Pengisian KRS Online Aktif
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-sm border border-[#e3ecf8] rounded-xl px-4 py-2.5 shadow-[0_12px_28px_-14px_rgba(25,55,109,0.25)] absolute bottom-6 -right-3">
                <CheckCircle2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                <span className="text-xs font-medium text-[#111622] whitespace-nowrap">
                  Ekspor Neo Feeder PDDikti
                </span>
              </div>
            </div>
          </div>

          {/* 5-item Quick Service Strip (Exact Learngo hero bottom strip) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-12">
            {[
              { label: 'KRS Online', icon: BookOpen, action: () => requireRoleAccess('mahasiswa', 'KRS Online') },
              { label: 'KHS & Transkrip', icon: FileSpreadsheet, action: () => requireRoleAccess('mahasiswa', 'KHS & Transkrip') },
              { label: 'Jadwal & Ujian', icon: CalendarClock, action: () => requireRoleAccess('mahasiswa', 'Jadwal & Ujian') },
              { label: 'Keuangan & VA', icon: CreditCard, action: () => requireRoleAccess('mahasiswa', 'Keuangan & VA') },
              { label: 'Portal PMB', icon: GraduationCap, action: () => setView('pmb') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex items-center gap-3 bg-white/95 hover:bg-white border border-[#e3ecf9] rounded-xl px-4 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 shadow-[0_4px_14px_-8px_rgba(25,55,109,0.16)]"
                >
                  <span className="w-8 h-8 rounded-lg bg-[#edf4fe] text-[#2f609d] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-medium text-[#111622] whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Mission Editorial Section (Learngo "Why Exist" panel) */}
        <section className="learngo-soft-panel rounded-[28px] border border-[#e6eef9] px-6 py-14 sm:px-14 sm:py-20 text-center">
          <p className="text-xs font-medium text-[#526074] mb-3">Tentang SIAKAD FAR</p>
          <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold tracking-[-0.025em] text-[#111622] mb-8">
            Mengapa <span className="text-[#2f609d] font-semibold">SIAKAD FAR</span> Hadir
          </h2>

          <p className="max-w-2xl mx-auto text-base sm:text-lg leading-[1.85] text-[#475569] mb-6">
            Setiap mahasiswa, dosen, dan tenaga kependidikan berhak mendapatkan pengalaman akademik
            yang{' '}
            <span className="learngo-highlight-yellow font-medium">
              cepat, transparan, dan bebas input ganda
            </span>{' '}
            dari hari pertama pendaftaran mahasiswa baru hingga prosesi yudisium.
          </p>

          <p className="max-w-xl mx-auto text-base leading-relaxed text-[#64748b] mb-8">
            Seluruh alur KRS, monitoring KHS, presensi kelas, tagihan Virtual Account, hingga pelaporan
            PDDikti disatukan agar fokus civitas akademika tetap pada kualitas pembelajaran.
          </p>

          <div className="mb-10">
            <span className="inline-block learngo-highlight-blue text-sm sm:text-base font-medium italic">
              Data akademik terstruktur — keputusan kampus lebih tepat sasaran.
            </span>
          </div>

          <div className="flex flex-col items-center gap-2.5">
            <ResilientImage
              src={IMAGES.lecturer3}
              alt="Prof. Ir. Bambang Sutrisno, Ph.D."
              className="w-12 h-12 rounded-xl object-cover border border-white shadow-sm"
            />
            <div>
              <p className="text-sm font-semibold text-[#111622]">
                Prof. Ir. Bambang <span className="text-[#2f609d]">Sutrisno</span>
              </p>
              <p className="text-xs text-[#64748b]">Dekan Fakultas Ilmu Komputer & Teknologi</p>
            </div>
          </div>
        </section>

        {/* Lecturer Directory Section (Learngo "Trusted by" portrait grid) */}
        <section id="dosen" className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-lg">
              <p className="text-xs font-medium text-[#526074]">Civitas & Tenaga Pengajar</p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em]">
                Didukung <span className="text-[#2f609d] font-semibold">Dosen</span>
                <br />
                &amp; Praktisi{' '}
                <span className="text-[#2f609d] font-semibold">Berpengalaman</span>
              </h2>
              <p className="text-sm text-[#526074]">
                Pembimbing akademik dan dosen pengampu lintas bidang yang siap mendampingi perjalanan studi mahasiswa FAR.
              </p>
            </div>

            <div className="rounded-2xl bg-[#f1f6fe] border border-[#dce8f8] px-7 py-5 text-center shrink-0 min-w-[210px]">
              <p className="font-display text-sm font-semibold text-[#2f609d] mb-1">Akreditasi Unggul</p>
              <div className="flex items-center justify-center gap-1 text-[#eab308] mb-1.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-[#526074] tabular-nums">Kepuasan 4.8/5 · 1.240 Mahasiswa</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {state.lecturers.map((lec) => (
              <div key={lec.id} className="group space-y-3">
                <div className="rounded-2xl bg-[#ebf3fe] border border-[#dce8f8] p-3 transition-transform duration-200 group-hover:-translate-y-1">
                  <div className="rounded-xl overflow-hidden aspect-square bg-white">
                    <ResilientImage
                      src={lec.photoUrl}
                      alt={`${lec.nama}, ${lec.gelar}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="text-center px-2">
                  <p className="font-display text-sm font-semibold text-[#111622]">
                    {lec.nama}, {lec.gelar}
                  </p>
                  <p className="text-xs text-[#64748b] mt-0.5">{lec.jabatan}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3-Column Academic Support Card (Exact Learngo pastel icon squares) */}
        <section className="learngo-soft-panel rounded-[28px] border border-[#e6eef9] px-6 py-14 sm:px-12">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <p className="text-xs font-medium text-[#526074]">Layanan Akademik Terpadu</p>
            <h2 className="font-display text-[clamp(1.8rem,3vw,2.4rem)] font-bold tracking-[-0.025em]">
              Ekosistem <span className="text-[#2f609d] font-semibold">Layanan Kampus</span>
            </h2>
            <p className="text-sm text-[#526074]">
              Akses cepat untuk bimbingan akademik, jadwal perkuliahan, dan sinkronisasi data nasional.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e2eaf6]">
            {[
              {
                icon: MessageSquareText,
                bg: 'bg-[#fef3c7] text-[#a16207]',
                title: 'Perwalian & Konsultasi Daring',
                desc: 'Mahasiswa dapat berdiskusi langsung dengan dosen wali dan memantau persetujuan KRS secara real-time.',
              },
              {
                icon: CalendarClock,
                bg: 'bg-[#dbeafe] text-[#1d4ed8]',
                title: 'Penjadwalan Anti-Bentrok',
                desc: 'Plotting ruang kelas, jadwal dosen, serta jadwal UTS/UAS otomatis mendeteksi tabrakan waktu.',
              },
              {
                icon: Database,
                bg: 'bg-[#dcfce7] text-[#15803d]',
                title: 'Pelaporan PDDikti Siap Ekspor',
                desc: 'Format tabel AKM, KRS, dan nilai mahasiswa langsung dapat diekspor ke CSV dan JSON Neo Feeder.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="py-8 md:py-4 md:px-10 first:md:pl-4 last:md:pr-4 space-y-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.bg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-semibold text-[#111622]">{item.title}</h3>
                    <p className="text-sm text-[#64748b] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Feature Split Showcase ("One Platform, Endless Possibilities") */}
        <section id="fitur" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#526074]">Peran Multi-Akses</p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em]">
                Satu <span className="text-[#2f609d] font-semibold">Platform,</span>
                <br />
                Seluruh <span className="text-[#2f609d] font-semibold">Kebutuhan Kampus</span>
              </h2>
            </div>

            <div className="space-y-6">
              {[
                {
                  icon: Users,
                  bg: 'bg-[#fef3c7] text-[#a16207]',
                  title: 'Portal Mahasiswa Lengkap',
                  desc: 'Beranda IPK & SKS, Analisis Performa, Biodata, KRS, KHS, Transkrip, Jadwal UTS/UAS, Presensi, Tagihan VA, Perwalian, Kuesioner Dosen, Skripsi/KP, dan Yudisium.',
                  role: 'mahasiswa' as const,
                },
                {
                  icon: Award,
                  bg: 'bg-[#dbeafe] text-[#1d4ed8]',
                  title: 'Ruang Kerja Dosen Pengampu',
                  desc: 'Jadwal mengajar mingguan, input nilai Tugas/Quiz/UTS/UAS otomatis, presensi pertemuan, persetujuan KRS perwalian, rekap kuesioner, dan bimbingan skripsi.',
                  role: 'dosen' as const,
                },
                {
                  icon: ShieldCheck,
                  bg: 'bg-[#dcfce7] text-[#15803d]',
                  title: 'Panel Admin & Tendik',
                  desc: 'Dashboard Monitoring Akademik, Master data kampus, penjadwalan anti-bentrok, seleksi PMB FAR, verifikasi keuangan SPP/SKS, ekspor PDDikti, serta kelola pengumuman & pengguna.',
                  role: 'admin' as const,
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <button
                    key={feat.title}
                    type="button"
                    onClick={() => requireRoleAccess(feat.role, feat.title)}
                    className="w-full text-left flex items-start gap-4 p-3 -mx-3 rounded-2xl hover:bg-[#f5f9ff] transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${feat.bg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-semibold text-[#111622]">{feat.title}</h3>
                      <p className="text-sm text-[#64748b] leading-relaxed">{feat.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="learngo-hero-bg rounded-[26px] border border-[#dce8f8] p-6 sm:p-8 space-y-4">
              <p className="font-display text-sm font-semibold text-[#111622]">
                Ringkasan <span className="text-[#2f609d]">Layanan Aktif</span>
              </p>

              {[
                {
                  code: '3.76',
                  bg: 'bg-[#fde68a] text-[#854d0e]',
                  title: 'Monitoring KHS & Transkrip',
                  sub: '98 SKS lulus · 12 mata kuliah',
                  icon: BarChart3,
                },
                {
                  code: '17',
                  bg: 'bg-[#d9f99d] text-[#3f6212]',
                  title: 'Pengajuan KRS Semester 5',
                  sub: '6 kelas terpilih · Terhubung ke dosen wali',
                  icon: BookOpen,
                },
                {
                  code: '3',
                  bg: 'bg-[#a7f3d0] text-[#065f46]',
                  title: 'Pendaftar Baru Portal PMB',
                  sub: 'Jalur Prestasi, Reguler, & Beasiswa KIP',
                  icon: GraduationCap,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-[#e6eef9] px-4 py-4 shadow-[0_6px_18px_-12px_rgba(25,55,109,0.2)]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`w-12 h-11 rounded-xl font-mono font-semibold text-sm flex items-center justify-center tabular-nums shrink-0 ${card.bg}`}
                      >
                        {card.code}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold text-[#111622] truncate">
                          {card.title}
                        </p>
                        <p className="text-xs text-[#64748b] truncate">{card.sub}</p>
                      </div>
                    </div>
                    <Icon className="w-4 h-4 text-[#2f609d] shrink-0" />
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Campus Announcements Section */}
        <section id="pengumuman" className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#526074]">Informasi Resmi Kampus</p>
              <h2 className="font-display text-[clamp(1.85rem,3vw,2.4rem)] font-bold tracking-[-0.025em]">
                Pengumuman <span className="text-[#2f609d] font-semibold">Akademik</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
              {ANNOUNCEMENT_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAnnFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    annFilter === cat
                      ? 'bg-white text-[#111622] shadow-sm'
                      : 'text-[#526074] hover:text-[#111622]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAnnouncements.map((ann) => (
              <article
                key={ann.id}
                className="flex flex-col justify-between bg-[#f8fbff] rounded-2xl border border-[#e4edf9] p-6 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#64748b]">
                    <span className="font-medium text-[#2f609d]">{ann.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ann.dateLabel}</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#111622] leading-snug">
                    {ann.title}
                  </h3>
                  <p className="text-sm text-[#526074] leading-relaxed">{ann.summary}</p>
                </div>
                <p className="text-xs text-[#64748b] pt-2 border-t border-[#e6eef9]">
                  Oleh {ann.authorName}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Testimonial Carousel (Learngo cross-framed portrait layout) */}
        <section className="space-y-10">
          <div className="text-center space-y-2 max-w-lg mx-auto">
            <p className="text-xs font-medium text-[#526074]">Suara Civitas Akademika</p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.4rem)] font-bold tracking-[-0.025em]">
              Pengalaman <span className="text-[#2f609d] font-semibold">SIAKAD FAR</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5 flex items-center justify-center">
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                <div className="absolute inset-x-10 inset-y-0 bg-[#f0f6fe] rounded-2xl" />
                <div className="absolute inset-y-10 inset-x-0 bg-[#f0f6fe] rounded-2xl" />
                <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-2xl overflow-hidden shadow-[0_20px_44px_-18px_rgba(25,55,109,0.28)] border-2 border-white">
                  <ResilientImage
                    src={activeTestimonial.photo}
                    alt={activeTestimonial.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="rounded-3xl bg-[#f6f9ff] border border-[#e4edf9] p-8 sm:p-10 space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#111622]">
                  {activeTestimonial.title}
                </h3>
                <p className="text-base text-[#526074] leading-relaxed">
                  “{activeTestimonial.quote}”
                </p>
                <div className="pt-2">
                  <p className="font-display text-sm font-semibold text-[#111622]">
                    {activeTestimonial.name}
                  </p>
                  <p className="text-xs text-[#64748b]">{activeTestimonial.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-2">
                <button
                  type="button"
                  aria-label="Testimoni sebelumnya"
                  onClick={() =>
                    setTestimonialIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                  }
                  className="w-10 h-10 rounded-full bg-[#eef4fc] text-[#111622] hover:bg-[#dce8f8] flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Testimoni berikutnya"
                  onClick={() => setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length)}
                  className="w-10 h-10 rounded-full bg-[#111622] text-white hover:bg-[#232b3d] flex items-center justify-center transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner for PMB FAR (Learngo style) */}
        <section className="learngo-cta-banner rounded-[28px] border border-[#dce8f8] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium text-[#526074]">Penerimaan Mahasiswa Baru</p>
            <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold leading-tight tracking-[-0.025em] text-[#111622]">
              Daftar kuliah &amp; pilih program studi di{' '}
              <span className="text-[#2f609d] font-semibold">Portal PMB FAR</span>
            </h2>
            <p className="text-sm sm:text-base text-[#526074] max-w-lg leading-relaxed">
              Pilih jalur masuk Reguler, Prestasi, Beasiswa KIP, atau Karyawan/RPL. Buat akun
              pendaftaran dan pantau tahapan seleksi secara daring dari rumah.
            </p>
            <div className="pt-2">
              <ArrowPillButton onClick={() => setView('pmb')}>Buka Portal PMB</ArrowPillButton>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px]">
            <ResilientImage
              src={IMAGES.ctaCampus}
              alt="Calon mahasiswa FAR di ruang baca modern"
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      </main>

      {/* Footer matching Learngo 4-column + soft blue bottom strip */}
      <footer className="border-t border-[#ebf1f8] mt-8">
        <div className="max-w-[1280px] mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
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
                  {!isLoggedIn && <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('dosen', 'Dashboard Dosen')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Dashboard Dosen</span>
                  {!isLoggedIn && <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('admin', 'Panel Admin / Tendik')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Panel Admin / Tendik</span>
                  {!isLoggedIn && <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireLoginAction('mahasiswa', 'Portal PMB FAR', () => setView('pmb'))}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Portal PMB FAR</span>
                  {!isLoggedIn && <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />}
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
                  {!isLoggedIn && <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => requireRoleAccess('mahasiswa', 'KHS & Transkrip Nilai')}
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>KHS &amp; Transkrip Nilai</span>
                  {!isLoggedIn && <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    requireLoginAction(activeRole, 'Pengumuman Kampus', () => {
                      document.getElementById('pengumuman')?.scrollIntoView({ behavior: 'smooth' });
                    })
                  }
                  className="inline-flex items-center gap-1.5 hover:text-[#111622] transition-colors"
                >
                  <span>Pengumuman Kampus</span>
                  {!isLoggedIn && <Lock className="w-3.5 h-3.5 text-[#94a3b8] shrink-0" aria-label="Perlu login" />}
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
                    onClick={() => openLogin('mahasiswa', 'Silakan login terlebih dahulu untuk mengakses Referensi Jurnal OJS.')}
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
