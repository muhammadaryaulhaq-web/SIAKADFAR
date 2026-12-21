import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  Database,
  GraduationCap,
  Mail,
  MessageSquareText,
  Search,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { AnnouncementCategory, UserRole } from '../types/academic';
import { ArrowPillButton, ResilientImage } from './BrandUI';
import { PublicLayout } from './PublicLayout';

const ANNOUNCEMENT_FILTERS: Array<'Semua' | AnnouncementCategory> = [
  'Semua',
  'KRS',
  'Jadwal',
  'Keuangan',
  'PMB',
  'Yudisium',
  'Umum',
];

export function FiturPage() {
  const { setView, isLoggedIn, activeRole, openLogin, showToast } = useSiakad();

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

  return (
    <PublicLayout>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-16">
        {/* Page Hero */}
        <section className="learngo-hero-bg rounded-[28px] border border-[#dce8f8] p-8 sm:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-medium text-[#2f609d]">Fitur &amp; Ekosistem Layanan</p>
            <h1 className="font-display text-[clamp(2rem,3.8vw,3rem)] font-bold leading-tight tracking-[-0.025em] text-[#111622]">
              Satu <span className="text-[#2f609d] font-semibold">Platform</span> untuk Seluruh
              Kebutuhan Kampus
            </h1>
            <p className="text-sm sm:text-base text-[#526074] leading-relaxed">
              Setiap peran memiliki ruang kerja terpisah dan aman—mulai dari pengisian KRS, penilaian
              otomatis dosen, hingga monitoring akademik serta ekspor PDDikti.
            </p>
          </div>
          <ArrowPillButton onClick={() => (isLoggedIn ? setView('dashboard') : openLogin('mahasiswa'))}>
            {isLoggedIn ? 'Buka Dashboard' : 'Masuk ke Portal'}
          </ArrowPillButton>
        </section>

        {/* Feature Split Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#526074]">Peran Multi-Akses</p>
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-bold leading-tight tracking-[-0.025em]">
                Modul Terstruktur untuk{' '}
                <span className="text-[#2f609d] font-semibold">Tiga Peran Utama</span>
              </h2>
            </div>

            <div className="space-y-5">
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
                    className="w-full text-left flex items-start gap-4 p-4 rounded-2xl border border-[#e6eef9] bg-[#f8fbff] hover:bg-white hover:border-[#c8dcf5] transition-all"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${feat.bg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-semibold text-[#111622]">
                        {feat.title}
                      </h3>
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

        {/* 3-Column Academic Support Card */}
        <section className="learngo-soft-panel rounded-[28px] border border-[#e6eef9] px-6 py-14 sm:px-12">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <p className="text-xs font-medium text-[#526074]">Layanan Akademik Terpadu</p>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em]">
              Ekosistem <span className="text-[#2f609d] font-semibold">Layanan Kampus</span>
            </h2>
            <p className="text-sm text-[#526074]">
              Akses cepat untuk bimbingan akademik, jadwal perkuliahan, dan sinkronisasi data
              nasional.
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
                <div
                  key={item.title}
                  className="py-8 md:py-4 md:px-10 first:md:pl-4 last:md:pr-4 space-y-4"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.bg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-semibold text-[#111622]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#64748b] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}

export function PengumumanPage() {
  const { state } = useSiakad();
  const [annFilter, setAnnFilter] = useState<'Semua' | AnnouncementCategory>('Semua');
  const [search, setSearch] = useState('');

  const filteredAnnouncements = state.announcements.filter((a) => {
    const matchCategory = annFilter === 'Semua' || a.category === annFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.authorName.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  return (
    <PublicLayout>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-10">
        <section className="learngo-hero-bg rounded-[28px] border border-[#dce8f8] p-8 sm:p-12 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-medium text-[#2f609d]">Informasi Resmi Kampus</p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold tracking-[-0.025em] text-[#111622]">
                Pengumuman <span className="text-[#2f609d] font-semibold">Akademik</span>
              </h1>
              <p className="text-sm sm:text-base text-[#526074] leading-relaxed">
                Pantau jadwal KRS, kalender ujian, pembayaran SPP/UKT, informasi PMB, dan jadwal
                yudisium terbaru dari biro akademik.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#8695aa] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pengumuman..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#d6e2f2] text-sm text-[#111622] placeholder:text-[#8695aa] focus:border-[#2f609d] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/80 border border-[#dce8f8] w-fit">
            {ANNOUNCEMENT_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setAnnFilter(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  annFilter === cat
                    ? 'bg-[#111622] text-white'
                    : 'text-[#526074] hover:text-[#111622]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {filteredAnnouncements.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAnnouncements.map((ann) => (
              <article
                key={ann.id}
                className="flex flex-col justify-between bg-[#f8fbff] rounded-2xl border border-[#e4edf9] p-6 space-y-4 hover:border-[#c8dcf5] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#64748b]">
                    <span className="font-medium text-[#2f609d]">{ann.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ann.dateLabel}</span>
                  </div>
                  <h2 className="font-display text-base font-semibold text-[#111622] leading-snug">
                    {ann.title}
                  </h2>
                  <p className="text-sm text-[#526074] leading-relaxed">{ann.summary}</p>
                </div>
                <p className="text-xs text-[#64748b] pt-2 border-t border-[#e6eef9]">
                  Oleh {ann.authorName}
                </p>
              </article>
            ))}
          </section>
        ) : (
          <section className="rounded-3xl border border-[#e6eef9] bg-[#f8fbff] p-12 text-center text-sm text-[#64748b]">
            Tidak ada pengumuman yang cocok dengan filter atau kata kunci pencarian.
          </section>
        )}
      </main>
    </PublicLayout>
  );
}

export function DosenPage() {
  const { state } = useSiakad();
  const [search, setSearch] = useState('');

  const filteredLecturers = state.lecturers.filter((lec) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      lec.nama.toLowerCase().includes(q) ||
      lec.jabatan.toLowerCase().includes(q) ||
      lec.keahlian.toLowerCase().includes(q) ||
      lec.prodi.toLowerCase().includes(q)
    );
  });

  return (
    <PublicLayout>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-10">
        <section className="learngo-hero-bg rounded-[28px] border border-[#dce8f8] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-medium text-[#2f609d]">Civitas &amp; Tenaga Pengajar</p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,2.9rem)] font-bold leading-tight tracking-[-0.025em] text-[#111622]">
              Didukung <span className="text-[#2f609d] font-semibold">Dosen</span> &amp; Praktisi{' '}
              <span className="text-[#2f609d] font-semibold">Berpengalaman</span>
            </h1>
            <p className="text-sm sm:text-base text-[#526074] leading-relaxed">
              Pembimbing akademik dan dosen pengampu lintas bidang yang siap mendampingi perjalanan
              studi mahasiswa FAR.
            </p>
            <div className="relative max-w-sm pt-2">
              <Search className="w-4 h-4 text-[#8695aa] absolute left-3.5 top-[calc(50%+4px)] -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama dosen atau bidang keahlian..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#d6e2f2] text-sm text-[#111622] placeholder:text-[#8695aa] focus:border-[#2f609d] focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#dce8f8] px-7 py-5 text-center shrink-0 min-w-[220px]">
            <p className="font-display text-sm font-semibold text-[#2f609d] mb-1">
              Akreditasi Unggul
            </p>
            <div className="flex items-center justify-center gap-1 text-[#eab308] mb-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-xs text-[#526074] tabular-nums">Kepuasan 4.8/5 · 1.240 Mahasiswa</p>
          </div>
        </section>

        {filteredLecturers.length > 0 ? (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredLecturers.map((lec) => (
              <div
                key={lec.id}
                className="group rounded-3xl border border-[#e3ecf9] bg-white p-4 space-y-4 hover:border-[#c8dcf5] transition-all"
              >
                <div className="rounded-2xl bg-[#ebf3fe] p-2.5 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <div className="rounded-xl overflow-hidden aspect-square bg-white">
                    <ResilientImage
                      src={lec.photoUrl}
                      alt={`${lec.nama}, ${lec.gelar}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="px-1 space-y-1.5">
                  <h2 className="font-display text-sm font-semibold text-[#111622] leading-snug">
                    {lec.nama}, {lec.gelar}
                  </h2>
                  <p className="text-xs text-[#2f609d] font-medium">{lec.jabatan}</p>
                  <p className="text-xs text-[#64748b]">{lec.prodi}</p>
                  <p className="text-xs text-[#526074] pt-1 border-t border-[#eef3fa]">
                    {lec.keahlian}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#64748b] pt-0.5">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{lec.email}</span>
                  </p>
                </div>
              </div>
            ))}
          </section>
        ) : (
          <section className="rounded-3xl border border-[#e6eef9] bg-[#f8fbff] p-12 text-center text-sm text-[#64748b]">
            Tidak ditemukan dosen yang sesuai dengan pencarian Anda.
          </section>
        )}
      </main>
    </PublicLayout>
  );
}
