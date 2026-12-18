"use client";

import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";
import { useLang } from "@/lib/i18n";
import { login } from "./actions";

const fieldClass =
  "h-[8cqh] w-full rounded-full bg-[#FFE3BB] px-[2.7cqh] text-[length:3cqh] font-bold text-[#736049] placeholder-[#736049] shadow-[inset_0_3px_3px_rgba(0,0,0,0.2),0_3px_4px_rgba(0,0,0,0.15)] outline-none focus:ring-4 focus:ring-[#C17A3E]/40";

const btnClass =
  "h-[8.2cqh] w-[43cqh] shrink-0 rounded-full border-[0.65cqh] border-[#C17A3E] bg-[#FFC773] text-[length:3.7cqh] font-bold text-[#C17A3E] shadow-md hover:scale-105";

export default function LoginForm({ error }: { error?: string }) {
  const { tx } = useLang();

  return (
    <div className="absolute inset-x-0 top-[22cqh] flex flex-col items-center">
      <h1 className="mb-[4cqh] text-center text-[length:8cqh] font-extrabold uppercase leading-[1.1] text-[#C17A3E] drop-shadow-md">
        {tx("loginTitle")}
      </h1>

      {error && (
        <p className="-mt-[2cqh] mb-[1cqh] rounded-full bg-red-100 px-6 py-1 text-[length:1.8cqh] text-red-700">
          {error}
        </p>
      )}

      {/* Email / password */}
      <form className="flex w-[50.4cqw] flex-col items-center">
        <div className="flex w-full flex-col gap-[3cqh]">
          <input name="email" type="email" placeholder="E-mail" required className={fieldClass} />
          <PasswordInput required autoComplete="current-password" className={fieldClass} />
        </div>

        <div className="mt-[1.5cqh] flex w-full justify-end">
          <Link href="/forgot-password" className="text-[length:1.9cqh] font-bold text-[#C17A3E] hover:underline">
            {tx("loginForgot")}
          </Link>
        </div>

        <SubmitButton
          formAction={login}
          loadingText={tx("loginButton") + "…"}
          className={`mt-[3cqh] ${btnClass}`}
        >
          {tx("loginButton")}
        </SubmitButton>

        <p className="mt-[1.8cqh] text-[length:2.2cqh] font-bold text-[#736049]">
          {tx("loginNoAccount")}{" "}
          <Link href="/signup" className="text-[#C17A3E] hover:underline">
            {tx("loginSignUp")}
          </Link>
        </p>
      </form>
    </div>
  );
}
