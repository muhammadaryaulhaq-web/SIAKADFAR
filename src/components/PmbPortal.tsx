import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Copy,
  FileCheck2,
  CreditCard,
  ClipboardCheck,
  Award,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { PmbApplication } from '../types/academic';
import { ArrowPillButton, BrandLogo } from './BrandUI';

const JALUR_OPTIONS: Array<{
  id: PmbApplication['jalur'];
  desc: string;
  biaya: string;
}> = [
  { id: 'Reguler', desc: 'Ujian seleksi online & verifikasi rapor SMA/SMK.', biaya: 'Rp 250.000' },
  { id: 'Prestasi', desc: 'Bebas tes tertulis bagi nilai rata-rata rapor >= 85.', biaya: 'Rp 150.000' },
  { id: 'Beasiswa KIP', desc: 'Program bantuan biaya kuliah penuh bagi pendaftar berhak.', biaya: 'Gratis' },
  { id: 'Karyawan / RPL', desc: 'Kelas malam & pengakuan pengalaman kerja profesional.', biaya: 'Rp 300.000' },
];

export function PmbPortal() {
  const { setView, state, updateState, savePmbToCloud, showToast } = useSiakad();
  const [tab, setTab] = useState<'daftar' | 'status'>('daftar');

  const [selectedProdi, setSelectedProdi] = useState(state.prodis[0]?.nama || 'S1 Teknik Informatika');
  const [selectedJalur, setSelectedJalur] = useState<PmbApplication['jalur']>('Reguler');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [asalSekolah, setAsalSekolah] = useState('');
  const [nilaiRapor, setNilaiRapor] = useState('86');
  const [lookupCode, setLookupCode] = useState('');
  const [activeApp, setActiveApp] = useState<PmbApplication | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaLengkap.trim() || !email.trim() || !phone.trim() || !asalSekolah.trim()) {
      showToast('Lengkapi seluruh data diri calon mahasiswa.');
      return;
    }
    const suffix = String(Math.floor(1000 + Math.random() * 8999));
    const newApp: PmbApplication = {
      id: `pmb-${Date.now()}`,
      registrationCode: `PMB-2026-${suffix}`,
      namaLengkap: namaLengkap.trim(),
      email: email.trim(),
      phone: phone.trim(),
      asalSekolah: asalSekolah.trim(),
      programStudi: selectedProdi,
      jalur: selectedJalur,
      nilaiRapor: Math.min(100, Math.max(0, Number(nilaiRapor) || 0)),
      vaNumber: `88097026${suffix}`,
      berkasComplete: false,
      formulirLunas: selectedJalur === 'Beasiswa KIP',
      status: 'Menunggu Berkas',
      createdLabel: 'Hari ini',
    };

    updateState((prev) => ({
      ...prev,
      pmbApplications: [newApp, ...prev.pmbApplications],
    }));
    await savePmbToCloud(newApp);
    setActiveApp(newApp);
    setLookupCode(newApp.registrationCode);
    setTab('status');
    showToast(`Akun PMB ${newApp.registrationCode} berhasil dibuat.`);
  };

  const currentApp =
    activeApp ||
    state.pmbApplications.find(
      (a) =>
        a.registrationCode.toLowerCase() === lookupCode.trim().toLowerCase() ||
        a.email.toLowerCase() === lookupCode.trim().toLowerCase()
    ) ||
    null;

  const markBerkasDone = (app: PmbApplication) => {
    updateState((prev) => ({
      ...prev,
      pmbApplications: prev.pmbApplications.map((item) =>
        item.id === app.id
          ? { ...item, berkasComplete: true, status: item.formulirLunas ? 'Verifikasi Berkas' : item.status }
          : item
      ),
    }));
    setActiveApp((prev) =>
      prev && prev.id === app.id
        ? { ...prev, berkasComplete: true, status: prev.formulirLunas ? 'Verifikasi Berkas' : prev.status }
        : prev
    );
    showToast('Berkas pendaftaran berhasil diunggah.');
  };

  const markPaid = (app: PmbApplication) => {
    updateState((prev) => ({
      ...prev,
      pmbApplications: prev.pmbApplications.map((item) =>
        item.id === app.id
          ? { ...item, formulirLunas: true, status: item.berkasComplete ? 'Verifikasi Berkas' : item.status }
          : item
      ),
    }));
    setActiveApp((prev) =>
      prev && prev.id === app.id
        ? { ...prev, formulirLunas: true, status: prev.berkasComplete ? 'Verifikasi Berkas' : prev.status }
        : prev
    );
    showToast('Pembayaran formulir terkonfirmasi.');
  };

  const stages = currentApp
    ? [
        { label: 'Registrasi Akun', done: true, icon: GraduationCap },
        { label: 'Lengkapi Berkas', done: currentApp.berkasComplete, icon: FileCheck2 },
        { label: 'Pembayaran VA', done: currentApp.formulirLunas, icon: CreditCard },
        {
          label: 'Verifikasi / Seleksi',
          done: ['Verifikasi Berkas', 'Lulus Seleksi', 'Cadangan', 'Tidak Lulus'].includes(currentApp.status),
          icon: ClipboardCheck,
        },
        {
          label: 'Pengumuman Hasil',
          done: ['Lulus Seleksi', 'Cadangan', 'Tidak Lulus'].includes(currentApp.status),
          icon: Award,
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#f8fbff]">
      <header className="sticky top-0 z-40 bg-white border-b border-[#e6eef9]">
        <div className="max-w-[1200px] mx-auto px-6 h-[72px] flex items-center justify-between gap-6">
          <BrandLogo onClick={() => setView('landing')} />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView('landing')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526074] hover:text-[#111622] whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Beranda
            </button>
            <ArrowPillButton onClick={() => setView('login')}>Masuk SIAKAD</ArrowPillButton>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-8">
        <div className="learngo-hero-bg rounded-[28px] border border-[#dce8f8] p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-[#2f609d]">
              Penerimaan Mahasiswa Baru · Gelombang Akhir 2026
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111622]">
              Portal <span className="text-[#2f609d] font-semibold">PMB FAR</span>
            </h1>
            <p className="text-sm text-[#526074] leading-relaxed">
              Pilih Program Studi &amp; Jalur Seleksi, buat akun pendaftaran Anda, lalu pantau
              tahapan verifikasi berkas hingga hasil kelulusan secara daring.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-2xl bg-white border border-[#dce8f8] self-start">
            <button
              type="button"
              onClick={() => setTab('daftar')}
              className={`px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-colors ${
                tab === 'daftar' ? 'bg-[#111622] text-white' : 'text-[#526074] hover:text-[#111622]'
              }`}
            >
              Daftar Akun PMB
            </button>
            <button
              type="button"
              onClick={() => setTab('status')}
              className={`px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-colors ${
                tab === 'status' ? 'bg-[#111622] text-white' : 'text-[#526074] hover:text-[#111622]'
              }`}
            >
              Login &amp; Cek Tahapan
            </button>
          </div>
        </div>

        {tab === 'daftar' ? (
          <form onSubmit={handleRegister} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Pilih Program Studi */}
              <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#111622]">
                  1. Pilih Program Studi Tujuan
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {state.prodis.map((p) => {
                    const selected = selectedProdi === p.nama;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProdi(p.nama)}
                        className={`text-left rounded-2xl p-4 border transition-all ${
                          selected
                            ? 'bg-[#eff5fe] border-[#2f609d]'
                            : 'bg-white border-[#e6eef9] hover:border-[#c3d6f1]'
                        }`}
                      >
                        <p className="font-display text-sm font-semibold text-[#111622]">{p.nama}</p>
                        <p className="text-xs text-[#64748b] mt-1">
                          {p.jenjang} · Akreditasi {p.akreditasi}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Pilih Jalur Pendaftaran */}
              <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#111622]">
                  2. Pilih Jalur Masuk
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {JALUR_OPTIONS.map((j) => {
                    const selected = selectedJalur === j.id;
                    return (
                      <button
                        key={j.id}
                        type="button"
                        onClick={() => setSelectedJalur(j.id)}
                        className={`text-left rounded-2xl p-4 border transition-all ${
                          selected
                            ? 'bg-[#eff5fe] border-[#2f609d]'
                            : 'bg-white border-[#e6eef9] hover:border-[#c3d6f1]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-[#111622]">{j.id}</p>
                          <span className="text-xs font-mono text-[#2f609d]">{j.biaya}</span>
                        </div>
                        <p className="text-xs text-[#64748b] mt-1.5 leading-relaxed">{j.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 3: Form Registrasi Akun PMB */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-5 h-fit">
              <h2 className="font-display text-lg font-semibold text-[#111622]">
                3. Buat Akun Pendaftaran
              </h2>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    placeholder="Sesuai ijazah / rapor"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Email Aktif</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="calon.mhs@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">No. WhatsApp</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Asal Sekolah (SMA/SMK/MA)</label>
                  <input
                    type="text"
                    value={asalSekolah}
                    onChange={(e) => setAsalSekolah(e.target.value)}
                    placeholder="Contoh: SMAN 3 Bandung"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1">Nilai Rata-rata Rapor</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={nilaiRapor}
                    onChange={(e) => setNilaiRapor(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm tabular-nums focus:border-[#2f609d] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#f5f9ff] border border-[#e3ecf9] p-4 text-xs text-[#526074] space-y-1">
                <p>Pilihan Prodi: <strong className="text-[#111622]">{selectedProdi}</strong></p>
                <p>Jalur Masuk: <strong className="text-[#111622]">{selectedJalur}</strong></p>
              </div>

              <ArrowPillButton type="submit" className="w-full">
                Daftarkan Akun PMB
              </ArrowPillButton>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Login/Lookup Card */}
            <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="flex-1 space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">
                    Masukkan Kode Pendaftaran atau Email Akun PMB
                  </label>
                  <input
                    type="text"
                    value={lookupCode}
                    onChange={(e) => {
                      setLookupCode(e.target.value);
                      setActiveApp(null);
                    }}
                    placeholder="Contoh: PMB-2026-0412 atau aditya.kurniawan@gmail.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {state.pmbApplications.slice(0, 3).map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setLookupCode(app.registrationCode);
                        setActiveApp(app);
                      }}
                      className="px-3 py-2 text-xs font-mono rounded-xl bg-[#f1f6fe] text-[#2f609d] hover:bg-[#e1edfc] whitespace-nowrap"
                    >
                      {app.registrationCode}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {currentApp ? (
              <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#ebf1f8] pb-6">
                  <div>
                    <p className="text-xs font-mono text-[#2f609d]">{currentApp.registrationCode}</p>
                    <h2 className="font-display text-2xl font-bold text-[#111622] mt-0.5">
                      {currentApp.namaLengkap}
                    </h2>
                    <p className="text-sm text-[#526074] mt-1">
                      {currentApp.programStudi} · Jalur {currentApp.jalur} · {currentApp.asalSekolah}
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-xs text-[#64748b]">Status Seleksi</p>
                    <p className="font-display text-lg font-semibold text-[#2f609d]">
                      {currentApp.status}
                    </p>
                  </div>
                </div>

                {/* Stage Progression */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {stages.map((st, idx) => {
                    const Icon = st.icon;
                    return (
                      <div
                        key={st.label}
                        className={`rounded-2xl p-4 border space-y-2 ${
                          st.done
                            ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#15803d]'
                            : 'bg-[#f8fafc] border-[#e6eef9] text-[#64748b]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className="w-5 h-5" />
                          {st.done && <CheckCircle2 className="w-4 h-4" />}
                        </div>
                        <p className="text-xs font-medium">
                          {idx + 1}. {st.label}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Next actions for applicant */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-[#f8fbff] border border-[#e3ecf9] p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#111622]">Unggah Berkas Persyaratan</p>
                      <p className="text-xs text-[#64748b] mt-0.5">
                        {currentApp.berkasComplete ? 'Ijazah, KK, dan rapor telah lengkap.' : 'Lampirkan scan rapor, KK, dan pas foto.'}
                      </p>
                    </div>
                    {!currentApp.berkasComplete && (
                      <button
                        type="button"
                        onClick={() => markBerkasDone(currentApp)}
                        className="px-4 py-2 rounded-full bg-[#111622] text-white text-xs font-medium whitespace-nowrap hover:bg-[#232b3d]"
                      >
                        Unggah Berkas
                      </button>
                    )}
                  </div>

                  <div className="rounded-2xl bg-[#f8fbff] border border-[#e3ecf9] p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#111622]">Virtual Account Formulir</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(currentApp.vaNumber);
                          showToast('Nomor VA PMB disalin.');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-mono text-[#2f609d] mt-0.5 hover:underline"
                      >
                        {currentApp.vaNumber}
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                    {!currentApp.formulirLunas && (
                      <button
                        type="button"
                        onClick={() => markPaid(currentApp)}
                        className="px-4 py-2 rounded-full bg-[#2f609d] text-white text-xs font-medium whitespace-nowrap hover:bg-[#254d7f]"
                      >
                        Konfirmasi Bayar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-[#e3ecf9] p-12 text-center text-sm text-[#64748b]">
                Masukkan kode pendaftaran atau pilih salah satu kode sampel di atas untuk melihat status seleksi PMB.
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
