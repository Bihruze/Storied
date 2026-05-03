"use client";

import Image from "next/image";
import { Play, Pause } from "lucide-react";
import { useEffect, useState } from "react";
import { speakViaAgent, stopAgentSpeaking, stopSpeaking } from "@/lib/audio";
import { cn } from "@/lib/utils";

interface AudioPlaybackPanelProps {
  characterName: string;
  characterPortraitSrc: string;
  quote: string;
  voicePreference?: "male-uk" | "female-uk" | "male-us" | "female-us" | "default";
}

const refWaveform = [4, 6, 8, 5, 9, 11, 7, 10, 6, 8, 5, 9, 7, 10, 6, 8, 5, 9, 7, 4];

export function AudioPlaybackPanel({
  characterName,
  characterPortraitSrc,
  quote,
  voicePreference = "male-uk",
}: AudioPlaybackPanelProps) {
  const [playing, setPlaying] = useState(false);

  // Stop on unmount — both the MiniMax <audio> path and the SpeechSynthesis
  // fallback need explicit cleanup so audio doesn't keep playing across pages.
  useEffect(() => {
    return () => {
      stopAgentSpeaking();
      stopSpeaking();
    };
  }, []);

  const toggle = async () => {
    if (playing) {
      stopAgentSpeaking();
      stopSpeaking();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    // Routes through the agent backend: MiniMax expressive TTS when
    // MINIMAX_API_KEY is set; transparent browser SpeechSynthesis fallback
    // otherwise.
    await speakViaAgent({
      text: quote,
      voicePreference,
      onEnd: () => setPlaying(false),
      onError: () => setPlaying(false),
    });
  };

  return (
    <div className="flex flex-col items-center gap-md rounded-lg border border-outline-variant bg-surface-container-low p-lg">
      <div className="relative">
        <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-surface-container-lowest shadow-soft-lg">
          <Image
            src={characterPortraitSrc}
            alt={characterName}
            width={128}
            height={128}
            priority
            className="h-full w-full object-cover"
          />
        </div>
        <button
          type="button"
          onClick={toggle}
          className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary shadow-soft-lg transition-all hover:bg-primary/90 active:scale-95"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
        </button>
      </div>

      <p className="max-w-sm text-center font-reading-body text-base italic text-on-surface">
        “{quote}”
      </p>

      <div className="flex h-10 items-end gap-1">
        {refWaveform.map((h, i) => (
          <div
            key={i}
            className={cn(
              "w-1 rounded-full bg-primary-container transition-all duration-300",
              playing && "animate-pulse bg-primary"
            )}
            style={{ height: `${h * 3}px` }}
          />
        ))}
      </div>
    </div>
  );
}
