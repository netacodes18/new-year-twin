/** A one-off burst from the match badge. Deterministic (no randomness) so server and client agree. */
export function Confetti({ delay = 700 }: { delay?: number }) {
  const pieces = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2 + (i % 3) * 0.35;
    const d = 80 + ((i * 37) % 80);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d - 50, rot: (i * 97) % 540, w: 8 + (i % 3) * 5, h: 6 + (i % 2) * 8, c: i % 3 === 0 ? "#F5F5F0" : "#D7FF3A" };
  });
  return (
    <div aria-hidden className="confetti pointer-events-none absolute -right-2 top-1/2 size-24 -translate-y-1/2">
      {pieces.map((p, i) => (
        <i key={i} style={{ width: p.w, height: p.h, background: p.c, "--x": `${p.x}px`, "--y": `${p.y}px`, "--rot": `${p.rot}deg`, "--d": `${delay + (i % 6) * 25}ms` } as React.CSSProperties} />
      ))}
    </div>
  );
}
