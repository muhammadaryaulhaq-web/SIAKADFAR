export type UserRole = 'mahasiswa' | 'dosen' | 'admin';

export type AnnouncementCategory = 'KRS' | 'Jadwal' | 'Keuangan' | 'PMB' | 'Yudisium' | 'Umum';

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  summary: string;
  dateLabel: string;
  authorName: string;
}

export interface StudentProfile {
  nim: string;
  nama: string;
  email: string;
  phone: string;
  prodi: string;
  fakultas: string;
  angkatan: string;
  semester: number;
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  dosenWali: string;
  avatarUrl: string;
  statusAktif: 'Aktif' | 'Cuti' | 'Lulus';
}

export interface CourseOffering {
  id: string;
  kode: string;
  nama: string;
  sks: number;
  semester: number;
  kelas: 'A' | 'B' | 'C';
  dosen: string;
  hari: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat';
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
  gedung: string;
  kuota: number;
  terisi: number;
  utsTanggal: string;
  uasTanggal: string;
  prodi: string;
}

export interface GradeRecord {
  id: string;
  kode: string;
  nama: string;
  sks: number;
  semester: number;
  dosen: string;
  tugas: number;
  quiz: number;
  uts: number;
  uas: number;
  nilaiAkhir: number;
  huruf: 'A' | 'AB' | 'B' | 'BC' | 'C' | 'D' | 'E';
  bobot: number;
}

export interface AttendanceSummary {
  courseId: string;
  kode: string;
  nama: string;
  kelas: string;
  hadir: number;
  izin: number;
  sakit: number;
  alfa: number;
  totalPertemuan: number;
}

export interface ClassStudentRow {
  nim: string;
  nama: string;
  prodi: string;
  tugas: number;
  quiz: number;
  uts: number;
  uas: number;
  attendanceStatus: 'Hadir' | 'Izin' | 'Sakit' | 'Alfa';
}

export interface Invoice {
  id: string;
  nomor: string;
  judul: string;
  semesterLabel: string;
  nominal: number;
  jatuhTempo: string;
  status: 'Lunas' | 'Belum Lunas' | 'Menunggu Verifikasi';
  vaNumber: string;
  bank: string;
  paidAt?: string;
}

export interface AdvisingMessage {
  id: string;
  studentNim: string;
  senderRole: 'mahasiswa' | 'dosen';
  senderName: string;
  body: string;
  timestampLabel: string;
}

export interface AdviseeStudent {
  nim: string;
  nama: string;
  prodi: string;
  semester: number;
  ipk: number;
  sksTempuh: number;
  sksDiambil: number;
  krsStatus: 'Draft' | 'Diajukan' | 'Disetujui' | 'Ditolak';
  catatanWali: string;
}

export interface QuestionnaireEntry {
  id: string;
  courseKode: string;
  courseNama: string;
  dosenNama: string;
  penguasaanMateri: number;
  kejelasan: number;
  kedisiplinan: number;
  komunikasi: number;
  komentar: string;
  submittedAt: string;
}

export interface ThesisProposal {
  id: string;
  studentNim: string;
  studentName: string;
  jenis: 'Skripsi' | 'KP' | 'Magang';
  judul: string;
  abstrak: string;
  dosenPembimbing: string;
  proposalFile: string;
  status: 'Diajukan' | 'Revisi' | 'Disetujui';
  catatan: string;
  updatedLabel: string;
}

export interface GraduationChecklistItem {
  id: string;
  label: string;
  detail: string;
  met: boolean;
}

export interface LecturerDirectoryItem {
  id: string;
  nidn: string;
  nama: string;
  gelar: string;
  jabatan: string;
  prodi: string;
  email: string;
  photoUrl: string;
  keahlian: string;
}

export interface MasterStudent {
  id: string;
  nim: string;
  nama: string;
  prodi: string;
  angkatan: string;
  ipk: number;
  status: 'Aktif' | 'Cuti' | 'Lulus';
}

export interface MasterProdi {
  id: string;
  kode: string;
  nama: string;
  jenjang: 'D3' | 'S1' | 'S2';
  fakultas: string;
  akreditasi: string;
  sppPerSemester: number;
  biayaPerSks: number;
}

export interface MasterRoom {
  id: string;
  kode: string;
  nama: string;
  gedung: string;
  kapasitas: number;
  tipe: 'Kelas Teori' | 'Lab Komputer' | 'Auditorium';
}

export interface PmbApplication {
  id: string;
  registrationCode: string;
  namaLengkap: string;
  email: string;
  phone: string;
  asalSekolah: string;
  programStudi: string;
  jalur: 'Reguler' | 'Prestasi' | 'Beasiswa KIP' | 'Karyawan / RPL';
  nilaiRapor: number;
  vaNumber: string;
  berkasComplete: boolean;
  formulirLunas: boolean;
  status: 'Menunggu Berkas' | 'Verifikasi Berkas' | 'Lulus Seleksi' | 'Cadangan' | 'Tidak Lulus';
  createdLabel: string;
}

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  identifier: string;
  active: boolean;
}

export interface SiakadWorkspaceState {
  studentProfile: StudentProfile;
  selectedKrsIds: string[];
  krsStatus: 'Draft' | 'Diajukan' | 'Disetujui' | 'Ditolak';
  krsNote: string;
  grades: GradeRecord[];
  attendance: AttendanceSummary[];
  classRoster: ClassStudentRow[];
  invoices: Invoice[];
  advisingMessages: AdvisingMessage[];
  advisees: AdviseeStudent[];
  questionnaires: QuestionnaireEntry[];
  proposals: ThesisProposal[];
  yudisiumRegistered: boolean;
  yudisiumPeriod: string;
  ojsArticleLink: string;
  announcements: Announcement[];
  courseOfferings: CourseOffering[];
  masterStudents: MasterStudent[];
  lecturers: LecturerDirectoryItem[];
  prodis: MasterProdi[];
  rooms: MasterRoom[];
  pmbApplications: PmbApplication[];
  portalUsers: PortalUser[];
}

export function computeLetterGrade(score: number): { huruf: GradeRecord['huruf']; bobot: number } {
  if (score >= 85) return { huruf: 'A', bobot: 4.0 };
  if (score >= 80) return { huruf: 'AB', bobot: 3.5 };
  if (score >= 75) return { huruf: 'B', bobot: 3.0 };
  if (score >= 70) return { huruf: 'BC', bobot: 2.5 };
  if (score >= 60) return { huruf: 'C', bobot: 2.0 };
  if (score >= 50) return { huruf: 'D', bobot: 1.0 };
  return { huruf: 'E', bobot: 0.0 };
}

export function computeNumericScore(tugas: number, quiz: number, uts: number, uas: number): number {
  return Math.round((tugas * 0.25 + quiz * 0.15 + uts * 0.25 + uas * 0.35) * 10) / 10;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
