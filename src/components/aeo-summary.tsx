export function AeoSummary({
  answer,
  takeaways,
}: {
  answer: string;
  takeaways?: string[];
}) {
  return (
    <section
      className="note mt-8 max-w-2xl rounded-r-xl border border-l-[3px] border-line border-l-accent"
      aria-labelledby="aeo-answer-heading"
    >
      <h2 id="aeo-answer-heading" className="kicker">
        Direct answer
      </h2>
      <p className="mt-2 text-base leading-relaxed text-ink">{answer}</p>
      {takeaways && takeaways.length > 0 ? (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink-soft">
          {takeaways.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
