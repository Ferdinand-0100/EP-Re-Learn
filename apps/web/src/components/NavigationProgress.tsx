"use client";

import { usePathname, useSearchParams } from "next/navigation";

/**
 * A thin amber bar fixed to the top of the viewport that replays its CSS
 * animation on every route change.
 *
 * The bar element's `key` is derived directly from the current route string.
 * React unmounts and remounts the element whenever the key changes, which
 * restarts the CSS animation from scratch — no state, no effect, no ref write
 * during render.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const routeKey = `${pathname}?${searchParams.toString()}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-1"
    >
      <div
        key={routeKey}
        className="h-full rounded-full bg-[#C17A3E]"
        style={{ animation: "page-progress 0.6s ease-out forwards" }}
      />
    </div>
  );
}
