"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";

const domainOf = (link: string) => new URL(link).hostname.replace(/^www\./, "");

const inputClass =
  "h-[7cqh] min-w-0 rounded-full border-[0.35cqh] border-[#E98F47] bg-white px-[2.7cqh] text-[length:2.4cqh] font-bold text-[#48403A] placeholder-[#C9A58A] shadow-md outline-none focus:ring-4 focus:ring-[#C4793C]/40";

export default function CollectionPage() {
  const [links, setLinks] = useState<string[]>([]);
  const [domain, setDomain] = useState("Semua");
  const [search, setSearch] = useState("");
  const [newLink, setNewLink] = useState("");
  const [message, setMessage] = useState("");

  const domains = ["Semua", ...Array.from(new Set(links.map(domainOf)))];
  const shown = links.filter(
    (link) =>
      (domain === "Semua" || domainOf(link) === domain) &&
      link.toLowerCase().includes(search.toLowerCase()),
  );

  function addLink() {
    const text = newLink.trim();
    try {
      const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
      if (!url.hostname.includes(".")) throw new Error();
      if (links.includes(url.href)) {
        setMessage("Link itu udah ada.");
        return;
      }
      setLinks([url.href, ...links]);
      setNewLink("");
      setSearch("");
      setDomain("Semua");
      setMessage("");
    } catch {
      setMessage("Link-nya belum valid.");
    }
  }

  function removeLink(target: string) {
    const rest = links.filter((link) => link !== target);
    setLinks(rest);
    if (!rest.some((link) => domainOf(link) === domain)) setDomain("Semua");
  }

  return (
    <div className="relative h-screen overflow-hidden bg-[#F4F5F0]">
      <div className="absolute inset-x-0 top-0 z-30">
        <Navbar isLoggedIn={true} />
      </div>

      <main className="relative h-screen w-full [container-type:size]">
        <section className="absolute left-[4.17cqw] top-[14.08cqh] flex h-[80.46cqh] w-[91.6cqw] overflow-hidden rounded-[4.8cqh] bg-[#FFFFDA] shadow-lg">
          <aside className="w-[20cqw] shrink-0 overflow-y-auto bg-[#FFDD98] p-[3cqh]">
            <h2 className="mb-[2cqh] text-[length:3.2cqh] font-extrabold text-[#48403A]">
              Domain
            </h2>
            {domains.map((name) => (
              <button
                key={name}
                onClick={() => setDomain(name)}
                className={`mb-[1cqh] block w-full truncate rounded-full px-[2cqh] py-[1cqh] text-left text-[length:2.2cqh] font-bold ${
                  domain === name ? "bg-[#C4793C] text-white" : "text-[#48403A] hover:bg-[#FFC773]"
                }`}
              >
                {name}
              </button>
            ))}
          </aside>

          <div className="flex min-w-0 flex-1 flex-col p-[4cqh]">
            <h1 className="text-[length:6cqh] font-extrabold leading-tight text-[#C4793C]">
              Collection
            </h1>

            <div className="mt-[2cqh] flex gap-[1.5cqh]">
              <input
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addLink()}
                placeholder="Tempel link di sini"
                aria-label="Link baru"
                className={`flex-1 ${inputClass}`}
              />
              <button
                onClick={addLink}
                className="h-[7cqh] shrink-0 rounded-full border-[0.6cqh] border-[#C4793C] bg-[#FFC773] px-[3cqh] text-[length:2.6cqh] font-bold text-[#C4793C] transition hover:scale-105"
              >
                Add Link
              </button>
            </div>

            <p role="status" className="h-[3.5cqh] px-[2cqh] text-[length:2cqh] text-red-700">
              {message}
            </p>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Cari link"
              className={`w-full shrink-0 ${inputClass}`}
            />

            <ul className="mt-[2cqh] min-h-0 flex-1 overflow-y-auto">
              {shown.map((link) => (
                <li
                  key={link}
                  className="mb-[1.2cqh] flex items-center gap-[2cqh] rounded-[2.4cqh] bg-[#FFE3BA] shadow-[inset_0_3px_3px_rgba(0,0,0,0.2),0_3px_4px_rgba(0,0,0,0.15)] px-[2.7cqh] py-[1.3cqh] text-[length:2.2cqh] font-bold text-[#48403A]"
                >
                  <a href={link} target="_blank" rel="noreferrer" className="flex-1 truncate hover:underline">
                    {link}
                  </a>
                  <button onClick={() => removeLink(link)} className="text-[#C4793C] hover:underline">
                    Hapus
                  </button>
                </li>
              ))}
              {shown.length === 0 && (
                <li className="text-center text-[length:2.4cqh] text-[#48403A]">
                  {links.length === 0
                    ? "Belum ada link yang tersimpan. Simpan halaman lewat ekstensi atau tambah manual di atas."
                    : "Link yang dicari ga ketemu."}
                </li>
              )}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
