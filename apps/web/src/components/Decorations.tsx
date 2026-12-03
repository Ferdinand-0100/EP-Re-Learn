/** Scattered stars, dots, and corner blobs that appear on every page */
export function StarIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
    </svg>
  );
}

export function PageDecorations() {
  return (
    <>
      {/* Corner blobs */}
      <div className="pointer-events-none fixed bottom-0 left-0 h-32 w-32 rounded-tr-full bg-[#c9a55a] opacity-40" />
      <div className="pointer-events-none fixed bottom-8 left-8 h-20 w-20 rounded-full bg-[#d4b483] opacity-30" />

      {/* Stars */}
      <StarIcon className="pointer-events-none fixed left-10 top-24 h-7 w-7 text-[#e8c98a]" />
      <StarIcon className="pointer-events-none fixed right-10 top-32 h-6 w-6 text-[#e8c98a]" />
      <StarIcon className="pointer-events-none fixed bottom-24 right-16 h-8 w-8 text-[#e8c98a]" />

      {/* Dots */}
      <div className="pointer-events-none fixed left-16 top-40 h-3 w-3 rounded-full bg-[#f0a060]" />
      <div className="pointer-events-none fixed left-8 top-1/2 h-4 w-4 rounded-full bg-[#f0d060]" />
      <div className="pointer-events-none fixed right-6 top-1/2 h-3 w-3 rounded-full bg-[#90c090]" />
      <div className="pointer-events-none fixed bottom-16 right-24 h-3 w-3 rounded-full bg-[#f0a0a0]" />
    </>
  );
}
