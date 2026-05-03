"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Measures its container and renders children only once both width and height
 * are positive. Sidesteps recharts' "width(-1) height(-1)" complaint that fires
 * when ResponsiveContainer reads dimensions before layout has settled.
 */
export function MeasuredContainer({
  children,
  className,
  aspect,
}: {
  children: (size: { width: number; height: number }) => React.ReactNode;
  className?: string;
  aspect?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        const h = aspect ? Math.floor(w / aspect) : Math.floor(entry.contentRect.height);
        if (w > 0 && h > 0) {
          setSize((prev) => (prev?.width === w && prev?.height === h ? prev : { width: w, height: h }));
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect]);

  return (
    <div ref={ref} className={className}>
      {size && children(size)}
    </div>
  );
}
