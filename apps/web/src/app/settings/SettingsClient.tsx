"use client";

import { useLang } from "@/lib/i18n";
import Image from "next/image";

interface Props {
  email: string;
  username: string;
  avatarUrl: string | null;
}

const labelClass =
  "mb-[0.5cqh] ml-[2cqh] block text-[length:2.2cqh] font-bold leading-tight text-[#48403A]";

const fieldClass =
  "h-[6cqh] w-full cursor-default rounded-full bg-[#FFE0B8] px-[2.4cqh] text-[length:2.8cqh] font-bold text-[#736049] shadow-[0_2px_4px_rgba(0,0,0,0.15)] outline-none";

export default function SettingsClient({ email, username, avatarUrl }: Props) {
  const { lang } = useLang();
  const t = (id: string, en: string) => (lang === "id" ? id : en);
  return (
    <div className="flex h-full">
      {/*foto + logout*/}
      <aside className="flex w-[21cqw] shrink-0 flex-col items-center bg-[#FFDD98] pt-[9cqh]">
        <div className="size-[26cqh] overflow-hidden rounded-full border-[0.6cqh] border-white bg-[#FFE3BA] shadow-md">
          <img
            src={avatarUrl ?? "/Cat_1.png"}
            alt={t("Foto profil", "Profile photo")}
            className="size-full object-cover"
          />
        </div>

        <form action="/auth/logout" method="POST" className="mt-[3.5cqh]">
          <button
            type="submit"
            className="h-[5.4cqh] w-[24cqh] rounded-full bg-[#FFF09A] text-[length:2.4cqh] font-bold text-[#48403A] shadow-md transition hover:scale-105"
          >
            {t("Keluar", "Log Out")}
          </button>
        </form>
      </aside>

      {/* info akun */}
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <Image
          src="/Cat_2.png"
          alt=""
          width={818}
          height={750}
          unoptimized
          className="pointer-events-none absolute -bottom-[2cqh] right-[1cqh] z-0 h-auto w-[30cqh]"
        />

        <div className="relative z-10 flex h-full flex-col gap-[1.6cqh] overflow-y-auto overflow-x-hidden px-[5cqh] py-[3cqh]">
          <h1 className="text-[length:5.8cqh] font-extrabold leading-none text-[#C17A3E] drop-shadow-md">
            {t("Akun Profil", "Profile Account")}
          </h1>

          <div>
            <label htmlFor="username" className={labelClass}>
              {t("Nama pengguna", "Username")}
            </label>
            <input
              id="username"
              value={username}
              readOnly
              tabIndex={-1}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              E-mail
            </label>
            <input
              id="email"
              value={email}
              readOnly
              tabIndex={-1}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              {t("Kata sandi", "Password")}
            </label>
            <input
              id="password"
              type="password"
              value="**********"
              readOnly
              tabIndex={-1}
              className={fieldClass}
            />
          </div>
        </div>
      </div>
    </div>
  );
}