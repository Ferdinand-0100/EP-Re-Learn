import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { PageDecorations, StarIcon } from '@/components/Decorations';

export default function HomePage() {
  return (
    <div className="relative min-h-screen">
      <PageDecorations />
      <Navbar activePage="home" />

      {/* Hero card */}
      <main className="mx-auto mt-6 max-w-4xl px-4">
        <div className="relative overflow-hidden rounded-3xl bg-[#fdf6dc] px-8 py-12 shadow-sm">
          {/* Extra stars inside card */}
          <StarIcon className="absolute left-6 top-6 h-6 w-6 text-[#e8c98a]" />
          <StarIcon className="absolute right-8 top-10 h-5 w-5 text-[#e8c98a]" />
          <StarIcon className="absolute bottom-8 right-6 h-7 w-7 text-[#e8c98a]" />

          {/* Dots inside card */}
          <div className="absolute left-20 top-10 h-2.5 w-2.5 rounded-full bg-[#f0a0a0]" />
          <div className="absolute right-20 bottom-12 h-2 w-2 rounded-full bg-[#f0d060]" />

          <div className="flex items-center gap-8">
            {/* Cat image — overflows bottom of card */}
            <div className="relative -mb-12 w-56 shrink-0 self-end">
              <Image
                src="/Cat_1.png"
                alt="Re:Learn mascot"
                width={220}
                height={220}
                className="object-contain drop-shadow-md"
                priority
              />
            </div>

            {/* Text + CTA */}
            <div className="flex flex-col gap-6">
              <p className="text-xl font-semibold leading-relaxed text-[#8b4513]">
                Re:Learn turns the pages you read into a personal quiz library,
                so the knowledge actually sticks.
              </p>
              <div>
                <Link
                  href="/login"
                  className="inline-block rounded-full bg-[#e8a96a] px-10 py-3 font-semibold text-white shadow-sm transition hover:bg-[#d4954a]"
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
