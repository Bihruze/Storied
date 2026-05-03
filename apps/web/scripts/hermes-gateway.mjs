#!/usr/bin/env node
/**
 * Storied Hermes Gateway Adapter
 * ------------------------------------------------------------------
 *
 * Implements the Hermes Skill HTTP shape (POST /agent/{action},
 * GET /agent/status) for the `storied` skill, by **really** invoking
 * the skill package's Python subagents via child_process.
 *
 * This is a drop-in replacement for the Nous Research Hermes runtime
 * for the actions Storied exercises in the demo; for actions outside
 * its scope (chapter rendering, generate-chapter, import-book, tts)
 * the gateway returns 501, and the Storied Next.js route falls back
 * to its in-process backend.
 *
 * Why a separate process?
 *   - Proves the skill package is installable and exercised end-to-end:
 *     the Python detector under skills/storied/scripts/ is what runs.
 *   - Storied falls back gracefully when the gateway is down, so the
 *     demo never hard-errors.
 *   - You can swap this adapter for the upstream Hermes binary by
 *     pointing HERMES_GATEWAY_URL at it instead — same JSON shape.
 *
 * Run:
 *     pnpm gateway          # from apps/web
 *     PORT=4001 node scripts/hermes-gateway.mjs
 */
import http from "node:http";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// scripts/hermes-gateway.mjs lives at apps/web/scripts/, the skill package
// at the repo root under skills/storied/. Resolve once at boot.
const SKILL_ROOT = path.resolve(__dirname, "../../../skills/storied");
const SCRIPTS_DIR = path.join(SKILL_ROOT, "scripts");
const PORT = Number(process.env.PORT) || 4001;
const PYTHON = process.env.PYTHON_BIN || "python3";

const ADAPTER_INFO = {
  gatewayName: "storied-hermes-adapter",
  gatewayVersion: "0.1.0",
  skillName: "storied",
  skillVersion: "0.1.0",
  runner: PYTHON,
  realSubagents: ["tutor-shadow", "level-probe"],
  fallbackActions: [
    "chapter",
    "generate-chapter",
    "import-book",
    "search-volumes",
    "tts",
    "daily-plan",
    "summarize-chapter",
  ],
};

function log(...args) {
  const ts = new Date().toISOString().slice(11, 19);
  console.log(`[gateway ${ts}]`, ...args);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

/**
 * Spawn a Python subagent with argv and collect stdout. Stderr is mirrored
 * to the gateway log so a broken script doesn't fail silently.
 */
function runPython(scriptName, args) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(SCRIPTS_DIR, scriptName);
    const proc = spawn(PYTHON, [scriptPath, ...args]);
    const out = [];
    const err = [];
    proc.stdout.on("data", (c) => out.push(c));
    proc.stderr.on("data", (c) => err.push(c));
    proc.on("error", reject);
    proc.on("close", (code) => {
      const stderr = Buffer.concat(err).toString("utf8");
      if (stderr.trim()) log(`  ${scriptName} stderr:`, stderr.trim());
      if (code !== 0) {
        return reject(
          new Error(
            `${scriptName} exited ${code}: ${stderr.trim().slice(0, 200)}`,
          ),
        );
      }
      try {
        resolve(JSON.parse(Buffer.concat(out).toString("utf8")));
      } catch (e) {
        reject(
          new Error(
            `${scriptName} produced non-JSON output: ${String(e).slice(0, 120)}`,
          ),
        );
      }
    });
  });
}

// ---------------- handlers ----------------

async function handleTutorShadow(body) {
  const l1 = body.l1 || "tr";
  const utterance = body.utterance || "";
  if (!utterance.trim()) {
    throw Object.assign(new Error("utterance required"), { status: 400 });
  }
  const py = await runPython("transfer_error_detector.py", [
    "--l1",
    l1,
    "--utterance",
    utterance,
  ]);
  // Reshape: Python returns { l1, utterance, errors[] } with a slightly
  // richer schema. The Storied client expects { errors, inCharacterCorrection,
  // narrativeReply }. We map errors and let the in-process side handle the
  // character correction + narrative reply by signalling 501 if those are
  // requested without an utterance — but here we keep it simple and only
  // surface errors from the Python detector. The Storied route handles
  // the rest of the shape in fallback if needed.
  return {
    errors: (py.errors ?? []).map((e) => ({
      id: e.id,
      category: e.category,
      correct: e.correct,
      confidence: e.confidence,
    })),
    inCharacterCorrection: null,
    narrativeReply: undefined,
    meta: {
      gateway: ADAPTER_INFO.gatewayName,
      runner: PYTHON,
      detectorCount: (py.errors ?? []).length,
    },
  };
}

async function handleLevelProbe(body) {
  const turns = body.turns ?? [];
  if (!Array.isArray(turns) || turns.length === 0) {
    throw Object.assign(new Error("turns required (non-empty array)"), {
      status: 400,
    });
  }
  // cefr_estimator.py expects a JSON file path on --transcript.
  // Write a temp file with shape { user_turns: [...] }, run, then clean up.
  const dir = mkdtempSync(path.join(tmpdir(), "storied-probe-"));
  const transcriptPath = path.join(dir, "transcript.json");
  try {
    writeFileSync(
      transcriptPath,
      JSON.stringify({ user_turns: turns }),
      "utf8",
    );
    const py = await runPython("cefr_estimator.py", [
      "--transcript",
      transcriptPath,
    ]);
    return {
      cefr: py.cefr_estimate,
      confidence: py.confidence,
      features: py.observed_features,
      firstChapterRecommendation: py.first_chapter_recommendation,
      provenance: "python-subagent",
      meta: { gateway: ADAPTER_INFO.gatewayName, runner: PYTHON, score: py.score },
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const HANDLERS = {
  "tutor-shadow": handleTutorShadow,
  "level-probe": handleLevelProbe,
};

// ---------------- request loop ----------------

const server = http.createServer(async (req, res) => {
  // Permit Storied dev server to fetch the gateway from a different origin
  // when running on alternate ports.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (!url.pathname.startsWith("/agent/")) {
    return send(res, 404, { error: "not_found", path: url.pathname });
  }
  const action = url.pathname.slice("/agent/".length);

  if (req.method === "GET" && action === "status") {
    return send(res, 200, {
      ...ADAPTER_INFO,
      gateway: true,
      uptimeMs: Math.round(process.uptime() * 1000),
    });
  }

  if (req.method !== "POST") {
    return send(res, 405, { error: "method_not_allowed", action });
  }

  log(`POST /agent/${action}`);

  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    return send(res, 400, { error: "invalid_json", detail: String(err) });
  }

  const handler = HANDLERS[action];
  if (!handler) {
    return send(res, 501, {
      error: "not_implemented_in_gateway",
      action,
      hint: `This adapter only implements the real-Python subagents: ${ADAPTER_INFO.realSubagents.join(", ")}. The Storied Next.js route falls back to the in-process backend for the rest.`,
    });
  }

  try {
    const result = await handler(body);
    log(`  ${action} ok`);
    return send(res, 200, result);
  } catch (err) {
    const status = err.status ?? 500;
    log(`  ${action} failed (${status}):`, err.message ?? err);
    return send(res, status, {
      error: "handler_error",
      action,
      detail: err.message ?? String(err),
    });
  }
});

server.listen(PORT, () => {
  log(`storied-hermes-adapter listening on http://localhost:${PORT}`);
  log(`  skill: ${SKILL_ROOT}`);
  log(`  python: ${PYTHON}`);
  log(`  real subagents: ${ADAPTER_INFO.realSubagents.join(", ")}`);
  log(`  fallback (returns 501 → Storied falls back in-process): ${ADAPTER_INFO.fallbackActions.join(", ")}`);
});

process.on("SIGINT", () => {
  log("shutting down");
  server.close(() => process.exit(0));
});
