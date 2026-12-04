import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { PageDecorations, StarIcon } from '@/components/Decorations';
import { login } from './actions';

interface Props {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <div className="relative min-h-screen">
      <PageDecorations />
      <Navbar activePage="login" />

      <main className="mx-auto mt-6 max-w-2xl px-4">
        <div className="relative overflow-hidden rounded-3xl bg-[#fdf6dc] px-10 py-12 shadow-sm">
          {/* Stars */}
          <StarIcon className="absolute left-6 top-6 h-7 w-7 text-[#e8c98a]" />
          <StarIcon className="absolute right-8 top-8 h-5 w-5 text-[#e8c98a]" />

          {/* Cat peeking from bottom-right */}
          <div className="pointer-events-none absolute -bottom-4 right-4 w-36">
            <Image
              src="/Cat_2.png"
              alt=""
              width={144}
              height={144}
              className="object-contain drop-shadow-md"
            />
          </div>

          <h1 className="mb-8 text-center font-baloo text-4xl font-extrabold uppercase tracking-wide text-[#8b4513]">
            Let&apos;s Get Started
          </h1>

          {params.error && (
            <p className="mb-4 rounded-2xl bg-red-100 px-4 py-2 text-center text-sm text-red-700">
              {params.error}
            </p>
          )}

          <form className="flex flex-col gap-4">
            <input
              name="email"
              type="email"
              placeholder="E-mail"
              required
              className="rounded-full border border-[#e8c98a] bg-[#fdf6dc] px-6 py-3 text-[#8b4513] placeholder-[#c9a55a] outline-none focus:border-[#e8a96a] focus:ring-2 focus:ring-[#e8a96a]/30"
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              required
              className="rounded-full border border-[#e8c98a] bg-[#fdf6dc] px-6 py-3 text-[#8b4513] placeholder-[#c9a55a] outline-none focus:border-[#e8a96a] focus:ring-2 focus:ring-[#e8a96a]/30"
            />

            <div className="mt-2 flex flex-col items-center gap-2">
              <button
                formAction={login}
                className="rounded-full bg-[#e8a96a] px-14 py-3 font-semibold text-white shadow-sm transition hover:bg-[#d4954a]"
              >
                Log In
              </button>
              <p className="text-sm text-[#8b4513]">
                Don&apos;t have an Account?{' '}
                <Link href="/signup" className="font-semibold text-[#e8a96a] hover:underline">
                  Sign Up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
