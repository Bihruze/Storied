"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Frown, Meh, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ResponseQuality = "still-learning" | "almost" | "got-it";

interface Props {
  disabled?: boolean;
  onSelect: (quality: ResponseQuality) => void;
}

export function ResponseButtonGroup({ disabled, onSelect }: Props) {
  const t = useTranslations("lexicon");
  useEffect(() => {
    if (disabled) return;
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "1") onSelect("still-learning");
      else if (e.key === "2") onSelect("almost");
      else if (e.key === "3") onSelect("got-it");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [disabled, onSelect]);

  const buttons: Array<{
    key: string;
    label: string;
    sublabel: string;
    quality: ResponseQuality;
    icon: React.ReactNode;
    bg: string;
    text: string;
    border: string;
    hoverBg: string;
  }> = [
    {
      key: "1",
      label: t("responseStillLearning"),
      sublabel: t("responseStillLearningSub"),
      quality: "still-learning",
      icon: <Frown size={28} />,
      bg: "bg-error-container/30",
      text: "text-error",
      border: "border-error/30",
      hoverBg: "hover:bg-error-container/60",
    },
    {
      key: "2",
      label: t("responseAlmost"),
      sublabel: t("responseAlmostSub"),
      quality: "almost",
      icon: <Meh size={28} />,
      bg: "bg-primary-container/15",
      text: "text-primary",
      border: "border-primary-container/40",
      hoverBg: "hover:bg-primary-container/30",
    },
    {
      key: "3",
      label: t("responseGotIt"),
      sublabel: t("responseGotItSub"),
      quality: "got-it",
      icon: <CheckCircle2 size={28} />,
      bg: "bg-tertiary-container/30",
      text: "text-tertiary",
      border: "border-tertiary/30",
      hoverBg: "hover:bg-tertiary-container/60",
    },
  ];

  return (
    <div className="grid w-full max-w-xl grid-cols-3 gap-3">
      {buttons.map((b) => (
        <button
          key={b.quality}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(b.quality)}
          className={cn(
            "group relative flex flex-col items-center gap-2 overflow-hidden rounded-lg border-2 px-md py-lg shadow-soft transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none",
            b.bg,
            b.border,
            b.hoverBg,
          )}
        >
          <kbd
            className={cn(
              "absolute right-3 top-3 rounded bg-surface-container-lowest/80 px-1.5 py-0.5 font-technical text-[11px] font-bold backdrop-blur-sm",
              b.text,
            )}
          >
            {b.key}
          </kbd>
          <span className={cn("transition-transform group-hover:scale-110", b.text)}>
            {b.icon}
          </span>
          <span className={cn("font-ui-label text-base font-semibold", b.text)}>
            {b.label}
          </span>
          <span className="font-caption text-[11px] italic text-on-surface-variant">
            {b.sublabel}
          </span>
        </button>
      ))}
    </div>
  );
}
