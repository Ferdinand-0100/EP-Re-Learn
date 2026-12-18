"use client";

import { useLang, type TranslationKey } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";

type Page = {
  id: string;
  url: string;
  title: string | null;
  status: "pending" | "extracting" | "generating" | "ready" | "failed";
  nextDue: string | null;
};

const PIPELINE_STATUS_KEYS: Record<Exclude<Page["status"], "ready">, TranslationKey> = {
  pending: "statusPending",
  extracting: "statusExtracting",
  generating: "statusGenerating",
  failed: "statusFailed",
};

function pageStatusLabel(page: Page, tx: (key: TranslationKey) => string, lang: string): string {
  if (page.status !== "ready") return tx(PIPELINE_STATUS_KEYS[page.status]);
  if (!page.nextDue) return tx("statusReady");
  const due = new Date(page.nextDue);
  if (due <= new Date()) return tx("statusReady");
  const formatted = due.toLocaleDateString(lang === "id" ? "id-ID" : "en-US", {
    month: "short",
    day: "numeric",
  });
  return `${tx("statusScheduled")} ${formatted}`;
}

async function fetchPages() {
  const all: Page[] = [];
  let cursor: string | null = null;
  do {
    const query: string = cursor ? `&cursor=${encodeURIComponent(cursor)}` : "";
    const res = await fetch(`/api/pages?limit=50${query}`, { cache: "no-store" });
    if (!res.ok) throw new Error();
    const data: { items: Page[]; nextCursor: string | null } = await res.json();
    all.push(...data.items);
    cursor = data.nextCursor;
  } while (cursor);
  return all;
}

const domainOf = (link: string) => new URL(link).hostname.replace(/^www\./, "");

const inputClass =
  "h-[7cqh] min-w-0 rounded-full border-[0.35cqh] border-[#E98F47] bg-white px-[2.7cqh] text-[length:2.4cqh] font-bold text-[#48403A] placeholder-[#C9A58A] shadow-md outline-none focus:ring-4 focus:ring-[#C4793C]/40";

export default function CollectionPage() {
  const { tx, lang } = useLang();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [domain, setDomain] = useState("all");
  const [search, setSearch] = useState("");
  const [newLink, setNewLink] = useState("");
  const [message, setMessage] = useState("");


  const loadRef = useRef<() => void>(() => {});

  const busy = pages.some((page) => ["pending", "extracting", "generating"].includes(page.status));

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchPages();
        if (!cancelled) setPages(data);
      } catch {
        if (!cancelled) setMessage(tx("collectionErrFetch"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRef.current = load;
    load();

    const onFocus = () => loadRef.current();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, [tx]); 


  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => loadRef.current(), 5000);
    return () => clearInterval(timer);
  }, [busy]);

  const domains = ["all", ...Array.from(new Set(pages.map((page) => domainOf(page.url))))];
  const shown = pages.filter(
    (page) =>
      (domain === "all" || domainOf(page.url) === domain) &&
      `${page.title ?? ""} ${page.url}`.toLowerCase().includes(search.toLowerCase()),
  );

  async function addLink() {
    if (saving) return;
    const text = newLink.trim();
    let url: URL;
    try {
      url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
      if (!url.hostname.includes(".")) throw new Error();
    } catch {
      setMessage(tx("collectionErrInvalidUrl"));
      return;
    }
    if (pages.some((page) => page.url === url.href)) {
      setMessage(tx("collectionErrDuplicate"));
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.href }),
      });
      if (!res.ok) throw new Error();
      setNewLink("");
      setSearch("");
      setDomain("all");
      loadRef.current();
    } catch {
      setMessage(tx("collectionErrSave"));
    } finally {
      setSaving(false);
    }
  }

  async function removePage(target: Page) {
    const res = await fetch(`/api/pages/${target.id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      setMessage(tx("collectionErrDelete"));
      return;
    }
    const rest = pages.filter((page) => page.id !== target.id);
    setPages(rest);
    if (!rest.some((page) => domainOf(page.url) === domain)) setDomain("all");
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
              {tx("collectionDomainHeader")}
            </h2>
            {domains.map((name) => (
              <button
                key={name}
                onClick={() => setDomain(name)}
                className={`mb-[1cqh] block w-full truncate rounded-full px-[2cqh] py-[1cqh] text-left text-[length:2.2cqh] font-bold ${
                  domain === name ? "bg-[#C4793C] text-white" : "text-[#48403A] hover:bg-[#FFC773]"
                }`}
              >
                {name === "all" ? tx("collectionAll") : name}
              </button>
            ))}
          </aside>

          <div className="flex min-w-0 flex-1 flex-col p-[4cqh]">
            <h1 className="text-[length:6cqh] font-extrabold leading-tight text-[#C4793C]">
              {tx("collectionTitle")}
            </h1>

            <div className="mt-[2cqh] flex gap-[1.5cqh]">
              <input
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addLink()}
                placeholder={tx("collectionPlaceholder")}
                aria-label={tx("collectionAddLabel")}
                className={`flex-1 ${inputClass}`}
              />
              <button
                onClick={addLink}
                className="h-[7cqh] shrink-0 rounded-full border-[0.6cqh] border-[#C4793C] bg-[#FFC773] px-[3cqh] text-[length:2.6cqh] font-bold text-[#C4793C] transition hover:scale-105"
              >
                {saving ? tx("collectionSaving") : tx("collectionAddButton")}
              </button>
            </div>

            <p role="status" className="h-[3.5cqh] px-[2cqh] text-[length:2cqh] text-red-700">
              {message}
            </p>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tx("collectionSearchPlaceholder")}
              aria-label={tx("collectionSearchLabel")}
              className={`w-full shrink-0 ${inputClass}`}
            />

            <ul className="mt-[2cqh] min-h-0 flex-1 overflow-y-auto">
              {shown.map((page) => (
                <li
                  key={page.id}
                  className="mb-[1.2cqh] flex items-center gap-[2cqh] rounded-[2.4cqh] bg-[#FFE3BA] shadow-[inset_0_3px_3px_rgba(0,0,0,0.2),0_3px_4px_rgba(0,0,0,0.15)] px-[2.7cqh] py-[1.3cqh] text-[length:2.2cqh] font-bold text-[#48403A]"
                >
                  <a href={page.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 hover:underline">
                    <span className="block truncate">{page.title || page.url}</span>
                    <span className="block truncate text-[length:1.7cqh] font-medium opacity-70">{page.url}</span>
                  </a>
                  <span className="shrink-0 text-[length:1.8cqh] text-[#C4793C]">
                    {pageStatusLabel(page, tx, lang)}
                  </span>
                  <button onClick={() => removePage(page)} className="text-[#C4793C] hover:underline">
                    {tx("collectionDeleteButton")}
                  </button>
                </li>
              ))}
              {shown.length === 0 && (
                <li className="text-center text-[length:2.4cqh] text-[#48403A]">
                  {loading
                    ? tx("collectionLoading")
                    : pages.length === 0
                      ? tx("collectionEmpty")
                      : tx("collectionNotFound")}
                </li>
              )}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}