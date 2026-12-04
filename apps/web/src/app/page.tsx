import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { PageDecorations, StarIcon } from '@/components/Decorations';

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <PageDecorations />
      <Navbar activePage="home" />

      {/* Hero card — vertically centered in remaining space */}
      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="relative w-full max-w-5xl overflow-visible rounded-3xl bg-[#fdf6dc] px-14 py-16 shadow-md">
          {/* Stars inside card */}
          <StarIcon className="absolute left-7 top-7 h-7 w-7 text-[#e8c98a]" />
          <StarIcon className="absolute right-10 top-10 h-5 w-5 text-[#e8c98a]" />
          <StarIcon className="absolute bottom-10 right-8 h-6 w-6 text-[#e8c98a]" />

          {/* Dots inside card */}
          <div className="absolute left-24 top-8 h-3 w-3 rounded-full bg-[#f0a0a0]" />
          <div className="absolute right-24 bottom-14 h-2.5 w-2.5 rounded-full bg-[#f0d060]" />

          <div className="flex items-end gap-12">
            {/* Cat image — overflows bottom of card */}
            <div className="relative -mb-16 w-96 shrink-0">
              {/* Decorative circle behind cat */}
              <div className="absolute -bottom-4 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#d4b483] opacity-25" />
              <Image
                src="/Cat_1.png"
                alt="Re:Learn mascot"
                width={380}
                height={380}
                className="relative object-contain drop-shadow-lg"
                priority
              />
            </div>

            {/* Text + CTA */}
            <div className="flex flex-col gap-8 pb-6">
              <p className="text-3xl font-bold leading-snug text-[#8b4513]">
                Re:Learn turns the pages you read<br />
                into a personal quiz library,<br />
                so the knowledge actually sticks.
              </p>
              <div>
                <Link
                  href="/login"
                  className="inline-block rounded-full bg-[#e8a96a] px-14 py-4 text-xl font-semibold text-white shadow-sm transition hover:bg-[#d4954a] active:scale-95"
                >
                  Start Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
