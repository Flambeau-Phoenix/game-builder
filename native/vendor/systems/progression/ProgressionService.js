/**
 * Deterministic, formula-transparent progression math.
 *
 * Pillar A (Mathematical Balancing & Progression Scaling) — hard rules:
 *   1. NO magic numbers in game code. Every tunable lives in ProgressionConfig.
 *   2. Every curve is an explicit, named function of level (see CurveKind).
 *   3. Everything is capped. Unbounded exponential growth is a bug, not a feature.
 *   4. Formula transparency: `statBreakdown()` and `describe()` expose the exact
 *      math + parameters so humans and agents can audit balance decisions.
 *   5. Soft caps use diminishing returns instead of hard clamps where possible.
 */
export function evaluateCurve(curve, level) {
    const l = Number.isFinite(level) ? Math.max(1, Math.floor(level)) : 1;
    const x = l - 1;
    let value;
    switch (curve.kind) {
        case 'linear':
            value = curve.base + curve.coefficient * x;
            break;
        case 'exponential_dampened': {
            const dampen = curve.exponent ?? 1;
            value = curve.base * Math.pow(curve.coefficient, Math.pow(x, dampen));
            break;
        }
        case 'logarithmic':
            value = curve.base + curve.coefficient * Math.log2(1 + (curve.logScale ?? 1) * x);
            break;
        case 'polynomial':
            value = curve.base + curve.coefficient * Math.pow(x, curve.exponent ?? 2);
            break;
    }
    if (!Number.isFinite(value)) {
        throw new ProgressionConfigError(`Curve produced a non-finite value at level ${l} (kind=${curve.kind}).`);
    }
    if (curve.cap !== undefined)
        value = Math.min(value, curve.cap);
    return value;
}
/**
 * Soft cap via exponential approach: as `value` grows, the result asymptotically
 * approaches `softCap`. slope controls how aggressively it curves (higher = later curve).
 * Use for things that should never feel binary: move speed, crit chance, resistances.
 */
export function applyDiminishingReturns(value, softCap, slope = 3) {
    if (softCap <= 0)
        throw new ProgressionConfigError('softCap must be > 0');
    const v = Math.max(0, value);
    return softCap * (1 - Math.exp((-slope * v) / softCap));
}
export class ProgressionConfigError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ProgressionConfigError';
    }
}
function assertCurve(name, curve) {
    if (!Number.isFinite(curve.base) || curve.base < 0) {
        throw new ProgressionConfigError(`${name}.base must be a finite number >= 0 (got ${curve.base})`);
    }
    if (!Number.isFinite(curve.coefficient)) {
        throw new ProgressionConfigError(`${name}.coefficient must be finite (got ${curve.coefficient})`);
    }
    if (curve.cap !== undefined && curve.cap <= 0) {
        throw new ProgressionConfigError(`${name}.cap must be > 0 when set (got ${curve.cap})`);
    }
    if (curve.kind === 'exponential_dampened' && curve.coefficient < 1) {
        throw new ProgressionConfigError(`${name}.coefficient (growth) must be >= 1 for exponential_dampened (got ${curve.coefficient})`);
    }
    if (curve.kind === 'linear' && curve.coefficient < 0) {
        throw new ProgressionConfigError(`${name}.coefficient (per-level gain) must be >= 0 for linear curves (got ${curve.coefficient})`);
    }
    if (curve.exponent !== undefined && curve.exponent <= 0) {
        throw new ProgressionConfigError(`${name}.exponent must be > 0 when set (got ${curve.exponent})`);
    }
}
export function validateProgressionConfig(config) {
    if (!Number.isInteger(config.levelCap) || config.levelCap < 1 || config.levelCap > 1000) {
        throw new ProgressionConfigError(`levelCap must be an integer in [1, 1000] (got ${config.levelCap})`);
    }
    assertCurve('xpToNext', config.xpToNext);
    if (config.xpToNext.base <= 0) {
        throw new ProgressionConfigError('xpToNext.base must be > 0');
    }
    for (const [statId, curve] of Object.entries(config.stats)) {
        assertCurve(`stats.${statId}`, curve);
    }
    for (const [tier, tuning] of Object.entries(config.enemies)) {
        assertCurve(`enemies.${tier}.hp`, tuning.hp);
        assertCurve(`enemies.${tier}.attack`, tuning.attack);
    }
    assertCurve('economy.goldReward', config.economy.goldReward);
    for (const [rarity, mult] of Object.entries(config.economy.rarityMultipliers)) {
        if (!Number.isFinite(mult) || mult < 0) {
            throw new ProgressionConfigError(`economy.rarityMultipliers.${rarity} must be a finite number >= 0 (got ${mult})`);
        }
    }
}
/** Reference tuning. Override per-project; never delete the caps. */
export const DEFAULT_PROGRESSION_CONFIG = Object.freeze({
    levelCap: 60,
    xpToNext: Object.freeze({ kind: 'exponential_dampened', base: 100, coefficient: 1.16, exponent: 1, cap: 250_000 }),
    stats: Object.freeze({
        maxHp: Object.freeze({ kind: 'exponential_dampened', base: 120, coefficient: 1.1, exponent: 0.9, cap: 5000 }),
        attack: Object.freeze({ kind: 'exponential_dampened', base: 12, coefficient: 1.095, exponent: 0.9, cap: 800 }),
        defense: Object.freeze({ kind: 'exponential_dampened', base: 5, coefficient: 1.085, exponent: 0.9, cap: 400 }),
        // critChance is stored as a FRACTION (0.05 = 5%). Logarithmic so early levels feel rewarding
        // and late levels taper off hard. Cap at 40%.
        critChance: Object.freeze({ kind: 'logarithmic', base: 0.05, coefficient: 0.035, logScale: 0.35, cap: 0.4 }),
        moveSpeed: Object.freeze({ kind: 'linear', base: 6, coefficient: 0, cap: 6 }),
    }),
    enemies: Object.freeze({
        grunt: Object.freeze({
            hp: Object.freeze({ kind: 'exponential_dampened', base: 45, coefficient: 1.14, exponent: 0.95, cap: 9000 }),
            attack: Object.freeze({ kind: 'exponential_dampened', base: 6, coefficient: 1.12, exponent: 0.95, cap: 600 }),
        }),
        elite: Object.freeze({
            hp: Object.freeze({ kind: 'exponential_dampened', base: 140, coefficient: 1.15, exponent: 0.95, cap: 18_000 }),
            attack: Object.freeze({ kind: 'exponential_dampened', base: 10, coefficient: 1.13, exponent: 0.95, cap: 750 }),
        }),
        boss: Object.freeze({
            hp: Object.freeze({ kind: 'exponential_dampened', base: 600, coefficient: 1.16, exponent: 0.95, cap: 60_000 }),
            attack: Object.freeze({ kind: 'exponential_dampened', base: 18, coefficient: 1.14, exponent: 0.95, cap: 1100 }),
        }),
    }),
    economy: Object.freeze({
        goldReward: Object.freeze({ kind: 'exponential_dampened', base: 12, coefficient: 1.075, exponent: 1, cap: 25_000 }),
        rarityMultipliers: Object.freeze({ common: 1, uncommon: 1.4, rare: 2.2, epic: 4, legendary: 8 }),
    }),
});
export class ProgressionService {
    config;
    constructor(config = DEFAULT_PROGRESSION_CONFIG) {
        validateProgressionConfig(config);
        this.config = config;
    }
    /** Cumulative XP required to BE `level` (i.e. to go from 1 -> level). */
    totalXpForLevel(level) {
        const target = Math.min(Math.max(1, Math.floor(level)), this.config.levelCap);
        let total = 0;
        for (let l = 1; l < target; l += 1) {
            total += evaluateCurve(this.config.xpToNext, l);
        }
        return total;
    }
    xpToNext(level) {
        const l = Math.floor(level);
        if (l >= this.config.levelCap)
            return 0;
        return evaluateCurve(this.config.xpToNext, Math.max(1, l));
    }
    /** Resolve a total-XP pool into level + progress. Deterministic; safe to call every frame. */
    levelFromXp(totalXp) {
        let remaining = Math.max(0, totalXp);
        let level = 1;
        while (level < this.config.levelCap) {
            const need = evaluateCurve(this.config.xpToNext, level);
            if (remaining < need) {
                return { level, xpIntoLevel: remaining, xpToNext: need, fraction: need > 0 ? remaining / need : 0 };
            }
            remaining -= need;
            level += 1;
        }
        return { level: this.config.levelCap, xpIntoLevel: 0, xpToNext: 0, fraction: 1 };
    }
    statAt(statId, level) {
        const curve = this.config.stats[statId];
        if (!curve)
            return 0;
        return evaluateCurve(curve, level);
    }
    enemyStat(tier, kind, level) {
        const tuning = this.config.enemies[tier];
        if (!tuning) {
            throw new ProgressionConfigError(`Unknown enemy tier "${tier}". Known tiers: ${Object.keys(this.config.enemies).join(', ') || '(none)'}`);
        }
        return evaluateCurve(tuning[kind], level);
    }
    goldReward(level, rarityId = 'common') {
        const mult = this.config.economy.rarityMultipliers[rarityId];
        if (mult === undefined) {
            throw new ProgressionConfigError(`Unknown rarity "${rarityId}" in economy.rarityMultipliers`);
        }
        return Math.round(evaluateCurve(this.config.economy.goldReward, level) * mult);
    }
    /** Formula transparency: exact math + parameter values for one stat at one level. */
    statBreakdown(statId, level) {
        const curve = this.config.stats[statId];
        if (!curve)
            throw new ProgressionConfigError(`No curve registered for stat "${statId}"`);
        const value = evaluateCurve(curve, level);
        return {
            statId,
            level: Math.floor(level),
            base: curve.base,
            rawValue: value,
            cappedValue: value,
            formula: describeCurve(curve),
        };
    }
    /** One human-readable line per registered curve — paste into design docs or manifests. */
    describe() {
        const lines = [];
        lines.push(`levelCap=${this.config.levelCap}`);
        lines.push(`xpToNext: ${describeCurve(this.config.xpToNext)}`);
        for (const [statId, curve] of Object.entries(this.config.stats)) {
            lines.push(`stat[${statId}]: ${describeCurve(curve)}`);
        }
        for (const [tier, tuning] of Object.entries(this.config.enemies)) {
            lines.push(`enemy[${tier}].hp: ${describeCurve(tuning.hp)}`);
            lines.push(`enemy[${tier}].attack: ${describeCurve(tuning.attack)}`);
        }
        lines.push(`economy.goldReward: ${describeCurve(this.config.economy.goldReward)}`);
        lines.push(`economy.rarityMultipliers: ${Object.entries(this.config.economy.rarityMultipliers)
            .map(([r, m]) => `${r}=×${m}`)
            .join(', ')}`);
        return lines;
    }
}
export function describeCurve(curve) {
    const cap = curve.cap !== undefined ? ` (cap ${curve.cap})` : ' (NO CAP — invariant violation)';
    switch (curve.kind) {
        case 'linear':
            return `${curve.base} + ${curve.coefficient}·(L−1)${cap}`;
        case 'exponential_dampened':
            return `${curve.base} · ${curve.coefficient}^((L−1)^${curve.exponent ?? 1})${cap}`;
        case 'logarithmic':
            return `${curve.base} + ${curve.coefficient}·log2(1 + ${curve.logScale ?? 1}·(L−1))${cap}`;
        case 'polynomial':
            return `${curve.base} + ${curve.coefficient}·(L−1)^${curve.exponent ?? 2}${cap}`;
    }
}
