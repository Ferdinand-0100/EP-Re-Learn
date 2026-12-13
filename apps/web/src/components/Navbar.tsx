"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

interface NavbarProps {
  isLoggedIn?: boolean;
}

export default function Navbar({ isLoggedIn = false }: NavbarProps) {
  const pathname = usePathname();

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
            <Link href="/settings">
              <div className="relative h-14 w-14 overflow-hidden rounded-full border-2 border-white">
                <Image
                  src="/Cat_1.png"
                  alt="Settings"
                  fill
                  className="object-cover"
                />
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