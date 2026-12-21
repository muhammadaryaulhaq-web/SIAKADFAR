import React, { useState } from 'react';
import {
  CheckCircle2,
  BookOpen,
  FileSpreadsheet,
  CalendarClock,
  CreditCard,
  GraduationCap,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { IMAGES } from '../data/seedData';
import { UserRole } from '../types/academic';
import { ArrowPillButton, ResilientImage } from './BrandUI';
import { PublicLayout } from './PublicLayout';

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

export function LandingPage() {
  const { setView, isLoggedIn, activeRole, openLogin, showToast } = useSiakad();
  const [heroEmail, setHeroEmail] = useState('');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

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
    <PublicLayout>
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 pb-16 space-y-20">
        {/* Hero Container (Learngo Style) */}
        <section className="learngo-hero-bg rounded-[28px] border border-[#e3edf9] p-6 sm:p-10 lg:p-14">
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
                Satu sistem informasi terpadu untuk KRS, KHS, transkrip nilai, jadwal kuliah &amp; ujian,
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

          {/* 5-item Quick Service Strip */}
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

        {/* Mission Editorial Section */}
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
              <p className="text-xs text-[#64748b]">Dekan Fakultas Ilmu Komputer &amp; Teknologi</p>
            </div>
          </div>
        </section>

        {/* Quick Page Directory Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Fitur & Layanan Kampus',
              desc: 'Jelajahi modul lengkap untuk Mahasiswa, Dosen Pengampu, serta Admin & Tendik.',
              cta: 'Lihat Halaman Fitur',
              target: 'fitur' as const,
            },
            {
              title: 'Pengumuman Akademik',
              desc: 'Cek info terbaru seputar KRS, jadwal ujian, pembayaran SPP, PMB, dan yudisium.',
              cta: 'Buka Pengumuman',
              target: 'pengumuman' as const,
            },
            {
              title: 'Direktori Dosen',
              desc: 'Kenali tenaga pengajar, dosen wali, dan bidang keahlian program studi FAR.',
              cta: 'Lihat Daftar Dosen',
              target: 'dosen' as const,
            },
          ].map((card) => (
            <button
              key={card.target}
              type="button"
              onClick={() => setView(card.target)}
              className="text-left rounded-3xl border border-[#e3ecf9] bg-[#f8fbff] hover:bg-white hover:border-[#c8dcf5] p-7 space-y-4 transition-all hover:-translate-y-0.5"
            >
              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-semibold text-[#111622]">{card.title}</h3>
                <p className="text-sm text-[#64748b] leading-relaxed">{card.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2f609d]">
                {card.cta}
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </section>

        {/* Testimonial Carousel */}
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

        {/* Bottom CTA Banner for PMB FAR */}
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
    </PublicLayout>
  );
}
