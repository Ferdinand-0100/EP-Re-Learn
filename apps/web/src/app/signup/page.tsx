import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import PasswordInput from "@/components/PasswordInput";
import { signup } from "./actions";

interface Props {
  searchParams: Promise<{ error?: string; verify?: string }>;
}

const fieldClass =
  "h-[8cqh] w-full rounded-full bg-[#FFE3BB] px-[2.7cqh] text-[length:3cqh] font-bold text-[#736049] placeholder-[#736049] shadow-[inset_0_3px_3px_rgba(0,0,0,0.2),0_3px_4px_rgba(0,0,0,0.15)] outline-none focus:ring-4 focus:ring-[#C17A3E]/40";

const titleClass =
  "text-center text-[length:8cqh] font-extrabold uppercase leading-[1.1] text-[#C17A3E] drop-shadow-md";

function Star({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`absolute fill-[#FFCC85] stroke-[#FFCC85] drop-shadow-md ${className}`}
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.3 1.4-6.4L3 9.6 9.4 9z" />
    </svg>
  );
}

export default async function SignupPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <div className="relative h-screen overflow-hidden bg-[#F4F5F0]">
      <div className="absolute inset-x-0 top-0 z-30">
        <Navbar isLoggedIn={false} />
      </div>

      <main className="relative h-screen w-full [container-type:size]">
        <div className="absolute left-[-12cqh] top-[55cqh] size-[58cqh] rounded-full bg-[#E0E0C7]" />
        <section className="absolute left-[4.17cqw] top-[14.08cqh] h-[80.46cqh] w-[91.6cqw] rounded-[4.8cqh] bg-[#FFFFDA] shadow-lg" />
        <div className="absolute left-[18.8cqh] top-[90.6cqh] size-[25.4cqh] rounded-full bg-[#D6C1A9]" />

        <div className="absolute left-[13.5cqh] top-[72.7cqh] size-[3.2cqh] rounded-full bg-[#FFF07D] shadow-md" />
        <div className="absolute left-[50.8cqw] top-[93.5cqh] size-[2.5cqh] rounded-full bg-[#BFE5BD] shadow-md" />
        <div className="absolute left-[95cqw] top-[67.8cqh] size-[2.6cqh] rounded-full bg-[#FFD6B8] shadow-md" />

        <Star className="left-[3.65cqw] top-[17cqh] size-[9cqh] -rotate-12" />
        <Star className="left-[89.4cqw] top-[44.6cqh] size-[6.3cqh] rotate-12" />

        <div className="absolute inset-x-0 top-[27.6cqh] flex flex-col items-center">
          {params.verify ? (
            <>
              <h1 className={`mt-[10cqh] ${titleClass}`}>Check your email</h1>
              <p className="mt-[4cqh] w-[50cqw] text-center text-[length:3cqh] font-bold text-[#736049]">
                We sent a confirmation link to your inbox. Click it to activate
                your account.
              </p>
            </>
          ) : (
            <>
              <h1 className={`mb-[2.3cqh] ${titleClass}`}>Create an Account</h1>

              {params.error && (
                <p className="-mt-[2cqh] mb-[0.5cqh] rounded-full bg-red-100 px-6 text-[length:1.8cqh] text-red-700">
                  {params.error}
                </p>
              )}

              <form className="flex w-[50.4cqw] flex-col items-center">
                <div className="flex w-full flex-col gap-[3.8cqh]">
                  <input
                    name="username"
                    type="text"
                    autoComplete="nickname"
                    placeholder="Username"
                    required
                    className={fieldClass}
                  />
                  <input
                    name="email"
                    type="email"
                    placeholder="E-mail"
                    required
                    className={fieldClass}
                  />
                  <PasswordInput
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className={fieldClass}
                  />
                </div>

                <button
                  formAction={signup}
                  className="mt-[4.2cqh] h-[8.2cqh] w-[43cqh] shrink-0 rounded-full border-[0.65cqh] border-[#C17A3E] bg-[#FFC773] text-[length:3.7cqh] font-bold text-[#C17A3E] shadow-md transition hover:scale-105"
                >
                  Sign Up
                </button>

                <p className="mt-[1.8cqh] text-[length:2.2cqh] font-bold text-[#736049]">
                  Already have an Account?{" "}
                  <Link href="/login" className="text-[#C17A3E] hover:underline">
                    Log In
                  </Link>
                </p>
              </form>
            </>
          )}
        </div>

        <Image
          src="/Cat_2.png"
          alt=""
          width={540}
          height={509}
          unoptimized
          className="pointer-events-none absolute right-[-7.4cqh] top-[66.6cqh] z-10 h-auto w-[46cqh]"
        />
        <Star className="right-[33.1cqh] top-[90.5cqh] z-20 size-[6.2cqh] -rotate-12" />
      </main>
    </div>
  );
}