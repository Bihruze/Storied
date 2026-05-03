"use client";

import { create } from "zustand";
import { speak, stopSpeaking } from "@/lib/audio";
import { useProfileStore } from "@/lib/store/profile";

export interface AudioTrack {
  title: string;
  character: string;
  context: string;
  /** Full chapter text used as the spoken script */
  text: string;
  /** Char-index ranges of each paragraph in the full text. Used by the
   *  reader to highlight the currently-spoken paragraph during playback. */
  paragraphRanges: Array<{ start: number; end: number }>;
  voicePreference?: "male-uk" | "female-uk" | "male-us" | "female-us" | "default";
  avatarSrc?: string;
  /** ChapterKey ("bookId:chapterNumber") used to persist resume position
   *  in profile.lastAudioCharByChapter so re-opening the chapter resumes
   *  audio near where the learner stopped. */
  chapterKey?: string;
  /** Char index to resume from on next play(). Set by the reader when it
   *  reads the persisted offset on chapter mount. */
  resumeFromCharIndex?: number;
}

interface AudioState {
  isPlaying: boolean;
  track: AudioTrack | null;
  /** Char index inside `track.text` of the word currently being voiced.
   *  Updated by SpeechSynthesis boundary events. */
  playingCharIndex: number;
  /** Index of the currently-voiced paragraph derived from playingCharIndex */
  currentParagraph: number;
  /** Playback rate fed to SpeechSynthesis (0.5..2). */
  speed: number;
  setTrack: (track: AudioTrack | null) => void;
  /** Optional `startCharIndex` resumes near where the learner stopped. */
  play: (startCharIndex?: number) => void;
  pause: () => void;
  togglePlay: () => void;
  setSpeed: (speed: number) => void;
}

function paragraphFromCharIndex(
  ranges: AudioTrack["paragraphRanges"],
  charIndex: number,
): number {
  for (let i = 0; i < ranges.length; i++) {
    if (charIndex >= ranges[i].start && charIndex < ranges[i].end) return i;
  }
  return Math.max(0, ranges.length - 1);
}

export const useAudioStore = create<AudioState>((set, get) => ({
  isPlaying: false,
  track: null,
  playingCharIndex: 0,
  currentParagraph: -1,
  speed: 1,
  setTrack: (track) => {
    stopSpeaking();
    set({ track, isPlaying: false, playingCharIndex: 0, currentParagraph: -1 });
  },
  setSpeed: (speed) => {
    const { isPlaying, playingCharIndex } = get();
    set({ speed });
    // SpeechSynthesisUtterance.rate is read once when the utterance is
    // queued — changing it mid-stream has no effect. To make the speed
    // pills feel responsive, stop the active utterance and re-issue from
    // the current char index with the new rate. The 50ms gap is the
    // minimum browsers reliably honour between cancel() and speak().
    if (isPlaying) {
      stopSpeaking();
      setTimeout(() => {
        get().play(playingCharIndex);
      }, 50);
    }
  },
  play: (overrideStart) => {
    const { track, speed } = get();
    if (!track) return;
    const start = overrideStart ?? track.resumeFromCharIndex ?? 0;
    const startPara =
      start > 0 ? paragraphFromCharIndex(track.paragraphRanges, start) : 0;
    set({
      isPlaying: true,
      playingCharIndex: start,
      currentParagraph: startPara,
    });

    // Throttle persistence of the resume offset so we're not writing to
    // localStorage on every word boundary.
    let lastSavedAt = 0;
    speak({
      text: track.text,
      rate: speed,
      voicePreference: track.voicePreference,
      startCharIndex: start,
      onBoundary: (charIndex) => {
        const para = paragraphFromCharIndex(track.paragraphRanges, charIndex);
        set({ playingCharIndex: charIndex, currentParagraph: para });
        if (track.chapterKey) {
          const now = Date.now();
          if (now - lastSavedAt > 2000) {
            lastSavedAt = now;
            useProfileStore.getState().setChapterAudioChar(track.chapterKey, charIndex);
          }
        }
      },
      onEnd: () => {
        set({ isPlaying: false, currentParagraph: -1 });
        // Reaching the end clears the resume offset — next play starts
        // from the top.
        if (track.chapterKey) {
          useProfileStore.getState().setChapterAudioChar(track.chapterKey, 0);
        }
      },
      onError: () => set({ isPlaying: false, currentParagraph: -1 }),
    });
  },
  pause: () => {
    stopSpeaking();
    set({ isPlaying: false });
  },
  togglePlay: () => {
    const { isPlaying } = get();
    if (isPlaying) {
      stopSpeaking();
      set({ isPlaying: false });
    } else {
      get().play();
    }
  },
}));
