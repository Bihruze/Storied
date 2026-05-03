"use client";

import { useTranslations } from "next-intl";
import { ALargeSmall } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [16, 18, 20, 22, 24];

interface Props {
  value: number;
  onChange: (v: number) => void;
}

export function FontSizeControl({ value, onChange }: Props) {
  const t = useTranslations("reading");
  const idx = STEPS.indexOf(value);
  const dec = () => {
    if (idx > 0) onChange(STEPS[idx - 1]);
  };
  const inc = () => {
    if (idx >= 0 && idx < STEPS.length - 1) onChange(STEPS[idx + 1]);
  };

  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-1"
      role="group"
      aria-label={t("fontGroup")}
    >
      <button
        type="button"
        onClick={dec}
        disabled={idx <= 0}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full font-technical text-[12px] font-bold transition-colors",
          idx <= 0
            ? "text-on-surface-variant/30"
            : "text-on-surface-variant hover:bg-surface-container hover:text-primary",
        )}
        aria-label={t("fontDecrease")}
        title={t("fontDecrease")}
      >
        A−
      </button>
      <ALargeSmall size={12} className="mx-1 text-on-surface-variant" />
      <button
        type="button"
        onClick={inc}
        disabled={idx >= STEPS.length - 1}
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded-full font-technical text-[14px] font-bold transition-colors",
          idx >= STEPS.length - 1
            ? "text-on-surface-variant/30"
            : "text-on-surface-variant hover:bg-surface-container hover:text-primary",
        )}
        aria-label={t("fontIncrease")}
        title={t("fontIncrease")}
      >
        A+
      </button>
    </div>
  );
}
