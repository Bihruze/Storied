"use client";

import Image from "next/image";
import { useAudioStore } from "@/lib/store/audio";

export interface CharacterInfo {
  name: string;
  role: string;
  quote: string;
  portraitSrc: string;
  /** Per-character voice preference for chapter narration & dialog */
  voicePreference?: "male-uk" | "female-uk" | "male-us" | "female-us" | "default";
}

export function CharacterCard({ character }: { character: CharacterInfo }) {
  const isPlaying = useAudioStore((s) => s.isPlaying);

  return (
    <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-soft">
      <div className="relative h-48 bg-surface-container">
        <Image
          src={character.portraitSrc}
          alt={`${character.name} portrait`}
          fill
          priority
          className="object-cover grayscale contrast-125"
          sizes="320px"
        />
        {isPlaying && (
          <div className="absolute bottom-md left-md flex items-center gap-2 rounded-full bg-primary px-3 py-1 font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-primary">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-on-primary" />
            Speaking Now
          </div>
        )}
      </div>
      <div className="p-md">
        <h3 className="font-h2 text-xl text-on-surface">{character.name}</h3>
        <p className="mb-md font-caption text-caption italic text-on-surface-variant">
          {character.role}
        </p>
        <p className="font-ui-label text-ui-label leading-relaxed text-on-surface-variant">
          “{character.quote}”
        </p>
      </div>
    </div>
  );
}
