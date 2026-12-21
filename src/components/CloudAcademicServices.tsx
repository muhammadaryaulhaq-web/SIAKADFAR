import React, { useEffect, useRef } from 'react';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  Calendar,
  FileSpreadsheet,
  HardDriveDownload,
  Upload,
  ExternalLink,
  ShieldCheck,
  Database,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { useSiakad } from '../context/SiakadContext';
import { CourseOffering } from '../types/academic';
import firebaseConfig from '../../firebase-applet-config.json';
import { ArrowPillButton } from './BrandUI';

function downloadTextFile(filename: string, content: string, mime: string) {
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

const DAY_TO_ICS_DATE: Record<CourseOffering['hari'], string> = {
  Senin: '20260921',
  Selasa: '20260922',
  Rabu: '20260923',
  Kamis: '20260924',
  Jumat: '20260925',
};

function toIcsTime(hhmm: string): string {
  return hhmm.replace(':', '') + '00';
}

function buildScheduleIcs(courses: CourseOffering[], kind: 'kuliah' | 'ujian'): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SIAKAD FAR//Cloud Academic Calendar//ID',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Jadwal Akademik SIAKAD FAR',
  ];

  courses.forEach((c) => {
    if (kind === 'kuliah') {
      const dateStr = DAY_TO_ICS_DATE[c.hari];
      lines.push(
        'BEGIN:VEVENT',
        `UID:${c.kode}-${c.kelas}-kuliah@siakad-far.ac.id`,
        `SUMMARY:${c.kode} ${c.nama} (Kelas ${c.kelas})`,
        `LOCATION:${c.ruangan}, ${c.gedung}`,
        `DESCRIPTION:Dosen: ${c.dosen} | SKS: ${c.sks}`,
        `DTSTART:${dateStr}T${toIcsTime(c.jamMulai)}`,
        `DTEND:${dateStr}T${toIcsTime(c.jamSelesai)}`,
        'RRULE:FREQ=WEEKLY;COUNT=16',
        'END:VEVENT'
      );
    } else {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${c.kode}-${c.kelas}-uts@siakad-far.ac.id`,
        `SUMMARY:UTS ${c.kode} ${c.nama}`,
        `LOCATION:${c.ruangan}, ${c.gedung}`,
        `DESCRIPTION:Jadwal UTS: ${c.utsTanggal} | Dosen: ${c.dosen}`,
        'DTSTART:20261020T083000',
        'DTEND:20261020T103000',
        'END:VEVENT',
        'BEGIN:VEVENT',
        `UID:${c.kode}-${c.kelas}-uas@siakad-far.ac.id`,
        `SUMMARY:UAS ${c.kode} ${c.nama}`,
        `LOCATION:${c.ruangan}, ${c.gedung}`,
        `DESCRIPTION:Jadwal UAS: ${c.uasTanggal} | Dosen: ${c.dosen}`,
        'DTSTART:20261215T083000',
        'DTEND:20261215T103000',
        'END:VEVENT'
      );
    }
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function CloudAcademicServices() {
  const {
    state,
    authUser,
    activeRole,
    cloudSyncing,
    lastSyncedAt,
    cloudStats,
    signInWithGoogle,
    pushWorkspaceToCloud,
    pullWorkspaceFromCloud,
    refreshCloudStats,
    restoreWorkspaceState,
    showToast,
  } = useSiakad();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    refreshCloudStats();
  }, [refreshCloudStats]);

  const selectedCourses = state.courseOfferings.filter((c) =>
    state.selectedKrsIds.includes(c.id)
  );

  const handleDownloadBackup = () => {
    const backup = {
      app: 'SIAKAD FAR',
      exportedAt: new Date().toISOString(),
      version: 1,
      payload: state,
    };
    downloadTextFile(
      `backup_siakad_far_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(backup, null, 2),
      'application/json'
    );
    showToast('File cadangan akademik (.json) berhasil diunduh.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const payload = parsed?.payload && typeof parsed.payload === 'object' ? parsed.payload : parsed;
      if (!payload.studentProfile || !Array.isArray(payload.courseOfferings)) {
        showToast('Format file cadangan tidak valid.');
        return;
      }
      restoreWorkspaceState(payload);
    } catch {
      showToast('Gagal membaca file JSON backup.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportTranscriptCsv = () => {
    const header = 'semester,kode_mk,nama_mk,sks,tugas,quiz,uts,uas,nilai_akhir,huruf,bobot';
    const rows = state.grades.map(
      (g) =>
        `${g.semester},"${g.kode}","${g.nama}",${g.sks},${g.tugas},${g.quiz},${g.uts},${g.uas},${g.nilaiAkhir},"${g.huruf}",${g.bobot}`
    );
    downloadTextFile(
      `transkrip_${state.studentProfile.nim}_far.csv`,
      [header, ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
    showToast('Transkrip CSV siap dibuka di Google Sheets / Excel.');
  };

  const handleExportFinanceCsv = () => {
    const header = 'nomor_tagihan,keterangan,semester,nominal,jatuh_tempo,bank,va,status';
    const rows = state.invoices.map(
      (i) =>
        `"${i.nomor}","${i.judul}","${i.semesterLabel}",${i.nominal},"${i.jatuhTempo}","${i.bank}","${i.vaNumber}","${i.status}"`
    );
    downloadTextFile(
      `keuangan_${state.studentProfile.nim}_far.csv`,
      [header, ...rows].join('\n'),
      'text/csv;charset=utf-8;'
    );
    showToast('Riwayat tagihan CSV berhasil diekspor.');
  };

  const handleExportIcs = (kind: 'kuliah' | 'ujian') => {
    const source = selectedCourses.length > 0 ? selectedCourses : state.courseOfferings.slice(0, 6);
    downloadTextFile(
      kind === 'kuliah' ? 'jadwal_kuliah_siakad_far.ics' : 'jadwal_ujian_uts_uas_far.ics',
      buildScheduleIcs(source, kind),
      'text/calendar;charset=utf-8;'
    );
    showToast(
      kind === 'kuliah'
        ? 'Kalender kuliah (.ics) diunduh — siap diimpor ke Google Calendar.'
        : 'Kalender ujian UTS/UAS (.ics) diunduh.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="learngo-hero-bg rounded-3xl border border-[#dce8f8] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#2f609d]">
            Integrasi Cloud &amp; Ekosistem Layanan Akademik
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111622]">
            Layanan Akademik Berbasis Cloud
          </h1>
          <p className="text-sm text-[#526074] leading-relaxed">
            Sinkronkan data KRS, KHS, perwalian, PMB, dan proposal ke Firebase Firestore lintas perangkat,
            cadangkan arsip akademik, serta ekspor kalender kuliah langsung ke Google Calendar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {authUser ? (
            <>
              <button
                type="button"
                disabled={cloudSyncing}
                onClick={pullWorkspaceFromCloud}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#dce8f8] text-xs font-medium text-[#111622] hover:bg-[#f5f9ff] disabled:opacity-50 whitespace-nowrap"
              >
                <CloudDownload className="w-4 h-4 text-[#2f609d]" />
                Tarik dari Cloud
              </button>
              <ArrowPillButton onClick={pushWorkspaceToCloud} disabled={cloudSyncing}>
                {cloudSyncing ? 'Menyinkronkan...' : 'Simpan ke Cloud'}
              </ArrowPillButton>
            </>
          ) : (
            <ArrowPillButton onClick={() => signInWithGoogle(activeRole)}>
              Hubungkan Akun Google
            </ArrowPillButton>
          )}
        </div>
      </div>

      {/* Cloud Storage Status & Live Collection Counts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#dbeafe] text-[#1d4ed8] flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-[#111622]">
                  Firebase Cloud Firestore
                </h2>
                <p className="text-xs text-[#64748b]">
                  {authUser ? `Terhubung sebagai ${authUser.email}` : 'Belum terhubung ke akun cloud'}
                </p>
              </div>
            </div>
            {authUser && <CheckCircle2 className="w-5 h-5 text-[#16a34a] shrink-0" />}
          </div>

          <div className="space-y-2.5 text-xs border-t border-[#edf2f9] pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748b]">Project ID</span>
              <span className="font-mono text-[#111622]">{firebaseConfig.projectId}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748b]">Snapshot Workspace</span>
              <span className="font-medium text-[#111622]">
                {authUser ? (cloudStats.hasSnapshot ? 'Tersimpan' : 'Belum diunggah') : 'Perlu login Google'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748b]">Sinkronisasi Terakhir</span>
              <span className="font-mono text-[#111622]">{lastSyncedAt || '—'}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748b]">Isolasi Data</span>
              <span className="inline-flex items-center gap-1 text-[#15803d] font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Enkripsi &amp; Aturan Akses
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Database className="w-4.5 h-4.5 text-[#2f609d]" />
              <h2 className="font-display text-base font-semibold text-[#111622]">
                Ringkasan Koleksi Tersinkron di Cloud
              </h2>
            </div>
            <button
              type="button"
              onClick={refreshCloudStats}
              className="text-xs font-medium text-[#2f609d] hover:underline whitespace-nowrap"
            >
              Perbarui Hitungan
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            {[
              { label: 'Pengumuman', value: cloudStats.announcementsCount, sub: 'Koleksi publik', roles: ['mahasiswa', 'dosen', 'admin'] },
              { label: 'Berkas PMB', value: cloudStats.pmbCount, sub: 'Data PMB', roles: ['admin'] },
              { label: 'Pesan Perwalian', value: cloudStats.messagesCount, sub: 'Akun Anda', roles: ['mahasiswa', 'dosen', 'admin'] },
              { label: 'Proposal KP/Skripsi', value: cloudStats.proposalsCount, sub: 'Akun Anda', roles: ['mahasiswa', 'dosen', 'admin'] },
            ]
              .filter((stat) => stat.roles.includes(activeRole))
              .map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-[#f8fbff] border border-[#e6eef9] p-4 space-y-1">
                  <p className="text-xs text-[#64748b]">{stat.label}</p>
                  <p className="font-display text-2xl font-bold text-[#111622]">{stat.value}</p>
                  <p className="text-[11px] text-[#64748b]">{stat.sub}</p>
                </div>
              ))}
          </div>

          <p className="text-xs text-[#64748b] leading-relaxed">
            Setiap perubahan pada KRS, nilai, presensi, tagihan, dan kuesioner otomatis tersimpan
            secara berkala ke cloud saat Anda masuk menggunakan Akun Google.
          </p>
        </div>
      </div>

      {/* Connected Academic Cloud Utilities */}
      <div className={`grid grid-cols-1 ${activeRole === 'admin' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-5`}>
        {/* Calendar Cloud Sync (.ics) */}
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#fef3c7] text-[#a16207] flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#111622]">
              Kalender Cloud (.ics)
            </h3>
            <p className="text-xs text-[#526074] leading-relaxed">
              Ekspor jadwal kuliah mingguan serta jadwal UTS &amp; UAS dalam format standar `.ics`
              yang dapat langsung diimpor ke Google Calendar, Apple Calendar, atau Outlook.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleExportIcs('kuliah')}
              className="px-3.5 py-2 rounded-full bg-[#111622] text-white text-xs font-medium hover:bg-[#232b3d] whitespace-nowrap"
            >
              Unduh Jadwal Kuliah
            </button>
            <button
              type="button"
              onClick={() => handleExportIcs('ujian')}
              className="px-3.5 py-2 rounded-full border border-[#dce8f8] text-xs font-medium text-[#111622] hover:bg-[#f5f9ff] whitespace-nowrap"
            >
              UTS / UAS
            </button>
          </div>
        </div>

        {/* Spreadsheet / Google Sheets Export */}
        <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#dcfce7] text-[#15803d] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#111622]">
              Ekspor Sheets &amp; Laporan
            </h3>
            <p className="text-xs text-[#526074] leading-relaxed">
              Unduh data transkrip nilai dan riwayat keuangan SPP/VA dalam format CSV yang kompatibel
              penuh dengan Google Sheets maupun Microsoft Excel.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportTranscriptCsv}
              className="px-3.5 py-2 rounded-full bg-[#111622] text-white text-xs font-medium hover:bg-[#232b3d] whitespace-nowrap"
            >
              Transkrip CSV
            </button>
            <button
              type="button"
              onClick={handleExportFinanceCsv}
              className="px-3.5 py-2 rounded-full border border-[#dce8f8] text-xs font-medium text-[#111622] hover:bg-[#f5f9ff] whitespace-nowrap"
            >
              Keuangan CSV
            </button>
          </div>
        </div>

        {/* Portable Cloud Backup & Restore (Admin only) */}
        {activeRole === 'admin' && (
          <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#dbeafe] text-[#1d4ed8] flex items-center justify-center">
                <HardDriveDownload className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#111622]">
                Cadangan &amp; Pemulihan Data
              </h3>
              <p className="text-xs text-[#526074] leading-relaxed">
                Simpan arsip lengkap akademik sebagai file `.json` untuk dicadangkan ke Google Drive
                institusi, atau pulihkan kembali kapan saja.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#111622] text-white text-xs font-medium hover:bg-[#232b3d] whitespace-nowrap"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                Unduh Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#dce8f8] text-xs font-medium text-[#111622] hover:bg-[#f5f9ff] whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Pulihkan JSON
              </button>
            </div>
          </div>
        )}
      </div>

      {/* External Campus Cloud Portals */}
      <div className="bg-white rounded-3xl border border-[#e3ecf9] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-4.5 h-4.5 text-[#2f609d]" />
          <h2 className="font-display text-base font-semibold text-[#111622]">
            Tautan Layanan Eksternal Kampus
          </h2>
        </div>

        <div className={`grid grid-cols-1 ${activeRole === 'admin' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
          {[
            {
              title: 'Jurnal Ilmiah OJS',
              desc: 'Repositori publikasi & referensi artikel syarat yudisium.',
              href: 'https://ojs2.pnb.ac.id',
              label: 'ojs2.pnb.ac.id',
              roles: ['mahasiswa', 'dosen', 'admin'],
            },
            {
              title: 'Impor ke Google Calendar',
              desc: 'Buka Google Calendar lalu unggah file .ics jadwal kuliah Anda.',
              href: 'https://calendar.google.com/calendar/u/0/r/settings/export',
              label: 'Buka Calendar',
              roles: ['mahasiswa', 'dosen', 'admin'],
            },
            {
              title: 'PDDikti / Neo Feeder',
              desc: 'Portal nasional pelaporan data mahasiswa, AKM, dan nilai.',
              href: 'https://pddikti.kemdiktisaintek.go.id',
              label: 'Buka PDDikti',
              roles: ['admin'],
            },
          ]
            .filter((ext) => ext.roles.includes(activeRole))
            .map((ext) => (
              <a
                key={ext.title}
                href={ext.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl bg-[#f8fbff] border border-[#e6eef9] hover:border-[#b9d0ef] p-5 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-1">
                  <p className="font-display text-sm font-semibold text-[#111622]">{ext.title}</p>
                  <p className="text-xs text-[#64748b] leading-relaxed">{ext.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2f609d]">
                  {ext.label}
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
        </div>
      </div>
    </div>
  );
}
