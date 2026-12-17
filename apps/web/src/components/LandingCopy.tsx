"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";

export default function LandingCopy({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { tx } = useLang();

  return (
    <div className="m-box absolute left-[46cqw] top-[14.08cqh] flex h-[80.46cqh] w-[43cqw] flex-col justify-center">
      <h1 className="text-[length:5cqh] font-extrabold leading-[1.4] text-[#C17A3E]">
        {tx("heroHeading")}
      </h1>

      <p className="mt-[3cqh] text-[length:2.5cqh] leading-[1.7] text-[#8C6A4D]">
        {tx("heroSub")}
      </p>

      <Link
        href={isLoggedIn ? "/quiz" : "/login"}
        className="mt-[5cqh] flex h-[9cqh] w-[40cqh] items-center justify-center rounded-full border-[0.6cqh] border-[#C17A3E] bg-[#FFC773] text-[length:4cqh] font-bold text-[#C17A3E] shadow-md transition hover:scale-105"
      >
        {isLoggedIn ? tx("heroCtaLoggedIn") : tx("heroCtaGuest")}
      </Link>
    </div>
  );
}