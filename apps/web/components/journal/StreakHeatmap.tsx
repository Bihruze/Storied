"use client";

import { useMemo } from "react";
import { useLocale } from "next-intl";
import { useProfileStore } from "@/lib/store/profile";
import { cn } from "@/lib/utils";

const DAYS_BACK = 28;

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function StreakHeatmap() {
  const readDays = useProfileStore((s) => s.readDays);
  const streak = useProfileStore((s) => s.streak);
  const locale = useLocale();
  const intlLocale = locale === "tr" ? "tr-TR" : "en-US";
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium" }),
    [intlLocale],
  );

  const cells = useMemo(() => {
    const set = new Set(readDays);
    const today = new Date();
    const out: Array<{ date: string; read: boolean; isToday: boolean; weekday: number }> = [];
    for (let i = DAYS_BACK - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = isoDate(d);
      out.push({
        date: iso,
        read: set.has(iso),
        isToday: i === 0,
        weekday: d.getDay(),
      });
    }
    return out;
  }, [readDays]);

  const readCount = cells.filter((c) => c.read).length;

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
      <div className="mb-md flex items-center justify-between">
        <div>
          <h3 className="font-ui-label text-ui-label font-bold text-on-surface">
            Recent activity
          </h3>
          <p className="font-caption text-caption text-on-surface-variant">
            {readCount} reading day{readCount === 1 ? "" : "s"} in the last 28 ·
            current streak {streak}
            {streak > DAYS_BACK ? ` (${streak - DAYS_BACK} earlier days outside this window)` : ""}
          </p>
        </div>
        <Legend />
      </div>

      <div
        role="img"
        aria-label={`${readCount} reading days in the last 28; current streak is ${streak} days`}
        className="grid grid-cols-7 gap-1.5"
      >
        {cells.map((c) => (
          <div
            key={c.date}
            title={`${dateFormatter.format(new Date(c.date))}${c.read ? " — read" : " — no session"}`}
            className={cn(
              "aspect-square rounded-sm",
              c.read
                ? "bg-primary"
                : c.isToday
                  ? "border-2 border-dashed border-primary/50 bg-surface-container"
                  : "bg-surface-container",
              c.isToday && c.read && "ring-2 ring-primary-fixed",
            )}
            aria-label={`${dateFormatter.format(new Date(c.date))} ${c.read ? "(read)" : "(no session)"}`}
          />
        ))}
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex items-center gap-2 font-caption text-[10px] uppercase tracking-widest text-on-surface-variant">
      <span>None</span>
      <span className="h-2 w-2 rounded-sm bg-surface-container" />
      <span className="h-2 w-2 rounded-sm bg-primary" />
      <span>Read</span>
    </div>
  );
}
