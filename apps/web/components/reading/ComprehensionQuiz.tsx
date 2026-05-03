"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, XCircle, ArrowRight, BookOpenCheck } from "lucide-react";
import { useAgentActivityStore } from "@/lib/store/agentActivity";
import { useProfileStore } from "@/lib/store/profile";
import { narrateQuizComplete } from "@/lib/agent-narrator";
import type { QuizQuestion } from "@/content/stories/types";
import { cn } from "@/lib/utils";

interface ComprehensionQuizProps {
  chapterId: string;
  questions: QuizQuestion[];
}

interface Answer {
  questionId: string;
  pickedIndex: number;
  correct: boolean;
}

export function ComprehensionQuiz({ chapterId, questions }: ComprehensionQuizProps) {
  const t = useTranslations("reading");
  const logAgent = useAgentActivityStore((s) => s.log);
  const recordQuizScore = useProfileStore((s) => s.recordQuizScore);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = useMemo(
    () => questions.every((q) => answers[q.id] !== undefined),
    [answers, questions],
  );

  const score = useMemo(
    () =>
      questions.reduce(
        (sum, q) => (answers[q.id]?.correct ? sum + 1 : sum),
        0,
      ),
    [answers, questions],
  );

  const submit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    recordQuizScore(chapterId, score, questions.length);
    logAgent(narrateQuizComplete(chapterId, score, questions.length));
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const pickAnswer = (q: QuizQuestion, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({
      ...prev,
      [q.id]: {
        questionId: q.id,
        pickedIndex: optionIndex,
        correct: optionIndex === q.correctIndex,
      },
    }));
  };

  return (
    <section
      className="my-xl overflow-hidden rounded-xl border-2 border-secondary/30 bg-surface-container-lowest shadow-soft-lg"
      aria-label="Comprehension quiz"
    >
      <div className="flex items-center gap-3 border-b border-outline-variant bg-secondary-container/30 px-lg py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-on-secondary shadow-soft">
          <BookOpenCheck size={14} />
        </div>
        <div className="flex-1">
          <p className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-secondary">
            {t("quizHeading")}
          </p>
          <p className="font-reading-body text-sm italic leading-snug text-on-surface">
            {t("quizSubheading")}
          </p>
        </div>
        {submitted && (
          <span
            className={cn(
              "rounded-full px-3 py-1 font-technical text-[11px] font-bold",
              score === questions.length
                ? "bg-tertiary text-on-tertiary"
                : score >= Math.ceil(questions.length / 2)
                  ? "bg-primary text-on-primary"
                  : "bg-error/80 text-on-error",
            )}
          >
            {score}/{questions.length}
          </span>
        )}
      </div>

      <ol className="space-y-lg px-lg py-lg">
        {questions.map((q, qIdx) => {
          const answer = answers[q.id];
          return (
            <li key={q.id}>
              <p className="mb-3 font-ui-label text-base font-semibold text-on-surface">
                <span className="mr-2 font-technical text-caption text-on-surface-variant">
                  {qIdx + 1}.
                </span>
                {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const picked = answer?.pickedIndex === optIdx;
                  const isCorrect = optIdx === q.correctIndex;
                  let stateClass = "border-outline-variant hover:border-primary";
                  if (submitted) {
                    if (isCorrect) {
                      stateClass = "border-tertiary bg-tertiary-container/30";
                    } else if (picked) {
                      stateClass = "border-error bg-error-container/30";
                    } else {
                      stateClass = "border-outline-variant opacity-60";
                    }
                  } else if (picked) {
                    stateClass = "border-primary bg-primary-container/15";
                  }
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => pickAnswer(q, optIdx)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md border-2 p-md text-left transition-all active:scale-[0.99] disabled:cursor-default",
                        stateClass,
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 font-technical text-[11px] font-bold",
                          submitted && isCorrect && "border-tertiary bg-tertiary text-on-tertiary",
                          submitted && picked && !isCorrect && "border-error bg-error text-on-error",
                          !submitted && picked && "border-primary bg-primary text-on-primary",
                          !submitted && !picked && "border-outline-variant text-on-surface-variant",
                        )}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1 font-reading-body text-base text-on-surface">
                        {opt}
                      </span>
                      {submitted && isCorrect && (
                        <CheckCircle2 size={16} className="shrink-0 text-tertiary" />
                      )}
                      {submitted && picked && !isCorrect && (
                        <XCircle size={16} className="shrink-0 text-error" />
                      )}
                    </button>
                  );
                })}
              </div>
              {submitted && q.explanation && (
                <p className="mt-2 rounded-md bg-surface-container-low/60 p-md font-caption text-caption italic text-on-surface-variant">
                  {q.explanation}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <footer className="flex items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-low/30 px-lg py-3">
        {!submitted ? (
          <>
            <p className="font-caption text-caption italic text-on-surface-variant">
              {Object.keys(answers).length} of {questions.length} answered
            </p>
            <button
              type="button"
              onClick={submit}
              disabled={!allAnswered}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-md py-1.5 font-ui-label text-caption font-bold uppercase tracking-widest transition-all",
                allAnswered
                  ? "bg-primary text-on-primary shadow-soft hover:bg-primary/90 active:scale-[0.97]"
                  : "bg-surface-container text-on-surface-variant",
              )}
            >
              {t("quizSubmit")} <ArrowRight size={12} />
            </button>
          </>
        ) : (
          <>
            <p className="font-reading-body text-sm italic text-on-surface">
              {t("quizPerfect")}
            </p>
            <button
              type="button"
              onClick={reset}
              className="font-ui-label text-caption font-semibold text-primary hover:underline"
            >
              {t("quizTryAgain")}
            </button>
          </>
        )}
      </footer>
    </section>
  );
}
