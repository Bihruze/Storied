"use client";

/**
 * Browser SpeechSynthesis wrapper used by the audio player and the
 * shadowing target. In production this is replaced by pre-rendered MiniMax
 * audio served from CDN; the browser fallback keeps the demo audible without
 * any API keys.
 */

export interface SpeakOptions {
  text: string;
  rate?: number; // 0.1..10, default 1
  pitch?: number; // 0..2, default 1
  voicePreference?: "male-uk" | "female-uk" | "male-us" | "female-us" | "default";
  /**
   * Optional char-index offset into `text`. The utterance starts at
   * `text.slice(startCharIndex)`; boundary callbacks add the offset back so
   * the consumer's char index is always relative to the original text.
   *
   * SpeechSynthesis has no real pause/resume across mounts, so this is the
   * pragmatic "resume near where you left off" hook.
   */
  startCharIndex?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (e: SpeechSynthesisErrorEvent) => void;
  onBoundary?: (charIndex: number) => void;
}

export function isSpeechSynthesisAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let cachedVoices: SpeechSynthesisVoice[] | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (cachedVoices && cachedVoices.length) return resolve(cachedVoices);
    const synth = window.speechSynthesis;
    let voices = synth.getVoices();
    if (voices.length) {
      cachedVoices = voices;
      return resolve(voices);
    }
    const handler = () => {
      voices = synth.getVoices();
      cachedVoices = voices;
      synth.removeEventListener("voiceschanged", handler);
      resolve(voices);
    };
    synth.addEventListener("voiceschanged", handler);
  });
}

function pickVoice(
  voices: SpeechSynthesisVoice[],
  pref: SpeakOptions["voicePreference"],
): SpeechSynthesisVoice | undefined {
  const uk = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith("en-gb");
  const us = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().startsWith("en-us");
  const male = (v: SpeechSynthesisVoice) => /male|david|alex|daniel|fred/i.test(v.name);
  const female = (v: SpeechSynthesisVoice) => /female|samantha|kate|karen|tessa|moira/i.test(v.name);

  switch (pref) {
    case "male-uk":
      return voices.find((v) => uk(v) && male(v)) ?? voices.find(uk);
    case "female-uk":
      return voices.find((v) => uk(v) && female(v)) ?? voices.find(uk);
    case "male-us":
      return voices.find((v) => us(v) && male(v)) ?? voices.find(us);
    case "female-us":
      return voices.find((v) => us(v) && female(v)) ?? voices.find(us);
    default:
      return voices.find(uk) ?? voices.find((v) => v.lang.startsWith("en"));
  }
}

export async function speak(opts: SpeakOptions): Promise<void> {
  if (!isSpeechSynthesisAvailable()) {
    opts.onError?.({} as SpeechSynthesisErrorEvent);
    return;
  }
  const synth = window.speechSynthesis;
  // Cancel anything currently playing
  synth.cancel();
  const voices = await loadVoices();

  // Resume offset: clamp into range, then trim the utterance text so the
  // browser starts speaking from `start` instead of position 0. We adjust
  // boundary callbacks below to add the offset back.
  const start = Math.max(0, Math.min(opts.startCharIndex ?? 0, opts.text.length));
  const utteranceText = start > 0 ? opts.text.slice(start) : opts.text;

  const u = new SpeechSynthesisUtterance(utteranceText);
  u.rate = opts.rate ?? 0.95;
  u.pitch = opts.pitch ?? 1;
  const voice = pickVoice(voices, opts.voicePreference);
  if (voice) u.voice = voice;

  if (opts.onStart) u.addEventListener("start", opts.onStart);
  if (opts.onEnd) u.addEventListener("end", opts.onEnd);
  if (opts.onError) u.addEventListener("error", opts.onError);

  if (opts.onBoundary) {
    let boundaryFired = false;
    let fallbackTimer: ReturnType<typeof setInterval> | null = null;
    const startedAt = Date.now();

    u.addEventListener("boundary", (ev) => {
      boundaryFired = true;
      if (fallbackTimer) {
        clearInterval(fallbackTimer);
        fallbackTimer = null;
      }
      // SpeechSynthesisEvent has charIndex on browsers that support it.
      // Add the resume offset back so the consumer maps to the original
      // text positions, not the trimmed utterance.
      const idx = (ev as SpeechSynthesisEvent).charIndex ?? 0;
      opts.onBoundary?.(idx + start);
    });

    // Safari (and a few mobile Chromiums) never fire `boundary` events for
    // SpeechSynthesisUtterance. If 2 seconds elapse without a single boundary
    // tick, fall back to a WPM-based timer that walks the char index forward
    // proportionally to elapsed time. Average English narration ~165 WPM at
    // rate=1, ~5 chars/word, scaled by the requested rate.
    setTimeout(() => {
      if (boundaryFired) return;
      const charsPerSecond = ((opts.rate ?? 0.95) * 165 * 5) / 60;
      const totalChars = opts.text.length;
      fallbackTimer = setInterval(() => {
        const elapsedSec = (Date.now() - startedAt) / 1000;
        // Walk forward from the resume offset (`start`) so boundary
        // indices stay relative to the original text.
        const idx = Math.min(
          totalChars - 1,
          start + Math.round(elapsedSec * charsPerSecond),
        );
        opts.onBoundary?.(idx);
        if (idx >= totalChars - 1 && fallbackTimer) {
          clearInterval(fallbackTimer);
          fallbackTimer = null;
        }
      }, 250);
    }, 2000);

    const cleanup = () => {
      if (fallbackTimer) {
        clearInterval(fallbackTimer);
        fallbackTimer = null;
      }
    };
    u.addEventListener("end", cleanup);
    u.addEventListener("error", cleanup);
  }

  synth.speak(u);
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisAvailable()) return;
  window.speechSynthesis.cancel();
}

export function isSpeaking(): boolean {
  if (!isSpeechSynthesisAvailable()) return false;
  return window.speechSynthesis.speaking;
}

// ----- Agent-mediated TTS (MiniMax with browser fallback) -----------------

let activeAgentAudio: HTMLAudioElement | null = null;

/**
 * Push a one-per-session notice into the agent activity stream when the
 * agent backend returns provider:"browser" (MINIMAX_API_KEY missing).
 * Without this signal a learner in `hermes` mode quietly hears browser
 * SpeechSynthesis and assumes that's what "MiniMax" sounds like.
 */
function notifyMinimaxFallbackOnce(): void {
  if (typeof window === "undefined") return;
  const flag = "storied-minimax-fallback-notified";
  if (window.sessionStorage.getItem(flag)) return;
  window.sessionStorage.setItem(flag, "1");

  // Lazy-import to avoid pulling the agent-activity store into every
  // place that imports `lib/audio.ts`.
  void import("@/lib/store/agentActivity").then(({ useAgentActivityStore }) => {
    useAgentActivityStore.getState().log({
      kind: "tts-render",
      summary: "MiniMax key not set — voicing through the browser instead.",
      detail: "Add MINIMAX_API_KEY to .env.local for expressive character TTS.",
      action: "This notice appears once per session.",
    });
  });
}

interface AgentTtsResponse {
  provider: "minimax" | "browser";
  audioDataUrl: string | null;
  durationMs?: number;
}

/**
 * Speak via the agent backend's `/api/agent/tts` action. When MINIMAX_API_KEY
 * is configured, the server returns a base64 data URL of expressive MiniMax
 * audio that we play through a real <audio> element. Otherwise the response
 * carries `audioDataUrl: null` and we fall back to browser SpeechSynthesis,
 * keeping the same callback contract so the UI doesn't have to branch.
 */
export async function speakViaAgent(opts: SpeakOptions): Promise<void> {
  // Stop any in-flight playback first.
  stopAgentSpeaking();
  stopSpeaking();

  let response: AgentTtsResponse | null = null;
  try {
    const res = await fetch("/api/agent/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: opts.text,
        voicePreference: opts.voicePreference,
      }),
    });
    if (res.ok) {
      response = (await res.json()) as AgentTtsResponse;
    }
  } catch {
    // Network or server error — fall through to browser SpeechSynthesis.
  }

  if (response?.audioDataUrl) {
    const audio = new Audio(response.audioDataUrl);
    audio.playbackRate = opts.rate ?? 1;
    activeAgentAudio = audio;
    audio.addEventListener("play", () => opts.onStart?.());
    audio.addEventListener("ended", () => {
      if (activeAgentAudio === audio) activeAgentAudio = null;
      opts.onEnd?.();
    });
    audio.addEventListener("error", () => {
      if (activeAgentAudio === audio) activeAgentAudio = null;
      // Fall back to SpeechSynthesis on playback error.
      void speak(opts);
    });
    try {
      await audio.play();
    } catch {
      activeAgentAudio = null;
      await speak(opts);
    }
    return;
  }

  // We're in agent mode but the server returned no audio URL — Storied
  // is in 'hermes' agentMode but MINIMAX_API_KEY is missing. Surface a
  // once-per-session notice in the agent activity stream so the user
  // sees why their "live MiniMax" demo is voicing through the browser.
  if (response && response.provider === "browser") {
    notifyMinimaxFallbackOnce();
  }

  // No MiniMax / no key: hit the browser path.
  await speak(opts);
}

export function stopAgentSpeaking(): void {
  if (activeAgentAudio) {
    try {
      activeAgentAudio.pause();
      activeAgentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAgentAudio = null;
  }
}
