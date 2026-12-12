export function StarIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20 2C22.5 2 24.5 11.5 26.5 13.5C28.5 15.5 38 17.5 38 20C38 22.5 28.5 24.5 26.5 26.5C24.5 28.5 22.5 38 20 38C17.5 38 15.5 28.5 13.5 26.5C11.5 24.5 2 22.5 2 20C2 17.5 11.5 15.5 13.5 13.5C15.5 11.5 17.5 2 20 2Z" />
    </svg>
  );
}

export function PageDecorations() {
  return (
    <>
      <div className="pointer-events-none fixed -bottom-16 -left-16 h-64 w-64 rounded-full bg-[#D8D8C4] opacity-80 -z-10" />
      <div className="pointer-events-none fixed -bottom-14 left-24 h-44 w-44 rounded-full bg-[#CEBBA6] opacity-90 -z-10" />

      <StarIcon className="pointer-events-none fixed left-6 top-28 h-12 w-12 text-[#FFCB7D] drop-shadow-sm -rotate-12 z-20" />
      <StarIcon className="pointer-events-none fixed right-8 top-1/2 h-11 w-11 text-[#FFCB7D] drop-shadow-sm rotate-12 z-20" />
      <StarIcon className="pointer-events-none fixed bottom-10 right-52 h-10 w-10 text-[#FFCB7D] drop-shadow-sm rotate-6 z-20 hidden md:block" />

      <div className="pointer-events-none fixed left-14 bottom-32 h-4 w-4 rounded-full bg-[#F6E05E] shadow-sm z-20" />
      <div className="pointer-events-none fixed bottom-6 left-1/2 h-4 w-4 rounded-full bg-[#B2DFC0] shadow-sm z-20" />
      <div className="pointer-events-none fixed right-6 bottom-48 h-4 w-4 rounded-full bg-[#F5B98E] shadow-sm z-20" />
    </>
  );
}