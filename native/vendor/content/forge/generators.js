import { APPEARANCE, NPC_ROLES, QUIRKS, RARITIES, RARITY_COLOR, RARITY_MULT, SECRETS, SLOTS, makeItemName, makeNpcName, makePlaceName, resolveCulture, traitsFor, } from "./naming.js";
import { chance, makeRng, pick, randInt, uid, weighted } from "./rng.js";
import { evaluate } from "./balance.js";
export const DEFAULT_ITEM_PARAMS = {
    seed: "styx-1204",
    lockSeed: false,
    culture: "chthonic",
    level: 12,
    slot: "any",
    rarity: "roll",
    variance: 0.15,
    suffixChance: 0.6,
    secondaryChance: 0.7,
    rootNounChance: 0.18,
    powerFactor: 1,
    batch: 6,
};
export const DEFAULT_NPC_PARAMS = {
    seed: "hollow-3391",
    lockSeed: false,
    culture: "mixed",
    role: "any",
    presentation: "any",
    syllables: 2,
    epithetChance: 0.55,
    familyChance: 0.6,
    disposition: 10,
    level: 8,
    batch: 4,
    includeSecret: true,
    includeHook: true,
};
const LORE_BY_SLOT = {
    weapon: [
        "Its edge remembers a war nobody wrote down.",
        "Quenched in water carried a very long way.",
        "The maker's mark has been deliberately filed away.",
    ],
    helmetchest: [
        "Repaired so often that none of the original plate remains.",
        "The inner lining still carries someone else's initials.",
        "Wards stitched into the seams in a dead dialect.",
    ],
    boots: [
        "The left sole wears faster. Its owner always turned left.",
        "Salt-stained past the point of cleaning.",
        "Cobbled for a march that ended early.",
    ],
    ring: [
        "Warms faintly when a lie is told nearby.",
        "Resized three times, always smaller.",
        "Taken from a hand that did not resist.",
    ],
};
function rollRarity(level, rng) {
    const boost = Math.min(20, Math.max(0, level - 1) * 0.55);
    return weighted([
        ["Common", Math.max(18, 52 - boost)],
        ["Uncommon", 27],
        ["Rare", 13 + boost * 0.4],
        ["Epic", 6 + boost * 0.35],
        ["Legendary", 2 + boost * 0.25],
    ], rng);
}
export function generateItem(params, curves, index) {
    const seed = `${params.seed}:item:${index}`;
    const rng = makeRng(seed);
    const culture = resolveCulture(params.culture, rng);
    const slot = params.slot === "any" ? pick(SLOTS, rng) : params.slot;
    const rarity = params.rarity === "roll" ? rollRarity(params.level, rng) : params.rarity;
    const level = Math.max(1, Math.round(params.level));
    const curve = curves.itemPrimary;
    const factor = curve.factor * params.powerFactor;
    const baseStat = Math.max(1, evaluate({ ...curve, factor }, level));
    const varianceRoll = 1 + (rng() * 2 - 1) * params.variance;
    const rarityMult = RARITY_MULT[rarity];
    const primary = Math.max(1, Math.round(baseStat * rarityMult * varianceRoll));
    const primaryType = slot === "weapon" ? "attack" : slot === "ring" ? (chance(0.6, rng) ? "attack" : "armor") : "armor";
    let health = 0;
    let crit = 0;
    const rarityIndex = RARITIES.indexOf(rarity);
    const secondaryGate = params.secondaryChance * (0.55 + rarityIndex * 0.16);
    if (slot === "helmetchest" || slot === "boots" || chance(secondaryGate, rng)) {
        const baseHealth = Math.floor(14 + 7.5 * Math.pow(level, 1.18));
        const weight = slot === "helmetchest" ? 1.25 : slot === "boots" ? 0.9 : 0.7;
        health = Math.max(1, Math.round(baseHealth * weight * rarityMult * (1 + (rng() * 2 - 1) * params.variance)));
    }
    if (slot === "weapon" || slot === "ring" || chance(secondaryGate * 0.8, rng)) {
        const baseCrit = 1.6 + Math.pow(level, 0.55) * 0.85;
        const rolled = baseCrit * (slot === "ring" ? 1.25 : 1) * rarityMult * (1 + (rng() * 2 - 1) * params.variance);
        crit = Number(Math.min(28, rolled * 0.55).toFixed(1));
    }
    const name = makeItemName({
        culture,
        slot,
        rarity,
        suffixChance: params.suffixChance,
        useRootNoun: chance(params.rootNounChance, rng),
        rng,
    });
    return {
        kind: "item",
        id: uid("itm"),
        name,
        culture: culture.id,
        slot,
        rarity,
        level,
        primaryType,
        primary,
        health,
        crit,
        varianceRoll: Number(varianceRoll.toFixed(3)),
        rarityMult,
        power: Math.round(primary * 2.2 + health * 0.35 + crit * 4.5),
        lore: pick(LORE_BY_SLOT[slot], rng),
        baseStat: curve.base,
        factor: Number(factor.toFixed(3)),
        exponent: curve.exponent,
        seed: params.seed,
        tags: [],
        notes: "",
        saved: false,
        createdAt: Date.now() + index,
    };
}
export function generateNpc(params, curves, index) {
    const seed = `${params.seed}:npc:${index}`;
    const rng = makeRng(seed);
    const culture = resolveCulture(params.culture, rng);
    const role = params.role === "any" ? pick(NPC_ROLES, rng) : NPC_ROLES.find((r) => r.id === params.role) ?? pick(NPC_ROLES, rng);
    const { name, epithet } = makeNpcName({
        culture,
        presentation: params.presentation,
        syllables: params.syllables,
        epithetChance: params.epithetChance,
        useFamily: chance(params.familyChance, rng),
        rng,
    });
    const level = Math.max(1, Math.round(params.level + randInt(-1, 1, rng)));
    const disposition = Math.max(-100, Math.min(100, params.disposition + randInt(-14, 14, rng)));
    const hostile = disposition < -25;
    return {
        kind: "npc",
        id: uid("npc"),
        name,
        epithet,
        culture: culture.id,
        role: role.id,
        roleLabel: role.label,
        title: pick(role.titles, rng),
        level,
        disposition,
        traits: traitsFor(disposition, 3, rng),
        motivation: pick(role.motivations, rng),
        quirk: pick(QUIRKS, rng),
        secret: params.includeSecret ? pick(SECRETS, rng) : "",
        hook: params.includeHook ? pick(role.hooks, rng) : "",
        dialogue: pick(role.dialogue, rng),
        appearance: pick(APPEARANCE, rng),
        home: makePlaceName(culture, rng),
        hp: evaluate(hostile ? curves.monsterHp : curves.heroHp, level),
        attack: evaluate(hostile ? curves.monsterDamage : curves.heroDamage, level),
        armor: evaluate(curves.armor, level),
        seed: params.seed,
        tags: [],
        notes: "",
        saved: false,
        createdAt: Date.now() + index,
    };
}
export function rerollItemName(record, seed) {
    const rng = makeRng(seed);
    const culture = resolveCulture(record.culture, rng);
    return {
        ...record,
        name: makeItemName({
            culture,
            slot: record.slot,
            rarity: record.rarity,
            suffixChance: 0.75,
            useRootNoun: chance(0.2, rng),
            rng,
        }),
    };
}
export function rerollNpcName(record, seed) {
    const rng = makeRng(seed);
    const culture = resolveCulture(record.culture, rng);
    const { name, epithet } = makeNpcName({
        culture,
        presentation: "any",
        syllables: 2,
        epithetChance: record.epithet ? 1 : 0.35,
        useFamily: chance(0.6, rng),
        rng,
    });
    return { ...record, name, epithet };
}
export function recordsToJson(records) {
    return JSON.stringify({ generator: "Lorewright", version: 1, exportedAt: new Date().toISOString(), records }, null, 2);
}
export function recordsToCsv(records) {
    const items = records.filter((r) => r.kind === "item");
    const npcs = records.filter((r) => r.kind === "npc");
    const blocks = [];
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    if (items.length) {
        blocks.push([
            "name,culture,slot,rarity,level,primary_type,primary,health,crit,variance,rarity_mult,power",
            ...items.map((i) => [i.name, i.culture, i.slot, i.rarity, i.level, i.primaryType, i.primary, i.health, i.crit, i.varianceRoll, i.rarityMult, i.power]
                .map(esc)
                .join(",")),
        ].join("\n"));
    }
    if (npcs.length) {
        blocks.push([
            "name,epithet,culture,role,level,disposition,traits,motivation,quirk,secret,hook,hp,attack,armor",
            ...npcs.map((n) => [n.name, n.epithet, n.culture, n.roleLabel, n.level, n.disposition, n.traits.join("; "), n.motivation, n.quirk, n.secret, n.hook, n.hp, n.attack, n.armor]
                .map(esc)
                .join(",")),
        ].join("\n"));
    }
    return blocks.join("\n\n");
}
export function npcToMarkdown(n) {
    const fullName = n.epithet ? `${n.name} ${n.epithet}` : n.name;
    return [
        `## ${fullName}`,
        `*${n.title} · ${n.roleLabel} · Level ${n.level} · ${n.culture}*`,
        "",
        `**Appearance.** ${n.appearance}`,
        `**Traits.** ${n.traits.join(", ")}`,
        `**Wants.** ${n.motivation}`,
        `**Quirk.** ${n.quirk}`,
        n.secret ? `**Secret.** ${n.secret}` : "",
        n.hook ? `**Hook.** ${n.hook}` : "",
        `**Home.** ${n.home}`,
        "",
        `> ${n.dialogue}`,
        "",
        `| HP | Attack | Armor | Disposition |`,
        `| --- | --- | --- | --- |`,
        `| ${n.hp} | ${n.attack} | ${n.armor} | ${n.disposition > 0 ? "+" : ""}${n.disposition} |`,
    ]
        .filter(Boolean)
        .join("\n");
}
export function itemToMarkdown(i) {
    return [
        `## ${i.name}`,
        `*${i.rarity} ${i.slot} · Item Level ${i.level} · ${i.culture}*`,
        "",
        `- **+${i.primary} ${i.primaryType === "attack" ? "Attack Power" : "Armor"}**`,
        i.health ? `- +${i.health} Health Pool` : "",
        i.crit ? `- +${i.crit}% Critical Strike` : "",
        "",
        `Roll: ${i.baseStat} + ${i.factor}·${i.level}^${i.exponent} → ×${i.rarityMult} rarity ×${i.varianceRoll} variance = **${i.primary}**`,
        "",
        `*${i.lore}*`,
    ]
        .filter(Boolean)
        .join("\n");
}
export const RARITY_SWATCH = RARITY_COLOR;
