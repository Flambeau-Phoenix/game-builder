import { NameGenerator, } from "./NameGenerator.js";
import { RARITY_COLORS, StatBalancer } from "./StatBalancer.js";
function createSeededRng(seed) {
    let state = seed >>> 0;
    return () => {
        state += 0x6d2b79f5;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const SLOT_LORE_TEMPLATES = {
    weapon: [
        "Tempered in the bronze kilns below Mount Etna.",
        "Its edge remembers the cries of fallen hoplites.",
        "Etched with archaic Mycenaean wards of war.",
    ],
    helmetchest: [
        "Beaten bronze layered over cured Minotaur hide.",
        "Inscribed with an Aegis sigil to turn aside shadow blades.",
        "Worn by temple sentinels guarding the Stygian ford.",
    ],
    boots: [
        "Strapped for swift flanking across shattered marble.",
        "Sandals blessed by swift-footed heralds of the pass.",
        "Forged to hold steady against Titan shockwaves.",
    ],
    ring: [
        "Hums softly whenever Erebus mist thickens.",
        "A drachma-cast seal bearing the serpent of Ouroboros.",
        "Channels celestial sparks along the wearer's blade.",
    ],
};
export class ItemGenerator {
    static SLOTS = [
        "weapon",
        "helmetchest",
        "boots",
        "ring",
    ];
    static generateItem(options) {
        const rng = options?.rng ?? createSeededRng(1);
        const level = Math.max(1, Math.round(options?.level ?? 1));
        const slot = options?.slot ??
            this.SLOTS[Math.floor(rng() * this.SLOTS.length) % this.SLOTS.length];
        const rarity = options?.rarity ?? StatBalancer.rollRarity(level, rng);
        const variance = options?.varianceModifier ?? StatBalancer.DEFAULT_VARIANCE;
        // Primary stat scaling tied directly to item level via non-linear StatBalancer curve
        let primaryStatType = "armor";
        let basePrimary = 6;
        switch (slot) {
            case "weapon":
                primaryStatType = "attackPower";
                basePrimary = StatBalancer.scaleStat(8, 3.4, level, 1.16);
                break;
            case "helmetchest":
                primaryStatType = "armor";
                basePrimary = StatBalancer.scaleStat(6, 2.8, level, 1.14);
                break;
            case "boots":
                primaryStatType = "armor";
                basePrimary = StatBalancer.scaleStat(4, 2.0, level, 1.12);
                break;
            case "ring":
                primaryStatType = rng() < 0.65 ? "attackPower" : "armor";
                basePrimary = StatBalancer.scaleStat(5, 2.2, level, 1.14);
                break;
        }
        const primaryRoll = StatBalancer.rollItemStat(basePrimary, rarity, variance, rng);
        // Secondary stats tied directly to item level + rarity roll chances
        const secondaryChanceByRarity = {
            Common: 0.3,
            Uncommon: 0.65,
            Rare: 0.9,
            Epic: 1.0,
            Legendary: 1.0,
        };
        let healthPool = 0;
        let critRate = 0;
        // Health Pool secondary roll
        if (slot === "helmetchest" ||
            slot === "boots" ||
            rng() < secondaryChanceByRarity[rarity]) {
            const baseHealth = StatBalancer.scaleStat(14, 7.5, level, 1.18);
            const hpWeight = slot === "helmetchest" ? 1.25 : slot === "boots" ? 0.9 : 0.7;
            healthPool = StatBalancer.rollItemStat(baseHealth * hpWeight, rarity, variance, rng).value;
        }
        // Critical Strike Rate secondary roll (capped smoothly to prevent runaway creep)
        if (slot === "weapon" ||
            slot === "ring" ||
            rng() < secondaryChanceByRarity[rarity] * 0.75) {
            const baseCrit = 1.6 + Math.pow(level, 0.55) * 0.85;
            const critRoll = StatBalancer.rollItemStat(baseCrit * (slot === "ring" ? 1.25 : 1.0), rarity, variance, rng);
            critRate = Number(Math.min(28, critRoll.value * 0.55).toFixed(1));
        }
        const name = NameGenerator.generateItemName(slot, rarity, rng);
        const loreList = SLOT_LORE_TEMPLATES[slot];
        const lore = loreList[Math.floor(rng() * loreList.length) % loreList.length];
        const powerScore = Math.round(primaryRoll.value * 2.2 + healthPool * 0.35 + critRate * 4.5);
        return {
            id: `item_${Math.floor(rng() * 1e9).toString(36)}`,
            name,
            slot,
            rarity,
            level,
            primaryStatType,
            primaryStatValue: primaryRoll.value,
            healthPool,
            critRate,
            varianceRoll: Number(primaryRoll.varianceRoll.toFixed(3)),
            rarityMultiplier: primaryRoll.rarityMultiplier,
            powerScore,
            colorHex: RARITY_COLORS[rarity],
            lore,
        };
    }
    static createStarterLoadout() {
        return {
            weapon: this.generateItem({ level: 1, slot: "weapon", rarity: "Common" }),
            helmetchest: this.generateItem({
                level: 1,
                slot: "helmetchest",
                rarity: "Common",
            }),
            boots: this.generateItem({ level: 1, slot: "boots", rarity: "Common" }),
            ring: null,
        };
    }
    static aggregateEquippedStats(gear) {
        let bonusAttackPower = 0;
        let bonusArmor = 0;
        let bonusHealthPool = 0;
        let bonusCritRate = 0;
        for (const slot of this.SLOTS) {
            const item = gear[slot];
            if (!item)
                continue;
            if (item.primaryStatType === "attackPower") {
                bonusAttackPower += item.primaryStatValue;
            }
            else {
                bonusArmor += item.primaryStatValue;
            }
            bonusHealthPool += item.healthPool;
            bonusCritRate += item.critRate;
        }
        return {
            bonusAttackPower,
            bonusArmor,
            bonusHealthPool,
            bonusCritRate: Number(bonusCritRate.toFixed(1)),
        };
    }
}
