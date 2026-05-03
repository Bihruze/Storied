/**
 * Storied agent backend — same action shape the Hermes gateway exposes.
 *
 * When NEXT_PUBLIC_AGENT_MODE=hermes, the frontend hits these routes instead
 * of running the heuristics in the browser. With KIMI_API_KEY / MINIMAX_API_KEY
 * set, the handlers run the production pipeline (Kimi rewrite, MiniMax voice);
 * without them, they fall back to the same TS heuristics the browser uses.
 *
 * To replace this in-process backend with a real Hermes Skill running on a
 * separate gateway, set HERMES_GATEWAY_URL=http://your-host:port — requests
 * are then proxied transparently.
 */

import { NextResponse } from "next/server";
import {
  backendStatus,
  handleChapter,
  handleDailyPlan,
  handleGenerateChapter,
  handleImportBook,
  handleLevelProbe,
  handleRecommendBook,
  handleSearchVolumes,
  handleSummarizeChapter,
  handleTts,
  handleTutorShadow,
  type ChapterRequest,
  type DailyPlanRequest,
  type GenerateChapterRequest,
  type ImportBookRequest,
  type LevelProbeRequest,
  type RecommendBookRequest,
  type SearchVolumesRequest,
  type SummarizeChapterRequest,
  type TtsRequest,
  type TutorShadowRequest,
} from "@/lib/server/agent-handlers";

export const runtime = "nodejs";

const ALLOWED_ACTIONS = new Set([
  "chapter",
  "generate-chapter",
  "import-book",
  "level-probe",
  "search-volumes",
  "tutor-shadow",
  "tts",
  "status",
  "daily-plan",
  "summarize-chapter",
  "recommend-book",
]);

/**
 * Try the in-process handler for an action. Used as a fallback when the
 * Hermes gateway is configured but doesn't implement the action (501) or
 * is unreachable. Returns a NextResponse — null when the action is unknown
 * (caller should bubble a 404).
 */
async function runInProcess(action: string, body: unknown): Promise<NextResponse | null> {
  try {
    switch (action) {
      case "chapter":
        return NextResponse.json(await handleChapter(body as ChapterRequest));
      case "generate-chapter":
        return NextResponse.json(await handleGenerateChapter(body as GenerateChapterRequest));
      case "import-book":
        return NextResponse.json(await handleImportBook(body as ImportBookRequest));
      case "search-volumes":
        return NextResponse.json(await handleSearchVolumes(body as SearchVolumesRequest));
      case "level-probe":
        return NextResponse.json(await handleLevelProbe(body as LevelProbeRequest));
      case "tutor-shadow":
        return NextResponse.json(await handleTutorShadow(body as TutorShadowRequest));
      case "tts":
        return NextResponse.json(await handleTts(body as TtsRequest));
      case "daily-plan":
        return NextResponse.json(await handleDailyPlan(body as DailyPlanRequest));
      case "summarize-chapter":
        return NextResponse.json(await handleSummarizeChapter(body as SummarizeChapterRequest));
      case "recommend-book":
        return NextResponse.json(await handleRecommendBook(body as RecommendBookRequest));
      case "status":
        return NextResponse.json(backendStatus());
      default:
        return null;
    }
  } catch (err) {
    return NextResponse.json(
      {
        error: "handler_error",
        action,
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ action: string }> },
) {
  const { action } = await params;
  if (!ALLOWED_ACTIONS.has(action)) {
    return NextResponse.json({ error: `unknown action: ${action}` }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));

  // Gateway path: proxy to the configured Hermes runtime first. Fall back
  // to the in-process backend on:
  //   - 5xx (gateway broken)
  //   - 501 (action not implemented in the adapter)
  //   - network failure (gateway down / not started)
  // Bubble 4xx (real client errors) so the caller can surface them.
  const gatewayUrl = process.env.HERMES_GATEWAY_URL;
  if (gatewayUrl) {
    try {
      const upstream = await fetch(`${gatewayUrl}/agent/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
      if (upstream.ok) {
        const data = await upstream.json().catch(() => ({}));
        return NextResponse.json({ ...data, _via: "gateway" });
      }
      // Action not in the adapter, or adapter blew up — slip down to
      // the in-process handler for the same body.
      if (upstream.status === 501 || upstream.status >= 500) {
        const fallback = await runInProcess(action, body);
        if (fallback) {
          return fallback;
        }
      }
      // Real 4xx — let the caller see it.
      const data = await upstream.json().catch(() => ({}));
      return NextResponse.json(data, { status: upstream.status });
    } catch {
      // Network error — gateway down. Fall back transparently.
      const fallback = await runInProcess(action, body);
      if (fallback) return fallback;
      return NextResponse.json(
        {
          error: "gateway_unreachable_and_no_fallback",
          hint: "Gateway is down and no in-process handler matches. Unset HERMES_GATEWAY_URL or start the gateway.",
        },
        { status: 503 },
      );
    }
  }

  const inProcess = await runInProcess(action, body);
  if (inProcess) return inProcess;
  return NextResponse.json({ error: `unhandled: ${action}` }, { status: 500 });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ action: string }> },
) {
  const { action } = await params;
  // Status is the only GET-able action, useful for health checks.
  if (action !== "status") {
    return NextResponse.json({ error: "use POST" }, { status: 405 });
  }

  // Always start from the in-process status — it's the source of truth for
  // which API keys are configured. Then, if a gateway is reachable, merge
  // its adapter info on top and flip hermesGateway:true so BackendStatusCard
  // shows the gateway as live without losing the LLM key indicators.
  const localStatus = backendStatus();
  const gatewayUrl = process.env.HERMES_GATEWAY_URL;
  if (gatewayUrl) {
    try {
      const upstream = await fetch(`${gatewayUrl}/agent/status`, {
        method: "GET",
        cache: "no-store",
      });
      if (upstream.ok) {
        const adapterInfo = await upstream.json().catch(() => null);
        if (adapterInfo) {
          return NextResponse.json({
            ...localStatus,
            hermesGateway: true,
            gatewayAdapter: adapterInfo,
          });
        }
      }
    } catch {
      // Gateway down — keep hermesGateway false so the help accordion
      // surfaces "how to start the gateway" instead of pretending it's up.
    }
  }
  return NextResponse.json(localStatus);
}
