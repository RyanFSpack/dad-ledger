export function PageIntro({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede: string;
}) {
  return (
    <header className="max-w-2xl">
      <p className="kicker">{kicker}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{lede}</p>
    </header>
  );
}
