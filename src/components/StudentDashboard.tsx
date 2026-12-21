import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import {
  CheckCircle2,
  AlertTriangle,
  Printer,
  Copy,
  Send,
  Star,
  Plus,
  Trash2,
  ExternalLink,
  X,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import {
  CourseOffering,
  Invoice,
  ThesisProposal,
  formatRupiah,
} from '../types/academic';
import { IMAGES } from '../data/seedData';
import { ArrowPillButton, ResilientImage } from './BrandUI';
import { PerformanceAnalytics } from './PerformanceAnalytics';

export type StudentTab =
  | 'beranda'
  | 'performa'
  | 'biodata'
  | 'krs'
  | 'khs'
  | 'transkrip'
  | 'jadwal'
  | 'presensi'
  | 'keuangan'
  | 'perwalian'
  | 'kuesioner'
  | 'skripsi'
  | 'yudisium';

function calcIp(rows: Array<{ sks: number; bobot: number }>): number {
  const totalSks = rows.reduce((s, r) => s + r.sks, 0);
  if (totalSks === 0) return 0;
  const totalPts = rows.reduce((s, r) => s + r.sks * r.bobot, 0);
  return Math.round((totalPts / totalSks) * 100) / 100;
}

export function StudentDashboard({ tab, setTab }: { tab: StudentTab; setTab: (t: StudentTab) => void }) {
  const { state, updateState, showToast, saveMessageToCloud, saveProposalToCloud } = useSiakad();
  const [selectedSem, setSelectedSem] = useState<number>(4);
  const [jadwalSubTab, setJadwalSubTab] = useState<'kuliah' | 'uts' | 'uas'>('kuliah');
  const [receiptInvoice, setReceiptInvoice] = useState<Invoice | null>(null);

  // Biodata edit state
  const [bioDraft, setBioDraft] = useState(state.studentProfile);

  // Advising chat state
  const [chatInput, setChatInput] = useState('');

  // Questionnaire form state
  const [qCourseId, setQCourseId] = useState(state.courseOfferings[0]?.id || 'mk-501');
  const [qMateri, setQMateri] = useState(5);
  const [qJelas, setQJelas] = useState(5);
  const [qDisiplin, setQDisiplin] = useState(5);
  const [qKomunikasi, setQKomunikasi] = useState(5);
  const [qKomentar, setQKomentar] = useState('');

  // Thesis proposal form state
  const [pJenis, setPJenis] = useState<ThesisProposal['jenis']>('Skripsi');
  const [pJudul, setPJudul] = useState('');
  const [pAbstrak, setPAbstrak] = useState('');
  const [pDosen, setPDosen] = useState(state.lecturers[0]?.nama + ', ' + state.lecturers[0]?.gelar || 'Dr. Ratna Sari Dewi, M.Kom.');
  const [pFile, setPFile] = useState('');

  // Derived metrics
  const ipk = useMemo(() => calcIp(state.grades), [state.grades]);
  const totalSksLulus = useMemo(() => state.grades.reduce((s, g) => s + g.sks, 0), [state.grades]);
  const selectedCourses = useMemo(
    () => state.courseOfferings.filter((c) => state.selectedKrsIds.includes(c.id)),
    [state.courseOfferings, state.selectedKrsIds]
  );
  const krsTotalSks = useMemo(
    () => selectedCourses.reduce((s, c) => s + c.sks, 0),
    [selectedCourses]
  );
  const unpaidInvoices = useMemo(
    () => state.invoices.filter((i) => i.status !== 'Lunas'),
    [state.invoices]
  );

  // Schedule conflict detection for selected KRS courses
  const krsConflicts = useMemo(() => {
    const conflicts: string[] = [];
    for (let i = 0; i < selectedCourses.length; i++) {
      for (let j = i + 1; j < selectedCourses.length; j++) {
        const a = selectedCourses[i];
        const b = selectedCourses[j];
        if (a.hari === b.hari && a.jamMulai < b.jamSelesai && b.jamMulai < a.jamSelesai) {
          conflicts.push(`${a.kode} & ${b.kode} bentrok pada ${a.hari} (${a.jamMulai}–${b.jamSelesai})`);
        }
      }
    }
    return conflicts;
  }, [selectedCourses]);

  // Semester trend chart data
  const ipsTrendData = useMemo(() => {
    const sems = [1, 2, 3, 4];
    let cumulativeRows: Array<{ sks: number; bobot: number }> = [];
    return sems.map((sem) => {
      const semRows = state.grades.filter((g) => g.semester === sem);
      cumulativeRows = [...cumulativeRows, ...semRows];
      return {
        semester: `Sem ${sem}`,
        IPS: calcIp(semRows),
        IPK: calcIp(cumulativeRows),
      };
    });
  }, [state.grades]);

  const gradeDistribution = useMemo(() => {
    const counts: Record<string, number> = { A: 0, AB: 0, B: 0, BC: 0, C: 0, D: 0, E: 0 };
    state.grades.forEach((g) => {
      counts[g.huruf] = (counts[g.huruf] || 0) + 1;
    });
    return Object.entries(counts).map(([huruf, jumlah]) => ({ huruf, jumlah }));
  }, [state.grades]);

  const toggleCourseInKrs = (course: CourseOffering) => {
    const exists = state.selectedKrsIds.includes(course.id);
    if (!exists && krsTotalSks + course.sks > 24) {
      showToast('Batas maksimal pengambilan KRS adalah 24 SKS.');
      return;
    }
    updateState((prev) => ({
      ...prev,
      selectedKrsIds: exists
        ? prev.selectedKrsIds.filter((id) => id !== course.id)
        : [...prev.selectedKrsIds, course.id],
      krsStatus: prev.krsStatus === 'Disetujui' ? 'Draft' : prev.krsStatus,
    }));
  };

  const submitKrsToAdvisor = () => {
    if (selectedCourses.length === 0) {
      showToast('Pilih minimal 1 mata kuliah terlebih dahulu.');
      return;
    }
    if (krsConflicts.length > 0) {
      showToast('Selesaikan bentrok jadwal sebelum mengajukan KRS.');
      return;
    }
    updateState((prev) => ({
      ...prev,
      krsStatus: 'Diajukan',
      krsNote: `KRS ${krsTotalSks} SKS telah diajukan ke ${prev.studentProfile.dosenWali}.`,
      advisees: prev.advisees.map((a) =>
        a.nim === prev.studentProfile.nim ? { ...a, sksDiambil: krsTotalSks, krsStatus: 'Diajukan' } : a
      ),
    }));
    showToast('KRS berhasil diajukan ke dosen wali.');
  };

  const handleSaveBio = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      studentProfile: { ...bioDraft },
    }));
    showToast('Biodata mahasiswa berhasil diperbarui.');
  };

  const handleSendChat = async (customText?: string) => {
    const text = (customText ?? chatInput).trim();
    if (!text) return;
    const msg = {
      id: `msg-${Date.now()}`,
      studentNim: state.studentProfile.nim,
      senderRole: 'mahasiswa' as const,
      senderName: state.studentProfile.nama,
      body: text,
      timestampLabel: 'Baru saja',
    };
    updateState((prev) => ({
      ...prev,
      advisingMessages: [...prev.advisingMessages, msg],
    }));
    await saveMessageToCloud(msg);
    setChatInput('');
  };

  const handleSubmitQuestionnaire = (e: React.FormEvent) => {
    e.preventDefault();
    const course = state.courseOfferings.find((c) => c.id === qCourseId);
    if (!course) return;
    updateState((prev) => ({
      ...prev,
      questionnaires: [
        {
          id: `q-${Date.now()}`,
          courseKode: course.kode,
          courseNama: course.nama,
          dosenNama: course.dosen,
          penguasaanMateri: qMateri,
          kejelasan: qJelas,
          kedisiplinan: qDisiplin,
          komunikasi: qKomunikasi,
          komentar: qKomentar.trim() || 'Pengajaran sudah baik dan terstruktur.',
          submittedAt: 'Hari ini',
        },
        ...prev.questionnaires,
      ],
    }));
    setQKomentar('');
    showToast(`Evaluasi untuk ${course.dosen} berhasil dikirim.`);
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pJudul.trim()) {
      showToast('Masukkan judul pengajuan terlebih dahulu.');
      return;
    }
    const proposal: ThesisProposal = {
      id: `th-${Date.now()}`,
      studentNim: state.studentProfile.nim,
      studentName: state.studentProfile.nama,
      jenis: pJenis,
      judul: pJudul.trim(),
      abstrak: pAbstrak.trim() || 'Ringkasan penelitian akan dilengkapi pada dokumen proposal.',
      dosenPembimbing: pDosen,
      proposalFile: pFile.trim() || `Proposal_${pJenis}_${state.studentProfile.nim}.pdf`,
      status: 'Diajukan',
      catatan: 'Menunggu verifikasi dosen pembimbing.',
      updatedLabel: 'Hari ini',
    };
    updateState((prev) => ({
      ...prev,
      proposals: [proposal, ...prev.proposals],
    }));
    await saveProposalToCloud(proposal);
    setPJudul('');
    setPAbstrak('');
    setPFile('');
    showToast(`Pengajuan ${pJenis} berhasil dikirim.`);
  };

  const handlePayInvoice = (invId: string) => {
    updateState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) =>
        i.id === invId
          ? { ...i, status: 'Lunas', paidAt: 'Hari ini · Verifikasi VA' }
          : i
      ),
    }));
    showToast('Pembayaran Virtual Account berhasil dikonfirmasi.');
  };

  // === RENDER TABS ===

  if (tab === 'beranda') {
    const todayCourses = selectedCourses.slice(0, 3);
    return (
      <div className="space-y-6">
        <div className="learngo-hero-bg rounded-3xl border border-[#dce8f8] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#2f609d]">
              {state.studentProfile.nim} · {state.studentProfile.prodi} · Semester {state.studentProfile.semester}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111622]">
              Halo, {state.studentProfile.nama.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#526074]">
              Dosen Wali: {state.studentProfile.dosenWali} · Status KRS: <strong className="text-[#111622]">{state.krsStatus}</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTab('performa')}
              className="px-4 py-2.5 rounded-full bg-white border border-[#dce8f8] text-xs font-medium text-[#2f609d] hover:bg-[#f5f9ff] whitespace-nowrap"
            >
              Analisis Performa
            </button>
            <ArrowPillButton onClick={() => setTab('krs')}>Kelola KRS</ArrowPillButton>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'IPK Kumulatif', value: ipk.toFixed(2), sub: 'Skala 4.00 · Predikat Cumlaude' },
            { label: 'SKS Tempuh / KRS', value: `${totalSksLulus} / ${krsTotalSks}`, sub: `${totalSksLulus} lulus · ${krsTotalSks} semester ini` },
            {
              label: 'Status Keuangan',
              value: unpaidInvoices.length === 0 ? 'Lunas' : `${unpaidInvoices.length} Tagihan`,
              sub: unpaidInvoices.length === 0 ? 'Seluruh SPP terverifikasi' : formatRupiah(unpaidInvoices.reduce((s, i) => s + i.nominal, 0)),
            },
            { label: 'Status KRS', value: state.krsStatus, sub: `${selectedCourses.length} mata kuliah terpilih` },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1.5">
              <p className="text-xs text-[#64748b]">{kpi.label}</p>
              <p className="font-display text-2xl font-bold text-[#111622] tabular-nums">{kpi.value}</p>
              <p className="text-xs text-[#526074]">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Chart + Today's schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#111622]">
                Perkembangan IPS &amp; IPK
              </h2>
              <span className="text-xs text-[#64748b]">Semester 1–4</span>
            </div>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ipsTrendData}>
                  <defs>
                    <linearGradient id="ipkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2f609d" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2f609d" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf2f9" />
                  <XAxis dataKey="semester" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[2.8, 4.0]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="IPK" stroke="#2f609d" strokeWidth={2.5} fill="url(#ipkGrad)" />
                  <Area type="monotone" dataKey="IPS" stroke="#64748b" strokeWidth={1.8} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#111622]">Jadwal Kuliah Terdekat</h2>
              <button
                type="button"
                onClick={() => setTab('jadwal')}
                className="text-xs font-medium text-[#2f609d] hover:underline"
              >
                Lihat Semua
              </button>
            </div>
            <div className="divide-y divide-[#edf2f9]">
              {todayCourses.map((c) => (
                <div key={c.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#111622] truncate">{c.nama}</p>
                    <span className="text-xs font-mono text-[#2f609d] shrink-0">{c.kode}</span>
                  </div>
                  <p className="text-xs text-[#64748b] tabular-nums">
                    {c.hari} · {c.jamMulai}–{c.jamSelesai} · {c.ruangan} ({c.gedung})
                  </p>
                  <p className="text-xs text-[#526074]">{c.dosen}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Announcements snapshot */}
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Pengumuman Kampus Terbaru</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {state.announcements.slice(0, 3).map((ann) => (
              <div key={ann.id} className="rounded-2xl bg-[#f8fbff] border border-[#e6eef9] p-4 space-y-1.5">
                <p className="text-xs text-[#2f609d] font-medium">
                  {ann.category} · {ann.dateLabel}
                </p>
                <p className="text-sm font-semibold text-[#111622] leading-snug">{ann.title}</p>
                <p className="text-xs text-[#64748b] line-clamp-2">{ann.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'performa') {
    return <PerformanceAnalytics />;
  }

  if (tab === 'biodata') {
    const avatarOptions = [IMAGES.heroStudent, IMAGES.ctaCampus, IMAGES.lecturer4, IMAGES.lecturer2];
    return (
      <form onSubmit={handleSaveBio} className="bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 border-b border-[#edf2f9] pb-6">
          <div className="w-24 h-24 rounded-2xl overflow-hidden border border-[#dce8f8] shrink-0">
            <ResilientImage src={bioDraft.avatarUrl} alt={bioDraft.nama} className="w-full h-full object-cover" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-[#111622]">{bioDraft.nama}</h1>
            <p className="text-xs text-[#64748b]">
              NIM {bioDraft.nim} · {bioDraft.prodi} · Angkatan {bioDraft.angkatan}
            </p>
            <div className="flex items-center gap-2">
              {avatarOptions.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setBioDraft((prev) => ({ ...prev, avatarUrl: img }))}
                  className={`w-9 h-9 rounded-lg overflow-hidden border-2 transition-all ${
                    bioDraft.avatarUrl === img ? 'border-[#2f609d]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ResilientImage src={img} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: 'Nama Lengkap', key: 'nama' as const },
            { label: 'Email Kampus', key: 'email' as const },
            { label: 'No. Telepon / WhatsApp', key: 'phone' as const },
            { label: 'Tempat Lahir', key: 'tempatLahir' as const },
            { label: 'Tanggal Lahir', key: 'tanggalLahir' as const },
            { label: 'Dosen Wali', key: 'dosenWali' as const },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-medium text-[#334155] mb-1">{field.label}</label>
              <input
                type="text"
                value={bioDraft[field.key]}
                onChange={(e) => setBioDraft((prev) => ({ ...prev, [field.key]: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
              />
            </div>
          ))}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#334155] mb-1">Alamat Domisili</label>
            <input
              type="text"
              value={bioDraft.alamat}
              onChange={(e) => setBioDraft((prev) => ({ ...prev, alamat: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <ArrowPillButton type="submit">Simpan Perubahan Biodata</ArrowPillButton>
        </div>
      </form>
    );
  }

  if (tab === 'krs') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-[#111622]">
              Kartu Rencana Studi (KRS) — Semester {state.studentProfile.semester}
            </h1>
            <p className="text-sm text-[#526074] tabular-nums">
              Total SKS terpilih: <strong className="text-[#111622]">{krsTotalSks} / 24 SKS</strong> · Status:{' '}
              <strong className="text-[#2f609d]">{state.krsStatus}</strong>
            </p>
            {state.krsNote && <p className="text-xs text-[#64748b]">{state.krsNote}</p>}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <ArrowPillButton onClick={submitKrsToAdvisor}>Ajukan ke Dosen Wali</ArrowPillButton>
          </div>
        </div>

        {krsConflicts.length > 0 && (
          <div className="rounded-2xl bg-[#fef2f2] border border-[#fecaca] p-4 flex items-start gap-3 text-sm text-[#b91c1c]">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Terdeteksi Bentrok Jadwal Kuliah:</p>
              {krsConflicts.map((msg) => (
                <p key={msg} className="text-xs">{msg}</p>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3.5 px-5">Kode</th>
                  <th className="py-3.5 px-4">Mata Kuliah</th>
                  <th className="py-3.5 px-4">Kelas</th>
                  <th className="py-3.5 px-4">Dosen Pengampu</th>
                  <th className="py-3.5 px-4">Jadwal &amp; Ruang</th>
                  <th className="py-3.5 px-4 text-right">SKS</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9]">
                {state.courseOfferings.map((c) => {
                  const chosen = state.selectedKrsIds.includes(c.id);
                  return (
                    <tr key={c.id} className={chosen ? 'bg-[#f8fbff]' : 'hover:bg-[#fafcff]'}>
                      <td className="py-3.5 px-5 font-mono text-xs text-[#2f609d]">{c.kode}</td>
                      <td className="py-3.5 px-4 font-medium text-[#111622]">{c.nama}</td>
                      <td className="py-3.5 px-4 text-[#526074]">{c.kelas}</td>
                      <td className="py-3.5 px-4 text-[#526074]">{c.dosen}</td>
                      <td className="py-3.5 px-4 text-xs text-[#526074] tabular-nums">
                        {c.hari}, {c.jamMulai}–{c.jamSelesai} · {c.ruangan}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">{c.sks}</td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => toggleCourseInKrs(c)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                            chosen
                              ? 'bg-[#fee2e2] text-[#b91c1c] hover:bg-[#fecaca]'
                              : 'bg-[#111622] text-white hover:bg-[#232b3d]'
                          }`}
                        >
                          {chosen ? (
                            <>
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" /> Ambil
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'khs') {
    const semRows = state.grades.filter((g) => g.semester === selectedSem);
    const ips = calcIp(semRows);
    const semSks = semRows.reduce((s, r) => s + r.sks, 0);
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
            {[1, 2, 3, 4].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSelectedSem(s)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                  selectedSem === s ? 'bg-white text-[#111622] shadow-sm' : 'text-[#526074]'
                }`}
              >
                Semester {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#dce8f8] text-sm font-medium text-[#111622] hover:bg-[#f5f9ff]"
          >
            <Printer className="w-4 h-4" />
            Cetak KHS
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-6 print-only-area">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#edf2f9] pb-4">
            <div>
              <h1 className="font-display text-xl font-bold text-[#111622]">
                Kartu Hasil Studi — Semester {selectedSem}
              </h1>
              <p className="text-xs text-[#64748b] mt-0.5">
                {state.studentProfile.nama} ({state.studentProfile.nim}) · {state.studentProfile.prodi}
              </p>
            </div>
            <div className="flex items-center gap-6 text-right tabular-nums">
              <div>
                <p className="text-xs text-[#64748b]">IP Semester</p>
                <p className="font-display text-xl font-bold text-[#2f609d]">{ips.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748b]">IPK Kumulatif</p>
                <p className="font-display text-xl font-bold text-[#111622]">{ipk.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Mata Kuliah</th>
                  <th className="py-3 px-3 text-right">SKS</th>
                  <th className="py-3 px-3 text-right">Tugas</th>
                  <th className="py-3 px-3 text-right">Quiz</th>
                  <th className="py-3 px-3 text-right">UTS</th>
                  <th className="py-3 px-3 text-right">UAS</th>
                  <th className="py-3 px-3 text-right">Akhir</th>
                  <th className="py-3 px-4 text-right">Huruf</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {semRows.map((g) => (
                  <tr key={g.id}>
                    <td className="py-3 px-4 font-mono text-xs text-[#2f609d]">{g.kode}</td>
                    <td className="py-3 px-4 font-medium text-[#111622]">{g.nama}</td>
                    <td className="py-3 px-3 text-right font-mono">{g.sks}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#526074]">{g.tugas}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#526074]">{g.quiz}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#526074]">{g.uts}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#526074]">{g.uas}</td>
                    <td className="py-3 px-3 text-right font-mono font-medium">{g.nilaiAkhir}</td>
                    <td className="py-3 px-4 text-right font-display font-bold text-[#2f609d]">{g.huruf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#64748b] tabular-nums">Total SKS Semester {selectedSem}: {semSks} SKS</p>
        </div>
      </div>
    );
  }

  if (tab === 'transkrip') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#111622]">Distribusi Nilai</h2>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf2f9" />
                  <XAxis dataKey="huruf" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Bar dataKey="jumlah" fill="#2f609d" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col justify-between space-y-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#111622]">Transkrip Nilai Sementara</h1>
              <p className="text-sm text-[#526074] mt-1">
                Rekapitulasi nilai seluruh mata kuliah dari Semester 1 hingga Semester 4.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-[#edf2f9] pt-5 tabular-nums">
              <div>
                <p className="text-xs text-[#64748b]">Total Mata Kuliah</p>
                <p className="font-display text-2xl font-bold text-[#111622]">{state.grades.length}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748b]">Total SKS Lulus</p>
                <p className="font-display text-2xl font-bold text-[#111622]">{totalSksLulus}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748b]">IPK Kumulatif</p>
                <p className="font-display text-2xl font-bold text-[#2f609d]">{ipk.toFixed(2)}</p>
              </div>
            </div>
            <div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111622] text-white text-sm font-medium hover:bg-[#232b3d] no-print"
              >
                <Printer className="w-4 h-4" />
                Cetak Transkrip Sementara
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden print-only-area">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3 px-5">Sem</th>
                  <th className="py-3 px-4">Kode</th>
                  <th className="py-3 px-4">Mata Kuliah</th>
                  <th className="py-3 px-4 text-right">SKS</th>
                  <th className="py-3 px-4 text-right">Nilai</th>
                  <th className="py-3 px-4 text-right">Huruf</th>
                  <th className="py-3 px-5 text-right">Bobot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {state.grades.map((g) => (
                  <tr key={g.id}>
                    <td className="py-3 px-5 text-[#64748b]">{g.semester}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#2f609d]">{g.kode}</td>
                    <td className="py-3 px-4 font-medium text-[#111622]">{g.nama}</td>
                    <td className="py-3 px-4 text-right font-mono">{g.sks}</td>
                    <td className="py-3 px-4 text-right font-mono">{g.nilaiAkhir}</td>
                    <td className="py-3 px-4 text-right font-semibold text-[#2f609d]">{g.huruf}</td>
                    <td className="py-3 px-5 text-right font-mono">{g.bobot.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'jadwal') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-xl font-bold text-[#111622]">Jadwal Kuliah &amp; Ujian</h1>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
            {[
              { id: 'kuliah', label: 'Jadwal Kuliah' },
              { id: 'uts', label: 'Jadwal UTS' },
              { id: 'uas', label: 'Jadwal UAS' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setJadwalSubTab(t.id as 'kuliah' | 'uts' | 'uas')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                  jadwalSubTab === t.id ? 'bg-white text-[#111622] shadow-sm' : 'text-[#526074]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {selectedCourses.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#2f609d]">
                  {c.kode} · Kelas {c.kelas} · {c.sks} SKS
                </span>
                <span className="text-xs text-[#64748b]">{c.gedung}</span>
              </div>
              <h3 className="font-display text-base font-semibold text-[#111622]">{c.nama}</h3>
              <p className="text-xs text-[#526074]">{c.dosen}</p>
              <p className="text-sm font-medium text-[#111622] pt-2 border-t border-[#edf2f9] tabular-nums">
                {jadwalSubTab === 'kuliah' && `${c.hari}, ${c.jamMulai}–${c.jamSelesai} · ${c.ruangan}`}
                {jadwalSubTab === 'uts' && `UTS: ${c.utsTanggal} · ${c.ruangan}`}
                {jadwalSubTab === 'uas' && `UAS: ${c.uasTanggal} · ${c.ruangan}`}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'presensi') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6">
          <h1 className="font-display text-xl font-bold text-[#111622]">Presensi &amp; Rekap Kehadiran</h1>
          <p className="text-sm text-[#526074] mt-1">
            Syarat mengikuti Ujian Akhir Semester (UAS) minimal 75% kehadiran per mata kuliah.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3.5 px-5">Mata Kuliah</th>
                  <th className="py-3.5 px-3 text-right">Hadir</th>
                  <th className="py-3.5 px-3 text-right">Izin</th>
                  <th className="py-3.5 px-3 text-right">Sakit</th>
                  <th className="py-3.5 px-3 text-right">Alfa</th>
                  <th className="py-3.5 px-5 text-right">Persentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {state.attendance.map((a) => {
                  const pct = Math.round(((a.hadir + a.izin + a.sakit) / a.totalPertemuan) * 100);
                  const eligible = pct >= 75;
                  return (
                    <tr key={a.courseId}>
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#111622]">{a.nama}</p>
                        <p className="text-xs font-mono text-[#64748b]">
                          {a.kode} · Kelas {a.kelas}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#15803d]">{a.hadir}</td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#2f609d]">{a.izin}</td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#a16207]">{a.sakit}</td>
                      <td className="py-3.5 px-3 text-right font-mono text-[#b91c1c]">{a.alfa}</td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex flex-col items-end gap-1">
                          <span className={`font-mono font-semibold text-xs ${eligible ? 'text-[#15803d]' : 'text-[#b91c1c]'}`}>
                            {pct}% · {eligible ? 'Memenuhi' : 'Kurang'}
                          </span>
                          <div className="w-24 h-1.5 rounded-full bg-[#e6eef9] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${eligible ? 'bg-[#16a34a]' : 'bg-[#dc2626]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'keuangan') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6">
          <h1 className="font-display text-xl font-bold text-[#111622]">Tagihan &amp; Keuangan Mahasiswa</h1>
          <p className="text-sm text-[#526074] mt-1">
            Pantau tagihan SPP, biaya SKS, Virtual Account Bank, riwayat pembayaran, dan cetak kwitansi.
          </p>
        </div>

        <div className="space-y-4">
          {state.invoices.map((inv) => (
            <div
              key={inv.id}
              className="bg-white rounded-2xl border border-[#e3ecf9] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748b]">
                  <span className="font-mono">{inv.nomor}</span>
                  <span aria-hidden="true">·</span>
                  <span>{inv.semesterLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className={inv.status === 'Lunas' ? 'text-[#15803d] font-medium' : 'text-[#b45309] font-medium'}>
                    {inv.status}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#111622]">{inv.judul}</h3>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#526074]">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(inv.vaNumber);
                      showToast(`Nomor VA ${inv.bank} disalin.`);
                    }}
                    className="inline-flex items-center gap-1.5 font-mono text-[#2f609d] hover:underline"
                  >
                    {inv.bank}: {inv.vaNumber}
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <span>Jatuh tempo: {inv.jatuhTempo}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <p className="font-display text-xl font-bold text-[#111622] tabular-nums">
                  {formatRupiah(inv.nominal)}
                </p>
                {inv.status === 'Lunas' ? (
                  <button
                    type="button"
                    onClick={() => setReceiptInvoice(inv)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#dce8f8] text-xs font-medium text-[#111622] hover:bg-[#f5f9ff]"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Cetak Kwitansi
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePayInvoice(inv.id)}
                    className="px-4 py-2 rounded-full bg-[#111622] text-white text-xs font-medium hover:bg-[#232b3d]"
                  >
                    Bayar via VA
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Receipt Print Modal */}
        {receiptInvoice && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-8 space-y-6 border border-[#dce8f8] print-only-area">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-[#2f609d]">Kwitansi Pembayaran Resmi</p>
                  <h2 className="font-display text-xl font-bold text-[#111622] mt-0.5">SIAKAD FAR</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptInvoice(null)}
                  className="p-2 rounded-full hover:bg-[#f1f6fe] no-print"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-sm border-y border-[#edf2f9] py-4 tabular-nums">
                <div className="flex justify-between"><span className="text-[#64748b]">No. Tagihan</span><span className="font-mono">{receiptInvoice.nomor}</span></div>
                <div className="flex justify-between"><span className="text-[#64748b]">Mahasiswa</span><span>{state.studentProfile.nama}</span></div>
                <div className="flex justify-between"><span className="text-[#64748b]">NIM</span><span className="font-mono">{state.studentProfile.nim}</span></div>
                <div className="flex justify-between"><span className="text-[#64748b]">Keterangan</span><span className="text-right">{receiptInvoice.judul}</span></div>
                <div className="flex justify-between"><span className="text-[#64748b]">Tanggal Lunas</span><span>{receiptInvoice.paidAt || 'Terverifikasi'}</span></div>
                <div className="flex justify-between pt-2 border-t border-[#edf2f9] font-bold">
                  <span>Total Dibayar</span>
                  <span className="text-[#15803d]">{formatRupiah(receiptInvoice.nominal)}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2 no-print">
                <button
                  type="button"
                  onClick={() => setReceiptInvoice(null)}
                  className="px-4 py-2 rounded-full border border-[#dce8f8] text-xs font-medium"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111622] text-white text-xs font-medium"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'perwalian') {
    const myMessages = state.advisingMessages.filter(
      (m) => m.studentNim === state.studentProfile.nim
    );
    return (
      <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden flex flex-col min-h-[540px]">
        <div className="p-6 border-b border-[#edf2f9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-lg font-bold text-[#111622]">Perwalian Online</h1>
            <p className="text-xs text-[#64748b]">
              Dosen Wali: {state.studentProfile.dosenWali} · Status KRS: <strong className="text-[#2f609d]">{state.krsStatus}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              handleSendChat(
                `Halo Pak/Bu, mohon berkenan meninjau dan menyetujui KRS Semester ${state.studentProfile.semester} saya (${krsTotalSks} SKS). Terima kasih.`
              )
            }
            className="px-4 py-2 rounded-full bg-[#eff5fe] text-[#2f609d] text-xs font-medium hover:bg-[#e1edfc] whitespace-nowrap"
          >
            Minta Persetujuan KRS
          </button>
        </div>

        <div className="flex-1 p-6 space-y-4 overflow-y-auto bg-[#fafcff]">
          {myMessages.map((msg) => {
            const isMe = msg.senderRole === 'mahasiswa';
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <p className="text-[11px] text-[#64748b] mb-1">
                  {msg.senderName} · {msg.timestampLabel}
                </p>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isMe
                      ? 'bg-[#111622] text-white'
                      : 'bg-white border border-[#e3ecf9] text-[#111622]'
                  }`}
                >
                  {msg.body}
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendChat();
          }}
          className="p-4 border-t border-[#edf2f9] bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Tulis pesan konsultasi kepada dosen wali..."
            className="flex-1 px-4 py-2.5 rounded-full border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-full bg-[#111622] text-white flex items-center justify-center hover:bg-[#232b3d] shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  if (tab === 'kuesioner') {
    const ratingField = (label: string, val: number, setVal: (v: number) => void) => (
      <div className="flex items-center justify-between gap-4 py-2.5 border-b border-[#edf2f9] last:border-b-0">
        <span className="text-sm text-[#334155]">{label}</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setVal(n)}
              className={`p-1 ${n <= val ? 'text-[#eab308]' : 'text-[#cbd5e1]'}`}
              aria-label={`${label} ${n} bintang`}
            >
              <Star className="w-5 h-5 fill-current" />
            </button>
          ))}
        </div>
      </div>
    );

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmitQuestionnaire} className="lg:col-span-7 bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="font-display text-xl font-bold text-[#111622]">Kuesioner Penilaian Dosen</h1>
            <p className="text-sm text-[#526074] mt-1">
              Masukan Anda bersifat anonim dan langsung direkap pada evaluasi mutu pengajaran dosen.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Pilih Mata Kuliah &amp; Dosen</label>
            <select
              value={qCourseId}
              onChange={(e) => setQCourseId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm bg-white focus:border-[#2f609d] focus:outline-none"
            >
              {state.courseOfferings.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.kode} — {c.nama} ({c.dosen})
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-[#f8fbff] border border-[#e6eef9] px-4 py-2">
            {ratingField('Penguasaan Materi', qMateri, setQMateri)}
            {ratingField('Kejelasan Penyampaian', qJelas, setQJelas)}
            {ratingField('Kedisiplinan & Ketepatan Waktu', qDisiplin, setQDisiplin)}
            {ratingField('Komunikasi & Responsivitas', qKomunikasi, setQKomunikasi)}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Saran &amp; Masukan</label>
            <textarea
              rows={3}
              value={qKomentar}
              onChange={(e) => setQKomentar(e.target.value)}
              placeholder="Tuliskan evaluasi konstruktif untuk proses perkuliahan..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
            />
          </div>
          <ArrowPillButton type="submit">Kirim Penilaian Dosen</ArrowPillButton>
        </form>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4 h-fit">
          <h2 className="font-display text-base font-semibold text-[#111622]">Riwayat Evaluasi Terkirim</h2>
          <div className="space-y-3">
            {state.questionnaires.map((q) => {
              const avg = ((q.penguasaanMateri + q.kejelasan + q.kedisiplinan + q.komunikasi) / 4).toFixed(1);
              return (
                <div key={q.id} className="rounded-2xl bg-[#f8fbff] border border-[#e6eef9] p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#111622] truncate">{q.courseNama}</p>
                    <span className="font-mono text-xs text-[#a16207] font-semibold">{avg}/5</span>
                  </div>
                  <p className="text-xs text-[#64748b]">{q.dosenNama} · {q.submittedAt}</p>
                  <p className="text-xs text-[#526074] pt-1">“{q.komentar}”</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'skripsi') {
    const myProposals = state.proposals.filter((p) => p.studentNim === state.studentProfile.nim);
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmitProposal} className="lg:col-span-6 bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-4 h-fit">
          <h1 className="font-display text-xl font-bold text-[#111622]">Pengajuan Judul Skripsi / KP / Magang</h1>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
            {(['Skripsi', 'KP', 'Magang'] as const).map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => setPJenis(j)}
                className={`py-2 text-xs font-medium rounded-lg ${
                  pJenis === j ? 'bg-white text-[#111622] shadow-sm' : 'text-[#526074]'
                }`}
              >
                {j}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Judul {pJenis}</label>
            <input
              type="text"
              value={pJudul}
              onChange={(e) => setPJudul(e.target.value)}
              placeholder={`Masukkan judul ${pJenis.toLowerCase()} Anda`}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Dosen Pembimbing Usulan</label>
            <select
              value={pDosen}
              onChange={(e) => setPDosen(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm bg-white focus:border-[#2f609d] focus:outline-none"
            >
              {state.lecturers.map((l) => (
                <option key={l.id} value={`${l.nama}, ${l.gelar}`}>
                  {l.nama}, {l.gelar}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Abstrak / Ringkasan</label>
            <textarea
              rows={3}
              value={pAbstrak}
              onChange={(e) => setPAbstrak(e.target.value)}
              placeholder="Jelaskan latar belakang dan tujuan singkat..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1">Lampiran File Proposal (Nama PDF / URL)</label>
            <input
              type="text"
              value={pFile}
              onChange={(e) => setPFile(e.target.value)}
              placeholder="Proposal_Skripsi_2026.pdf"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
            />
          </div>
          <ArrowPillButton type="submit">Ajukan Judul</ArrowPillButton>
        </form>

        <div className="lg:col-span-6 space-y-4">
          {myProposals.map((prop) => (
            <div key={prop.id} className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#2f609d]">{prop.jenis} · {prop.updatedLabel}</span>
                <span
                  className={`font-semibold ${
                    prop.status === 'Disetujui'
                      ? 'text-[#15803d]'
                      : prop.status === 'Revisi'
                      ? 'text-[#b45309]'
                      : 'text-[#2f609d]'
                  }`}
                >
                  {prop.status}
                </span>
              </div>
              <h3 className="font-display text-base font-semibold text-[#111622]">{prop.judul}</h3>
              <p className="text-xs text-[#526074] leading-relaxed">{prop.abstrak}</p>
              <div className="pt-2 border-t border-[#edf2f9] text-xs text-[#64748b] space-y-1">
                <p>Pembimbing: <strong className="text-[#111622]">{prop.dosenPembimbing}</strong></p>
                <p>Berkas: <span className="font-mono">{prop.proposalFile}</span></p>
                <p>Catatan: {prop.catatan}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Yudisium / Wisuda
  const checklist = [
    { label: 'Minimal 144 SKS Lulus (atau 36+ SKS untuk tahap berjalan)', detail: `Saat ini ${totalSksLulus} SKS tercatat`, met: totalSksLulus >= 36 },
    { label: 'IPK Kumulatif Minimal 2.75', detail: `IPK Anda ${ipk.toFixed(2)}`, met: ipk >= 2.75 },
    { label: 'Bebas Tunggakan Keuangan SPP / SKS', detail: unpaidInvoices.length === 0 ? 'Seluruh tagihan lunas' : `${unpaidInvoices.length} tagihan belum lunas`, met: unpaidInvoices.length === 0 },
    { label: 'Publikasi Jurnal Ilmiah (ojs2.pnb.ac.id / repositori)', detail: state.ojsArticleLink || 'Belum diisi', met: state.ojsArticleLink.trim().length > 8 },
  ];

  return (
    <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#edf2f9] pb-5">
        <div>
          <h1 className="font-display text-xl font-bold text-[#111622]">Yudisium &amp; Pendaftaran Wisuda</h1>
          <p className="text-sm text-[#526074] mt-1">Periode: {state.yudisiumPeriod}</p>
        </div>
        <span className={`text-sm font-semibold ${state.yudisiumRegistered ? 'text-[#15803d]' : 'text-[#526074]'}`}>
          {state.yudisiumRegistered ? 'Terdaftar Wisuda' : 'Belum Mendaftar'}
        </span>
      </div>

      <div className="space-y-3">
        {checklist.map((item) => (
          <div
            key={item.label}
            className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-[#f8fbff] border border-[#e6eef9]"
          >
            <div className="flex items-start gap-3">
              {item.met ? (
                <CheckCircle2 className="w-5 h-5 text-[#16a34a] shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-[#d97706] shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-medium text-[#111622]">{item.label}</p>
                <p className="text-xs text-[#64748b] mt-0.5 break-all">{item.detail}</p>
              </div>
            </div>
            <span className={`text-xs font-medium shrink-0 ${item.met ? 'text-[#15803d]' : 'text-[#b45309]'}`}>
              {item.met ? 'Terpenuhi' : 'Belum'}
            </span>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-[#334155]">
          Tautan Publikasi Jurnal Ilmiah (referensi ojs2.pnb.ac.id)
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="url"
            value={state.ojsArticleLink}
            onChange={(e) =>
              updateState((prev) => ({ ...prev, ojsArticleLink: e.target.value }))
            }
            placeholder="https://ojs2.pnb.ac.id/..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm focus:border-[#2f609d] focus:outline-none"
          />
          <a
            href="https://ojs2.pnb.ac.id"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#dce8f8] text-xs font-medium text-[#2f609d] hover:bg-[#f5f9ff] whitespace-nowrap"
          >
            Buka ojs2.pnb.ac.id
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <ArrowPillButton
        onClick={() => {
          updateState((prev) => ({ ...prev, yudisiumRegistered: true }));
          showToast('Pendaftaran yudisium & wisuda berhasil diajukan.');
        }}
      >
        {state.yudisiumRegistered ? 'Perbarui Pendaftaran Wisuda' : 'Daftar Yudisium & Wisuda'}
      </ArrowPillButton>
    </div>
  );
}
