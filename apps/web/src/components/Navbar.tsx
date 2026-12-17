"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";

interface NavbarProps {
  isLoggedIn?: boolean;
  avatarUrl?: string | null;
}

function LangToggle() {
  const { lang, setLang } = useLang();

  return (
    <div role="group" aria-label="Language" className="flex h-8 items-center rounded-full border border-white/40 bg-white/15 p-0.5 text-sm font-bold">
      {(["id", "en"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`h-full rounded-full px-2.5 transition ${
            lang === code ? "bg-white text-[#5B8266]" : "text-white hover:bg-white/20"
          }`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export default function Navbar({ isLoggedIn = false, avatarUrl }: NavbarProps) {
  const pathname = usePathname();
  const { tx } = useLang();

  const [clientAvatar, setClientAvatar] = useState<string | null | undefined>(undefined);
  const avatar = clientAvatar !== undefined ? clientAvatar : (avatarUrl ?? null);

  useEffect(() => {
    if (!isLoggedIn || avatarUrl !== undefined) return;
    let cancelled = false;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (cancelled) return;
        const url = data.user?.user_metadata?.avatar_url;
        setClientAvatar(typeof url === "string" ? url : null);
      });
    return () => { cancelled = true; };
  }, [isLoggedIn, avatarUrl]);

  useEffect(() => {
    function onUpdate(e: Event) {
      const detail = (e as CustomEvent<{ avatarUrl: string | null }>).detail;
      setClientAvatar(detail?.avatarUrl ?? null);
    }
    window.addEventListener("relearn:profile-updated", onUpdate);
    return () => window.removeEventListener("relearn:profile-updated", onUpdate);
  }, []);

  const navItems: { labelKey: "navHome" | "navQuiz" | "navCollection"; href: string }[] = [
    { labelKey: "navHome", href: "/" },
    { labelKey: "navQuiz", href: "/quiz" },
    { labelKey: "navCollection", href: "/collection" },
  ];

  return (
    <header className="m-header flex justify-center px-8 pt-0">
      <nav className="m-nav flex h-20 w-full max-w-[1400px] items-center justify-between rounded-b-[40px] bg-[#5B8266] px-14 shadow-lg">

        {/* Logo */}
        <Link href="/" className="m-logo text-5xl font-extrabold text-white tracking-wide">
          Re:Learn
        </Link>

        {/* Menu */}
        <div className="m-menu flex items-center gap-10 text-2xl font-bold">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition ${
                  active
                    ? "text-[#FDE047] underline underline-offset-8 decoration-4"
                    : "text-white hover:text-[#FDE047]"
                }`}
              >
                {tx(item.labelKey)}
              </Link>
            );
          })}

          <LangToggle />

          {isLoggedIn ? (
            <Link href="/settings" aria-label="Profile">
              <div
                className={`relative h-14 w-14 overflow-hidden rounded-full border-2 bg-[#FFE3BA] ${
                  pathname === "/settings" ? "border-[#FDE047]" : "border-white"
                }`}
              >
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatar} alt="Profile" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <Image src="/Cat_1.png" alt="Profile" fill className="object-cover" />
                )}
              </div>
            </Link>
          ) : (
            <Link
              href="/login"
              className={`transition ${
                pathname === "/login"
                  ? "text-[#FDE047] underline underline-offset-8 decoration-4"
                  : "text-white hover:text-[#FDE047]"
              }`}
            >
              {tx("navLogIn")}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}