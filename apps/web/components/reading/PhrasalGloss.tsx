export function PhrasalGloss({ verb, gloss }: { verb: string; gloss: string }) {
  return (
    <div className="phrasal-gloss">
      <em>{verb}</em>
      <span className="mx-1.5 text-on-surface-variant/50">—</span>
      <span>{gloss}</span>
    </div>
  );
}
