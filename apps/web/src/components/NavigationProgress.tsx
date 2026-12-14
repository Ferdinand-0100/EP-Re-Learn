"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * A thin amber bar at the very top of the viewport that plays a progress
 * animation whenever the Next.js route changes. Covers the time between a
 * server-action redirect completing and the new page finishing its paint.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);

  useEffect(() => {
    // Every time the route settles, flash the bar.
    setActive(true);
    const t = setTimeout(() => setActive(false), 600);
    return () => clearTimeout(t);
  }, [pathname, searchParams]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-1"
    >
      <div
        className="h-full rounded-full bg-[#C17A3E]"
        style={{ animation: "page-progress 0.6s ease-out forwards" }}
      />
    </div>
  );
}
