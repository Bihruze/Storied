"use client";

import { useMemo } from "react";
import { useLocale } from "next-intl";
import { Bar, BarChart, Cell, XAxis, YAxis } from "recharts";
import { MeasuredContainer } from "./MeasuredContainer";
import { useProfileStore } from "@/lib/store/profile";

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function WeeklyChart() {
  const sessions = useProfileStore((s) => s.sessions);
  const locale = useLocale();
  const intlLocale = locale === "tr" ? "tr-TR" : "en-US";

  // Locale-aware short weekday names. TR yields "Pzt/Sal/Çar/Per/Cum/Cmt/Paz",
  // EN yields "Mon/Tue/...". Falls back to the literal hardcoded array if
  // Intl.DateTimeFormat isn't available (very old browsers).
  const dayFormatter = useMemo(
    () => new Intl.DateTimeFormat(intlLocale, { weekday: "short" }),
    [intlLocale],
  );

  const data = useMemo(() => {
    // Build the last 7 days, Monday → Sunday for the current ISO week, and
    // sum the measured minutes from `sessions` for each day. No more flat
    // 8-minute estimates — bars reflect real reading time.
    const today = new Date();
    const weekday = (today.getDay() + 6) % 7; // 0 = Monday
    const monday = new Date(today);
    monday.setDate(today.getDate() - weekday);

    const minutesByDate = new Map<string, number>();
    for (const s of sessions) {
      minutesByDate.set(s.date, (minutesByDate.get(s.date) ?? 0) + s.minutes);
    }

    const days: Array<{ day: string; minutes: number; isToday: boolean }> = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = isoDate(d);
      days.push({
        day: dayFormatter.format(d),
        minutes: Math.round(minutesByDate.get(iso) ?? 0),
        isToday: iso === isoDate(today),
      });
    }
    return days;
  }, [sessions, dayFormatter]);

  const ariaLabel = `Weekly reading time: ${data.map((d) => `${d.day} ${d.minutes} minutes`).join(", ")}`;

  return (
    <MeasuredContainer className="h-[200px] w-full">
      {({ width }) => (
        <div role="img" aria-label={ariaLabel}>
          <BarChart
            width={width}
            height={200}
            data={data}
            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          >
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "#514438", fontFamily: "var(--font-inter)" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#847466", fontFamily: "var(--font-inter)" }}
              unit="m"
            />
            <Bar dataKey="minutes" radius={[6, 6, 0, 0]}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.isToday ? "#875206" : "#c8893e"} />
              ))}
            </Bar>
          </BarChart>
        </div>
      )}
    </MeasuredContainer>
  );
}
