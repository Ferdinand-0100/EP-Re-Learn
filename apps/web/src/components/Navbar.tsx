import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';

interface NavbarProps {
  activePage?: 'home' | 'quiz' | 'collection' | 'login';
}

export default async function Navbar({ activePage }: NavbarProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const linkClass = (page: string) =>
    `text-sm font-semibold transition-colors ${
      activePage === page
        ? 'text-[#f0d060] underline underline-offset-4'
        : 'text-white hover:text-[#f0d060]'
    }`;

  return (
    <nav className="mx-4 mt-3 flex items-center justify-between rounded-2xl bg-[#5c7a5c] px-6 py-3 shadow-md">
      {/* Logo */}
      <Link href="/" className="text-lg font-bold text-white tracking-wide">
        Re:Learn
      </Link>

      {/* Links */}
      <div className="flex items-center gap-6">
        <Link href="/" className={linkClass('home')}>
          Home
        </Link>
        <Link href="/quiz" className={linkClass('quiz')}>
          Quiz
        </Link>
        <Link href="/collection" className={linkClass('collection')}>
          Collection
        </Link>

        {user ? (
          <div className="flex items-center gap-3">
            <form action="/auth/logout" method="POST">
              <button
                type="submit"
                className="text-sm font-semibold text-white hover:text-[#f0d060] transition-colors"
              >
                Log Out
              </button>
            </form>
            <Link href="/settings">
              <Image
                src="/Cat_2.png"
                alt="Profile"
                width={36}
                height={36}
                className="rounded-full object-cover ring-2 ring-[#f0d060]"
              />
            </Link>
          </div>
        ) : (
          <Link href="/login" className={linkClass('login')}>
            Log In
          </Link>
        )}
      </div>
    </nav>
  );
}
