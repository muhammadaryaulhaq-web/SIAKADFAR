import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  AlertTriangle,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import {
  Announcement,
  AnnouncementCategory,
  CourseOffering,
  PmbApplication,
  UserRole,
  formatRupiah,
} from '../types/academic';
import { ArrowPillButton } from './BrandUI';
import { AcademicMonitoringDashboard } from './AcademicMonitoringDashboard';

export type AdminTab =
  | 'ringkasan'
  | 'monitoring'
  | 'master'
  | 'penjadwalan'
  | 'pmb'
  | 'keuangan'
  | 'pddikti'
  | 'pengumuman';

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function AdminDashboard({ tab }: { tab: AdminTab }) {
  const { state, updateState, showToast, saveAnnouncementToCloud } = useSiakad();

  // Master data tab
  const [masterEntity, setMasterEntity] = useState<'mahasiswa' | 'dosen' | 'prodi' | 'ruangan'>('mahasiswa');
  const [newMhsName, setNewMhsName] = useState('');
  const [newMhsNim, setNewMhsNim] = useState('');
  const [newMhsProdi, setNewMhsProdi] = useState(state.prodis[0]?.nama || 'S1 Teknik Informatika');

  // Scheduling form with conflict detection
  const [schKode, setSchKode] = useState('TIF509');
  const [schNama, setSchNama] = useState('Sistem Terdistribusi');
  const [schKelas, setSchKelas] = useState<'A' | 'B' | 'C'>('A');
  const [schDosen, setSchDosen] = useState('Rizal Fauzan, M.T.');
  const [schHari, setSchHari] = useState<CourseOffering['hari']>('Senin');
  const [schMulai, setSchMulai] = useState('08:00');
  const [schSelesai, setSchSelesai] = useState('10:30');
  const [schRuangan, setSchRuangan] = useState('Lab AI-201');
  const [schConflict, setSchConflict] = useState<string | null>(null);

  // PMB filter
  const [pmbFilter, setPmbFilter] = useState<'Semua' | PmbApplication['jalur']>('Semua');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annCat, setAnnCat] = useState<AnnouncementCategory>('KRS');
  const [annSummary, setAnnSummary] = useState('');

  // PDDikti table selector
  const [pddiktiType, setPddiktiType] = useState<'mahasiswa' | 'akm' | 'krs'>('mahasiswa');

  const checkScheduleConflict = (
    hari: CourseOffering['hari'],
    mulai: string,
    selesai: string,
    ruangan: string,
    dosen: string
  ) => {
    return state.courseOfferings.find(
      (c) =>
        c.hari === hari &&
        mulai < c.jamSelesai &&
        c.jamMulai < selesai &&
        (c.ruangan === ruangan || c.dosen === dosen)
    );
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const conflict = checkScheduleConflict(schHari, schMulai, schSelesai, schRuangan, schDosen);
    if (conflict) {
      setSchConflict(
        `Bentrok dengan ${conflict.kode} (${conflict.nama}) — ${conflict.ruangan} / ${conflict.dosen} pada ${conflict.hari} ${conflict.jamMulai}–${conflict.jamSelesai}.`
      );
      return;
    }
    setSchConflict(null);
    const created: CourseOffering = {
      id: `mk-${Date.now()}`,
      kode: schKode.trim().toUpperCase(),
      nama: schNama.trim(),
      sks: 3,
      semester: 5,
      kelas: schKelas,
      dosen: schDosen,
      hari: schHari,
      jamMulai: schMulai,
      jamSelesai: schSelesai,
      ruangan: schRuangan,
      gedung: 'Gedung B',
      kuota: 40,
      terisi: 0,
      utsTanggal: '26 Okt 2026 · 09:00',
      uasTanggal: '21 Des 2026 · 09:00',
      prodi: 'S1 Teknik Informatika',
    };
    updateState((prev) => ({
      ...prev,
      courseOfferings: [created, ...prev.courseOfferings],
    }));
    showToast(`Jadwal ${created.kode} berhasil ditambahkan tanpa bentrok.`);
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMhsName.trim() || !newMhsNim.trim()) return;
    updateState((prev) => ({
      ...prev,
      masterStudents: [
        {
          id: `ms-${Date.now()}`,
          nim: newMhsNim.trim(),
          nama: newMhsName.trim(),
          prodi: newMhsProdi,
          angkatan: '2026',
          ipk: 0,
          status: 'Aktif',
        },
        ...prev.masterStudents,
      ],
    }));
    setNewMhsName('');
    setNewMhsNim('');
    showToast('Mahasiswa baru berhasil ditambahkan ke master data.');
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annSummary.trim()) return;
    const item: Announcement = {
      id: `ann-${Date.now()}`,
      title: annTitle.trim(),
      category: annCat,
      summary: annSummary.trim(),
      dateLabel: 'Hari ini',
      authorName: 'Admin Akademik',
    };
    updateState((prev) => ({
      ...prev,
      announcements: [item, ...prev.announcements],
    }));
    await saveAnnouncementToCloud(item);
    setAnnTitle('');
    setAnnSummary('');
    showToast('Pengumuman kampus berhasil diterbitkan.');
  };

  const handleExportPddiktiCsv = () => {
    let header = '';
    let rows: string[] = [];
    if (pddiktiType === 'mahasiswa') {
      header = 'nim,nama_mahasiswa,program_studi,angkatan,ipk,status_mahasiswa';
      rows = state.masterStudents.map(
        (m) => `"${m.nim}","${m.nama}","${m.prodi}","${m.angkatan}",${m.ipk},"${m.status}"`
      );
    } else if (pddiktiType === 'akm') {
      header = 'nim,nama,semester,ips,ipk,status';
      rows = state.advisees.map(
        (a) => `"${a.nim}","${a.nama}",${a.semester},${a.ipk},${a.ipk},"Aktif"`
      );
    } else {
      header = 'kode_mk,nama_mk,kelas,sks,dosen,ruangan';
      rows = state.courseOfferings.map(
        (c) => `"${c.kode}","${c.nama}","${c.kelas}",${c.sks},"${c.dosen}","${c.ruangan}"`
      );
    }
    downloadBlob(`pddikti_${pddiktiType}_far_2026.csv`, [header, ...rows].join('\n'), 'text/csv;charset=utf-8;');
    showToast(`Ekspor CSV PDDikti (${pddiktiType.toUpperCase()}) selesai.`);
  };

  const handleExportPddiktiJson = () => {
    const payload =
      pddiktiType === 'mahasiswa'
        ? state.masterStudents
        : pddiktiType === 'akm'
        ? state.advisees
        : state.courseOfferings;
    downloadBlob(
      `pddikti_${pddiktiType}_far_2026.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    showToast(`Ekspor JSON PDDikti (${pddiktiType.toUpperCase()}) selesai.`);
  };

  if (tab === 'ringkasan') {
    const pmbByTrack = ['Reguler', 'Prestasi', 'Beasiswa KIP', 'Karyawan / RPL'].map((jalur) => ({
      jalur,
      jumlah: state.pmbApplications.filter((a) => a.jalur === jalur).length,
    }));
    return (
      <div className="space-y-6">
        <div className="learngo-hero-bg rounded-3xl border border-[#dce8f8] p-6 sm:p-8">
          <p className="text-xs font-medium text-[#2f609d]">Panel Administrator &amp; Tendik</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111622] mt-1">
            Ringkasan Operasional Kampus
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          {[
            { label: 'Total Mahasiswa', value: state.masterStudents.length, sub: 'Terdata di master data' },
            { label: 'Dosen Tetap', value: state.lecturers.length, sub: 'Aktif mengampu kelas' },
            { label: 'Pendaftar PMB', value: state.pmbApplications.length, sub: 'Gelombang Akhir 2026' },
            { label: 'Program Studi', value: state.prodis.length, sub: '3 fakultas aktif' },
          ].map((k) => (
            <div key={k.label} className="bg-white rounded-2xl border border-[#e3ecf9] p-5 space-y-1">
              <p className="text-xs text-[#64748b]">{k.label}</p>
              <p className="font-display text-3xl font-bold text-[#111622]">{k.value}</p>
              <p className="text-xs text-[#526074]">{k.sub}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Distribusi Pendaftar PMB per Jalur</h2>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pmbByTrack}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2f9" />
                <XAxis dataKey="jalur" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="jumlah" fill="#2f609d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'monitoring') {
    return <AcademicMonitoringDashboard scopeLabel="Dashboard Monitoring Akademik" />;
  }

  if (tab === 'master') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-xl font-bold text-[#111622]">Master Data Kampus</h1>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
            {[
              { id: 'mahasiswa', label: 'Mahasiswa' },
              { id: 'dosen', label: 'Dosen' },
              { id: 'prodi', label: 'Prodi & Fakultas' },
              { id: 'ruangan', label: 'Ruangan' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMasterEntity(t.id as typeof masterEntity)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                  masterEntity === t.id ? 'bg-white text-[#111622] shadow-sm' : 'text-[#526074]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {masterEntity === 'mahasiswa' && (
          <div className="space-y-4">
            <form onSubmit={handleAddStudent} className="bg-white rounded-2xl border border-[#e3ecf9] p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={newMhsNim}
                onChange={(e) => setNewMhsNim(e.target.value)}
                placeholder="NIM Baru"
                className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm"
              />
              <input
                type="text"
                value={newMhsName}
                onChange={(e) => setNewMhsName(e.target.value)}
                placeholder="Nama Mahasiswa"
                className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm"
              />
              <select
                value={newMhsProdi}
                onChange={(e) => setNewMhsProdi(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm bg-white"
              >
                {state.prodis.map((p) => (
                  <option key={p.id} value={p.nama}>{p.nama}</option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#111622] text-white text-sm font-medium hover:bg-[#232b3d]"
              >
                <Plus className="w-4 h-4" /> Tambah Mahasiswa
              </button>
            </form>

            <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                    <tr>
                      <th className="py-3 px-5">NIM</th>
                      <th className="py-3 px-4">Nama</th>
                      <th className="py-3 px-4">Program Studi</th>
                      <th className="py-3 px-4 text-right">IPK</th>
                      <th className="py-3 px-5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                    {state.masterStudents.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3 px-5 font-mono text-xs text-[#2f609d]">{m.nim}</td>
                        <td className="py-3 px-4 font-medium text-[#111622]">{m.nama}</td>
                        <td className="py-3 px-4 text-[#526074]">{m.prodi}</td>
                        <td className="py-3 px-4 text-right font-mono">{m.ipk.toFixed(2)}</td>
                        <td className="py-3 px-5 text-right text-xs font-medium text-[#334155]">{m.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {masterEntity === 'dosen' && (
          <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3 px-5">NIDN</th>
                  <th className="py-3 px-4">Nama &amp; Gelar</th>
                  <th className="py-3 px-4">Jabatan</th>
                  <th className="py-3 px-5">Keahlian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9]">
                {state.lecturers.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 px-5 font-mono text-xs text-[#2f609d]">{l.nidn}</td>
                    <td className="py-3 px-4 font-medium text-[#111622]">{l.nama}, {l.gelar}</td>
                    <td className="py-3 px-4 text-[#526074]">{l.jabatan}</td>
                    <td className="py-3 px-5 text-[#64748b]">{l.keahlian}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {masterEntity === 'prodi' && (
          <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3 px-5">Kode</th>
                  <th className="py-3 px-4">Program Studi</th>
                  <th className="py-3 px-4">Fakultas</th>
                  <th className="py-3 px-4">Akreditasi</th>
                  <th className="py-3 px-5 text-right">SPP / Semester</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {state.prodis.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-5 font-mono text-xs text-[#2f609d]">{p.kode}</td>
                    <td className="py-3 px-4 font-medium text-[#111622]">{p.nama}</td>
                    <td className="py-3 px-4 text-[#526074]">{p.fakultas}</td>
                    <td className="py-3 px-4 text-[#15803d] font-medium">{p.akreditasi}</td>
                    <td className="py-3 px-5 text-right font-mono">{formatRupiah(p.sppPerSemester)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {masterEntity === 'ruangan' && (
          <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3 px-5">Kode</th>
                  <th className="py-3 px-4">Nama Ruangan</th>
                  <th className="py-3 px-4">Gedung</th>
                  <th className="py-3 px-4">Tipe</th>
                  <th className="py-3 px-5 text-right">Kapasitas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {state.rooms.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-5 font-mono text-xs text-[#2f609d]">{r.kode}</td>
                    <td className="py-3 px-4 font-medium text-[#111622]">{r.nama}</td>
                    <td className="py-3 px-4 text-[#526074]">{r.gedung}</td>
                    <td className="py-3 px-4 text-[#64748b]">{r.tipe}</td>
                    <td className="py-3 px-5 text-right font-mono">{r.kapasitas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'penjadwalan') {
    return (
      <div className="space-y-6">
        <form onSubmit={handleAddSchedule} className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <div>
            <h1 className="font-display text-xl font-bold text-[#111622]">Penjadwalan &amp; Plotting Ruangan</h1>
            <p className="text-xs text-[#64748b] mt-1">
              Sistem otomatis memeriksa bentrok waktu ruangan dan dosen sebelum jadwal disimpan.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input value={schKode} onChange={(e) => setSchKode(e.target.value)} placeholder="Kode MK" className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm font-mono" />
            <input value={schNama} onChange={(e) => setSchNama(e.target.value)} placeholder="Nama Mata Kuliah" className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm" />
            <select value={schDosen} onChange={(e) => setSchDosen(e.target.value)} className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm bg-white">
              {state.lecturers.map((l) => (
                <option key={l.id} value={`${l.nama}, ${l.gelar}`}>{l.nama}, {l.gelar}</option>
              ))}
            </select>
            <select value={schRuangan} onChange={(e) => setSchRuangan(e.target.value)} className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm bg-white">
              {state.rooms.map((r) => (
                <option key={r.id} value={r.kode}>{r.kode} — {r.nama}</option>
              ))}
            </select>
            <select value={schHari} onChange={(e) => setSchHari(e.target.value as CourseOffering['hari'])} className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm bg-white">
              {(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'] as const).map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
            <input type="time" value={schMulai} onChange={(e) => setSchMulai(e.target.value)} className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm font-mono" />
            <input type="time" value={schSelesai} onChange={(e) => setSchSelesai(e.target.value)} className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm font-mono" />
            <select value={schKelas} onChange={(e) => setSchKelas(e.target.value as 'A' | 'B' | 'C')} className="px-3.5 py-2 rounded-xl border border-[#d6e2f2] text-sm bg-white">
              <option value="A">Kelas A</option>
              <option value="B">Kelas B</option>
              <option value="C">Kelas C</option>
            </select>
          </div>

          {schConflict && (
            <div className="rounded-xl bg-[#fef2f2] border border-[#fecaca] p-3.5 flex items-start gap-2.5 text-xs text-[#b91c1c]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{schConflict}</span>
            </div>
          )}

          <ArrowPillButton type="submit">Simpan Jadwal Kuliah</ArrowPillButton>
        </form>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3 px-5">Kode</th>
                  <th className="py-3 px-4">Mata Kuliah</th>
                  <th className="py-3 px-4">Dosen</th>
                  <th className="py-3 px-4">Hari &amp; Jam</th>
                  <th className="py-3 px-5">Ruangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {state.courseOfferings.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-5 font-mono text-xs text-[#2f609d]">{c.kode} · {c.kelas}</td>
                    <td className="py-3 px-4 font-medium text-[#111622]">{c.nama}</td>
                    <td className="py-3 px-4 text-[#526074]">{c.dosen}</td>
                    <td className="py-3 px-4 text-[#526074]">{c.hari}, {c.jamMulai}–{c.jamSelesai}</td>
                    <td className="py-3 px-5 text-[#111622]">{c.ruangan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'pmb') {
    const filtered =
      pmbFilter === 'Semua'
        ? state.pmbApplications
        : state.pmbApplications.filter((a) => a.jalur === pmbFilter);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-xl font-bold text-[#111622]">Manajemen PMB FAR</h1>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9]">
            {(['Semua', 'Reguler', 'Prestasi', 'Beasiswa KIP', 'Karyawan / RPL'] as const).map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => setPmbFilter(j)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                  pmbFilter === j ? 'bg-white text-[#111622] shadow-sm' : 'text-[#526074]'
                }`}
              >
                {j}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#f5f9ff] text-xs font-medium text-[#526074] border-b border-[#e3ecf9]">
                <tr>
                  <th className="py-3 px-5">Pendaftar</th>
                  <th className="py-3 px-4">Prodi &amp; Jalur</th>
                  <th className="py-3 px-3 text-right">Rapor</th>
                  <th className="py-3 px-5 text-right">Hasil Seleksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f9] tabular-nums">
                {filtered.map((app) => (
                  <tr key={app.id}>
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#111622]">{app.namaLengkap}</p>
                      <p className="text-xs font-mono text-[#64748b]">{app.registrationCode} · {app.asalSekolah}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#526074]">
                      <p className="text-sm text-[#111622]">{app.programStudi}</p>
                      <p>Jalur {app.jalur}</p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono">{app.nilaiRapor}</td>
                    <td className="py-3.5 px-5 text-right">
                      <select
                        value={app.status}
                        onChange={(e) => {
                          const next = e.target.value as PmbApplication['status'];
                          updateState((prev) => ({
                            ...prev,
                            pmbApplications: prev.pmbApplications.map((item) =>
                              item.id === app.id ? { ...item, status: next } : item
                            ),
                          }));
                          showToast(`Status PMB ${app.namaLengkap}: ${next}`);
                        }}
                        className="px-3 py-1.5 rounded-xl border border-[#d6e2f2] text-xs bg-white"
                      >
                        <option value="Menunggu Berkas">Menunggu Berkas</option>
                        <option value="Verifikasi Berkas">Verifikasi Berkas</option>
                        <option value="Lulus Seleksi">Lulus Seleksi</option>
                        <option value="Cadangan">Cadangan</option>
                        <option value="Tidak Lulus">Tidak Lulus</option>
                      </select>
                    </td>
                  </tr>
                ))}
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
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h1 className="font-display text-xl font-bold text-[#111622]">Pengaturan Biaya SPP &amp; SKS per Prodi</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.prodis.map((p) => (
              <div key={p.id} className="rounded-2xl bg-[#f8fbff] border border-[#e6eef9] p-4 space-y-2.5">
                <p className="font-display text-sm font-semibold text-[#111622]">{p.nama}</p>
                <div className="space-y-2 text-xs">
                  <label className="block text-[#64748b]">SPP / Semester (Rp)</label>
                  <input
                    type="number"
                    value={p.sppPerSemester}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        prodis: prev.prodis.map((item) =>
                          item.id === p.id ? { ...item, sppPerSemester: Number(e.target.value) || 0 } : item
                        ),
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[#d6e2f2] bg-white font-mono tabular-nums"
                  />
                  <label className="block text-[#64748b]">Biaya per SKS (Rp)</label>
                  <input
                    type="number"
                    value={p.biayaPerSks}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        prodis: prev.prodis.map((item) =>
                          item.id === p.id ? { ...item, biayaPerSks: Number(e.target.value) || 0 } : item
                        ),
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[#d6e2f2] bg-white font-mono tabular-nums"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#111622]">Verifikasi Tagihan &amp; Pembayaran VA</h2>
          <div className="divide-y divide-[#edf2f9]">
            {state.invoices.map((inv) => (
              <div key={inv.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#111622]">{inv.judul}</p>
                  <p className="text-xs font-mono text-[#64748b]">{inv.nomor} · {inv.bank} ({inv.vaNumber})</p>
                </div>
                <div className="flex items-center gap-4 tabular-nums">
                  <span className="font-mono font-semibold text-sm">{formatRupiah(inv.nominal)}</span>
                  {inv.status === 'Lunas' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803d]">
                      <CheckCircle2 className="w-4 h-4" /> Lunas
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        updateState((prev) => ({
                          ...prev,
                          invoices: prev.invoices.map((i) =>
                            i.id === inv.id ? { ...i, status: 'Lunas', paidAt: 'Diverifikasi Admin' } : i
                          ),
                        }));
                        showToast(`Tagihan ${inv.nomor} diverifikasi Lunas.`);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#111622] text-white text-xs font-medium"
                    >
                      Verifikasi Lunas
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'pddikti') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-[#111622]">Pelaporan &amp; Export PDDikti (Forlap)</h1>
            <p className="text-sm text-[#526074] mt-1">
              Unduh data akademik siap impor ke Neo Feeder PDDikti tanpa perlu input dua kali.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportPddiktiCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#111622] text-white text-xs font-medium hover:bg-[#232b3d]"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportPddiktiJson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#dce8f8] text-xs font-medium text-[#111622] hover:bg-[#f5f9ff]"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#f1f6fe] border border-[#e3ecf9] w-fit">
          {[
            { id: 'mahasiswa', label: 'Biodata Mahasiswa' },
            { id: 'akm', label: 'AKM / IPS-IPK' },
            { id: 'krs', label: 'Kelas & KRS' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPddiktiType(t.id as typeof pddiktiType)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                pddiktiType === t.id ? 'bg-white text-[#111622] shadow-sm' : 'text-[#526074]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 overflow-x-auto">
          <pre className="text-xs font-mono text-[#334155] leading-relaxed">
            {JSON.stringify(
              pddiktiType === 'mahasiswa'
                ? state.masterStudents.slice(0, 5)
                : pddiktiType === 'akm'
                ? state.advisees
                : state.courseOfferings.slice(0, 4),
              null,
              2
            )}
          </pre>
        </div>
      </div>
    );
  }

  // Pengumuman & Pengguna
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-5">
        <form onSubmit={handleCreateAnnouncement} className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <h1 className="font-display text-xl font-bold text-[#111622]">Buat Pengumuman Kampus</h1>
          <input
            type="text"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Judul pengumuman"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm"
          />
          <select
            value={annCat}
            onChange={(e) => setAnnCat(e.target.value as AnnouncementCategory)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm bg-white"
          >
            {(['KRS', 'Jadwal', 'Keuangan', 'PMB', 'Yudisium', 'Umum'] as AnnouncementCategory[]).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <textarea
            rows={3}
            value={annSummary}
            onChange={(e) => setAnnSummary(e.target.value)}
            placeholder="Isi ringkas pengumuman..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e2f2] text-sm"
          />
          <ArrowPillButton type="submit">Terbitkan Pengumuman</ArrowPillButton>
        </form>

        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#111622]">Daftar Pengumuman Aktif</h2>
          {state.announcements.map((a) => (
            <div key={a.id} className="flex items-start justify-between gap-3 py-3 border-b border-[#edf2f9] last:border-b-0">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#2f609d]">{a.category} · {a.dateLabel}</p>
                <p className="text-sm font-medium text-[#111622]">{a.title}</p>
              </div>
              <button
                type="button"
                aria-label="Hapus pengumuman"
                onClick={() => {
                  updateState((prev) => ({
                    ...prev,
                    announcements: prev.announcements.filter((item) => item.id !== a.id),
                  }));
                  showToast('Pengumuman dihapus.');
                }}
                className="p-1.5 text-[#64748b] hover:text-[#dc2626] shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4 h-fit">
        <h2 className="font-display text-base font-semibold text-[#111622]">Manajemen Pengguna &amp; Hak Akses</h2>
        <div className="divide-y divide-[#edf2f9]">
          {state.portalUsers.map((u) => (
            <div key={u.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#111622] truncate">{u.name}</p>
                <p className="text-xs text-[#64748b] truncate">{u.email} · {u.identifier}</p>
              </div>
              <select
                value={u.role}
                onChange={(e) => {
                  const role = e.target.value as UserRole;
                  updateState((prev) => ({
                    ...prev,
                    portalUsers: prev.portalUsers.map((item) =>
                      item.id === u.id ? { ...item, role } : item
                    ),
                  }));
                  showToast(`Hak akses ${u.name} diperbarui ke ${role}.`);
                }}
                className="px-3 py-1.5 rounded-xl border border-[#d6e2f2] text-xs bg-white capitalize shrink-0"
              >
                <option value="mahasiswa">Mahasiswa</option>
                <option value="dosen">Dosen</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
