/**
 * Deterministic PRNG utilities.
 * Same seed → same sequence. Scenes are reproducible; the store can cache
 * and the canvas can replay identically across reloads.
 */

/** mulberry32 — tiny, fast, good-enough 32-bit PRNG */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Hash an arbitrary string into a 32-bit unsigned int (xfnv1a). */
export function hashString(str: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export class Rng {
  private next: () => number

  constructor(seed: number) {
    this.next = mulberry32(seed)
  }

  /** float in [0, 1) */
  float(): number {
    return this.next()
  }

  /** float in [min, max) */
  range(min: number, max: number): number {
    return min + this.next() * (max - min)
  }

  /** integer in [min, max] inclusive */
  int(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1))
  }

  /** pick a random element */
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)] as T
  }

  /** true with probability p */
  chance(p: number): boolean {
    return this.next() < p
  }
}
