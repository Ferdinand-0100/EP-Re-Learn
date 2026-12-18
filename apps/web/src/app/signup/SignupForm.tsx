"use client";

import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";
import { useLang } from "@/lib/i18n";
import { signup } from "./actions";

const fieldClass =
  "h-[8cqh] w-full rounded-full bg-[#FFE3BB] px-[2.7cqh] text-[length:3cqh] font-bold text-[#736049] placeholder-[#736049] shadow-[inset_0_3px_3px_rgba(0,0,0,0.2),0_3px_4px_rgba(0,0,0,0.15)] outline-none focus:ring-4 focus:ring-[#C17A3E]/40";

const btnClass =
  "h-[8.2cqh] w-[43cqh] shrink-0 rounded-full border-[0.65cqh] border-[#C17A3E] bg-[#FFC773] text-[length:3.7cqh] font-bold text-[#C17A3E] shadow-md hover:scale-105";

export default function SignupForm({ error, verify }: { error?: string; verify?: string }) {
  const { tx } = useLang();

  if (verify) {
    return (
      <div className="absolute inset-x-0 top-[27.6cqh] flex flex-col items-center">
        <h1 className="mt-[10cqh] text-center text-[length:8cqh] font-extrabold uppercase leading-[1.1] text-[#C17A3E] drop-shadow-md">
          {tx("signupVerifyTitle")}
        </h1>
        <p className="mt-[4cqh] w-[50cqw] text-center text-[length:3cqh] font-bold text-[#736049]">
          {tx("signupVerifyBody")}
        </p>
      </div>
    );
  }

  return (
    <div className="absolute inset-x-0 top-[20cqh] flex flex-col items-center">
      <h1 className="mb-[2.3cqh] text-center text-[length:8cqh] font-extrabold uppercase leading-[1.1] text-[#C17A3E] drop-shadow-md">
        {tx("signupTitle")}
      </h1>

      {error && (
        <p className="-mt-[2cqh] mb-[0.5cqh] rounded-full bg-red-100 px-6 text-[length:1.8cqh] text-red-700">
          {error}
        </p>
      )}

      <form className="flex w-[50.4cqw] flex-col items-center">
        <div className="flex w-full flex-col gap-[3cqh]">
          <input name="username" type="text" autoComplete="nickname" placeholder="Username" required className={fieldClass} />
          <input name="email" type="email" placeholder="E-mail" required className={fieldClass} />
          <PasswordInput required minLength={8} autoComplete="new-password" className={fieldClass} />
        </div>

        <SubmitButton
          formAction={signup}
          loadingText={tx("signupButton") + "…"}
          className={`mt-[3cqh] ${btnClass}`}
        >
          {tx("signupButton")}
        </SubmitButton>

        <p className="mt-[1.8cqh] text-[length:2.2cqh] font-bold text-[#736049]">
          {tx("signupHaveAccount")}{" "}
          <Link href="/login" className="text-[#C17A3E] hover:underline">
            {tx("signupLogIn")}
          </Link>
        </p>
      </form>
    </div>
  );
}
