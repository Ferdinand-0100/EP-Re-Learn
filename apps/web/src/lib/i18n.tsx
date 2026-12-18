"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export type Lang = "en" | "id";

const STORAGE_KEY = "relearn-lang";

// ---------------------------------------------------------------------------
// Translations
// ---------------------------------------------------------------------------

const t = {
  // Navbar
  navHome: { en: "Home", id: "Beranda" },
  navQuiz: { en: "Quiz", id: "Kuis" },
  navCollection: { en: "Collection", id: "Koleksi" },
  navLogIn: { en: "Log In", id: "Masuk" },

  // Landing page
  heroHeading: {
    en: "Re:Learn helps you remember what you read online.",
    id: "Re:Learn adalah aplikasi yang membantu kamu belajar kembali dari website yang sudah pernah kamu baca.",
  },
  heroSub: {
    en: "Save any page, then turn it into an interactive quiz so the material actually sticks.",
    id: "Simpan halaman yang kamu baca, lalu ubah menjadi quiz interaktif agar materi lebih mudah diingat.",
  },
  heroCtaLoggedIn: { en: "Start Now", id: "Mulai" },
  heroCtaGuest: { en: "Get Started", id: "Mulai" },

  // Auth — login
  loginTitle: { en: "Let's Get Started", id: "Ayo Mulai" },
  loginButton: { en: "Log In", id: "Masuk" },
  loginNoAccount: { en: "Don't have an account?", id: "Belum punya akun?" },
  loginSignUp: { en: "Sign Up", id: "Daftar" },
  loginForgot: { en: "Forgot password?", id: "Lupa kata sandi?" },
  loginGoogleButton: { en: "Continue with Google", id: "Lanjutkan dengan Google" },
  loginOr: { en: "or", id: "atau" },

  // Auth — signup
  signupTitle: { en: "Create an Account", id: "Buat Akun" },
  signupButton: { en: "Sign Up", id: "Daftar" },
  signupHaveAccount: { en: "Already have an account?", id: "Sudah punya akun?" },
  signupLogIn: { en: "Log In", id: "Masuk" },
  signupGoogleButton: { en: "Sign up with Google", id: "Daftar dengan Google" },
  signupVerifyTitle: { en: "Check your email", id: "Cek emailmu" },
  signupVerifyBody: {
    en: "We sent a confirmation link to your inbox. Click it to activate your account.",
    id: "Kami sudah mengirim tautan konfirmasi ke emailmu. Klik tautan itu untuk mengaktifkan akunmu.",
  },

  // Auth — forgot password
  forgotTitle: { en: "Forgot Password", id: "Lupa Kata Sandi" },
  forgotSub: {
    en: "Enter your email and we'll send you a reset link.",
    id: "Masukkan emailmu dan kami akan mengirim tautan untuk reset kata sandi.",
  },
  forgotButton: { en: "Send Reset Link", id: "Kirim Tautan Reset" },
  forgotBackToLogin: { en: "Back to Log In", id: "Kembali ke Masuk" },
  forgotSentTitle: { en: "Check your email", id: "Cek emailmu" },
  forgotSentBody: {
    en: "We sent a password-reset link to your inbox.",
    id: "Kami sudah mengirimkan tautan reset kata sandi ke emailmu.",
  },

  // Auth — reset password
  resetTitle: { en: "Set New Password", id: "Buat Kata Sandi Baru" },
  resetButton: { en: "Update Password", id: "Perbarui Kata Sandi" },
  resetSuccess: {
    en: "Password updated. Redirecting…",
    id: "Kata sandi diperbarui. Mengalihkan…",
  },

  // Collection
  collectionTitle: { en: "Collection", id: "Koleksi" },
  collectionDomainHeader: { en: "Domain", id: "Domain" },
  collectionAll: { en: "All", id: "Semua" },
  collectionPlaceholder: { en: "Paste a link here", id: "Tempel link di sini" },
  collectionAddLabel: { en: "New link", id: "Link baru" },
  collectionAddButton: { en: "Add Link", id: "Tambah Link" },
  collectionSaving: { en: "Saving…", id: "Menyimpan…" },
  collectionSearchPlaceholder: { en: "Search", id: "Cari" },
  collectionSearchLabel: { en: "Search links", id: "Cari link" },
  collectionDeleteButton: { en: "Delete", id: "Hapus" },
  collectionLoading: { en: "Loading…", id: "Memuat…" },
  collectionEmpty: {
    en: "No links saved yet. Add one above or use the browser extension.",
    id: "Belum ada link yang tersimpan. Simpan halaman lewat ekstensi atau tambah manual di atas.",
  },
  collectionNotFound: { en: "No matching links.", id: "Link yang dicari ga ketemu." },
  collectionErrFetch: {
    en: "Failed to load. Try refreshing or logging in again.",
    id: "Gagal mengambil data. Coba refresh atau login ulang.",
  },
  collectionErrInvalidUrl: { en: "That doesn't look like a valid link.", id: "Link-nya belum valid." },
  collectionErrDuplicate: { en: "That link is already in your library.", id: "Link itu udah ada." },
  collectionErrAlreadyReady: {
    en: "That page is already in your library and ready to quiz.",
    id: "Halaman itu sudah ada di koleksimu dan siap dikuis.",
  },
  collectionErrSave: { en: "Failed to save the link.", id: "Link gagal disimpan." },
  collectionErrDelete: { en: "Failed to delete the link.", id: "Link gagal dihapus." },

  // Status labels
  statusPending: { en: "Queued", id: "Menunggu" },
  statusExtracting: { en: "Reading page", id: "Membaca halaman" },
  statusGenerating: { en: "Making quiz", id: "Membuat quiz" },
  statusReady: { en: "Ready", id: "Siap" },
  statusScheduled: { en: "Review on", id: "Ulang tanggal" },
  statusFailed: { en: "Failed", id: "Gagal" },

  // Quiz
  quizStartHeading: {
    en: "Review the cards that are due today",
    id: "Ulang soal yang sudah waktunya untuk diulang",
  },
  quizStartButton: { en: "START REVIEW", id: "MULAI REVIEW" },
  quizLoading: { en: "LOADING…", id: "MEMUAT…" },
  quizNoItems: {
    en: "No cards due right now. Save a page and wait for it to show Ready in Collection.",
    id: "Belum ada soal yang perlu diulang sekarang. Simpan halaman lewat ekstensi, lalu tunggu statusnya Siap di Collection.",
  },
  quizAllCaughtUp: {
    en: "All caught up! Next review:",
    id: "Semua sudah diulang! Ulang berikutnya:",
  },
  quizErrLoad: {
    en: "Failed to load cards. Try refreshing or logging in again.",
    id: "Gagal mengambil soal. Coba refresh atau login ulang.",
  },
  quizTypePlaceholder: { en: "Type your answer", id: "Ketik jawabanmu" },
  quizTypeLabel: { en: "Answer", id: "Jawaban" },
  quizPrev: { en: "Previous", id: "Sebelumnya" },
  quizNext: { en: "Next", id: "Selanjutnya" },
  quizCorrect: { en: "Correct!", id: "Benar!" },
  quizWrong: { en: "Incorrect", id: "Salah" },
  quizCorrectAnswer: { en: "Correct answer:", id: "Jawaban benar:" },
  quizExplanation: { en: "Explanation", id: "Penjelasan" },
  quizContinue: { en: "Continue", id: "Lanjut" },
  quizScoreTitle: { en: "Your Score", id: "Skor Kamu" },
  quizStartAgain: { en: "Start Again", id: "Mulai Lagi" },
  quizReviewButton: { en: "Review Answers", id: "Lihat Pembahasan" },
  quizErrSave: {
    en: "Some results failed to save.",
    id: "Sebagian hasil gagal disimpan.",
  },
  quizReviewTitle: { en: "Review", id: "Pembahasan" },
  quizAllCorrect: { en: "All answers correct!", id: "Semua jawabanmu benar!" },
  quizWrongCount: {
    en: (wrong: number, total: number) => `${wrong} wrong out of ${total}`,
    id: (wrong: number, total: number) => `${wrong} salah dari ${total} soal`,
  },
  quizShowAll: { en: "Show all", id: "Tampilkan semua" },
  quizShowWrong: { en: "Only wrong", id: "Hanya yang salah" },
  quizBack: { en: "Back", id: "Kembali" },
  quizYourAnswer: { en: "Your answer:", id: "Jawabanmu:" },
  quizNoAnswer: { en: "(no answer)", id: "(kosong)" },
  quizNoneWrong: {
    en: "No wrong answers. Great work!",
    id: "Tidak ada jawaban yang salah. Kerja bagus!",
  },
  quizGoToCollection: { en: "Go to Collection", id: "Ke Koleksi" },

  // Settings
  settingsTitle: { en: "Profile Account", id: "Profil Akun" },
  settingsLogout: { en: "Log Out", id: "Keluar" },
  settingsUsername: { en: "Username", id: "Username" },
  settingsEmail: { en: "E-mail", id: "E-mail" },
  settingsPassword: { en: "Password", id: "Kata Sandi" },
  settingsAvatarAlt: { en: "Profile photo", id: "Foto profil" },
} satisfies Record<string, { en: string | ((...a: never[]) => string); id: string | ((...a: never[]) => string) }>;

export type TranslationKey = keyof typeof t;

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

type LangContextValue = {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Translate a key; for function-valued translations pass args after the key. */
  tx: <K extends TranslationKey>(
    key: K,
    ...args: (typeof t)[K][Lang] extends (...a: infer A) => string ? A : []
  ) => string;
};

const LangContext = createContext<LangContextValue>({
  lang: "en",
  setLang: () => {},
  tx: ((key: TranslationKey) => {
    const val = t[key]["en"];
    return typeof val === "function" ? "" : val;
  }) as LangContextValue["tx"],
});

export function LangProvider({ children }: { children: ReactNode }) {
  // Initialise from localStorage lazily — avoids a synchronous setState in an
  // effect and prevents the flash of the wrong language on first render.
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "id" ? "id" : "en";
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const tx = useCallback(
    <K extends TranslationKey>(key: K, ...args: unknown[]) => {
      const val = t[key][lang];
      return typeof val === "function" ? (val as (...a: unknown[]) => string)(...args) : (val as string);
    },
    [lang],
  ) as LangContextValue["tx"];

  return (
    <LangContext.Provider value={{ lang, setLang, tx }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
