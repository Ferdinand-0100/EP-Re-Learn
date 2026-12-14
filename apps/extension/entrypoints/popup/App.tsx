import { useEffect, useState } from 'react';
import { MIN_CONTENT_WORDS } from '@relearn/shared';
import { addPage, getPageError, lookupPage, API_BASE, ApiError, type LookupResult } from '@/lib/api';
import { getAccessToken, getSession, signIn, signOut } from '@/lib/auth';
import './App.css';

type View = 'loading' | 'login' | 'ready';
type Action = 'idle' | 'working' | 'error';
type Existing = Extract<LookupResult, { saved: true }>;

const STATUS_LABEL: Record<string, string> = {
  pending: '⏳ Menunggu diproses',
  extracting: '🔍 Membaca halaman…',
  generating: '✨ Sedang membuat kuis…',
  ready: '✅ Kuis siap dikerjakan',
  failed: '❌ Gagal membuat kuis',
};

// hanya halaman web biasa; situs Re:Learn sendiri dan halaman hasil pencarian ditolak
const SEARCH_HOSTS = /^(?:[a-z0-9-]+\.)*(?:google|bing|duckduckgo|ecosia|brave|yahoo|yandex|baidu)\.[a-z.]+$/i;

const isSavable = (url?: string): url is string =>
  !!url &&
  /^https?:\/\//i.test(url) &&
  !url.startsWith(API_BASE) &&
  !(new URL(url).hostname.match(SEARCH_HOSTS) && /\/search|\/webhp/i.test(new URL(url).pathname));

function openPage(path: string) {
  browser.tabs.create({ url: `${API_BASE}${path}` });
}

export default function App() {
  const [view, setView] = useState<View>('loading');
  const [action, setAction] = useState<Action>('idle');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [tabUrl, setTabUrl] = useState<string | undefined>();
  const [existing, setExisting] = useState<Existing | null>(null);
  const [failReason, setFailReason] = useState('');
  const [lookupError, setLookupError] = useState(false);

  // cek apakah halaman aktif sudah ada di library
  async function checkCurrentPage(token: string) {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    const url = tab?.url;
    setTabUrl(url);
    setLookupError(false);
    if (!isSavable(url)) return;
    try {
      const result = await lookupPage(token, url);
      setExisting(result.saved ? result : null);
    } catch (e) {
      // 401 → sesi habis; selain itu jangan anggap halaman belum tersimpan,
      // cukup tandai gagal memeriksa supaya pengguna tahu statusnya belum pasti
      if (e instanceof ApiError && e.status === 401) {
        setView('login');
      } else {
        setLookupError(true);
      }
    }
  }

  async function enter() {
    const token = await getAccessToken();
    if (!token) return setView('login');
    setUserEmail((await getSession())?.email ?? '');
    setView('ready');
    await checkCurrentPage(token);
  }

  useEffect(() => {
    enter().catch(() => setView('login'));
  }, []);

  // selama kuis dibuat, cek status tiap 3 detik
  useEffect(() => {
    if (!existing || !tabUrl) return;
    if (existing.status !== 'pending' && existing.status !== 'extracting' && existing.status !== 'generating') return;
    const timer = setInterval(async () => {
      const token = await getAccessToken();
      if (!token) return;
      const result = await lookupPage(token, tabUrl).catch(() => null);
      if (result?.saved) setExisting(result);
    }, 3000);
    return () => clearInterval(timer);
  }, [existing, tabUrl]);

  // kalau gagal, ambil alasannya dari server supaya bisa ditampilkan
  useEffect(() => {
    setFailReason('');
    if (existing?.status !== 'failed') return;
    getAccessToken()
      .then((token) => (token ? getPageError(token, existing.id) : null))
      .then((reason) => setFailReason(reason ?? ''))
      .catch(() => {});
  }, [existing]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAction('working');
    setMessage('');
    try {
      await signIn(email.trim(), password);
      setPassword('');
      setAction('idle');
      await enter();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Gagal masuk');
      setAction('error');
    }
  }

  async function handleLogout() {
    await signOut();
    setExisting(null);
    setMessage('');
    setAction('idle');
    setView('login');
  }

  async function handleAdd() {
    setAction('working');
    setMessage('');
    try {
      const token = await getAccessToken();
      if (!token) return setView('login');

      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('Tab tidak ditemukan');

      await browser.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['/content-scripts/extract.js'],
      });
      const data = await browser.tabs.sendMessage(tab.id, { type: 'EXTRACT' });
      if (!data) throw new Error('Tidak ada balasan dari halaman');

      // teks terlalu pendek → kirim tanpa teks, server mencoba mengambil sendiri
      const words = data.text.trim().split(/\s+/).filter(Boolean).length;
      const result = await addPage(token, {
        url: data.url,
        title: data.title,
        excerpt: data.excerpt,
        siteName: data.siteName,
        lang: data.lang,
        text: words >= MIN_CONTENT_WORDS ? data.text : undefined,
      });

      setExisting({ saved: true, id: result.id, status: result.status });
      setAction('idle');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await signOut();
        setView('login');
        setMessage('Sesi habis, silakan masuk lagi.');
      } else {
        setMessage(err instanceof Error ? err.message : 'Terjadi kesalahan');
      }
      setAction('error');
    }
  }

  return (
    <div className="popup">
      <header className="header">
        <span className="logo">🐱 Re:Learn</span>
        {view === 'ready' && (
          <button className="link" onClick={handleLogout}>Keluar</button>
        )}
      </header>

      {view === 'loading' && <p className="muted">Memuat…</p>}

      {view === 'login' && (
        <form onSubmit={handleLogin} className="stack">
          <p className="muted">Masuk dengan akun Re:Learn kamu.</p>
          <input type="email" placeholder="Email" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn" type="submit" disabled={action === 'working'}>
            {action === 'working' ? 'Masuk…' : 'Masuk'}
          </button>
          {message && <p className="error">{message}</p>}
          <p className="muted small" style={{ textAlign: 'center' }}>
            Belum punya akun?{' '}
            <button type="button" className="link" onClick={() => openPage('/signup')}>
              Daftar di sini
            </button>
          </p>
        </form>
      )}

      {view === 'ready' && (
        <div className="stack">
          <p className="muted small">Masuk sebagai {userEmail}</p>

          {!isSavable(tabUrl) ? (
            <p className="error">Halaman ini tidak bisa disimpan. Buka artikel di situs web biasa.</p>
          ) : existing ? (
            <div className="card">
              <p className="status">{STATUS_LABEL[existing.status] ?? existing.status}</p>
              <p className="muted small">Halaman ini sudah ada di library kamu.</p>
              {existing.status === 'failed' && failReason && (
                <p className="error small">{failReason}</p>
              )}
              {existing.status === 'failed' ? (
                <button className="btn" onClick={handleAdd} disabled={action === 'working'}>
                  {action === 'working' ? 'Mencoba lagi…' : 'Coba lagi'}
                </button>
              ) : (
                <button className="btn" onClick={() => openPage(existing.status === 'ready' ? '/quiz' : '/collection')}>
                  {existing.status === 'ready' ? 'Kerjakan kuis' : 'Buka library'}
                </button>
              )}
            </div>
          ) : (
            <div className="stack">
              <button className="btn" onClick={handleAdd} disabled={action === 'working'}>
                {action === 'working' ? 'Menyimpan…' : 'Add to library'}
              </button>
              {lookupError && (
                <p className="error small">
                  Tidak bisa memeriksa status halaman ini. Kalau sudah pernah disimpan, tombol di atas tetap aman dipakai.
                </p>
              )}
            </div>
          )}

          {action === 'error' && message && <p className="error">❌ {message}</p>}
        </div>
      )}
    </div>
  );
}