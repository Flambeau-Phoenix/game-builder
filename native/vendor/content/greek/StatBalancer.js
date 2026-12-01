function createSeededRng(seed) {
    let state = seed >>> 0;
    return () => {
        state += 0x6d2b79f5;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
export const RARITY_MULTIPLIERS = {
    Common: 1.0,
    Uncommon: 1.25,
    Rare: 1.6,
    Epic: 2.1,
    Legendary: 2.8,
};
export const RARITY_COLORS = {
    Common: "#D6D3CD",
    Uncommon: "#34D399",
    Rare: "#38BDF8",
    Epic: "#C084FC",
    Legendary: "#F59E0B",
};
export const RARITY_WEIGHTS = [
    { rarity: "Common", weight: 52 },
    { rarity: "Uncommon", weight: 27 },
    { rarity: "Rare", weight: 13 },
    { rarity: "Epic", weight: 6 },
    { rarity: "Legendary", weight: 2 },
];
export class StatBalancer {
    static DEFAULT_VARIANCE = 0.15; // ±15% variance modifier
    /**
     * Core non-linear scaling formula to prevent runaway power creep:
     * Base + Factor * Level^Exponent
     */
    static scaleStat(base, factor, level, exponent) {
        const safeLevel = Math.max(1, level);
        return Math.floor(base + factor * Math.pow(safeLevel, exponent));
    }
    /**
     * Monster HP: Math.floor(50 + 25 * Math.pow(level, 1.25))
     */
    static getMonsterHP(level) {
        const safeLevel = Math.max(1, level);
        return Math.floor(50 + 25 * Math.pow(safeLevel, 1.25));
    }
    /**
     * Monster Damage: Math.floor(8 + 4.5 * Math.pow(level, 1.15))
     */
    static getMonsterDamage(level) {
        const safeLevel = Math.max(1, level);
        return Math.floor(8 + 4.5 * Math.pow(safeLevel, 1.15));
    }
    /**
     * XP Curve: Math.floor(100 * Math.pow(level, 1.8))
     */
    static getXpRequired(level) {
        const safeLevel = Math.max(1, level);
        return Math.floor(100 * Math.pow(safeLevel, 1.8));
    }
    /**
     * Monster XP reward scaled smoothly from zone level so progression tracks the XP curve.
     */
    static getMonsterXpReward(level, isChampion = false) {
        const baseReward = this.scaleStat(22, 16, level, 1.22);
        return isChampion ? Math.floor(baseReward * 2.5) : baseReward;
    }
    /**
     * Hero intrinsic base stats using the same non-linear framework.
     */
    static getHeroBaseHP(level) {
        return this.scaleStat(140, 32, level, 1.22);
    }
    static getHeroBaseAttack(level) {
        return this.scaleStat(16, 4.2, level, 1.15);
    }
    static getHeroBaseArmor(level) {
        return this.scaleStat(6, 2.4, level, 1.12);
    }
    /**
     * Applies ±15% variance modifier multiplied by rarity tier multiplier.
     */
    static rollItemStat(baseValue, rarity, varianceModifier = StatBalancer.DEFAULT_VARIANCE, rng = createSeededRng(1)) {
        const rarityMultiplier = RARITY_MULTIPLIERS[rarity];
        const clampedVariance = Math.max(0, Math.min(0.5, varianceModifier));
        const varianceRoll = 1 + (rng() * 2 - 1) * clampedVariance; // [0.85 .. 1.15] for 0.15
        const value = Math.max(1, Math.round(baseValue * rarityMultiplier * varianceRoll));
        return { value, varianceRoll, rarityMultiplier };
    }
    /**
     * Weighted rarity roll with slight luck bias at higher zone tiers.
     */
    static rollRarity(zoneTier = 1, rng = createSeededRng(1), guaranteedMinRarity) {
        const order = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
        const tierBoost = Math.min(18, Math.max(0, zoneTier - 1) * 1.5);
        const adjusted = RARITY_WEIGHTS.map((entry) => {
            if (entry.rarity === "Common") {
                return { ...entry, weight: Math.max(20, entry.weight - tierBoost) };
            }
            if (entry.rarity === "Rare" || entry.rarity === "Epic" || entry.rarity === "Legendary") {
                return { ...entry, weight: entry.weight + tierBoost * 0.35 };
            }
            return entry;
        });
        const total = adjusted.reduce((sum, w) => sum + w.weight, 0);
        let cursor = rng() * total;
        let rolled = "Common";
        for (const item of adjusted) {
            cursor -= item.weight;
            if (cursor <= 0) {
                rolled = item.rarity;
                break;
            }
        }
        if (guaranteedMinRarity) {
            const minIdx = order.indexOf(guaranteedMinRarity);
            const rolledIdx = order.indexOf(rolled);
            if (rolledIdx < minIdx) {
                rolled = guaranteedMinRarity;
            }
        }
        return rolled;
    }
    /**
     * Generates curve sample points for Rogue Engine balance visualization.
     */
    static sampleCurves(maxLevel = 30) {
        const samples = [];
        for (let level = 1; level <= maxLevel; level++) {
            samples.push({
                level,
                monsterHp: this.getMonsterHP(level),
                monsterDamage: this.getMonsterDamage(level),
                xpRequired: this.getXpRequired(level),
                heroBaseHp: this.getHeroBaseHP(level),
                heroBaseAttack: this.getHeroBaseAttack(level),
            });
        }
        return samples;
    }
}
