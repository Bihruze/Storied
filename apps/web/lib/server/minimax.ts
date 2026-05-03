/**
 * MiniMax expressive TTS client.
 *
 * MiniMax's text-to-audio API renders character-aware speech with prosody.
 * Used server-side when MINIMAX_API_KEY is present; otherwise null is
 * returned and the frontend falls back to browser SpeechSynthesis.
 *
 * Endpoint reference: https://api.minimax.chat/v1/t2a_v2
 */

const MINIMAX_BASE = process.env.MINIMAX_BASE_URL ?? "https://api.minimax.chat/v1";
const MINIMAX_GROUP_ID = process.env.MINIMAX_GROUP_ID ?? "";
const MINIMAX_MODEL = process.env.MINIMAX_MODEL ?? "speech-02-hd";

const VOICE_MAP: Record<string, string> = {
  // Mappings to MiniMax's preset voice IDs. Adjust to your account inventory.
  "male-uk": "English_BritishGentleman",
  "female-uk": "English_BritishLady",
  "male-us": "English_AmericanGentleman",
  "female-us": "English_AmericanLady",
  default: "English_AmericanGentleman",
};

export interface MinimaxRenderOptions {
  text: string;
  voicePreference?: keyof typeof VOICE_MAP;
  speed?: number;
  pitch?: number;
}

export interface MinimaxAudioResult {
  /** A data URL (base64) the client can play directly via <audio src=...> */
  audioDataUrl: string;
  durationMs: number;
}

export async function minimaxRender(
  opts: MinimaxRenderOptions,
): Promise<MinimaxAudioResult | null> {
  const apiKey = process.env.MINIMAX_API_KEY;
  if (!apiKey) return null;

  const url = MINIMAX_GROUP_ID
    ? `${MINIMAX_BASE}/t2a_v2?GroupId=${MINIMAX_GROUP_ID}`
    : `${MINIMAX_BASE}/t2a_v2`;

  const voiceId = VOICE_MAP[opts.voicePreference ?? "default"] ?? VOICE_MAP.default;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MINIMAX_MODEL,
      text: opts.text,
      stream: false,
      voice_setting: {
        voice_id: voiceId,
        speed: opts.speed ?? 1,
        pitch: opts.pitch ?? 0,
        emotion: "neutral",
      },
      audio_setting: {
        sample_rate: 32000,
        format: "mp3",
        channel: 1,
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`MiniMax error ${res.status}: ${text.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    data?: { audio?: string; duration?: number };
    base_resp?: { status_code?: number; status_msg?: string };
  };

  if (data.base_resp?.status_code && data.base_resp.status_code !== 0) {
    throw new Error(`MiniMax: ${data.base_resp.status_msg}`);
  }

  const hex = data.data?.audio;
  if (!hex) return null;

  // MiniMax returns hex-encoded audio bytes for non-streaming responses
  const bytes = Buffer.from(hex, "hex");
  const base64 = bytes.toString("base64");
  return {
    audioDataUrl: `data:audio/mp3;base64,${base64}`,
    durationMs: data.data?.duration ?? 0,
  };
}

export function hasMinimax(): boolean {
  return Boolean(process.env.MINIMAX_API_KEY);
}
