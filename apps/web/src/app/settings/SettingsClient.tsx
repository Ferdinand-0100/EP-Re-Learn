"use client";

import { useState } from "react";
import Image from "next/image";

interface Props {
  email: string;
  username: string;
  avatarUrl: string | null;
}

const labelClass =
  "mb-[0.5cqh] ml-[2cqh] block text-[length:2.2cqh] font-bold leading-tight text-[#48403A]";

const fieldClass =
  "h-[6cqh] w-full cursor-default rounded-full bg-[#FFE0B8] px-[2.4cqh] text-[length:2.8cqh] font-bold text-[#736049] shadow-[0_2px_4px_rgba(0,0,0,0.15)] outline-none";

export default function SettingsClient({
  email,
  username,
  avatarUrl,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState(false);

  async function fetchToken(): Promise<string | null> {
    if (token) return token;
    try {
      const res = await fetch('/api/token');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setToken(data.token);
      return data.token as string;
    } catch {
      setTokenError(true);
      return null;
    }
  }

  async function handleReveal() {
    if (!revealed) await fetchToken();
    setRevealed((r) => !r);
  }

  async function handleCopy() {
    const t = await fetchToken();
    if (!t) return;
    await navigator.clipboard.writeText(t);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const placeholder = "••••••••" + "•".repeat(24) + "••••••••";
  const displayToken = revealed && token
    ? token
    : token
      ? token.slice(0, 8) + "•".repeat(24) + token.slice(-8)
      : placeholder;

  return (
    <div className="flex h-full">
      {/* ── Sidebar: foto + logout ───────────────────────── */}
      <aside className="flex w-[21cqw] shrink-0 flex-col items-center bg-[#FFDD98] pt-[9cqh]">
        <div className="size-[26cqh] overflow-hidden rounded-full border-[0.6cqh] border-white bg-[#FFE3BA] shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarUrl ?? "/Cat_1.png"}
            alt="Foto profil"
            className="size-full object-cover"
          />
        </div>

        <form action="/auth/logout" method="POST" className="mt-[3.5cqh]">
          <button
            type="submit"
            className="h-[5.4cqh] w-[24cqh] rounded-full bg-[#FFF09A] text-[length:2.4cqh] font-bold text-[#48403A] shadow-md transition hover:scale-105"
          >
            Log Out
          </button>
        </form>
      </aside>

      {/* ── Isi: info akun + token ───────────────────────── */}
      <div className="relative min-w-0 flex-1 overflow-hidden">
        {/* Kucing dekorasi (di belakang konten, terpotong rapi di tepi) */}
        <Image
          src="/Cat_2.png"
          alt=""
          width={818}
          height={750}
          unoptimized
          className="pointer-events-none absolute -bottom-[2cqh] right-[1cqh] z-0 h-auto w-[30cqh]"
        />

        <div className="relative z-10 flex h-full flex-col gap-[1.6cqh] overflow-y-auto overflow-x-hidden px-[5cqh] py-[3cqh]">
          <h1 className="text-[length:5.8cqh] font-extrabold leading-none text-[#C17A3E] drop-shadow-md">
            Profile Account
          </h1>

          <div>
            <label htmlFor="username" className={labelClass}>
              Username
            </label>
            <input
              id="username"
              value={username}
              readOnly
              tabIndex={-1}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              E-mail
            </label>
            <input
              id="email"
              value={email}
              readOnly
              tabIndex={-1}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <input
              id="password"
              type="password"
              value="**********"
              readOnly
              tabIndex={-1}
              className={fieldClass}
            />
          </div>

          {/* Token ekstensi */}
          <section className="mt-[1cqh] max-w-[78cqh] rounded-[2cqh] bg-[#FFE3BA] p-[1.8cqh] shadow-sm">
            <h2 className="text-[length:2.3cqh] font-extrabold leading-tight text-[#48403A]">
              Browser Extension Token
            </h2>
            <p className="mb-[1cqh] mt-[0.4cqh] text-[length:1.6cqh] leading-snug text-[#736049]">
              Copy token ini lalu tempel di popup ekstensi Re:Learn sekali saja.
              Jaga kerahasiaannya, token ini memberi akses ke akunmu.
            </p>

            <div className="flex items-center gap-[1.5cqh] rounded-[1.4cqh] bg-white px-[1.8cqh] py-[0.8cqh] shadow-inner">
              <code className="min-w-0 flex-1 break-all font-mono text-[length:1.4cqh] leading-snug text-[#48403A] select-all">
                {displayToken}
              </code>
              <button
                type="button"
                onClick={handleReveal}
                className="shrink-0 rounded-full px-[1.3cqh] py-[0.4cqh] text-[length:1.6cqh] font-bold text-[#C17A3E] hover:bg-[#FFE3BA]"
                aria-label={revealed ? "Sembunyikan token" : "Tampilkan token"}
              >
                {revealed ? "Hide" : "Show"}
              </button>
            </div>

            {tokenError && (
              <p className="mt-[0.6cqh] text-[length:1.5cqh] text-red-600">
                Gagal mengambil token. Coba refresh halaman.
              </p>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="mt-[1.2cqh] h-[5cqh] w-[28cqh] rounded-full border-[0.45cqh] border-[#C17A3E] bg-[#FFC773] text-[length:2.1cqh] font-bold text-[#C17A3E] shadow-md transition hover:scale-105"
            >
              {copied ? "✅ Copied!" : "Copy Token"}
            </button>

            <details className="mt-[1.2cqh]">
              <summary className="cursor-pointer text-[length:1.6cqh] font-bold leading-tight text-[#C17A3E]">
                How to use
              </summary>
              <ol className="mt-[0.8cqh] list-decimal pl-[2.4cqh] text-[length:1.6cqh] leading-snug text-[#48403A]">
                <li>Install ekstensi Re:Learn di Chrome.</li>
                <li>Klik ikon ekstensi, nanti diminta token.</li>
                <li>Tempel token di atas lalu klik &ldquo;Simpan token&rdquo;.</li>
                <li>Buka artikel apa saja lalu klik &ldquo;Add to library&rdquo;.</li>
              </ol>
            </details>
          </section>
        </div>
      </div>
    </div>
  );
}
