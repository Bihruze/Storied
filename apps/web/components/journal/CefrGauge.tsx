"use client";

import { RadialBar, RadialBarChart } from "recharts";
import { MeasuredContainer } from "./MeasuredContainer";

type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

const PCT: Record<Level, number> = {
  A1: 10,
  A2: 28,
  B1: 50,
  B2: 70,
  C1: 86,
  C2: 100,
};

export function CefrGauge({ level }: { level: Level }) {
  const pct = PCT[level];
  const data = [{ name: level, value: pct, fill: "#875206" }];

  return (
    <div
      className="relative h-44 w-44"
      role="img"
      aria-label={`Current CEFR level: ${level}, approximately ${pct} percent of the path to fluency`}
    >
      <MeasuredContainer aspect={1} className="h-full w-full">
        {({ width, height }) => (
          <RadialBarChart
            width={width}
            height={height}
            innerRadius="78%"
            outerRadius="100%"
            startAngle={210}
            endAngle={-30}
            data={data}
          >
            <RadialBar dataKey="value" cornerRadius={9999} background={{ fill: "#ece1d3" }} />
          </RadialBarChart>
        )}
      </MeasuredContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-h2 text-h2 text-primary">{level}</span>
        <span className="font-caption text-caption text-on-surface-variant">
          Current Level
        </span>
      </div>
    </div>
  );
}
