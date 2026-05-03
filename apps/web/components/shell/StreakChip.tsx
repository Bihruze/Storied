"use client";

import { Flame } from "lucide-react";
import { useProfileStore } from "@/lib/store/profile";

export function StreakChip() {
  const streak = useProfileStore((s) => s.streak);

  return (
    <div className="hidden items-center gap-2 rounded-full border border-primary-container bg-primary-container/10 px-3 py-1 lg:flex">
      <Flame size={14} className="text-primary" />
      <span className="font-technical text-caption text-primary">
        {streak} day streak
      </span>
    </div>
  );
}
