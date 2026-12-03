import Navbar from '@/components/Navbar';
import { PageDecorations, StarIcon } from '@/components/Decorations';

const PLACEHOLDER_PAGES = [
  'https://ikanasin.co.id/article/1',
  'https://ikanasin.co.id/article/2',
  'https://ikanasin.co.id/article/3',
  'https://ikanasin.co.id/article/4',
  'https://ikanasin.co.id/article/5',
  'https://ikanasin.co.id/article/6',
];

export default function CollectionPage() {
  return (
    <div className="relative min-h-screen">
      <PageDecorations />
      <Navbar activePage="collection" loggedIn />

      <div className="mx-auto mt-6 flex max-w-5xl gap-0 px-4">
        {/* Sidebar */}
        <aside className="w-40 shrink-0 rounded-l-3xl bg-[#e8c98a] px-5 py-8">
          <p className="font-bold text-[#8b4513]">Domain</p>
        </aside>

        {/* Main area */}
        <main className="flex-1 rounded-r-3xl bg-[#fdf6dc] px-8 py-8 shadow-sm">
          {/* Stars */}
          <StarIcon className="absolute right-16 top-32 h-6 w-6 text-[#e8c98a]" />
          <StarIcon className="absolute right-8 bottom-32 h-7 w-7 text-[#e8c98a]" />

          <h1 className="mb-6 font-baloo text-4xl font-extrabold text-[#8b4513]">
            Collection
          </h1>

          {/* Search */}
          <div className="mb-6 flex items-center rounded-full border border-[#e8c98a] bg-white px-5 py-2.5">
            <input
              type="text"
              placeholder="Search🔍"
              className="flex-1 bg-transparent text-sm text-[#8b4513] placeholder-[#c9a55a] outline-none"
            />
          </div>

          {/* Grid */}
          <div className="grid grid-cols-3 gap-3">
            {PLACEHOLDER_PAGES.map((url) => (
              <button
                key={url}
                className="rounded-2xl border border-[#e8c98a] bg-[#fdf6dc] px-4 py-3 text-left text-sm font-medium text-[#8b4513] shadow-sm transition hover:bg-[#f5e9b8]"
              >
                {url}
              </button>
            ))}
          </div>

          {/* Dot decoration inside card */}
          <div className="absolute right-10 top-24 h-3 w-3 rounded-full bg-[#90c090]" />
        </main>
      </div>
    </div>
  );
}
