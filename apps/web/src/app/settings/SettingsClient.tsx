"use client";

import { useState } from "react";

interface Props {
  email: string;
  token: string;
}

export default function SettingsClient({ email, token }: Props) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const displayToken = revealed
    ? token
    : token.slice(0, 8) + "•".repeat(24) + token.slice(-8);

  return (
    <div className="flex h-full flex-col gap-[3cqh] p-[4cqh]">
      {/* Header */}
      <h1 className="text-[length:5cqh] font-extrabold leading-tight text-[#C4793C]">
        Settings
      </h1>

      {/* Account */}
      <section className="rounded-[2cqh] bg-[#FFE3BA] p-[2.5cqh] shadow-sm">
        <h2 className="mb-[1cqh] text-[length:2.6cqh] font-extrabold text-[#48403A]">
          Account
        </h2>
        <p className="text-[length:2.2cqh] text-[#48403A]">
          Signed in as{" "}
          <span className="font-bold">{email}</span>
        </p>
        <form action="/auth/logout" method="POST" className="mt-[2cqh]">
          <button
            type="submit"
            className="rounded-full border-[0.3cqh] border-[#C4793C] px-[3cqh] py-[1cqh] text-[length:2.2cqh] font-bold text-[#C4793C] transition hover:bg-[#FFC773]"
          >
            Log Out
          </button>
        </form>
      </section>

      {/* Extension token */}
      <section className="rounded-[2cqh] bg-[#FFE3BA] p-[2.5cqh] shadow-sm">
        <h2 className="mb-[0.5cqh] text-[length:2.6cqh] font-extrabold text-[#48403A]">
          Browser Extension Token
        </h2>
        <p className="mb-[2cqh] text-[length:2cqh] text-[#736049]">
          Copy this token and paste it into the Re:Learn extension popup once.
          Keep it private — it grants access to your account.
        </p>

        <div className="flex items-center gap-[1.5cqh] rounded-[1.5cqh] bg-white px-[2cqh] py-[1.2cqh] shadow-inner">
          <code className="flex-1 break-all font-mono text-[length:1.6cqh] text-[#48403A] select-all">
            {displayToken}
          </code>
          <button
            onClick={() => setRevealed((r) => !r)}
            className="shrink-0 rounded-full px-[1.5cqh] py-[0.5cqh] text-[length:1.8cqh] font-bold text-[#C4793C] hover:bg-[#FFE3BA]"
            aria-label={revealed ? "Hide token" : "Show token"}
          >
            {revealed ? "Hide" : "Show"}
          </button>
        </div>

        <button
          onClick={handleCopy}
          className="mt-[2cqh] h-[7cqh] w-[36cqh] rounded-full border-[0.5cqh] border-[#C4793C] bg-[#FFC773] text-[length:2.6cqh] font-bold text-[#C4793C] shadow-md transition hover:scale-105"
        >
          {copied ? "✅ Copied!" : "Copy Token"}
        </button>

        <details className="mt-[2cqh]">
          <summary className="cursor-pointer text-[length:1.9cqh] font-bold text-[#C4793C]">
            How to use
          </summary>
          <ol className="mt-[1cqh] list-decimal pl-[2.5cqh] text-[length:1.9cqh] text-[#48403A]">
            <li>Install the Re:Learn extension in Chrome.</li>
            <li>Click the extension icon — it will ask for a token.</li>
            <li>Paste the token above and click &ldquo;Simpan token&rdquo;.</li>
            <li>
              Navigate to any article and click &ldquo;Add to library&rdquo;.
            </li>
          </ol>
        </details>
      </section>
    </div>
  );
}
