// ─── Seeded PRNG ──────────────────────────────────────────────
// Mulberry32: a fast, high-quality 32-bit seeded PRNG.
// Deterministic — same seed always produces same sequence.

export function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Fisher-Yates Shuffle (deterministic) ─────────────────────

export function seededShuffle<T>(array: readonly T[], rng: () => number): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// ─── Generate a seed from current time (only called once at game start) ──

export function generateSeed(): number {
  return Math.floor(Math.random() * 0xffffffff);
}
