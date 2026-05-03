import { UniversalWord } from "./UniversalWord";

/**
 * Renders plain text with each word wrapped in `UniversalWord` so the learner
 * can tap any token to translate it. Whitespace is preserved as-is to keep
 * the typographic rhythm of the source paragraph.
 */
export function ClickableText({ text, chapterId }: { text: string; chapterId?: string }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((part, i) =>
        /^\s+$/.test(part) ? (
          <span key={i}>{part}</span>
        ) : (
          <UniversalWord key={i} word={part} chapterId={chapterId} />
        ),
      )}
    </>
  );
}
