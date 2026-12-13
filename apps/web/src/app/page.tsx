import Image from "next/image";
import Link from "next/link";
import NavbarServer from "@/components/NavbarServer";
import { createClient } from "@/lib/supabase/server";

function Star({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`absolute z-20 fill-[#FFCC85] stroke-[#FFCC85] drop-shadow-md ${className}`}
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.300 1.4-6.4L3 9.600 9.400 9z" />
    </svg>
  );
}

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F5F0]">
      <div className="absolute inset-x-0 top-0 z-30">
        <NavbarServer />
      </div>

      <main className="relative h-screen w-full [container-type:size]">
        <section className="absolute left-[4.17cqw] top-[14.08cqh] h-[80.46cqh] w-[91.6cqw] rounded-[4.8cqh] bg-[#FFFFDA] shadow-lg" />

        <div className="absolute left-[-1.7cqh] top-[55.6cqh] size-[51cqh] rounded-full bg-[#E0E0C7]" />
        <div className="absolute left-[37.2cqh] top-[67.4cqh] size-[26.5cqh] rounded-full bg-[#D6C1A9]" />

        <Image
          src="/Cat_1.png"
          alt="Kucing Re:Learn"
          width={640}
          height={608}
          priority
          unoptimized
          className="absolute left-[12cqh] top-[25cqh] z-10 h-auto w-[70cqh]"
        />

        <div className="absolute left-[54.9cqh] top-[21.3cqh] size-[2.6cqh] rounded-full bg-[#FFD6B8] shadow-md" />
        <div className="absolute left-[16.9cqh] top-[70cqh] z-20 size-[2.6cqh] rounded-full bg-[#FFF07D] shadow-md" />
        <div className="absolute left-[68.8cqh] top-[93cqh] z-20 size-[3.15cqh] rounded-full bg-[#BFE5BD] shadow-md" />

        <Star className="left-[10.6cqh] top-[19.3cqh] size-[6.4cqh] -rotate-12" />
        <Star className="left-[93.1cqw] top-[42.22cqh] size-[8.53cqh] rotate-12" />
        <Star className="left-[77.9cqh] top-[80.6cqh] size-[8.18cqh] -rotate-12" />

        <div className="absolute left-[46cqw] top-[14.08cqh] flex h-[80.46cqh] w-[43cqw] flex-col justify-center">
          <h1 className="text-[length:5cqh] font-extrabold leading-[1.4] text-[#C17A3E]">
            Re:Learn adalah aplikasi yang membantu kamu belajar kembali dari
            website yang sudah pernah kamu baca.
          </h1>

          <p className="mt-[3cqh] text-[length:2.5cqh] leading-[1.7] text-[#8C6A4D]">
            Simpan domain yang kamu baca, lalu ubah menjadi quiz interaktif agar
            materi lebih mudah diingat.
          </p>

          <Link
            href={user ? "/quiz" : "/login"}
            className="mt-[5cqh] flex h-[9cqh] w-[40cqh] items-center justify-center rounded-full border-[0.6cqh] border-[#C17A3E] bg-[#FFC773] text-[length:4cqh] font-bold text-[#C17A3E] shadow-md transition hover:scale-105"
          >
            Start Now
          </Link>
        </div>
      </main>
    </div>
  );
}
