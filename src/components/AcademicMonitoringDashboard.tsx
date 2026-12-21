import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AlertTriangle, Search, CheckCircle2 } from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';

const PIE_COLORS = ['#16a34a', '#2f609d', '#d97706', '#dc2626'];

export function AcademicMonitoringDashboard({ scopeLabel = 'Dashboard Monitoring Akademik' }: { scopeLabel?: string }) {
  const { state, showToast } = useSiakad();
  const [prodiFilter, setProdiFilter] = useState<string>('Semua');
  const [riskFilter, setRiskFilter] = useState<'Semua' | 'Unggul' | 'Normal' | 'Perlu Perhatian'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const prodiOptions = useMemo(
    () => ['Semua', ...Array.from(new Set(state.masterStudents.map((s) => s.prodi)))],
    [state.masterStudents]
  );

  // Merge masterStudents with advisee KRS info where available
  const monitoredStudents = useMemo(() => {
    return state.masterStudents.map((m) => {
      const adv = state.advisees.find((a) => a.nim === m.nim);
      const krsStatus = adv?.krsStatus || 'Disetujui';
      const risk: 'Unggul' | 'Normal' | 'Perlu Perhatian' =
        m.status === 'Cuti' || m.ipk < 3.0 || krsStatus === 'Ditolak'
          ? 'Perlu Perhatian'
          : m.ipk >= 3.5
          ? 'Unggul'
          : 'Normal';
      return {
        ...m,
        krsStatus,
        risk,
        recommendation:
          risk === 'Perlu Perhatian'
            ? m.status === 'Cuti'
              ? 'Konfirmasi rencana aktif kembali'
              : krsStatus === 'Ditolak'
              ? 'Perwalian ulang penyesuaian SKS'
              : 'Jadwalkan bimbingan akademik'
            : risk === 'Unggul'
            ? 'Rekomendasi asisten / beasiswa'
            : 'Pantau stabilitas IPS',
      };
    });
  }, [state.masterStudents, state.advisees]);

  const filteredStudents = useMemo(() => {
    return monitoredStudents.filter((s) => {
      if (prodiFilter !== 'Semua' && s.prodi !== prodiFilter) return false;
      if (riskFilter !== 'Semua' && s.risk !== riskFilter) return false;
      if (
        searchQuery.trim() &&
        !`${s.nama} ${s.nim} ${s.prodi}`.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [monitoredStudents, prodiFilter, riskFilter, searchQuery]);

  const avgIpk = useMemo(() => {
    const active = monitoredStudents.filter((s) => s.ipk > 0);
    if (active.length === 0) return 0;
    return Math.round((active.reduce((sum, s) => sum + s.ipk, 0) / active.length) * 100) / 100;
  }, [monitoredStudents]);

  const atRiskCount = monitoredStudents.filter((s) => s.risk === 'Perlu Perhatian').length;
  const krsApprovedPct = useMemo(() => {
    if (monitoredStudents.length === 0) return 0;
    const ok = monitoredStudents.filter((s) => s.krsStatus === 'Disetujui').length;
    return Math.round((ok / monitoredStudents.length) * 100);
  }, [monitoredStudents]);

  const paidPct = useMemo(() => {
    if (state.invoices.length === 0) return 0;
    const paid = state.invoices.filter((i) => i.status === 'Lunas').length;
    return Math.round((paid / state.invoices.length) * 100);
  }, [state.invoices]);

  // Average IPK per Program Studi
  const prodiChartData = useMemo(() => {
    const map: Record<string, { sum: number; count: number }> = {};
    monitoredStudents.forEach((s) => {
      if (s.ipk <= 0) return;
      const key = s.prodi.replace(/^S1\s|^D3\s/, '');
      if (!map[key]) map[key] = { sum: 0, count: 0 };
      map[key].sum += s.ipk;
      map[key].count += 1;
    });
    return Object.entries(map).map(([prodi, v]) => ({
      prodi,
      rataIpk: Math.round((v.sum / v.count) * 100) / 100,
    }));
  }, [monitoredStudents]);

  const krsDistribution = useMemo(() => {
    const statuses: Array<'Disetujui' | 'Diajukan' | 'Draft' | 'Ditolak'> = [
      'Disetujui',
      'Diajukan',
      'Draft',
      'Ditolak',
    ];
    return statuses
      .map((name) => ({
        name,
        value: monitoredStudents.filter((s) => s.krsStatus === name).length,
      }))
      .filter((d) => d.value > 0);
  }, [monitoredStudents]);

  const roomUtilization = useMemo(
    () =>
      state.courseOfferings.slice(0, 6).map((c) => ({
        kode: c.kode,
        persen: Math.round((c.terisi / c.kuota) * 100),
        terisi: c.terisi,
        kuota: c.kuota,
      })),
    [state.courseOfferings]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="learngo-hero-bg rounded-3xl border border-[#dce8f8] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#2f609d]">Pemantauan Real-Time · Semester Ganjil 2026/2027</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111622]">
            {scopeLabel}
          </h1>
          <p className="text-sm text-[#526074]">
            Pantau capaian IPK lintas prodi, status persetujuan KRS, kepatuhan pembayaran, dan peringatan dini mahasiswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={prodiFilter}
            onChange={(e) => setProdiFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#dce8f8] bg-white text-xs font-medium text-[#111622]"
          >
            {prodiOptions.map((p) => (
              <option key={p} value={p}>
                {p === 'Semua' ? 'Semua Program Studi' : p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1">
          <p className="text-xs text-[#64748b]">Rata-rata IPK</p>
          <p className="font-display text-3xl font-bold text-[#2f609d]">{avgIpk.toFixed(2)}</p>
          <p className="text-xs text-[#526074]">{monitoredStudents.length} mahasiswa terpantau</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1">
          <p className="text-xs text-[#64748b]">KRS Disetujui</p>
          <p className="font-display text-3xl font-bold text-[#111622]">{krsApprovedPct}%</p>
          <p className="text-xs text-[#526074]">Target operasional 100%</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1">
          <p className="text-xs text-[#64748b]">Pelunasan Tagihan SPP</p>
          <p className="font-display text-3xl font-bold text-[#15803d]">{paidPct}%</p>
          <p className="text-xs text-[#526074]">Berdasarkan verifikasi VA</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1">
          <p className="text-xs text-[#64748b]">Peringatan Dini</p>
          <p className={`font-display text-3xl font-bold ${atRiskCount > 0 ? 'text-[#b45309]' : 'text-[#15803d]'}`}>
            {atRiskCount}
          </p>
          <p className="text-xs text-[#526074]">Perlu intervensi dosen wali</p>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Rata-rata IPK per Prodi</h2>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={prodiChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2f9" />
                <XAxis dataKey="prodi" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 4.0]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="rataIpk" fill="#2f609d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Distribusi Status KRS</h2>
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={krsDistribution} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {krsDistribution.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-[#526074]">
            {krsDistribution.map((entry, idx) => (
              <span key={entry.name} className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {entry.name}: {entry.value}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Keterisian Kelas</h2>
          <div className="space-y-3">
            {roomUtilization.map((r) => (
              <div key={r.kode} className="space-y-1 tabular-nums">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[#2f609d]">{r.kode}</span>
                  <span className="text-[#64748b]">
                    {r.terisi}/{r.kuota} ({r.persen}%)
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#ebf3fe] overflow-hidden">
                  <div className="h-full bg-[#2f609d] rounded-full" style={{ width: `${r.persen}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Early Warning & Monitoring Table */}
      <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
        <div className="p-6 border-b border-[#edf2f9] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#111622]">
              Watchlist &amp; Monitoring Performa Mahasiswa
            </h2>
            <p className="text-xs text-[#64748b]">
              Identifikasi dini mahasiswa yang membutuhkan bimbingan akademik atau konfirmasi KRS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari NIM atau nama..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-[#dce8f8] text-xs focus:border-[#2f609d] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
              {(['Semua', 'Unggul', 'Normal', 'Perlu Perhatian'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRiskFilter(r)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg whitespace-nowrap ${
                    riskFilter === r ? 'bg-white text-[#111622] shadow-sm' : 'text-[#526074]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
              <tr>
                <th className="py-3 px-5">Mahasiswa</th>
                <th className="py-3 px-4">Program Studi</th>
                <th className="py-3 px-3 text-right">IPK</th>
                <th className="py-3 px-4">KRS / Status</th>
                <th className="py-3 px-4">Kategori &amp; Rekomendasi</th>
                <th className="py-3 px-5 text-right">Tindak Lanjut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf2f9] tabular-nums">
              {filteredStudents.map((s) => (
                <tr key={s.id} className="hover:bg-[#fafcff]">
                  <td className="py-3.5 px-5">
                    <p className="font-medium text-[#111622]">{s.nama}</p>
                    <p className="text-xs font-mono text-[#64748b]">{s.nim}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#526074]">{s.prodi}</td>
                  <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#111622]">
                    {s.ipk.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#526074]">
                    {s.krsStatus} · {s.status}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-start gap-2">
                      {s.risk === 'Perlu Perhatian' ? (
                        <AlertTriangle className="w-4 h-4 text-[#d97706] shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            s.risk === 'Perlu Perhatian'
                              ? 'text-[#b45309]'
                              : s.risk === 'Unggul'
                              ? 'text-[#15803d]'
                              : 'text-[#2f609d]'
                          }`}
                        >
                          {s.risk}
                        </p>
                        <p className="text-xs text-[#64748b]">{s.recommendation}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        showToast(`Notifikasi tindak lanjut dikirim ke dosen wali untuk ${s.nama}.`)
                      }
                      className="px-3 py-1.5 rounded-full border border-[#dce8f8] text-xs font-medium text-[#2f609d] hover:bg-[#eff5fe] whitespace-nowrap"
                    >
                      Kirim Pengingat
                    </button>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#64748b]">
                    Tidak ada mahasiswa yang cocok dengan filter saat ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
