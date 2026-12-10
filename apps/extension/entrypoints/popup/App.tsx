import { useState } from 'react';

type Extracted = { url: string; title: string; text: string };

export default function App() {
  const [result, setResult] = useState<Extracted | null>(null);
  const [error, setError] = useState('');

  async function handleExtract() {
    setError('');
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('Tab tidak ditemukan');

      await browser.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['/content-scripts/extract.js'],
      });

      const data = await browser.tabs.sendMessage(tab.id, { type: 'EXTRACT' });
      if (!data) throw new Error('Tidak ada balasan dari halaman');
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal mengekstrak halaman');
    }
  }

  const wordCount = result ? result.text.trim().split(/\s+/).length : 0;

  return (
    <div style={{ width: 280, padding: 16, fontFamily: 'sans-serif' }}>
      <h3>Re:Learn</h3>
      <button onClick={handleExtract}>Add to library</button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {result && (
        <div>
          <p><b>{result.title}</b></p>
          <p>{wordCount} kata</p>
        </div>
      )}
    </div>
  );
}