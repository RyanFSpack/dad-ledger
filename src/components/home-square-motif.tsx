export function HomeSquareMotif({
  principal,
  growth,
}: {
  principal: number;
  growth: number;
}) {
  const total = Math.max(principal + growth, 1);
  const squares = 36;
  const brass = Math.max(1, Math.round((growth / total) * squares));
  const slate = Math.max(0, squares - brass);

  return (
    <div className="home-square-motif" aria-hidden="true">
      {Array.from({ length: slate }, (_, index) => (
        <span key={`slate-${index}`} className="home-square home-square-slate" />
      ))}
      {Array.from({ length: brass }, (_, index) => (
        <span key={`brass-${index}`} className="home-square home-square-brass" />
      ))}
    </div>
  );
}
