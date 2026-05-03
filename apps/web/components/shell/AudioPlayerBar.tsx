"use client";

import { useTranslations } from "next-intl";
import { Play, Pause, Rewind, FastForward, Volume2, AudioLines } from "lucide-react";
import { useAudioStore } from "@/lib/store/audio";
import { cn } from "@/lib/utils";

const SPEEDS = [0.75, 1, 1.25, 1.5];

export function AudioPlayerBar() {
  const t = useTranslations("player");
  // Individual selectors keep references stable.
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const track = useAudioStore((s) => s.track);
  const togglePlay = useAudioStore((s) => s.togglePlay);
  const speed = useAudioStore((s) => s.speed);
  const setSpeed = useAudioStore((s) => s.setSpeed);

  return (
    <footer className="fixed bottom-0 left-0 z-50 flex h-[72px] w-full items-center justify-between border-t border-outline-variant bg-surface-container-lowest/95 px-xl shadow-soft-lg backdrop-blur-md">
      {/* Left: track info */}
      <div className="flex w-1/3 items-center gap-md">
        <div className="relative">
          <div
            className={cn(
              "h-12 w-12 overflow-hidden rounded-md bg-surface-container",
              !track && "opacity-40"
            )}
          >
            {track?.avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={track.avatarSrc}
                alt={track.character ?? "Character"}
                className="h-full w-full object-cover grayscale"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-on-surface-variant">
                <AudioLines size={20} />
              </div>
            )}
          </div>
          {isPlaying && (
            <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-surface-container-lowest bg-primary">
              <AudioLines size={8} className="text-on-primary" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-ui-label text-ui-label font-bold text-on-background">
            {track?.title ?? t("nothingPlaying")}
          </div>
          <div className="truncate font-caption text-caption text-primary">
            {track ? `${track.character} • ${track.context}` : t("pickChapter")}
          </div>
        </div>
      </div>

      {/* Center: transport */}
      <div className="flex w-1/3 flex-col items-center gap-1">
        <div className="flex items-center gap-lg">
          <button
            type="button"
            disabled={!track}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container hover:text-primary active:scale-95 disabled:opacity-30"
            aria-label={t("rewind")}
          >
            <Rewind size={20} />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            disabled={!track}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary shadow-soft-lg transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-40"
            aria-label={isPlaying ? t("pause") : t("play")}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
          </button>
          <button
            type="button"
            disabled={!track}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container hover:text-primary active:scale-95 disabled:opacity-30"
            aria-label={t("forward")}
          >
            <FastForward size={20} />
          </button>
        </div>
        <div className="mt-1 flex h-3 items-center gap-0.5">
          {[2, 4, 6, 3, 5, 8, 4, 6, 2, 4, 7, 3, 5, 4, 2].map((h, i) => (
            <div
              key={i}
              className={cn(
                "w-[3px] rounded-full bg-primary",
                isPlaying ? "" : "opacity-40"
              )}
              style={{ height: `${h * 2}px` }}
            />
          ))}
        </div>
      </div>

      {/* Right: speed + volume + status */}
      <div className="flex w-1/3 items-center justify-end gap-md">
        <div className="flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className={cn(
                "min-h-[32px] min-w-[36px] rounded-full px-2 py-1 font-technical text-[11px] font-bold transition-colors",
                speed === s
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:bg-surface-container",
              )}
              aria-label={t("speed", { x: s })}
              title={`Speed ${s}x`}
            >
              {s}×
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <Volume2 size={16} className="text-on-surface-variant" />
          <div className="h-1 w-20 rounded-full bg-surface-container">
            <div className="h-full w-2/3 rounded-full bg-primary/60" />
          </div>
        </div>
        <span className="hidden font-technical text-[10px] font-bold uppercase tracking-widest text-on-surface-variant md:inline">
          {!track ? t("standby") : isPlaying ? t("playing") : t("paused")}
        </span>
      </div>
    </footer>
  );
}
