import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  ReferenceLine,
} from 'recharts';
import { AlertTriangle, CheckCircle2, Printer, TrendingUp } from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';

function calcIp(rows: Array<{ sks: number; bobot: number }>): number {
  const totalSks = rows.reduce((s, r) => s + r.sks, 0);
  if (totalSks === 0) return 0;
  return Math.round((rows.reduce((s, r) => s + r.sks * r.bobot, 0) / totalSks) * 100) / 100;
}

function classifyCompetency(nama: string): string {
  const lower = nama.toLowerCase();
  if (lower.includes('algoritma') || lower.includes('struktur') || lower.includes('pemrograman') || lower.includes('mobile') || lower.includes('web')) {
    return 'Rekayasa Kode';
  }
  if (lower.includes('data') || lower.includes('diskrit') || lower.includes('ai') || lower.includes('mining')) {
    return 'Data & AI';
  }
  if (lower.includes('jaringan') || lower.includes('sistem operasi') || lower.includes('arsitektur') || lower.includes('keamanan')) {
    return 'Sistem & Jaringan';
  }
  if (lower.includes('basis data') || lower.includes('rpl') || lower.includes('proyek')) {
    return 'Basis Data & RPL';
  }
  return 'Komunikasi & Etika';
}

export function PerformanceAnalytics() {
  const { state } = useSiakad();

  const totalSks = useMemo(() => state.grades.reduce((s, g) => s + g.sks, 0), [state.grades]);
  const ipk = useMemo(() => calcIp(state.grades), [state.grades]);
  const targetSks = 144;
  const sksPct = Math.min(100, Math.round((totalSks / targetSks) * 100));

  const trendData = useMemo(() => {
    const sems = Array.from(new Set(state.grades.map((g) => g.semester))).sort((a, b) => a - b);
    let cum: typeof state.grades = [];
    return sems.map((sem) => {
      const rows = state.grades.filter((g) => g.semester === sem);
      cum = [...cum, ...rows];
      return {
        semester: `Sem ${sem}`,
        IPS: calcIp(rows),
        IPK: calcIp(cum),
      };
    });
  }, [state.grades]);

  const competencyData = useMemo(() => {
    const buckets: Record<string, { total: number; count: number }> = {};
    state.grades.forEach((g) => {
      const key = classifyCompetency(g.nama);
      if (!buckets[key]) buckets[key] = { total: 0, count: 0 };
      buckets[key].total += g.nilaiAkhir;
      buckets[key].count += 1;
    });
    return Object.entries(buckets).map(([bidang, v]) => ({
      bidang,
      skor: Math.round((v.total / v.count) * 10) / 10,
    }));
  }, [state.grades]);

  const attendanceData = useMemo(() => {
    return state.attendance.map((a) => {
      const pct = Math.round(((a.hadir + a.izin + a.sakit) / a.totalPertemuan) * 100);
      return {
        kode: a.kode,
        kehadiran: pct,
        alfa: a.alfa,
        nama: a.nama,
      };
    });
  }, [state.attendance]);

  const avgAttendance = useMemo(() => {
    if (attendanceData.length === 0) return 0;
    return Math.round(attendanceData.reduce((s, d) => s + d.kehadiran, 0) / attendanceData.length);
  }, [attendanceData]);

  const lowAttendanceCourses = useMemo(
    () => attendanceData.filter((d) => d.kehadiran < 85 || d.alfa >= 2),
    [attendanceData]
  );

  const highGradesRatio = useMemo(() => {
    if (state.grades.length === 0) return 0;
    const high = state.grades.filter((g) => g.huruf === 'A' || g.huruf === 'AB').length;
    return Math.round((high / state.grades.length) * 100);
  }, [state.grades]);

  const strongest = useMemo(
    () => [...state.grades].sort((a, b) => b.nilaiAkhir - a.nilaiAkhir)[0],
    [state.grades]
  );
  const weakest = useMemo(
    () => [...state.grades].sort((a, b) => a.nilaiAkhir - b.nilaiAkhir)[0],
    [state.grades]
  );

  const standing =
    ipk >= 3.5 ? 'Sangat Baik (Jalur Cumlaude)' : ipk >= 3.0 ? 'Baik (Stabil)' : 'Perlu Pendampingan';

  const recommendations = useMemo(() => {
    const items: Array<{ ok: boolean; text: string }> = [];
    if (ipk >= 3.5) {
      items.push({
        ok: true,
        text: `IPK Anda (${ipk.toFixed(2)}) berada di atas ambang Cumlaude 3.50. Pertahankan konsistensi di Semester ${state.studentProfile.semester}.`,
      });
    } else {
      items.push({
        ok: false,
        text: `Targetkan IPS minimal 3.50 pada semester berjalan untuk mengangkat IPK kumulatif (${ipk.toFixed(2)}).`,
      });
    }
    if (lowAttendanceCourses.length > 0) {
      items.push({
        ok: false,
        text: `Perhatikan kehadiran pada ${lowAttendanceCourses.map((c) => c.kode).join(', ')} agar tidak mendekati batas minimal 75% syarat UAS.`,
      });
    } else {
      items.push({
        ok: true,
        text: `Seluruh mata kuliah memiliki tingkat kehadiran sehat (rata-rata ${avgAttendance}%).`,
      });
    }
    items.push({
      ok: true,
      text: `Tersisa ${Math.max(0, targetSks - totalSks)} SKS menuju kelulusan (estimasi 3–4 semester dengan beban rata-rata 20 SKS/semester).`,
    });
    return items;
  }, [ipk, lowAttendanceCourses, avgAttendance, totalSks, state.studentProfile.semester]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="learngo-hero-bg rounded-3xl border border-[#dce8f8] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print-only-area">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#2f609d]">
            Analisis Performa Akademik · {state.studentProfile.nim}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111622]">
            Evaluasi Capaian Studi {state.studentProfile.nama.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#526074]">
            Status saat ini: <strong className="text-[#111622]">{standing}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111622] text-white text-xs font-medium hover:bg-[#232b3d] shrink-0 self-start sm:self-center no-print"
        >
          <Printer className="w-4 h-4" />
          Cetak Laporan Performa
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1.5">
          <p className="text-xs text-[#64748b]">IPK Kumulatif</p>
          <p className="font-display text-3xl font-bold text-[#2f609d]">{ipk.toFixed(2)}</p>
          <p className="text-xs text-[#526074] flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-[#16a34a]" />
            Rasio nilai A/AB: {highGradesRatio}%
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#64748b]">
            <span>Progres Kelulusan</span>
            <span className="font-mono">{sksPct}%</span>
          </div>
          <p className="font-display text-3xl font-bold text-[#111622]">
            {totalSks} <span className="text-sm font-normal text-[#64748b]">/ {targetSks} SKS</span>
          </p>
          <div className="w-full h-2 rounded-full bg-[#ebf3fe] overflow-hidden">
            <div className="h-full bg-[#2f609d] rounded-full" style={{ width: `${sksPct}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1.5">
          <p className="text-xs text-[#64748b]">Rata-rata Kehadiran</p>
          <p className="font-display text-3xl font-bold text-[#111622]">{avgAttendance}%</p>
          <p className="text-xs text-[#526074]">
            {lowAttendanceCourses.length === 0 ? 'Semua kelas aman ≥ 85%' : `${lowAttendanceCourses.length} kelas perlu perhatian`}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1.5">
          <p className="text-xs text-[#64748b]">Mata Kuliah Terbaik</p>
          <p className="font-display text-lg font-bold text-[#111622] truncate">
            {strongest ? strongest.nama : '-'}
          </p>
          <p className="text-xs text-[#526074]">
            {strongest ? `Skor ${strongest.nilaiAkhir} (${strongest.huruf})` : 'Belum ada nilai'}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* IPS vs IPK Trend */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#111622]">
                Tren IPS &amp; IPK terhadap Target Cumlaude
              </h2>
              <p className="text-xs text-[#64748b]">Garis putus-putus menandakan benchmark IPK 3.50</p>
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2f9" />
                <XAxis dataKey="semester" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[2.8, 4.0]} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <ReferenceLine y={3.5} stroke="#d97706" strokeDasharray="5 5" label={{ value: 'Target 3.50', fill: '#b45309', fontSize: 11, position: 'insideTopRight' }} />
                <Line type="monotone" dataKey="IPK" stroke="#2f609d" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="IPS" stroke="#111622" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Competency Profile */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#111622]">Peta Kekuatan Kompetensi</h2>
            <p className="text-xs text-[#64748b]">Rata-rata nilai akhir per kelompok mata kuliah</p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={competencyData}>
                <PolarGrid stroke="#dce8f8" />
                <PolarAngleAxis dataKey="bidang" tick={{ fontSize: 11, fill: '#475569' }} />
                <PolarRadiusAxis domain={[50, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip />
                <Radar name="Skor" dataKey="skor" stroke="#2f609d" fill="#2f609d" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attendance Health & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#111622]">
              Indeks Kehadiran per Mata Kuliah
            </h2>
            <p className="text-xs text-[#64748b]">Batas minimum kelayakan ujian adalah 75%</p>
          </div>
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2f9" />
                <XAxis dataKey="kode" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <ReferenceLine y={75} stroke="#dc2626" strokeDasharray="4 4" />
                <Bar dataKey="kehadiran" fill="#2f609d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">
            Rekomendasi Tindak Lanjut
          </h2>
          <div className="space-y-3">
            {recommendations.map((rec, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#f8fbff] border border-[#e6eef9]"
              >
                {rec.ok ? (
                  <CheckCircle2 className="w-4.5 h-4.5 text-[#16a34a] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4.5 h-4.5 text-[#d97706] shrink-0 mt-0.5" />
                )}
                <p className="text-xs text-[#334155] leading-relaxed">{rec.text}</p>
              </div>
            ))}
            {weakest && (
              <div className="p-3.5 rounded-2xl bg-[#fef9ec] border border-[#fde68a] text-xs text-[#713f12] leading-relaxed">
                Area penguatan prioritas: <strong>{weakest.nama}</strong> ({weakest.nilaiAkhir} / {weakest.huruf}) — direkomendasikan untuk meninjau ulang materi sebelum proyek akhir.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
