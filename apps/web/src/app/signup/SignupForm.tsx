"use client";

import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";
import { useLang } from "@/lib/i18n";
import { signup, signupWithGoogle } from "./actions";

const fieldClass =
  "h-[8cqh] w-full rounded-full bg-[#FFE3BB] px-[2.7cqh] text-[length:3cqh] font-bold text-[#736049] placeholder-[#736049] shadow-[inset_0_3px_3px_rgba(0,0,0,0.2),0_3px_4px_rgba(0,0,0,0.15)] outline-none focus:ring-4 focus:ring-[#C17A3E]/40";

const btnClass =
  "h-[8.2cqh] w-[43cqh] shrink-0 rounded-full border-[0.65cqh] border-[#C17A3E] bg-[#FFC773] text-[length:3.7cqh] font-bold text-[#C17A3E] shadow-md hover:scale-105";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[3.5cqh] shrink-0">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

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

      {/* Google */}
      <form className="mb-[2cqh] w-[50.4cqw]">
        <SubmitButton
          formAction={signupWithGoogle}
          loadingText={tx("signupGoogleButton")}
          className="flex h-[8cqh] w-full items-center justify-center gap-[2cqh] rounded-full border-[0.5cqh] border-[#C17A3E]/40 bg-white text-[length:3cqh] font-bold text-[#736049] shadow-md hover:scale-105"
        >
          <GoogleIcon />
          {tx("signupGoogleButton")}
        </SubmitButton>
      </form>

      {/* Divider */}
      <div className="mb-[2cqh] flex w-[50.4cqw] items-center gap-[2cqh]">
        <div className="h-[0.2cqh] flex-1 bg-[#C17A3E]/30" />
        <span className="text-[length:2cqh] font-bold text-[#736049]">{tx("loginOr")}</span>
        <div className="h-[0.2cqh] flex-1 bg-[#C17A3E]/30" />
      </div>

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
