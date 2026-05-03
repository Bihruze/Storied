"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  CircleCheck,
  CircleX,
  HelpCircle,
  Server,
  Sparkles,
  Volume2,
} from "lucide-react";
import { agentMode, getBackendStatus, type BackendStatus } from "@/lib/agent";
import { cn } from "@/lib/utils";

export function BackendStatusCard() {
  const t = useTranslations("backend");
  const [status, setStatus] = useState<BackendStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      const s = await getBackendStatus();
      if (!active) return;
      setStatus(s);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
      <header className="mb-md flex items-start gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-container/40 text-secondary">
          <Server size={18} />
        </div>
        <div>
          <h2 className="font-h2 text-lg text-on-surface">{t("header")}</h2>
          <p className="font-caption text-caption text-on-surface-variant">
            {t("subtitle")}
          </p>
        </div>
      </header>

      <ul className="space-y-2">
        <Row
          label={t("agentMode")}
          value={
            <span
              className={cn(
                "rounded-full px-2 py-0.5 font-technical text-[10px] font-bold uppercase tracking-widest",
                agentMode === "hermes"
                  ? "bg-tertiary-container/40 text-tertiary"
                  : "bg-surface-container text-on-surface-variant",
              )}
            >
              {agentMode}
            </span>
          }
          hint={
            agentMode === "hermes"
              ? t("agentModeHermesHint")
              : t("agentModeMockHint")
          }
        />

        {agentMode === "hermes" && (
          <>
            <Row
              icon={<Sparkles size={14} />}
              label={t("kimiLabel")}
              value={<Indicator on={status?.kimi ?? false} loading={loading} />}
              hint={
                status?.kimi
                  ? status.kimiRewriteLive
                    ? t("kimiLiveHint")
                    : t("kimiKeyOnlyHint")
                  : t("kimiNoKeyHint")
              }
            />
            <Row
              icon={<Sparkles size={14} />}
              label={t("geminiLabel")}
              value={<Indicator on={status?.gemini ?? false} loading={loading} />}
              hint={
                status?.gemini
                  ? status.geminiRewriteLive
                    ? t("geminiLiveHint")
                    : t("geminiKeyOnlyHint")
                  : t("geminiNoKeyHint")
              }
            />
            <Row
              icon={<Volume2 size={14} />}
              label={t("minimaxLabel")}
              value={<Indicator on={status?.minimax ?? false} loading={loading} />}
              hint={
                status?.minimax
                  ? t("minimaxLiveHint")
                  : t("minimaxNoKeyHint")
              }
            />
            <Row
              icon={<Server size={14} />}
              label={t("gatewayLabel")}
              value={<Indicator on={status?.hermesGateway ?? false} loading={loading} />}
              hint={
                status?.hermesGateway
                  ? t("gatewayLiveHint")
                  : t("gatewayNoUrlHint")
              }
            />
            <Row
              label={t("skillLabel")}
              value={
                <span className="font-technical text-caption text-on-surface-variant">
                  {status ? `${status.skillName}@${status.skillVersion}` : "—"}
                </span>
              }
            />
          </>
        )}
      </ul>

      {agentMode === "mock" && (
        <p className="mt-md font-caption text-caption italic text-on-surface-variant">
          {t("mockFooter")}
        </p>
      )}

      {agentMode === "hermes" && !loading && status && (
        <details className="mt-md rounded-md border border-outline-variant bg-surface-container-low/30 p-3 text-left">
          <summary className="flex cursor-pointer items-center gap-2 font-ui-label text-ui-label text-on-surface marker:hidden">
            <HelpCircle size={14} className="text-primary" aria-hidden="true" />
            {t("helpSummary")}
          </summary>
          <div className="mt-md space-y-md font-caption text-caption text-on-surface-variant">
            <p>{t("helpIntro")}</p>

            {!status.gemini && (
              <HelpBlock
                title={t("helpGeminiTitle")}
                body={t("helpGeminiBody")}
                code={'GEMINI_API_KEY=AIza...\nGEMINI_REWRITE_LIVE=1'}
              />
            )}
            {!status.kimi && (
              <HelpBlock
                title={t("helpKimiTitle")}
                body={t("helpKimiBody")}
                code={'KIMI_API_KEY=sk-...\nKIMI_REWRITE_LIVE=1'}
              />
            )}
            {!status.minimax && (
              <HelpBlock
                title={t("helpMinimaxTitle")}
                body={t("helpMinimaxBody")}
                code={'MINIMAX_API_KEY=...\nMINIMAX_GROUP_ID=...'}
              />
            )}
            {!status.hermesGateway && (
              <HelpBlock
                title={t("helpGatewayTitle")}
                body={t("helpGatewayBody")}
                code={'HERMES_GATEWAY_URL=http://localhost:4001'}
              />
            )}

            <p className="italic">{t("helpRestartHint")}</p>
          </div>
        </details>
      )}
    </section>
  );
}

function HelpBlock({
  title,
  body,
  code,
}: {
  title: string;
  body: string;
  code: string;
}) {
  return (
    <div className="space-y-1">
      <p className="font-ui-label text-ui-label text-on-surface">{title}</p>
      <p>{body}</p>
      <pre className="overflow-x-auto rounded-sm bg-surface-container px-2 py-1 font-technical text-[11px] text-on-surface">
        {code}
      </pre>
    </div>
  );
}

function Row({
  icon,
  label,
  value,
  hint,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <li className="flex items-start justify-between gap-md rounded-md border border-outline-variant bg-surface-container-low/30 p-3">
      <div className="flex flex-col">
        <div className="flex items-center gap-2 font-ui-label text-ui-label text-on-surface">
          {icon}
          <span>{label}</span>
        </div>
        {hint && (
          <span className="mt-0.5 font-caption text-caption text-on-surface-variant">
            {hint}
          </span>
        )}
      </div>
      <div className="shrink-0">{value}</div>
    </li>
  );
}

function Indicator({ on, loading }: { on: boolean; loading: boolean }) {
  const t = useTranslations("backend");
  if (loading) {
    return (
      <span className="font-technical text-caption text-on-surface-variant">…</span>
    );
  }
  return on ? (
    <span className="flex items-center gap-1 font-technical text-caption text-tertiary">
      <CircleCheck size={14} fill="currentColor" strokeWidth={0} className="text-tertiary" />
      {t("live")}
    </span>
  ) : (
    <span className="flex items-center gap-1 font-technical text-caption text-on-surface-variant">
      <CircleX size={14} />
      {t("off")}
    </span>
  );
}
