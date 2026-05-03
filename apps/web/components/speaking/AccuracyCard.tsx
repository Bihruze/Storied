import { Button } from "@/components/ui/button";

interface AccuracyCardProps {
  scorePct: number;
  feedbackTitle: string;
  feedbackBody: string;
  onTryAgain: () => void;
  onContinue: () => void;
}

export function AccuracyCard({
  scorePct,
  feedbackTitle,
  feedbackBody,
  onTryAgain,
  onContinue,
}: AccuracyCardProps) {
  return (
    <div className="flex w-full max-w-2xl items-center justify-between gap-lg rounded-lg border border-outline-variant bg-surface-container-lowest p-lg">
      <div className="flex items-center gap-lg">
        <div className="text-center">
          <div className="font-h1 text-h1 text-primary">{scorePct}%</div>
          <div className="font-ui-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Accuracy Score
          </div>
        </div>
        <div className="flex flex-col">
          <p className="font-h2 text-lg text-on-surface">{feedbackTitle}</p>
          <p className="font-caption text-caption text-on-surface-variant">
            {feedbackBody}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button variant="outline" size="md" onClick={onTryAgain}>
          Try again
        </Button>
        <Button variant="primary" size="md" onClick={onContinue}>
          Continue
        </Button>
      </div>
    </div>
  );
}
