"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface NavbarProps {
  isLoggedIn?: boolean;
  /**
   * Foto profil. Kalau tidak diisi (undefined) dan user sudah login,
   * navbar mengambilnya sendiri dari session — jadi halaman yang masih
   * memakai <Navbar isLoggedIn={true} /> tetap menampilkan foto yang benar.
   */
  avatarUrl?: string | null;
}

export default function Navbar({ isLoggedIn = false, avatarUrl }: NavbarProps) {
  const pathname = usePathname();

  // undefined = belum ada override dari browser, pakai nilai dari server
  const [clientAvatar, setClientAvatar] = useState<string | null | undefined>(
    undefined,
  );
  const avatar = clientAvatar !== undefined ? clientAvatar : (avatarUrl ?? null);

  // Ambil foto dari session kalau server tidak mengirimkannya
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
    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, avatarUrl]);

  // Update langsung setelah foto diganti di halaman profil
  useEffect(() => {
    function onUpdate(e: Event) {
      const detail = (e as CustomEvent<{ avatarUrl: string | null }>).detail;
      setClientAvatar(detail?.avatarUrl ?? null);
    }
    window.addEventListener("relearn:profile-updated", onUpdate);
    return () => window.removeEventListener("relearn:profile-updated", onUpdate);
  }, []);

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Quiz", href: "/quiz" },
    { label: "Collection", href: "/collection" },
  ];

  return (
    <header className="flex justify-center px-8 pt-0">
      <nav className="flex h-20 w-full max-w-[1400px] items-center justify-between rounded-b-[40px] bg-[#5B8266] px-14 shadow-lg">

        {/* Logo */}
        <Link
          href="/"
          className="text-5xl font-extrabold text-white tracking-wide"
        >
          Re:Learn
        </Link>

        {/* Menu */}
        <div className="flex items-center gap-16 text-2xl font-bold">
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
                {item.label}
              </Link>
            );
          })}

          {isLoggedIn ? (
            <Link href="/settings" aria-label="Profile">
              <div
                className={`relative h-14 w-14 overflow-hidden rounded-full border-2 bg-[#FFE3BA] ${
                  pathname === "/settings" ? "border-[#FDE047]" : "border-white"
                }`}
              >
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatar}
                    alt="Profile"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src="/Cat_1.png"
                    alt="Profile"
                    fill
                    className="object-cover"
                  />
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
              Log In
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
