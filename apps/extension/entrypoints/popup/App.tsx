import { useEffect, useState } from 'react';
import { MIN_CONTENT_WORDS } from '@relearn/shared';
import { addPage, ApiError } from '@/lib/api';

type Status = 'loading' | 'need-token' | 'ready' | 'working' | 'saved' | 'error';

export default function App() {
  const [status, setStatus] = useState<Status>('loading');
  const [token, setToken] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    browser.storage.local.get('token').then((stored) => {
      if (typeof stored.token === 'string' && stored.token) {
        setToken(stored.token);
        setStatus('ready');
      } else {
        setStatus('need-token');
      }
    });
  }, []);

  async function saveToken() {
    const value = tokenInput.trim();
    if (!value) return;
    await browser.storage.local.set({ token: value });
    setToken(value);
    setTokenInput('');
    setStatus('ready');
  }

  async function resetToken() {
    await browser.storage.local.remove('token');
    setToken('');
    setMessage('');
    setStatus('need-token');
  }

  async function handleAdd() {
    setStatus('working');
    setMessage('');
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('Tab tidak ditemukan');

      await browser.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['/content-scripts/extract.js'],
      });
      const data = await browser.tabs.sendMessage(tab.id, { type: 'EXTRACT' });
      if (!data) throw new Error('Tidak ada balasan dari halaman');

      const words = data.text.trim().split(/\s+/).filter(Boolean).length;
      await addPage(token, {
        url: data.url,
        title: data.title,
        excerpt: data.excerpt,
        siteName: data.siteName,
        lang: data.lang,
        text: words >= MIN_CONTENT_WORDS ? data.text : undefined,
      });

      setMessage(data.title);
      setStatus('saved');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setMessage('Token tidak valid. Salin ulang token dari halaman Settings.');
      } else {
        setMessage(e instanceof Error ? e.message : 'Terjadi kesalahan');
      }
      setStatus('error');
    }
  }

  return (
    <div style={{ width: 300, padding: 16, fontFamily: 'sans-serif' }}>
      <h3 style={{ marginTop: 0 }}>Re:Learn</h3>

      {status === 'loading' && <p>Memuat…</p>}

      {status === 'need-token' && (
        <>
          <p>Tempel token dari halaman Settings web app:</p>
          <input
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Token"
            style={{ width: '100%', boxSizing: 'border-box', marginBottom: 8 }}
          />
          <button onClick={saveToken}>Simpan token</button>
        </>
      )}

      {(status === 'ready' || status === 'working' || status === 'saved' || status === 'error') && (
        <>
          <button onClick={handleAdd} disabled={status === 'working'}>
            {status === 'working' ? 'Menyimpan…' : 'Add to library'}
          </button>

          {status === 'saved' && (
            <p style={{ color: 'green' }}>✅ Tersimpan: <b>{message}</b></p>
          )}
          {status === 'error' && <p style={{ color: 'red' }}>❌ {message}</p>}

          <p style={{ marginTop: 16 }}>
            <button onClick={resetToken} style={{ fontSize: 12 }}>Ganti token</button>
          </p>
        </>
      )}
    </div>
  );
}