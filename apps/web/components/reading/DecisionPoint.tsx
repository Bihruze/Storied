"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import * as Icons from "lucide-react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DecisionOption {
  id: string;
  icon: keyof typeof Icons;
  label: string;
}

export function DecisionPoint({
  question,
  options,
  onSelect,
}: {
  question: string;
  options: DecisionOption[];
  onSelect?: (id: string) => void;
}) {
  const t = useTranslations("reading");
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="mt-16 border-t border-outline-variant pt-12">
      <div className="mb-8 text-center">
        <span className="mb-3 inline-block rounded-full border border-primary/30 bg-primary-container/20 px-3 py-0.5 font-ui-label text-[10px] font-bold uppercase tracking-widest text-primary">
          {t("decisionHeading")}
        </span>
        <h4 className="font-h2 text-[28px] italic leading-tight text-on-surface">
          {question}
        </h4>
      </div>
      <div className="grid grid-cols-1 gap-md md:grid-cols-3">
        {options.map((opt) => {
          const Icon = (Icons[opt.icon] ?? Icons.HelpCircle) as React.ComponentType<{
            size?: number;
            className?: string;
          }>;
          const active = picked === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setPicked(opt.id);
                onSelect?.(opt.id);
              }}
              className={cn(
                "group relative flex flex-col items-center gap-md overflow-hidden rounded-xl border-2 bg-surface-container-lowest p-lg shadow-soft transition-all duration-200 active:scale-[0.97]",
                active
                  ? "border-primary bg-primary-container/15 shadow-soft-lg"
                  : "border-outline-variant hover:-translate-y-0.5 hover:border-primary hover:shadow-soft-lg",
              )}
            >
              {active && (
                <span className="absolute right-3 top-3 rounded-full bg-primary px-2 py-0.5 font-ui-label text-[9px] font-bold uppercase tracking-widest text-on-primary">
                  Chosen
                </span>
              )}
              <span
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full transition-all",
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-on-surface-variant group-hover:bg-primary-container/40 group-hover:text-primary",
                )}
              >
                <Icon size={22} />
              </span>
              <span className="text-center font-ui-label text-base font-semibold leading-tight text-on-surface">
                {opt.label}
              </span>
              <span
                className={cn(
                  "flex items-center gap-1 font-caption text-[11px] uppercase tracking-widest transition-colors",
                  active ? "text-primary" : "text-on-surface-variant/60 group-hover:text-primary",
                )}
              >
                Choose <ChevronRight size={12} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
