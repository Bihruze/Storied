"use client";

import { useLocale } from "next-intl";
import { Cell, Pie, PieChart } from "recharts";
import { MeasuredContainer } from "./MeasuredContainer";

export interface MasteryCounts {
  mastered: number;
  familiar: number;
  learning: number;
  struggling: number;
}

export function MasteryDonut({ counts }: { counts: MasteryCounts }) {
  const locale = useLocale();
  const intlLocale = locale === "tr" ? "tr-TR" : "en-US";
  const c = counts;
  const data = [
    { name: "Mastered", value: c.mastered, color: "#40673f" },
    { name: "Familiar", value: c.familiar, color: "#8a7a48" },
    { name: "Learning", value: c.learning, color: "#c8893e" },
    { name: "Struggling", value: c.struggling, color: "#ba1a1a" },
  ];
  const total = c.mastered + c.familiar + c.learning + c.struggling;
  const ariaLabel = `Vocabulary mastery: ${c.mastered} mastered, ${c.familiar} familiar, ${c.learning} learning, ${c.struggling} struggling, ${total} total`;

  return (
    <div className="relative flex items-center gap-md" role="img" aria-label={ariaLabel}>
      <div className="relative h-32 w-32">
        <MeasuredContainer aspect={1} className="h-full w-full">
          {({ width, height }) => (
            <PieChart width={width} height={height}>
              <Pie
                data={data}
                dataKey="value"
                innerRadius={42}
                outerRadius={62}
                paddingAngle={2}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {data.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          )}
        </MeasuredContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-h2 text-xl text-on-surface">{total.toLocaleString(intlLocale)}</span>
          <span className="font-caption text-[10px] uppercase tracking-widest text-on-surface-variant">
            Words
          </span>
        </div>
      </div>
      <ul className="flex flex-col gap-1.5">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: d.color }}
            />
            <span className="font-ui-label text-caption text-on-surface">
              {d.name}
            </span>
            <span className="font-technical text-caption text-on-surface-variant">
              {d.value.toLocaleString(intlLocale)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
