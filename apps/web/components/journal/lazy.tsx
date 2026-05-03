"use client";

import dynamic from "next/dynamic";

export const CefrGauge = dynamic(
  () => import("./CefrGauge").then((m) => m.CefrGauge),
  {
    ssr: false,
    loading: () => <div className="h-44 w-44 rounded-full bg-surface-container-low" />,
  }
);

export const WeeklyChart = dynamic(
  () => import("./WeeklyChart").then((m) => m.WeeklyChart),
  {
    ssr: false,
    loading: () => <div className="h-[200px] w-full rounded-md bg-surface-container-low/50" />,
  }
);

export const MasteryDonut = dynamic(
  () => import("./MasteryDonut").then((m) => m.MasteryDonut),
  {
    ssr: false,
    loading: () => <div className="h-32 w-32 rounded-full bg-surface-container-low" />,
  }
);
