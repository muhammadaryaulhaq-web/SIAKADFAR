import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Check, X, Send } from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { computeLetterGrade, computeNumericScore, ThesisProposal } from '../types/academic';
import { ArrowPillButton } from './BrandUI';
import { AcademicMonitoringDashboard } from './AcademicMonitoringDashboard';

export type LecturerTab =
  | 'jadwal'
  | 'monitoring'
  | 'nilai'
  | 'presensi'
  | 'perwalian'
  | 'kuesioner'
  | 'bimbingan';

export function LecturerDashboard({ tab }: { tab: LecturerTab }) {
  const { state, updateState, showToast, saveMessageToCloud } = useSiakad();
  const [selectedCourseId, setSelectedCourseId] = useState(state.courseOfferings[0]?.id || 'mk-501');
  const [meetingNumber, setMeetingNumber] = useState(13);
  const [replyText, setReplyText] = useState('');

  const avgScores = useMemo(() => {
    const list = state.questionnaires;
    if (list.length === 0) {
      return [
        { aspek: 'Materi', skor: 0 },
        { aspek: 'Kejelasan', skor: 0 },
        { aspek: 'Disiplin', skor: 0 },
        { aspek: 'Komunikasi', skor: 0 },
      ];
    }
    const avg = (fn: (q: (typeof list)[number]) => number) =>
      Math.round((list.reduce((s, q) => s + fn(q), 0) / list.length) * 100) / 100;
    return [
      { aspek: 'Materi', skor: avg((q) => q.penguasaanMateri) },
      { aspek: 'Kejelasan', skor: avg((q) => q.kejelasan) },
      { aspek: 'Disiplin', skor: avg((q) => q.kedisiplinan) },
      { aspek: 'Komunikasi', skor: avg((q) => q.komunikasi) },
    ];
  }, [state.questionnaires]);

  const updateRosterScore = (nim: string, field: 'tugas' | 'quiz' | 'uts' | 'uas', value: number) => {
    const clamped = Math.max(0, Math.min(100, Number(value) || 0));
    updateState((prev) => ({
      ...prev,
      classRoster: prev.classRoster.map((r) => (r.nim === nim ? { ...r, [field]: clamped } : r)),
    }));
  };

  const updateAttendanceStatus = (nim: string, status: 'Hadir' | 'Izin' | 'Sakit' | 'Alfa') => {
    updateState((prev) => ({
      ...prev,
      classRoster: prev.classRoster.map((r) =>
        r.nim === nim ? { ...r, attendanceStatus: status } : r
      ),
    }));
  };

  const handleAdviseeDecision = (nim: string, decision: 'Disetujui' | 'Ditolak') => {
    updateState((prev) => ({
      ...prev,
      advisees: prev.advisees.map((a) =>
        a.nim === nim
          ? {
              ...a,
              krsStatus: decision,
              catatanWali:
                decision === 'Disetujui'
                  ? 'KRS telah disetujui oleh dosen wali.'
                  : 'Mohon sesuaikan pilihan mata kuliah / jumlah SKS.',
            }
          : a
      ),
      krsStatus: nim === prev.studentProfile.nim ? decision : prev.krsStatus,
      krsNote:
        nim === prev.studentProfile.nim
          ? decision === 'Disetujui'
            ? 'KRS disetujui oleh dosen wali.'
            : 'KRS ditolak, silakan revisi pilihan kelas.'
          : prev.krsNote,
    }));
    showToast(`KRS mahasiswa ${nim} ${decision.toLowerCase()}.`);
  };

  const handleReplyStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const msg = {
      id: `msg-${Date.now()}`,
      studentNim: state.studentProfile.nim,
      senderRole: 'dosen' as const,
      senderName: state.studentProfile.dosenWali,
      body: replyText.trim(),
      timestampLabel: 'Baru saja',
    };
    updateState((prev) => ({
      ...prev,
      advisingMessages: [...prev.advisingMessages, msg],
    }));
    await saveMessageToCloud(msg);
    setReplyText('');
    showToast('Balasan perwalian terkirim.');
  };

  const handleProposalDecision = (id: string, status: ThesisProposal['status']) => {
    updateState((prev) => ({
      ...prev,
      proposals: prev.proposals.map((p) =>
        p.id === id
          ? {
              ...p,
              status,
              updatedLabel: 'Hari ini',
              catatan:
                status === 'Disetujui'
                  ? 'Judul disetujui, silakan lanjutkan ke tahap bimbingan bab 1.'
                  : 'Harap perbaiki rumusan masalah dan tinjauan pustaka.',
            }
          : p
      ),
    }));
    showToast(`Status bimbingan diperbarui menjadi ${status}.`);
  };

  if (tab === 'jadwal') {
    return (
      <div className="space-y-6">
        <div className="learngo-hero-bg rounded-3xl border border-[#dce8f8] p-6 sm:p-8">
          <p className="text-xs font-medium text-[#2f609d]">Panel Dosen Pengampu · Semester Ganjil 2026/2027</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111622] mt-1">
            Jadwal Mengajar Mingguan
          </h1>
          <p className="text-sm text-[#526074] mt-1">
            Total {state.courseOfferings.slice(0, 4).length} kelas aktif · 132 mahasiswa terdaftar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.courseOfferings.slice(0, 6).map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#2f609d]">{c.kode} · Kelas {c.kelas}</span>
                <span className="text-[#64748b] tabular-nums">{c.terisi}/{c.kuota} Mahasiswa</span>
              </div>
              <h3 className="font-display text-base font-semibold text-[#111622]">{c.nama}</h3>
              <p className="text-sm text-[#526074] tabular-nums">
                {c.hari}, {c.jamMulai}–{c.jamSelesai} · {c.ruangan} ({c.gedung})
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'monitoring') {
    return <AcademicMonitoringDashboard scopeLabel="Monitoring Akademik Mahasiswa" />;
  }

  if (tab === 'nilai') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-[#111622]">Input Nilai Mahasiswa</h1>
            <p className="text-xs text-[#64748b] mt-1">
              Bobot otomatis: Tugas 25% · Quiz 15% · UTS 25% · UAS 35%.
            </p>
          </div>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm bg-white focus:border-[#2f609d] focus:outline-none"
          >
            {state.courseOfferings.map((c) => (
              <option key={c.id} value={c.id}>
                {c.kode} — {c.nama} (Kelas {c.kelas})
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3.5 px-5">Mahasiswa</th>
                  <th className="py-3.5 px-3 text-right">Tugas</th>
                  <th className="py-3.5 px-3 text-right">Quiz</th>
                  <th className="py-3.5 px-3 text-right">UTS</th>
                  <th className="py-3.5 px-3 text-right">UAS</th>
                  <th className="py-3.5 px-4 text-right">Akhir</th>
                  <th className="py-3.5 px-5 text-right">Huruf</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {state.classRoster.map((r) => {
                  const akhir = computeNumericScore(r.tugas, r.quiz, r.uts, r.uas);
                  const { huruf } = computeLetterGrade(akhir);
                  return (
                    <tr key={r.nim}>
                      <td className="py-3 px-5">
                        <p className="font-medium text-[#111622]">{r.nama}</p>
                        <p className="text-xs font-mono text-[#64748b]">{r.nim}</p>
                      </td>
                      {(['tugas', 'quiz', 'uts', 'uas'] as const).map((field) => (
                        <td key={field} className="py-3 px-2 text-right">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={r[field]}
                            onChange={(e) => updateRosterScore(r.nim, field, Number(e.target.value))}
                            className="w-16 px-2 py-1.5 text-right font-mono text-sm rounded-lg border border-[#d6e2f2] focus:border-[#2f609d] focus:outline-none"
                          />
                        </td>
                      ))}
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#111622]">
                        {akhir}
                      </td>
                      <td className="py-3 px-5 text-right font-display font-bold text-[#2f609d]">
                        {huruf}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-[#edf2f9] flex justify-end">
            <ArrowPillButton onClick={() => showToast('Nilai kelas berhasil disimpan dan dihitung.')}>
              Simpan Nilai Kelas
            </ArrowPillButton>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'presensi') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-[#111622]">Presensi Mahasiswa per Pertemuan</h1>
            <p className="text-sm text-[#526074] mt-0.5">Tandai kehadiran setiap mahasiswa di kelas aktif.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-xs font-medium text-[#526074]">Pertemuan ke-</label>
            <input
              type="number"
              min={1}
              max={16}
              value={meetingNumber}
              onChange={(e) => setMeetingNumber(Number(e.target.value) || 1)}
              className="w-20 px-3 py-2 rounded-xl border border-[#d6e2f2] text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
          <div className="divide-y divide-[#edf2f9]">
            {state.classRoster.map((r) => (
              <div
                key={r.nim}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium text-[#111622]">{r.nama}</p>
                  <p className="text-xs font-mono text-[#64748b]">{r.nim} · {r.prodi}</p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
                  {(['Hadir', 'Izin', 'Sakit', 'Alfa'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateAttendanceStatus(r.nim, status)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                        r.attendanceStatus === status
                          ? status === 'Hadir'
                            ? 'bg-[#16a34a] text-white'
                            : status === 'Alfa'
                            ? 'bg-[#dc2626] text-white'
                            : 'bg-[#2f609d] text-white'
                          : 'text-[#526074] hover:text-[#111622]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-[#edf2f9] flex justify-end">
            <ArrowPillButton
              onClick={() =>
                showToast(`Presensi pertemuan ke-${meetingNumber} berhasil disimpan.`)
              }
            >
              Simpan Berita Acara
            </ArrowPillButton>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'perwalian') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
          <div className="p-6 border-b border-[#edf2f9]">
            <h1 className="font-display text-xl font-bold text-[#111622]">Persetujuan KRS Mahasiswa Wali</h1>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3.5 px-5">Mahasiswa</th>
                  <th className="py-3.5 px-3 text-right">Sem</th>
                  <th className="py-3.5 px-3 text-right">IPK</th>
                  <th className="py-3.5 px-3 text-right">SKS Ambil</th>
                  <th className="py-3.5 px-4">Status KRS</th>
                  <th className="py-3.5 px-5 text-right">Keputusan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {state.advisees.map((a) => (
                  <tr key={a.nim}>
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#111622]">{a.nama}</p>
                      <p className="text-xs font-mono text-[#64748b]">{a.nim}</p>
                    </td>
                    <td className="py-3.5 px-3 text-right">{a.semester}</td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#2f609d]">{a.ipk.toFixed(2)}</td>
                    <td className="py-3.5 px-3 text-right font-mono">{a.sksDiambil}</td>
                    <td className="py-3.5 px-4 text-xs font-medium text-[#334155]">{a.krsStatus}</td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdviseeDecision(a.nim, 'Disetujui')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#dcfce7] text-[#15803d] text-xs font-medium hover:bg-[#bbf7d0]"
                        >
                          <Check className="w-3.5 h-3.5" /> Setujui
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdviseeDecision(a.nim, 'Ditolak')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#fee2e2] text-[#b91c1c] text-xs font-medium hover:bg-[#fecaca]"
                        >
                          <X className="w-3.5 h-3.5" /> Tolak
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reply to student advising message */}
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Balas Pesan Perwalian Terbaru</h2>
          <div className="space-y-2 max-h-56 overflow-y-auto bg-[#fafcff] rounded-2xl p-4 border border-[#edf2f9]">
            {state.advisingMessages.slice(-4).map((m) => (
              <div key={m.id} className="text-xs space-y-0.5">
                <p className="font-semibold text-[#111622]">
                  {m.senderName} <span className="font-normal text-[#64748b]">· {m.timestampLabel}</span>
                </p>
                <p className="text-[#526074]">{m.body}</p>
              </div>
            ))}
          </div>
          <form onSubmit={handleReplyStudent} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Tulis balasan untuk mahasiswa wali..."
              className="flex-1 px-4 py-2.5 rounded-full border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-[#111622] text-white flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (tab === 'kuesioner') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <div>
            <h1 className="font-display text-xl font-bold text-[#111622]">Rekap Kuesioner Evaluasi Dosen</h1>
            <p className="text-xs text-[#64748b] mt-1">
              Total {state.questionnaires.length} respons mahasiswa pada periode evaluasi terakhir.
            </p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={avgScores}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2f9" />
                <XAxis dataKey="aspek" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="skor" fill="#2f609d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Umpan Balik Anonim Mahasiswa</h2>
          <div className="space-y-3">
            {state.questionnaires.map((q) => (
              <div key={q.id} className="rounded-2xl bg-[#f8fbff] border border-[#e6eef9] p-4 space-y-1">
                <p className="text-xs font-medium text-[#2f609d]">
                  {q.courseKode} · {q.courseNama} · {q.submittedAt}
                </p>
                <p className="text-sm text-[#334155]">“{q.komentar}”</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Bimbingan Skripsi / KP
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6">
        <h1 className="font-display text-xl font-bold text-[#111622]">Mahasiswa Bimbingan Skripsi &amp; KP</h1>
        <p className="text-sm text-[#526074] mt-1">Tinjau judul, berkas proposal, dan berikan keputusan bimbingan.</p>
      </div>

      {state.proposals.map((p) => (
        <div key={p.id} className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs text-[#2f609d] font-medium">
              {p.jenis} · {p.studentName} ({p.studentNim}) · Status: {p.status}
            </p>
            <h3 className="font-display text-base font-semibold text-[#111622]">{p.judul}</h3>
            <p className="text-xs text-[#526074] leading-relaxed">{p.abstrak}</p>
            <p className="text-xs text-[#64748b]">Proposal: <span className="font-mono">{p.proposalFile}</span></p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleProposalDecision(p.id, 'Disetujui')}
              className="px-4 py-2 rounded-full bg-[#dcfce7] text-[#15803d] text-xs font-medium hover:bg-[#bbf7d0]"
            >
              Setujui Judul
            </button>
            <button
              type="button"
              onClick={() => handleProposalDecision(p.id, 'Revisi')}
              className="px-4 py-2 rounded-full bg-[#fef3c7] text-[#a16207] text-xs font-medium hover:bg-[#fde68a]"
            >
              Minta Revisi
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
