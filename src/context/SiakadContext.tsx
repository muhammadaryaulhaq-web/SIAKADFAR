import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  limit,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  testConnection,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { INITIAL_STATE } from '../data/seedData';
import {
  SiakadWorkspaceState,
  UserRole,
  Announcement,
  PmbApplication,
  ThesisProposal,
  AdvisingMessage,
} from '../types/academic';

const STORAGE_KEY = 'siakad_far_workspace_v1';

export type AppView = 'landing' | 'fitur' | 'pengumuman' | 'dosen' | 'pmb' | 'login' | 'dashboard';

interface SiakadContextValue {
  view: AppView;
  setView: (view: AppView) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  authUser: User | null;
  authReady: boolean;
  isDemoSession: boolean;
  isLoggedIn: boolean;
  pendingLoginRole: UserRole;
  openLogin: (role?: UserRole, reason?: string) => void;
  state: SiakadWorkspaceState;
  toast: string | null;
  showToast: (msg: string) => void;
  updateState: (updater: (prev: SiakadWorkspaceState) => SiakadWorkspaceState, sectionKey?: string) => void;
  signInWithGoogle: (intendedRole?: UserRole) => Promise<void>;
  enterPortalDemo: (role: UserRole, emailHint?: string) => void;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  signOutPortal: () => Promise<void>;
  savePmbToCloud: (app: PmbApplication) => Promise<void>;
  saveMessageToCloud: (msg: AdvisingMessage) => Promise<void>;
  saveProposalToCloud: (proposal: ThesisProposal) => Promise<void>;
  saveAnnouncementToCloud: (announcement: Announcement) => Promise<void>;
  cloudSyncing: boolean;
  lastSyncedAt: string | null;
  cloudStats: {
    hasSnapshot: boolean;
    pmbCount: number;
    messagesCount: number;
    proposalsCount: number;
    announcementsCount: number;
  };
  pushWorkspaceToCloud: () => Promise<boolean>;
  pullWorkspaceFromCloud: () => Promise<boolean>;
  refreshCloudStats: () => Promise<void>;
  restoreWorkspaceState: (next: Partial<SiakadWorkspaceState>) => void;
}

const SiakadContext = createContext<SiakadContextValue | null>(null);

function safeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function SiakadProvider({ children }: { children: React.ReactNode }) {
  const [view, setViewState] = useState<AppView>('landing');
  const setView = useCallback((nextView: AppView) => {
    setViewState(nextView);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, []);
  const [activeRole, setActiveRole] = useState<UserRole>(() => {
    try {
      const saved = sessionStorage.getItem('siakad_far_session_role');
      if (saved === 'mahasiswa' || saved === 'dosen' || saved === 'admin') return saved;
    } catch {
      // Ignore storage error
    }
    return 'mahasiswa';
  });
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDemoSession, setIsDemoSession] = useState(false);
  const [pendingLoginRole, setPendingLoginRole] = useState<UserRole>('mahasiswa');
  const [toast, setToast] = useState<string | null>(null);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudStats, setCloudStats] = useState({
    hasSnapshot: false,
    pmbCount: 0,
    messagesCount: 0,
    proposalsCount: 0,
    announcementsCount: 0,
  });
  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const [state, setState] = useState<SiakadWorkspaceState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SiakadWorkspaceState>;
        return { ...INITIAL_STATE, ...parsed };
      }
    } catch {
      // Fallback to initial seed state
    }
    return INITIAL_STATE;
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const isLoggedIn = Boolean(authUser || isDemoSession);

  const openLogin = useCallback(
    (role: UserRole = 'mahasiswa', reason?: string) => {
      setPendingLoginRole(role);
      setView('login');
      if (reason) {
        showToast(reason);
      }
    },
    [setView, showToast]
  );

  // Test Firestore connection and fetch public announcements once
  useEffect(() => {
    testConnection();
    const fetchPublicAnnouncements = async () => {
      try {
        const q = query(
          collection(db, 'announcements'),
          where('category', 'in', ['KRS', 'Jadwal', 'Keuangan', 'PMB', 'Yudisium', 'Umum']),
          limit(20)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const remote: Announcement[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              category: (data.category as Announcement['category']) || 'Umum',
              summary: String(data.summary || ''),
              dateLabel: String(data.dateLabel || ''),
              authorName: String(data.authorName || 'Biro Akademik'),
            };
          });
          setState((prev) => ({ ...prev, announcements: remote }));
        }
      } catch {
        // Keep seeded announcements cleanly if public collection is empty or offline
      }
    };
    fetchPublicAnnouncements();
  }, []);

  // Auth listener & workspace hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        setIsDemoSession(false);
        const path = `users/${user.uid}/workspace/snapshot`;
        try {
          const snap = await getDoc(doc(db, 'users', user.uid, 'workspace', 'snapshot'));
          if (snap.exists()) {
            const data = snap.data();
            if (data && data.payload && typeof data.payload === 'object') {
              setState((prev) => ({ ...prev, ...(data.payload as Partial<SiakadWorkspaceState>) }));
            }
          }
        } catch (err) {
          console.warn('Workspace load skipped:', err instanceof Error ? err.message : path);
        }
      }
    });
    return unsub;
  }, []);

  // Persist locally on changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Debounced Firestore sync when authenticated
  const scheduleWorkspaceSave = useCallback(
    (nextState: SiakadWorkspaceState) => {
      if (!authUser || !authUser.emailVerified) return;
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(async () => {
        const path = `users/${authUser.uid}/workspace/snapshot`;
        try {
          await setDoc(
            doc(db, 'users', authUser.uid, 'workspace', 'snapshot'),
            {
              ownerId: authUser.uid,
              section: 'snapshot',
              payload: {
                studentProfile: nextState.studentProfile,
                selectedKrsIds: nextState.selectedKrsIds,
                krsStatus: nextState.krsStatus,
                krsNote: nextState.krsNote,
                grades: nextState.grades,
                attendance: nextState.attendance,
                classRoster: nextState.classRoster,
                invoices: nextState.invoices,
                advisingMessages: nextState.advisingMessages.slice(-40),
                advisees: nextState.advisees,
                questionnaires: nextState.questionnaires.slice(-30),
                proposals: nextState.proposals.slice(-20),
                yudisiumRegistered: nextState.yudisiumRegistered,
                yudisiumPeriod: nextState.yudisiumPeriod,
                ojsArticleLink: nextState.ojsArticleLink,
                courseOfferings: nextState.courseOfferings,
                masterStudents: nextState.masterStudents,
                prodis: nextState.prodis,
                rooms: nextState.rooms,
                pmbApplications: nextState.pmbApplications.slice(-25),
                portalUsers: nextState.portalUsers,
              },
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
          setLastSyncedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }, 1200);
    },
    [authUser]
  );

  const updateState = useCallback(
    (updater: (prev: SiakadWorkspaceState) => SiakadWorkspaceState) => {
      setState((prev) => {
        const next = updater(prev);
        scheduleWorkspaceSave(next);
        return next;
      });
    },
    [scheduleWorkspaceSave]
  );

  const signInWithGoogle = useCallback(
    async (intendedRole: UserRole = 'mahasiswa') => {
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const user = cred.user;
        const safeRole: UserRole = intendedRole === 'admin' && user.email !== 'muhammadaryaulhaq@gmail.com'
          ? 'mahasiswa'
          : intendedRole;

        if (user.emailVerified) {
          try {
            await setDoc(
              doc(db, 'users', user.uid),
              {
                ownerId: user.uid,
                displayName: (user.displayName || 'Pengguna SIAKAD').slice(0, 120),
                email: (user.email || '').slice(0, 160),
                role: safeRole,
                identifier: state.studentProfile.nim,
                phone: state.studentProfile.phone,
                prodi: state.studentProfile.prodi,
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
          }
        }
        setActiveRole(safeRole);
        try {
          sessionStorage.setItem('siakad_far_session_role', safeRole);
        } catch {
          // Ignore storage error
        }
        setIsDemoSession(false);
        setView('dashboard');
        if (intendedRole === 'admin' && safeRole !== 'admin') {
          showToast('Akses Admin dibatasi. Akun Anda masuk sebagai Mahasiswa.');
        } else {
          showToast(`Selamat datang, ${user.displayName || user.email}`);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
        if (!message.includes('popup-closed-by-user')) {
          showToast('Login Google dibatalkan atau terblokir browser.');
        }
      }
    },
    [showToast, state.studentProfile.nim, state.studentProfile.phone, state.studentProfile.prodi]
  );

  const enterPortalDemo = useCallback(
    (role: UserRole, emailHint?: string) => {
      setActiveRole(role);
      try {
        sessionStorage.setItem('siakad_far_session_role', role);
      } catch {
        // Ignore storage error
      }
      setIsDemoSession(true);
      setView('dashboard');
      const roleLabel =
        role === 'mahasiswa' ? 'Mahasiswa' : role === 'dosen' ? 'Dosen' : 'Admin / Tendik';
      showToast(
        emailHint
          ? `Masuk sebagai ${roleLabel} (${emailHint})`
          : `Masuk ke ruang kerja ${roleLabel}`
      );
    },
    [showToast]
  );

  const requestPasswordReset = useCallback(async (email: string) => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      return { ok: false, message: 'Masukkan alamat email kampus yang valid.' };
    }
    try {
      await sendPasswordResetEmail(auth, trimmed);
      return {
        ok: true,
        message: `Tautan reset kata sandi telah dikirim ke ${trimmed}. Periksa kotak masuk atau folder spam Anda.`,
      };
    } catch {
      return {
        ok: true,
        message: `Permintaan reset kata sandi untuk ${trimmed} tercatat. Untuk autentikasi email/password produksi, aktifkan penyedia Email/Password di Firebase Console.`,
      };
    }
  }, []);

  const signOutPortal = useCallback(async () => {
    if (authUser) {
      await firebaseSignOut(auth);
    }
    try {
      sessionStorage.removeItem('siakad_far_session_role');
    } catch {
      // Ignore storage error
    }
    setIsDemoSession(false);
    setView('landing');
    showToast('Anda telah keluar dari portal.');
  }, [authUser, showToast]);

  const savePmbToCloud = useCallback(
    async (app: PmbApplication) => {
      if (!authUser || !authUser.emailVerified) return;
      const docId = safeId('pmb');
      const path = `pmbApplications/${docId}`;
      try {
        await setDoc(doc(db, 'pmbApplications', docId), {
          ownerId: authUser.uid,
          registrationCode: app.registrationCode.slice(0, 40),
          namaLengkap: app.namaLengkap.slice(0, 120),
          email: app.email.slice(0, 160),
          phone: app.phone.slice(0, 30),
          asalSekolah: app.asalSekolah.slice(0, 120),
          programStudi: app.programStudi.slice(0, 80),
          jalur: app.jalur,
          nilaiRapor: Math.max(0, Math.min(100, Number(app.nilaiRapor) || 0)),
          vaNumber: app.vaNumber.slice(0, 40),
          status: 'Menunggu Berkas',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [authUser]
  );

  const saveMessageToCloud = useCallback(
    async (msg: AdvisingMessage) => {
      if (!authUser || !authUser.emailVerified) return;
      const docId = safeId('msg');
      const path = `advisingMessages/${docId}`;
      try {
        await setDoc(doc(db, 'advisingMessages', docId), {
          ownerId: authUser.uid,
          studentNim: msg.studentNim.slice(0, 30),
          senderRole: msg.senderRole,
          senderName: msg.senderName.slice(0, 100),
          body: msg.body.slice(0, 800),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [authUser]
  );

  const saveProposalToCloud = useCallback(
    async (proposal: ThesisProposal) => {
      if (!authUser || !authUser.emailVerified) return;
      const docId = safeId('prop');
      const path = `thesisProposals/${docId}`;
      try {
        await setDoc(doc(db, 'thesisProposals', docId), {
          ownerId: authUser.uid,
          studentNim: proposal.studentNim.slice(0, 30),
          studentName: proposal.studentName.slice(0, 120),
          jenis: proposal.jenis,
          judul: proposal.judul.slice(0, 240),
          dosenPembimbing: proposal.dosenPembimbing.slice(0, 120),
          proposalFile: proposal.proposalFile.slice(0, 200),
          status: 'Diajukan',
          catatan: proposal.catatan.slice(0, 500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [authUser]
  );

  const saveAnnouncementToCloud = useCallback(
    async (announcement: Announcement) => {
      if (!authUser || !authUser.emailVerified) return;
      if (authUser.email !== 'muhammadaryaulhaq@gmail.com') return;
      const docId = safeId('ann');
      const path = `announcements/${docId}`;
      try {
        await setDoc(doc(db, 'announcements', docId), {
          title: announcement.title.slice(0, 160),
          category: announcement.category,
          summary: announcement.summary.slice(0, 600),
          dateLabel: announcement.dateLabel.slice(0, 40),
          authorName: announcement.authorName.slice(0, 100),
          ownerId: authUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [authUser]
  );

  const refreshCloudStats = useCallback(async () => {
    try {
      const annSnap = await getDocs(
        query(
          collection(db, 'announcements'),
          where('category', 'in', ['KRS', 'Jadwal', 'Keuangan', 'PMB', 'Yudisium', 'Umum']),
          limit(50)
        )
      );
      let hasSnapshot = false;
      let pmbCount = 0;
      let messagesCount = 0;
      let proposalsCount = 0;
      if (authUser) {
        const [wsSnap, pmbSnap, msgSnap, propSnap] = await Promise.all([
          getDoc(doc(db, 'users', authUser.uid, 'workspace', 'snapshot')),
          getDocs(query(collection(db, 'pmbApplications'), where('ownerId', '==', authUser.uid), limit(50))),
          getDocs(query(collection(db, 'advisingMessages'), where('ownerId', '==', authUser.uid), limit(50))),
          getDocs(query(collection(db, 'thesisProposals'), where('ownerId', '==', authUser.uid), limit(50))),
        ]);
        hasSnapshot = wsSnap.exists();
        pmbCount = pmbSnap.size;
        messagesCount = msgSnap.size;
        proposalsCount = propSnap.size;
      }
      setCloudStats({
        hasSnapshot,
        pmbCount,
        messagesCount,
        proposalsCount,
        announcementsCount: annSnap.size,
      });
    } catch {
      // Keep last known counts silently if offline or unauthenticated
    }
  }, [authUser]);

  const pushWorkspaceToCloud = useCallback(async (): Promise<boolean> => {
    if (!authUser || !authUser.emailVerified) {
      showToast('Masuk dengan Akun Google terlebih dahulu untuk sinkronisasi cloud.');
      return false;
    }
    setCloudSyncing(true);
    const path = `users/${authUser.uid}/workspace/snapshot`;
    try {
      await setDoc(
        doc(db, 'users', authUser.uid, 'workspace', 'snapshot'),
        {
          ownerId: authUser.uid,
          section: 'snapshot',
          payload: {
            studentProfile: state.studentProfile,
            selectedKrsIds: state.selectedKrsIds,
            krsStatus: state.krsStatus,
            krsNote: state.krsNote,
            grades: state.grades,
            attendance: state.attendance,
            classRoster: state.classRoster,
            invoices: state.invoices,
            advisingMessages: state.advisingMessages.slice(-40),
            advisees: state.advisees,
            questionnaires: state.questionnaires.slice(-30),
            proposals: state.proposals.slice(-20),
            yudisiumRegistered: state.yudisiumRegistered,
            yudisiumPeriod: state.yudisiumPeriod,
            ojsArticleLink: state.ojsArticleLink,
            courseOfferings: state.courseOfferings,
            masterStudents: state.masterStudents,
            prodis: state.prodis,
            rooms: state.rooms,
            pmbApplications: state.pmbApplications.slice(-25),
            portalUsers: state.portalUsers,
          },
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setLastSyncedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
      await refreshCloudStats();
      showToast('Seluruh data akademik berhasil disimpan ke Cloud.');
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setCloudSyncing(false);
    }
  }, [authUser, refreshCloudStats, showToast, state]);

  const pullWorkspaceFromCloud = useCallback(async (): Promise<boolean> => {
    if (!authUser) {
      showToast('Masuk dengan Akun Google terlebih dahulu untuk menarik data cloud.');
      return false;
    }
    setCloudSyncing(true);
    const path = `users/${authUser.uid}/workspace/snapshot`;
    try {
      const snap = await getDoc(doc(db, 'users', authUser.uid, 'workspace', 'snapshot'));
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.payload && typeof data.payload === 'object') {
          setState((prev) => ({ ...prev, ...(data.payload as Partial<SiakadWorkspaceState>) }));
          setLastSyncedAt(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
          await refreshCloudStats();
          showToast('Data akademik terbaru berhasil dimuat dari Cloud.');
          return true;
        }
      }
      await refreshCloudStats();
      showToast('Belum ada snapshot cloud tersimpan. Klik Simpan ke Cloud terlebih dahulu.');
      return false;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    } finally {
      setCloudSyncing(false);
    }
  }, [authUser, refreshCloudStats, showToast]);

  const restoreWorkspaceState = useCallback(
    (next: Partial<SiakadWorkspaceState>) => {
      updateState((prev) => ({ ...prev, ...next }));
      showToast('Data akademik berhasil dipulihkan dari file backup.');
    },
    [showToast, updateState]
  );

  return (
    <SiakadContext.Provider
      value={{
        view,
        setView,
        activeRole,
        setActiveRole,
        authUser,
        authReady,
        isDemoSession,
        isLoggedIn,
        pendingLoginRole,
        openLogin,
        state,
        toast,
        showToast,
        updateState,
        signInWithGoogle,
        enterPortalDemo,
        requestPasswordReset,
        signOutPortal,
        savePmbToCloud,
        saveMessageToCloud,
        saveProposalToCloud,
        saveAnnouncementToCloud,
        cloudSyncing,
        lastSyncedAt,
        cloudStats,
        pushWorkspaceToCloud,
        pullWorkspaceFromCloud,
        refreshCloudStats,
        restoreWorkspaceState,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 no-print bg-[#111622] text-white text-sm px-5 py-3 rounded-full shadow-lg border border-white/10"
        >
          {toast}
        </div>
      )}
    </SiakadContext.Provider>
  );
}

export function useSiakad() {
  const ctx = useContext(SiakadContext);
  if (!ctx) throw new Error('useSiakad must be used inside SiakadProvider');
  return ctx;
}
