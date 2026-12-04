import Link from 'next/link';
import Image from 'next/image';

interface NavbarProps {
  activePage?: 'home' | 'quiz' | 'collection' | 'login';
  loggedIn?: boolean;
}

export default function Navbar({ activePage, loggedIn = false }: NavbarProps) {
  const linkClass = (page: string) =>
    `text-sm font-semibold transition-colors ${
      activePage === page
        ? 'text-[#f0d060] underline underline-offset-4'
        : 'text-white hover:text-[#f0d060]'
    }`;

  return (
    <nav className="sticky top-0 z-50 mx-4 mt-3 flex items-center justify-between rounded-2xl bg-[#5c7a5c] px-6 py-3 shadow-md">
      {/* Logo */}
      <Link href="/" className="font-baloo text-lg font-bold text-white tracking-wide">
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
        {loggedIn ? (
          <Link href="/settings">
            <Image
              src="/Cat_2.png"
              alt="Profile"
              width={36}
              height={36}
              className="rounded-full object-cover"
            />
          </Link>
        ) : (
          <Link href="/login" className={linkClass('login')}>
            Log In
          </Link>
        )}
      </div>
    </nav>
  );
}
