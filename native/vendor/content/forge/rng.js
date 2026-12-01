/** Deterministic, reproducible randomness for procedural forging. */
/** FNV-1a style string hash so human seeds ("styx-07") map to stable streams. */
export function hashSeed(seed) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i++) {
        h ^= seed.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}
/** Mulberry32 — small, fast, good enough distribution for content generation. */
export function makeRng(seed) {
    let state = (typeof seed === "number" ? seed : hashSeed(seed)) >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
export function pick(list, rng) {
    return list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
}
export function pickMany(list, count, rng) {
    const pool = [...list];
    const out = [];
    for (let i = 0; i < count && pool.length > 0; i++) {
        out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    }
    return out;
}
export function chance(probability01, rng) {
    return rng() < probability01;
}
export function randInt(min, max, rng) {
    return Math.floor(rng() * (max - min + 1)) + min;
}
export function weighted(entries, rng) {
    const total = entries.reduce((sum, [, w]) => sum + Math.max(0, w), 0);
    let cursor = rng() * total;
    for (const [value, weight] of entries) {
        cursor -= Math.max(0, weight);
        if (cursor <= 0)
            return value;
    }
    return entries[entries.length - 1][0];
}
const SEED_WORDS = [
    "styx", "ember", "ash", "obsid", "glyph", "rune", "vault", "pyre",
    "hollow", "gild", "thorn", "mourn", "cinder", "wraith", "bronze", "sigil",
];
export function randomSeed(seedInput = Date.now()) {
    const rng = makeRng(seedInput);
    const w = SEED_WORDS[Math.min(SEED_WORDS.length - 1, Math.floor(rng() * SEED_WORDS.length))];
    const n = Math.floor(rng() * 9000 + 1000);
    return `${w}-${n}`;
}
let idCounter = 0;
export function uid(prefix = "rec") {
    idCounter += 1;
    return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}
