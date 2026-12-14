import Image from "next/image";
import Navbar from "@/components/Navbar";
import LoginForm from "./LoginForm";

interface Props {
  searchParams: Promise<{ error?: string }>;
}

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

export default async function LoginPage({ searchParams }: Props) {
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

        <LoginForm error={params.error} />

        <Image
          src="/Cat_1.png"
          alt=""
          width={540}
          height={509}
          unoptimized
          className="pointer-events-none absolute right-[-3.6cqh] top-[69.6cqh] z-10 h-auto w-[39.6cqh]"
        />
        <Star className="right-[33.1cqh] top-[90.5cqh] z-20 size-[6.2cqh] -rotate-12" />
      </main>
    </div>
  );
}
