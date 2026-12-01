/**
 * Deterministic Mulberry32 PRNG for reproducible procedural worlds & loot rolls.
 */
export function createSeededRng(seed) {
    let state = seed >>> 0;
    return () => {
        state += 0x6d2b79f5;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/**
 * Combinatorial syllable & thematic affix matrices for Dark Fantasy / Greek Mythology naming.
 * Pattern: `[Prefix] [Base Noun] [Optional Suffix of Power]`
 */
export const NAME_MATRICES = {
    syllables: {
        onsets: [
            "Kal", "Thal", "Phleg", "Styg", "Myr", "Drak", "Aeth", "Tart",
            "Ereb", "Kron", "Olym", "Kyr", "Xan", "Hel", "Mor", "Zeph",
        ],
        nuclei: ["a", "e", "i", "o", "ae", "ei", "ou", "y"],
        codas: ["thos", "rion", "nos", "don", "lis", "kos", "mos", "phon", "xos", "rus"],
    },
    gearPrefixes: {
        Common: ["Weathered", "Bronze", "Iron", "Forged", "Traveler's", "Soldier's", "Tempered"],
        Uncommon: ["Gleaming", "Brazen", "Hoplite's", "Vigilant", "Runed", "Keen", "Stalwart"],
        Rare: ["Stygian", "Ashen", "Cursed", "Gilded", "Sanguine", "Moonlit", "Heroic"],
        Epic: ["Obsidian", "Tartarean", "Phlegethon", "Mythic", "Aegis-Bound", "Blood-Forged", "Dread"],
        Legendary: ["Olympian", "Titan-Slaying", "Celestial", "Erebus-Touched", "Deicide", "Immortal"],
    },
    gearNouns: {
        weapon: [
            "Xiphos", "Kopis", "Dory Spear", "Labrys", "Falcata",
            "Trident", "Glaive", "Scepter", "Halberd", "Sarissa",
        ],
        helmetchest: [
            "Corinthian Helm", "Cuirass", "Linothorax", "Lamellar Plate",
            "Phalanx Mantle", "Hoplite Harness", "Gorgon Visor",
        ],
        boots: [
            "Greaves", "Winged Sandals", "Sabatons", "Cnemides",
            "War Treads", "Striders", "Phalanx Boots",
        ],
        ring: [
            "Signet", "Ouroboros Band", "Oracle Seal", "Pact Loop",
            "Drachma Coil", "Laurel Ring", "Styx Band",
        ],
    },
    suffixesOfPower: [
        "of Erebus",
        "of Tartarus",
        "of the Titans",
        "of Lightning",
        "of Charon",
        "of the Phalanx",
        "of Achilles",
        "of Eternal Night",
        "of Phlegethon",
        "of Olympus",
        "of Ruin",
        "of Ares",
        "of the Gorgon",
        "of Nemesis",
    ],
    monsterPrefixes: [
        "Risen", "Blighted", "Frenzied", "Ebon", "Stygian",
        "Abyssal", "Cursed", "Crimson", "Vengeful", "Hollow",
    ],
    monsterNouns: [
        "Hoplite Shade", "Minotaur", "Harpy", "Gorgon",
        "Bronze Automaton", "Cerberus Hound", "Cyclops", "Erinyes", "Chimera Spawn",
    ],
    townTitles: [
        "Haven", "Bastion", "Citadel", "Sanctuary", "Watch", "Acropolis", "Hold", "Crossing",
    ],
    dungeonAdjectives: [
        "Sunken", "Obsidian", "Ashen", "Forgotten", "Weeping", "Cursed", "Shattered", "Labyrinthine",
    ],
    dungeonNouns: [
        "Necropolis", "Vaults", "Catacombs", "Labyrinth", "Chasm", "Temple", "Crypt", "Sanctum",
    ],
    deitiesAndTitans: [
        "Hades", "Nyx", "Charon", "Tartarus", "Kronos", "Ares", "Hephaestus", "Hecate", "Phlegethon", "Thanatos",
    ],
};
export class NameGenerator {
    static pick(arr, rng = createSeededRng(1)) {
        return arr[Math.floor(rng() * arr.length) % arr.length];
    }
    /**
     * Generates a phonetic Ancient Greek / Dark Fantasy root word using the syllable matrix.
     */
    static generateSyllableRoot(rng = createSeededRng(1), includeMiddle = false) {
        const onset = this.pick(NAME_MATRICES.syllables.onsets, rng);
        const nucleus = this.pick(NAME_MATRICES.syllables.nuclei, rng);
        const coda = this.pick(NAME_MATRICES.syllables.codas, rng);
        if (!includeMiddle) {
            return `${onset}${coda}`;
        }
        const midOnset = this.pick(NAME_MATRICES.syllables.onsets, rng).toLowerCase();
        return `${onset}${nucleus}${midOnset.slice(0, 2)}${coda}`;
    }
    /**
     * Pattern: `[Prefix] [Base Noun] [Optional Suffix of Power]`
     */
    static generateItemName(slot, rarity, rng = createSeededRng(1)) {
        const prefix = this.pick(NAME_MATRICES.gearPrefixes[rarity], rng);
        const noun = this.pick(NAME_MATRICES.gearNouns[slot], rng);
        const suffixChance = {
            Common: 0.15,
            Uncommon: 0.45,
            Rare: 0.78,
            Epic: 0.95,
            Legendary: 1.0,
        };
        if (rng() <= suffixChance[rarity]) {
            const suffix = this.pick(NAME_MATRICES.suffixesOfPower, rng);
            return `${prefix} ${noun} ${suffix}`;
        }
        return `${prefix} ${noun}`;
    }
    /**
     * Generates a procedural Town / Sanctuary name combining syllable roots with dark fantasy suffixes.
     */
    static generateTownName(rng = createSeededRng(1)) {
        const root = this.generateSyllableRoot(rng, rng() < 0.35);
        const title = this.pick(NAME_MATRICES.townTitles, rng);
        return `${root} ${title}`;
    }
    /**
     * Generates a procedural Dungeon / Zone name.
     */
    static generateDungeonName(rng = createSeededRng(1)) {
        const adj = this.pick(NAME_MATRICES.dungeonAdjectives, rng);
        const noun = this.pick(NAME_MATRICES.dungeonNouns, rng);
        const patron = rng() < 0.65
            ? this.pick(NAME_MATRICES.deitiesAndTitans, rng)
            : this.generateSyllableRoot(rng, false);
        return `${adj} ${noun} of ${patron}`;
    }
    /**
     * Generates a procedural Monster or Champion name using `[Prefix] [Base Noun] [Optional Suffix]`.
     */
    static generateMonsterName(archetype, isChampion = false, rng = createSeededRng(1)) {
        const prefix = this.pick(NAME_MATRICES.monsterPrefixes, rng);
        const noun = archetype ?? this.pick(NAME_MATRICES.monsterNouns, rng);
        if (isChampion) {
            const titleRoot = this.generateSyllableRoot(rng, false);
            const suffix = this.pick(NAME_MATRICES.suffixesOfPower, rng);
            return `${titleRoot}, ${prefix} ${noun} ${suffix}`;
        }
        if (rng() < 0.35) {
            const suffix = this.pick(NAME_MATRICES.suffixesOfPower, rng);
            return `${prefix} ${noun} ${suffix}`;
        }
        return `${prefix} ${noun}`;
    }
    /**
     * Generates a Greek hero or AI squadmate name.
     */
    static generateHeroName(rng = createSeededRng(1)) {
        return this.generateSyllableRoot(rng, rng() < 0.25);
    }
}
