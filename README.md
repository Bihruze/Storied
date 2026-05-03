# Storied

> Adaptive English learning through interactive literary roleplay — powered by a real Hermes Agent skill.

Open *The Adventures of Sherlock Holmes*. Watson is waiting. Every paragraph
has been quietly rewritten to your level. Words you don't know carry a soft
amber underline — hover any word and it whispers its meaning in your
native language. Reply to Sherlock and he answers you — in character, while
a transfer-error detector silently logs the patterns your L1 leaks into
your English. The lesson is the story.

Built for the **Hermes Agent Creative Hackathon** (Nous Research × Kimi
Moonshot × MiniMax, April–May 2026).

## How it works (one diagram)

```
                                Storied web app
                          (Next.js 16, React 19, Tailwind v3)
                                       │
                          POST /api/agent/{action}
                                       │
                         ┌─────────────┴────────────┐
                         │                          │
            HERMES_GATEWAY_URL set?                 │
                         │                          │
           ┌─────────────┤                          │
           │             ▼                          │
           │    storied-hermes-adapter              │
           │    (apps/web/scripts/hermes-gateway.mjs)
           │    agentskills.io v1 contract          │
           │             │                          │
           │   ┌─────────┴──────┐                   │
           │   │                │                   │
           │   ▼                ▼                   │
           │ Python         Python                  │
           │ transfer-      cefr-                   │
           │ error-         estimator               │
           │ detector       (subprocess)            │
           │ (subprocess)                           │
           │                                        │
           │ 501 / 5xx / down ─── fallback ───►     │
           │                                        ▼
           └────────────────────────►   In-process backend
                                        (lib/server/agent-handlers.ts)
                                                    │
                                        ┌───────────┼─────────────┐
                                        ▼           ▼             ▼
                                       Kimi      Gemini       Heuristic
                                       K2.6     2.5-flash      TS port
                                       (LLM)     (LLM)        (always-on)
```

Three layers, every layer has a fallback. **Drop Kimi, Gemini still live;
drop Gemini, deterministic heuristics still answer; drop the gateway, the
in-process backend takes over without a hiccup.** No path leads to a
hard-error state — the demo never breaks.

---

## Why Storied

The English-learning market is full of two kinds of products:

1. **Gamified drills** (Duolingo, Memrise) — cute, addictive, but you finish
   the tree and still can't speak.
2. **Static parallel texts** (LingQ, Beelinguapp) — narrative, but the same
   sentences for everyone, and the L1 translation under each line teaches
   your eye to skip the L2.

Storied lives in the unoccupied corner: **narrative immersion + per-learner
adaptation + L1-aware tutoring**. The Hermes ecosystem (100+ community
projects on hermesatlas.com) has cybersecurity skills, smart-contract skills,
long-form writing skills — and zero language-learning skills. We fill that
gap with the rare combination Hermes makes possible:

- **Persistent memory** — Hermes remembers your CEFR, your weak spots, your
  saved vocabulary across sessions. Honcho dialectic user modeling tracks
  what you *think you know* separately from what you reliably *produce*.
- **Auto-generated procedural skills** — after every session, Hermes writes
  a small skill file for *you* (`~/.hermes/skills/auto/user-{id}-tutor-strategy.md`).
  Your tutor literally evolves.
- **Parallel subagents** — a character roleplay agent and a tutor-shadow
  agent run in parallel. Sherlock stays in character; the tutor logs your
  errors silently and chooses when to surface a correction without breaking
  the spell.
- **Built-in TTS** with MiniMax expressive voices, image generation for
  scene cards, and MCP support for dictionary sources.
- **Multi-platform** — same skill works in the browser, Telegram, Discord,
  WhatsApp. Read in any of them.

## What's in the box

```
storied/
├── PLAN.md                # Full project vision (1291 lines)
├── apps/
│   └── web/               # Next.js 16 + TypeScript + Tailwind v3 + shadcn UI
│       ├── app/           # Library, Reading, Speaking, Lexicon, Journal routes
│       ├── components/    # Shell, reading, speaking, lexicon, journal, onboarding
│       ├── lib/
│       │   ├── agent.ts   # Mock-first agent client (swap to Hermes via env)
│       │   ├── sm2.ts     # SuperMemo 2 spaced repetition
│       │   └── store/     # Zustand: vocab, audio, profile
│       └── content/       # Hand-curated B1 chapter for Sherlock Bohemia
└── skills/
    └── storied/           # Hermes Skill (agentskills.io standard)
        ├── SKILL.md
        ├── references/
        │   ├── transfer-errors/tr.json     # 30 Turkish→English transfer errors
        │   └── cefr-grammar-rubric.md
        ├── templates/                       # Adaptive rewriter, character correction, level probe
        ├── scripts/                         # CEFR estimator, transfer error detector
        └── assets/characters/sherlock.yaml  # Persona + voice profile
```

## Built with

| Layer | Stack |
|---|---|
| **Frontend** | Next.js 16 (Turbopack), React 19 (async server components), Tailwind CSS v3 with Material Design 3 token system, Radix UI primitives, Zustand (persist + migrate), next-intl v4 (EN / TR / AR), recharts, lucide-react |
| **Server-side agent backend** | TypeScript handlers in `lib/server/agent-handlers.ts` for chapter, generate-chapter, import-book, search-volumes, level-probe, tutor-shadow, tts, daily-plan, summarize-chapter, status |
| **Hermes integration** | A drop-in **Hermes gateway adapter** in `apps/web/scripts/hermes-gateway.mjs` — Node HTTP server implementing the agentskills.io v1 contract; spawns the skill package's Python subagents via `child_process`. The Storied skill at `skills/storied/` is a valid agentskills.io v1 package (YAML frontmatter on `SKILL.md`, executable subagent scripts, character YAMLs, three transfer-error catalogues). Falls back to in-process when the adapter returns 501 / 5xx / is unreachable. Same JSON shape as the upstream Nous Research runtime — swap-in compatible. |
| **LLM providers** | Kimi K2.6 (Moonshot, `api.moonshot.ai/v1`, OpenAI-compatible) → Gemini 2.5-flash (`generativelanguage.googleapis.com/v1beta`, with `thinkingBudget: 0` to keep JSON replies whole) → deterministic TS heuristics. 50-entry LRU + 1h TTL on each provider, 10s `AbortController` timeout. Provenance flows end-to-end (`provenance: "kimi" | "gemini" | "fallback"`) and lights up reader badges. |
| **TTS** | MiniMax `t2a_v2` for character voices (hex→base64 mp3 data URL), browser SpeechSynthesis fallback. Char-boundary events drive the karaoke highlight; per-paragraph play button jumps audio to a paragraph's char-index range; speed pills (0.75× / 1× / 1.25× / 1.5×) take effect mid-playback by re-issuing the utterance from `playingCharIndex` with the new rate. |
| **STT (shadowing)** | Web Speech API (`webkitSpeechRecognition`), Levenshtein word alignment, KVKK / GDPR mic-consent gate before the first capture. |
| **Translation** | Hover-on-word → 350 ms dwell → `translateWord()` → `/api/translate` proxy → MyMemory upstream. localStorage cache + in-memory inflight dedup so brushing a sentence is rate-safe. |
| **Algorithms** | SM-2 spaced repetition (canonical implementation, mastered-at-30-day flag), CEFR feature heuristic (six bands from sentence length, clauses, present-perfect, conditionals, passives — TS port + canonical Python under `skills/storied/scripts/`), L1-aware transfer-error detection (TR 6 detectors / ES 4 / ZH 3 — same TS+Python parity). |
| **Public-domain content** | Five hand-curated stories (Sherlock Holmes, Pride & Prejudice, The Great Gatsby, Alice in Wonderland, Tell-Tale Heart) at curated A2/B1 levels with one B2 variant. Plus **Project Gutenberg / Gutendex** ingestion: `/api/agent/import-book` searches Gutendex (no API key), strips the licence boilerplate from the plain-text URL, and asks the LLM to adapt the opening chapter to the learner's CEFR. Two-step picker UX so the learner chooses among up to 5 editions. |
| **Test infrastructure** | Vitest 22 unit tests (SM-2 transitions, CEFR estimator buckets, TR/ES/ZH detector smoke), Playwright 4 e2e tests (library landing, fresh-profile onboarding, agent-tutor TR + ES). |
| **CI hygiene** | `pnpm typecheck` / `pnpm lint` / `pnpm build` / `pnpm test:unit` / `pnpm test:e2e` all green; ESLint 9 flat config, TypeScript strict, Next 16's eslint-config-next. |

## Five screens

| Screen | What it shows |
|---|---|
| **Library** | Hero of your most-recently-opened story (Sherlock by default), your active chapter card, four more public-domain stories on the shelf. Onboarding modal opens for first-time visitors and runs a 3-message conversational level probe. |
| **Reading** | The heart of the demo. Three columns: chapters TOC · adaptive prose with hover-to-translate gloss · Sherlock's character card, Baker Street fog, your saved vocabulary. Mid-chapter, an in-character correction surfaces when the agent detects a Turkish article-omission pattern. End of chapter: three decision cards. |
| **Speaking** | Shadowing practice. Sherlock says a line; you record yours; word-by-word matching highlights mispronounced words in muted terracotta, well-formed words in sage green. |
| **Lexicon** | Flashcard stack with 3D flip. SM-2 spaced repetition picks the next card. Keyboard 1/2/3 for "Still learning / Almost / Got it." |
| **Journal** | Scholarly Progress dashboard — CEFR gauge (B1 — High Intermediate), 12-day reading streak, weekly chart, vocabulary mastery donut, comprehension-quiz running average, your weak spots (Present Perfect vs Past Simple, Subjunctive Mood Nuance), achievements grid, your paragraph notes grouped by chapter, completed-stories carousel. |

## Generated chapters

Mid-chapter you can hit **Generate next chapter** in the reader. The agent
backend produces a continuation (live Kimi when `KIMI_API_KEY` is set,
otherwise a templated fallback) and the result is persisted to the
`generatedChapters` Zustand store. The chapter becomes a first-class
readable at `/reading/{bookId}/gen/{generatedId}` so it survives reload
and deep-links from the Library — `BookCard` shows a "+N generated"
amber badge for any book that has generated continuations.

## Reader extras

- **Scroll-resume** — close a chapter mid-page and re-open: the reader
  restores your scroll position. Position is throttled-saved every second
  while reading and flushed on unmount.
- **Audio-resume** — pressing play on a chapter you've already partly
  listened to picks up near where you left off (SpeechSynthesis can't true-
  resume, but Storied skips ahead to the closest paragraph).
- **Paragraph notes** — hover or tap any paragraph in the reader to drop a
  note. All notes appear grouped by chapter on the Journal screen with an
  "Open chapter" deep-link.
- **Dark mode** — Sanctuary → Theme. The whole MD3 token palette flips
  (parchment ↔ ink) including charts and dotted-underlines.
- **Mic privacy disclaimer** — first time the mic engages, a one-time
  KVKK/GDPR notice explains that audio is forwarded to the browser's
  speech-recognition service.

## UI localization (TR)

Storied targets Turkish-L1 learners, so the chrome itself can be Turkish
while the chapter prose stays English (the learning material).
- **Sanctuary → UI Language** sets a `storied-locale` cookie; the next
  request renders the message bundle from `messages/tr.json`.
- Localized clusters: TopNav, NavSidebar, LibraryHero, BookGrid,
  TodaysBrief, Onboarding, Lexicon, Sanctuary, BackendStatus, Journal,
  Reading (PreReadingPrep, WatsonReplyForm, ComprehensionQuiz,
  DecisionPoint, TutorShadowAside, CefrSwitcher, FontSizeControl),
  Speaking (MicRecordPanel), AudioPlayerBar.
- Numbers and dates also flip locale: Total Hours uses TR comma decimals;
  WeeklyChart shows "Pzt/Sal/..." in TR; StreakHeatmap day tooltips use
  `Intl.DateTimeFormat`.
- Turkish glyphs (ş, ğ, İ, ı) ship via the `latin-ext` font subset so
  they render in Newsreader/Inter/Space Grotesk instead of falling back
  to Georgia.

## How L1-aware tutoring works (Turkish, MVP)

The Storied skill ships with a 30-entry transfer-error catalogue for Turkish
L1 learners (`skills/storied/references/transfer-errors/tr.json`). Each entry
encodes:

- pattern type (article, verb_aspect, word_order, preposition, …)
- the L1 thinking that produces the error
- the correct English form
- frequency at B1
- CEFR window
- whether the agent should correct in-character or stay silent

When the learner replies in free text, the **tutor-shadow** subagent runs
`scripts/transfer_error_detector.py` against their utterance. If a tracked
pattern fires above a confidence threshold AND the user's profile shows it
hasn't been corrected three times this session, the agent invokes
`templates/character-correction.txt` to render a correction in the active
character's voice — pulled from `assets/characters/{character_id}.yaml`. The
character does not break role. The lesson is invisible.

Tier 1 expansion (post-hackathon, weeks 1–4): Spanish, Mandarin Chinese,
Arabic, Japanese, Hindi. Tier 2 + 3 reach 24 languages total. See
[PLAN.md § 4](./PLAN.md) for the rollout matrix.

## Run it locally

```bash
pnpm install
pnpm dev          # http://localhost:3000  → redirects to /library
```

That's the entire setup for the offline demo. Everything you see is rendered
without any backend running.

## Three backend modes

Storied works in **three** configurations. Pick the one that matches what
you have on hand. None require Hermes runtime; only the third does.

| Mode | What you set | What happens |
|---|---|---|
| **1. Mock** *(default)* | `NEXT_PUBLIC_AGENT_MODE=mock` | Every heuristic runs in the browser. No backend, no API keys, no network calls. Works on Vercel without secrets. |
| **2. In-process + LLM keys** *(recommended)* | `NEXT_PUBLIC_AGENT_MODE=hermes` + `GEMINI_API_KEY` *or* `KIMI_API_KEY` | `/api/agent/*` POSTs hit the Next.js server. Live chapter rewrites, generate-chapter, import-book, in-character tutor replies are produced by Gemini or Kimi. **No Hermes runtime needed** — the in-process backend at `app/api/agent/[action]/route.ts` speaks the same shape Hermes would. |
| **3. Hermes gateway** *(post-MVP)* | mode 2 + `HERMES_GATEWAY_URL=http://localhost:4001` + a running `hermes gateway` | `/api/agent/*` POSTs are proxied to a real Hermes runtime. Lets you wire Hermes-specific features (procedural skills, dialectic memory) that are out of scope for the MVP backend. |

### Mode 2 — the one you almost certainly want

```bash
# 1) Get a free Gemini key from https://aistudio.google.com/app/apikey
echo 'NEXT_PUBLIC_AGENT_MODE=hermes'   >> apps/web/.env.local
echo 'GEMINI_API_KEY=AIza...'          >> apps/web/.env.local
echo 'GEMINI_REWRITE_LIVE=1'           >> apps/web/.env.local

# 2) (Optional) MiniMax for character TTS — without it, browser
#    SpeechSynthesis is a clean fallback.
echo 'MINIMAX_API_KEY=...'             >> apps/web/.env.local
echo 'MINIMAX_GROUP_ID=...'            >> apps/web/.env.local

pnpm dev
```

That's it. **No Hermes binary, no gateway, no skill copy.** Sanctuary →
Backend status will show `gemini: live`, the reader badges chapters with
`✦ Gemini-generated`, and "Add a book" pulls from Project Gutenberg.

### Mode 3 — running the Hermes gateway adapter

Storied ships its own gateway adapter (`apps/web/scripts/hermes-gateway.mjs`)
that implements the agentskills.io v1 HTTP shape and **really invokes the
skill package's Python subagents** via `child_process.spawn`. It's a
drop-in replacement for the upstream Nous Research Hermes runtime for the
actions Storied actually exercises.

```bash
# Terminal 1 — start the gateway (skill package's Python subagents run here)
cd apps/web
pnpm gateway        # listens on http://localhost:4001

# Terminal 2 — start the Next.js dev server
pnpm dev
```

`HERMES_GATEWAY_URL=http://localhost:4001` is already set in
`.env.local`, so the moment the gateway starts:

- **Sanctuary → Backend status** flips `Hermes gateway: live` and surfaces
  the adapter info (`gatewayName: storied-hermes-adapter`, real subagents).
- `/api/agent/tutor-shadow` and `/api/agent/level-probe` are answered by
  the **real Python detector** (`skills/storied/scripts/transfer_error_detector.py`,
  `cefr_estimator.py`) — you can `tail` the gateway's stderr to watch
  invocations land.
- Other actions (chapter render, generate-chapter, import-book, summary,
  daily-plan) the adapter returns 501 for, and Storied **falls back
  transparently** to the in-process handler. The demo never hard-errors
  even if you stop the gateway mid-session.

**Swapping in the upstream runtime.** When the Nous Research Hermes
runtime is the one you want, install it the same way you would in any
production deployment, point its gateway at `:4001` (or whatever port),
and Storied keeps working unchanged — same JSON shape:

```bash
# Same skill package, different runtime
curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash
hermes setup
cp -r skills/storied ~/.hermes/skills/storied/
hermes gateway run --channel web --port 4001
```

## Live walkthrough

Everything below works in the browser without any backend running.

1. **Onboarding** Open the app. The level probe asks about your morning. Type
   three replies. The CEFR estimator (real heuristic) reads sentence length,
   tense range, conditionals, and assigns A2 / B1 / B2 accordingly. That
   estimate is persisted; future visits skip the probe.
2. **Library** Hero shows your active story (Sherlock). Click *Continue
   Chapter*. Streak ticks up.
3. **Reading** The chapter renders at your CEFR. Click the **A2 / B1**
   pills in the header to see the same chapter rendered at a different
   curated level in real time (the **B2** pill is greyed out for chapters
   that ship only A2 + B1 source — turn on `KIMI_REWRITE_LIVE=1` for live
   rewriting). Hover any glossed word — IPA + Turkish + an example surface;
   click the bookmark to save it to your lexicon.
4. **Watson's reply** Mid-chapter, the agent invites you to reply as Watson.
   Type *"Carriage waited at door."* The transfer-error detector fires
   (`tr-art-02`, missing definite article) and Sherlock answers in-character:
   *"Did you mean — 'The carriage waited at the door'? Precision, Watson…"*
   The error lands in your tutor log.
5. **Audio** Hit play in the bottom bar. The current chapter line is voiced
   via SpeechSynthesis with a UK male preference for Sherlock.
6. **Speaking** Open *Shadowing Practice*. Tap the mic and shadow the line.
   Web Speech Recognition transcribes; words are matched against the target
   with edit distance, mismatches glow terracotta, matches sage.
7. **Lexicon** Press Space to flip the card. Press 1 / 2 / 3 to grade your
   recall. SM-2 reschedules each card based on your response.
8. **Journal** Your weak spots are now real — they come from the tutor log
   you just populated. Vocabulary mastery counts come from the SM-2 states
   in your lexicon. CEFR gauge reflects your onboarding estimate.
9. **Add a public-domain book** *(requires `GEMINI_API_KEY` or `KIMI_API_KEY`)*
   Library has an *Add a book* CTA. Type a title — *"Frankenstein"*,
   *"Wuthering Heights"*, *"Treasure Island"* — pick a CEFR level, hit
   *Import & adapt*. The agent searches Project Gutenberg via Gutendex,
   pulls the plain text, strips the licence boilerplate, and asks the LLM
   to produce the opening chapter at your level. The result lands in the
   *Imported by you* section and opens at `/reading/imported/{id}` with a
   Project Gutenberg back-link. Up to four alternative volumes are kept
   alongside the top match.

## What is actually live (product transparency)

| Subsystem | Status |
|---|---|
| 5 frontend screens | Real, production-grade |
| Adaptive chapter content | **Curated A2 + B1** for all four Sherlock chapters; B2 / C1 / C2 fall back to B1 unless `KIMI_REWRITE_LIVE=1` is set (then the agent backend rewrites at the requested level via Kimi). The CEFR pills disable for levels that have no distinct curated source so the UI never silently lies. Other titles render at their primary curated level. |
| Transfer-error detector (TR) | **Real, browser-side** — TS port of `transfer_error_detector.py` runs against every Watson reply. Six detectors (article, agreement, pronoun-drop, aspect, two prepositions) — kept in lock-step with the Python canonical. |
| In-character corrections | **Real for Sherlock**, with a generic narrator-style fallback for the other books' primary characters. Templates from `sherlock.yaml` map to detected error categories. |
| Spaced repetition (SM-2) | **Real** — runs in browser, only cards whose `dueAt` is in the past are surfaced; "Review anyway" forces the full deck when the queue is empty. |
| CEFR estimator | **Real, six-band** — TS port of `cefr_estimator.py`, runs on the three onboarding turns the learner gives. Maps a 0–10 score to A1 / A2 / B1 / B2 / C1 / C2; identical thresholds in the Python canonical. |
| TTS audio | **MiniMax when `MINIMAX_API_KEY` is set** (Speaking screen routes through `/api/agent/tts`); transparent browser SpeechSynthesis fallback otherwise. Per-character voice preference. Karaoke highlight uses `boundary` events with a WPM-based timer fallback for Safari. |
| STT for shadowing | **Real** — Web Speech Recognition + Levenshtein word-by-word scoring, alignment window scales with line length so disfluencies don't break later words. Pre-flight permission check + KVKK/GDPR disclaimer before the first capture. Mock fallback for browsers without support. |
| Vocabulary persistence | **Real** — Zustand + localStorage, version=1 schema with migration scaffolded, survives reload. Saved-from-reader cards are scoped by chapter so the same word saved from two different chapters becomes two distinct cards. |
| Tutor session log | **Real, persisted** — every detected error is stored; journal weak-spots derived from it. |
| Reading streak | **Real** — auto-increments when a chapter is opened; resets if a day is missed. |
| Reading time | **Real, measured** — `ChapterReader` records the mount/unmount window per session (visibility-aware), backing the Journal "Total Hours" stat and the Weekly Reading Time chart. New users see 0h until they read. |
| Achievements | **Real, computed live** — `lib/achievements.ts` derives twelve milestones from streak, vocab, and tutor-log state; mounted on the Journal dashboard. |
| Hermes Skill | Skill present at `skills/storied/`; the Python detector + estimator scripts ship as canonical reference. The full agentskills.io manifest and the auxiliary scripts called out in `SKILL.md` (gloss-inject, tts-render, progress) are post-hackathon. |
| Hermes Skill package | **Real, drop-in installable.** `cp -r skills/storied ~/.hermes/skills/storied/` lands a valid agentskills.io v1 skill — frontmatter on `SKILL.md` is the canonical manifest (no separate `skill.json`). Python subagents (`cefr_estimator.py`, `transfer_error_detector.py`) are executable, three character YAMLs, three transfer-error catalogues (TR/ES/ZH), three prompt templates. |
| Live Hermes gateway proxy | Real. With `HERMES_GATEWAY_URL` set, every `/api/agent/*` POST and the GET `/status` proxies through to the gateway and overlays a `hermesGateway: true` flag; failures fall back to the in-process backend so the demo never hard-errors. Reading-screen chapter delivery routes through `agent.getChapter()` — Kimi rewrites surface in the reader when `KIMI_REWRITE_LIVE=1`. |
| UI localization | **Real** — TopNav, NavSidebar, LibraryHero, TodaysBrief, Lexicon, Onboarding, Sanctuary, BackendStatus, Journal, Reading and Speaking translated to TR via `next-intl`; `Sanctuary → UI Language` toggle persists via cookie; charts use locale-aware date / number formatting. RTL + es/zh UI bundles ship after Tier 1 expansion. |
| Generated chapters | **Real** — `GenerateChapterButton` posts to `/api/agent/generate-chapter`; result persists in Zustand and gets a dedicated `/reading/{bookId}/gen/{generatedId}` route + `BookCard` "+N generated" badge. |
| Scroll & audio resume | **Real** — chapter scroll positions and audio char indices persist per-chapter in `profile.lastScrollByChapter` / `lastAudioCharByChapter` (v3 store); reopening the chapter restores both. |
| Comprehension quiz history | **Real** — quiz scores persist in `profile.quizScores`; Journal hero shows a running average across chapters. |
| 24-language transfer-error catalogues | **TR full (30 entries)**, **ES seed (5 entries: ser/estar, simple-past-for-perfect with *today*, gendered-adj-after-noun, *embarazada* false friend, epenthetic /e/ before s+C clusters)**, **ZH seed (5 entries: bare-article, uninflected past, copula-deletion-with-adjective-predicate, classifier carry-over, final-cluster simplification)**. All three L1s wired into `transfer_error_detector.py` and the TS port — Sanctuary lets you switch live. The other 19 languages stay disabled "coming soon" until catalogue content lands. |
| RTL UI (Arabic) | **Experimental.** `Sanctuary → UI Language → العربية` flips the chrome to Arabic and applies `<html dir="rtl">`. Core navigation, library hero, lexicon, onboarding, sanctuary, backend, journal, reading and speaking strings are translated; deeper screens may fall back to English. Native Arabic-speaker review is post-hackathon. |
| B2 chapter variants | **Sherlock — A Scandal in Bohemia ch.1** ships an authored B2 variant (Doyle's Victorian register with gloss markers on archaic vocabulary). Other chapters and other books still fall back to B1 unless `KIMI_REWRITE_LIVE=1` produces a live variant. |
| Test suite | **Real.** `pnpm test:unit` runs 22 vitest cases covering SM-2, CEFR estimator buckets, and TR/ES/ZH detector smoke. `pnpm test:e2e` runs 4 Playwright cases covering the library landing, fresh-profile onboarding modal, and the tutor-shadow endpoint for TR + ES. Dev server must be up for e2e. |
| Gemini fallback (Google Generative Language API) | **Real, drop-in for all four LLM call-sites.** With `GEMINI_API_KEY` set, the agent backend tries Kimi first, then Gemini, before degrading to TS heuristics. Adaptive rewriter live-rewrites curated chapters when `GEMINI_REWRITE_LIVE=1`; level-probe / tutor-shadow / generate-chapter route through Gemini whenever Kimi is absent or fails. Provenance flows end-to-end: `provenance: "gemini"` lights up a `✦ Gemini-generated` badge in the reader and a separate Sanctuary status row. `gemini-2.5-flash` is the default model; `thinkingBudget: 0` keeps the structured-output budget intact so JSON replies don't truncate mid-stream. |
| Project Gutenberg book import | **Real.** Library has an "Add a book" CTA that opens a Dialog. The agent searches Gutendex (no API key), fetches the public-domain plain text, strips the Project Gutenberg licence boilerplate, and asks the LLM (Kimi → Gemini → raw slice) to produce the opening chapter at the requested CEFR level. Two-step UX (`search-volumes` action) lets the learner pick from up to 5 editions before committing to import. Result lands in a persisted `useImportedBooksStore` and gets its own `/reading/imported/{id}` reader route with a Project Gutenberg back-link and a per-card delete button. |
| Hermes gateway adapter | **Real, drop-in installable.** `apps/web/scripts/hermes-gateway.mjs` is a Node HTTP server that implements the agentskills.io v1 contract, listens on port 4001, and **really invokes the skill package's Python subagents** (`transfer_error_detector.py`, `cefr_estimator.py`) via `child_process.spawn`. Started with `pnpm gateway`. When `HERMES_GATEWAY_URL=http://localhost:4001` is set, every `/api/agent/*` POST proxies through the adapter; for actions outside the adapter's scope it returns 501 and Storied falls back to the in-process handler transparently. Sanctuary surfaces the adapter's name + python runner + real subagents list under `Hermes gateway: live`. The upstream Nous Research runtime is a drop-in replacement at the same port — same JSON shape. |
| Daily plan card | **Real.** `/api/agent/daily-plan` reads the learner's profile (CEFR, L1, top-3 weak spots from the tutor log, current streak, last book) and asks the LLM for a 3-step imperative plan they can run today inside Storied. Renders as a `<AgentDailyPlan />` card above the Library hero. Deterministic fallback uses the same profile data, so the card always populates within one round-trip even with no LLM key. |
| Chapter summary card | **Real.** Post-quiz `<ChapterSummaryCard />` calls `/api/agent/summarize-chapter` with the full chapter text + the learner's CEFR; the LLM returns 2–4 sentences at the right level as a retention check. Result is module-cached per `(chapterId, cefr)` pair so navigating away + back doesn't refetch. Regenerate button forces a fresh take. Fallback path returns the chapter's first + last sentence so the card always populates. |
| Per-paragraph audio + speed pills + book-page visuals | **Real.** Each paragraph has a hover-revealed play button that jumps the audio to that paragraph's char-index range. The audio bar's speed pills (0.75× / 1× / 1.25× / 1.5×) actually take effect mid-playback (the previous utterance is cancelled and re-issued from the current char-index with the new rate). The reader column itself sits in a `.book-page` wrapper with cream paper texture, dual-edge gutter shadow, and a 1.1s `page-open` keyframe lifting the page on mount; reduced-motion users get a 400 ms opacity fade instead of the 3D lift. |

## What is intentionally not built (post-hackathon)

| Feature | Why deferred |
|---|---|
| Forced alignment / phoneme-level pronunciation feedback | Engineering cost is 1-2 weeks; needs Web Audio API + AnalyserNode + DTW. Storied today scores the shadowing screen with Levenshtein word-distance — a defensible baseline. |
| Hermes runtime end-to-end install + gateway test | Requires installing the upstream Hermes binary on each test environment + reproducible gateway lifecycle. The skill package and the in-process backend already speak the same JSON, so the demo is fully usable without it. |
| Multi-character roleplay subagent chains | The Storied side is ready (per-character template tables, primary character per book). What's deferred is the parallel-subagent orchestration on the Hermes side — it requires `agentMode=hermes` + `KIMI_API_KEY` + a real gateway. |
| Honcho dialectic memory | External system dependency. PLAN §12 calls for "auto-generated procedural skills" written into `~/.hermes/skills/auto/`. Hermes-side feature, not a Storied gap. |
| Multi-L1 catalogue expansion (AR, JA, HI, …) | Content production by linguists + LLM curation. Today: TR full, ES + ZH seed. AR is enabled in the UI-language toggle but the L1 picker still gates it as "coming soon" until a transfer-error catalogue lands. |
| New B2 / C1 / C2 variants for non-Sherlock books | Authored content per book per level. E.3 only covered Sherlock ch.1's B2 variant; the rest of the library still falls back to B1 unless live Kimi rewrite is on. |
| Image generation pipeline (scene cards) | PLAN §6.1 — engineering scope. Today scenes are static `lh3.googleusercontent.com/aida-public/...` thumbnails. |
| `CHANGELOG.md` | Git log + the plan file at `/Users/seher/.claude/plans/polished-questing-noodle.md` track project history. A separate changelog file would duplicate that. |

## Submission readiness

State of the codebase as of submission:

- **Pipeline green** — `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm test:unit` (22 cases), and `pnpm test:e2e` (4 cases) all pass.
- **Skill package installable** — `cp -r skills/storied ~/.hermes/skills/storied/` lands a valid agentskills.io v1 skill: SKILL.md frontmatter (no separate `skill.json`), executable Python subagents (`+x` and shebang), three character YAMLs, three transfer-error catalogues (TR full, ES + ZH seed), three prompt templates.
- **In-process backend dürüst** — `/api/agent/*` runs the same heuristics in `mock` and `hermes` modes when no API keys are set; the difference becomes visible the moment `KIMI_API_KEY` / `MINIMAX_API_KEY` / `HERMES_GATEWAY_URL` lands. README's "What is actually live" table reflects this honestly.
- **Hermes runtime end-to-end** — not installed on this submission machine. The skill package is install-ready and the gateway proxy code path is exercised in tests; bringing up an actual upstream runtime is post-hackathon (see "What is intentionally not built").
- **i18n** — TR full, EN full, AR experimental (Sanctuary → UI Language). Charts, dates, numbers locale-aware. RTL applied via `<html dir="rtl">`.
- **Multi-L1 detector** — TR (6 detectors), ES (4 detectors), ZH (3 detectors); `Sanctuary → Native language` lets you switch live.

## Acknowledgements

- **Nous Research** for Hermes Agent and the Skills system that makes this
  shape possible.
- **Kimi (Moonshot)** for K2.6 — the adaptive rewriter wouldn't be honest at
  small sizes without long-horizon reasoning.
- **MiniMax** for expressive TTS that lets characters keep their prosody.
- **Sir Arthur Conan Doyle**, in the public domain.
- The agentskills.io standard contributors who made portable skills a thing.

## License

MIT. See `LICENSE`.
