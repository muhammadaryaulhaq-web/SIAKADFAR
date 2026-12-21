import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { UserRole } from '../types/academic';
import { IMAGES } from '../data/seedData';
import { ArrowPillButton, BrandLogo, ResilientImage } from './BrandUI';

export function AuthPage() {
  const { setView, signInWithGoogle, enterPortalDemo, requestPasswordReset, pendingLoginRole } = useSiakad();
  const [role, setRole] = useState<UserRole>(pendingLoginRole);
  const [mode, setMode] = useState<'login' | 'forgot'>('login');

  useEffect(() => {
    setRole(pendingLoginRole);
    setFeedback(null);
  }, [pendingLoginRole]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const roleMeta: Record<UserRole, { label: string; placeholder: string; hint: string; icon: React.ElementType }> = {
    mahasiswa: {
      label: 'Mahasiswa',
      placeholder: 'NIM atau email @mahasiswa.far.ac.id',
      hint: 'Contoh: 2310410084',
      icon: GraduationCap,
    },
    dosen: {
      label: 'Dosen',
      placeholder: 'NIDN atau email @far.ac.id',
      hint: 'Contoh: 0421058803',
      icon: BookOpen,
    },
    admin: {
      label: 'Admin / Tendik',
      placeholder: 'NIP atau email akademik pusat',
      hint: 'Contoh: TENDIK-001',
      icon: ShieldCheck,
    },
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!identifier.trim()) {
      setFeedback({ type: 'error', text: 'Mohon masukkan NIM/NIDN atau email akun Anda.' });
      return;
    }
    if (!password.trim() || password.trim().length < 4) {
      setFeedback({ type: 'error', text: 'Kata sandi minimal 4 karakter.' });
      return;
    }
    enterPortalDemo(role, identifier.trim());
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    const res = await requestPasswordReset(resetEmail);
    setFeedback({ type: res.ok ? 'success' : 'error', text: res.message });
    setLoading(false);
  };

  return (
    <div className="min-h-screen learngo-hero-bg flex flex-col">
      <header className="max-w-[1280px] w-full mx-auto px-6 h-[72px] flex items-center justify-between gap-6">
        <BrandLogo onClick={() => setView('landing')} />
        <button
          type="button"
          onClick={() => setView('landing')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#526074] hover:text-[#111622] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </button>
      </header>

      <main className="flex-1 max-w-[1100px] w-full mx-auto px-6 py-8 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Login Card */}
          <div className="lg:col-span-7 bg-white rounded-[28px] border border-[#dce8f8] p-8 sm:p-10 shadow-[0_24px_60px_-30px_rgba(25,55,109,0.22)] space-y-6">
            {mode === 'login' ? (
              <>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#2f609d]">Autentikasi Multi-Peran</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111622]">
                    Masuk ke SIAKAD FAR
                  </h1>
                  <p className="text-sm text-[#526074]">
                    Pilih peran Anda untuk mengakses dashboard akademik yang sesuai.
                  </p>
                </div>

                {/* Role Segmented Selector */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#f1f6fe] border border-[#e3ecf9]">
                  {(['mahasiswa', 'dosen', 'admin'] as UserRole[]).map((r) => {
                    const Icon = roleMeta[r].icon;
                    const active = role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setRole(r);
                          setFeedback(null);
                        }}
                        className={`flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                          active
                            ? 'bg-white text-[#111622] shadow-sm'
                            : 'text-[#526074] hover:text-[#111622]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{roleMeta[r].label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Google Sign-In for Real Firestore Persistence */}
                <button
                  type="button"
                  onClick={() => signInWithGoogle(role)}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white border border-[#d6e2f2] hover:bg-[#f6f9ff] text-sm font-medium text-[#111622] transition-colors"
                >
                  <svg className="w-4.5 h-4.5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Masuk dengan Akun Google (Sinkronisasi Cloud)
                </button>

                <div className="flex items-center gap-3 text-xs text-[#8695aa]">
                  <span className="flex-1 h-px bg-[#e6eef9]" />
                  <span>atau gunakan {roleMeta[role].label}</span>
                  <span className="flex-1 h-px bg-[#e6eef9]" />
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#334155]">
                      NIM / NIDN / Email Kampus
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#8695aa] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder={roleMeta[role].placeholder}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                      />
                    </div>
                    <p className="text-xs text-[#8695aa]">{roleMeta[role].hint}</p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-[#334155]">Kata Sandi</label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setFeedback(null);
                        }}
                        className="text-xs font-medium text-[#2f609d] hover:underline"
                      >
                        Lupa Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8695aa] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                      />
                    </div>
                  </div>

                  {feedback && (
                    <div
                      className={`flex items-start gap-2.5 text-xs rounded-xl p-3 border ${
                        feedback.type === 'error'
                          ? 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]'
                          : 'bg-[#f0fdf4] text-[#15803d] border-[#bbf7d0]'
                      }`}
                    >
                      {feedback.type === 'error' ? (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <ArrowPillButton type="submit">
                      Masuk sebagai {roleMeta[role].label}
                    </ArrowPillButton>
                    <button
                      type="button"
                      onClick={() => enterPortalDemo(role)}
                      className="text-xs font-medium text-[#526074] hover:text-[#111622] underline underline-offset-4"
                    >
                      Akses Langsung Demo
                    </button>
                  </div>
                </form>

                {/* Link ke PMB */}
                <div className="pt-5 border-t border-[#ebf1f8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-[#526074]">
                    Calon mahasiswa baru FAR? Daftar dan pilih program studi Anda.
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('pmb')}
                    className="text-xs font-semibold text-[#2f609d] hover:underline whitespace-nowrap shrink-0"
                  >
                    Buka Portal PMB →
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setFeedback(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#526074] hover:text-[#111622]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali ke halaman login
                </button>
                <div className="space-y-1.5">
                  <h1 className="font-display text-2xl font-bold text-[#111622]">
                    Lupa Password
                  </h1>
                  <p className="text-sm text-[#526074]">
                    Masukkan email kampus yang terdaftar. Kami akan mengirimkan instruksi reset kata sandi.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-[#334155]">Email Terdaftar</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#8695aa] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="nama@mahasiswa.far.ac.id"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
                      />
                    </div>
                  </div>

                  {feedback && (
                    <div
                      className={`flex items-start gap-2.5 text-xs rounded-xl p-3 border ${
                        feedback.type === 'error'
                          ? 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]'
                          : 'bg-[#f0fdf4] text-[#15803d] border-[#bbf7d0]'
                      }`}
                    >
                      {feedback.type === 'error' ? (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                  )}

                  <ArrowPillButton type="submit" disabled={loading}>
                    {loading ? 'Mengirim...' : 'Kirim Tautan Reset'}
                  </ArrowPillButton>
                </form>
              </>
            )}
          </div>

          {/* Right Info Visual Panel */}
          <div className="lg:col-span-5 rounded-[28px] overflow-hidden border border-[#dce8f8] bg-white flex flex-col">
            <div className="relative h-64 lg:h-72 overflow-hidden bg-[#eaf2fd]">
              <ResilientImage
                src={IMAGES.ctaCampus}
                alt="Kampus FAR"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-[#111622]">
                  Terhubung dengan Database Cloud
                </h2>
                <p className="text-sm text-[#526074] leading-relaxed">
                  Gunakan akun Google untuk menyimpan perubahan KRS, nilai, perwalian, berkas PMB,
                  dan pengumuman ke Firebase Firestore lintas perangkat.
                </p>
              </div>
              <div className="space-y-2 text-xs text-[#526074] border-t border-[#ebf1f8] pt-4">
                <p className="font-medium text-[#111622]">Panduan Akses Cepat:</p>
                <p>· Mahasiswa: KRS, KHS, Transkrip, Presensi, VA Bank</p>
                <p>· Dosen: Nilai otomatis, Presensi, Perwalian, Kuesioner</p>
                <p>· Admin: Master Data, Jadwal, PMB, Ekspor PDDikti</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
