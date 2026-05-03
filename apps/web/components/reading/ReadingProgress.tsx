"use client";

import { useEffect, useState } from "react";

/**
 * A thin amber bar pinned to the top of the reading column that fills as the
 * learner scrolls through the chapter. Subtle, ambient — never blocks layout.
 *
 * The scroll container is a `<section data-scroll-container="reading">`
 * inside the reading route — not a `<main>` or the window — so we look it
 * up by the explicit data-attribute the route renders.
 */
export function ReadingProgress({
  scrollContainerSelector = "[data-scroll-container='reading']",
}: {
  scrollContainerSelector?: string;
}) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const el =
      document.querySelector<HTMLElement>(scrollContainerSelector) ??
      // Fallback to window scroll (e.g. tests, or layout changes that move
      // the scroll container) so the bar is never silently dead.
      document.scrollingElement;
    if (!el) return;

    let frame = 0;
    const compute = () => {
      const isWindow = el === document.scrollingElement;
      const scrollTop = isWindow ? window.scrollY : (el as HTMLElement).scrollTop;
      const max = isWindow
        ? document.documentElement.scrollHeight - window.innerHeight
        : (el as HTMLElement).scrollHeight - (el as HTMLElement).clientHeight;
      if (max <= 0) return setPct(0);
      const next = Math.min(100, Math.max(0, (scrollTop / max) * 100));
      setPct(next);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(compute);
    };

    const target: EventTarget =
      el === document.scrollingElement ? window : (el as HTMLElement);
    target.addEventListener("scroll", onScroll, { passive: true } as AddEventListenerOptions);
    compute();
    return () => {
      target.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [scrollContainerSelector]);

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-14 z-30 h-0.5 bg-transparent">
      <div
        className="h-full bg-primary transition-[width] duration-150 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
