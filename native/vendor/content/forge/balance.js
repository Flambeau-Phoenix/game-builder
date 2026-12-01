export const DEFAULT_BALANCE_PARAMS = {
    maxLevel: 50,
    attacksPerSecond: 2.1,
    monsterAttackInterval: 1.6,
    partySize: 1,
    monsterCount: 3,
    targetTtk: 6,
    armorMitigationK: 100,
};
/** The specification curves — these are the exact reference formulas. */
export const SPEC_CURVES = [
    {
        id: "monsterHp",
        label: "Monster Health",
        short: "M.HP",
        color: "#E0453C",
        dash: "0",
        base: 50,
        factor: 25,
        exponent: 1.25,
        round: "floor",
        formula: "50 + 25 · L^1.25",
    },
    {
        id: "monsterDamage",
        label: "Monster Damage",
        short: "M.DMG",
        color: "#FF7A2F",
        dash: "6 3",
        base: 8,
        factor: 4.5,
        exponent: 1.15,
        round: "floor",
        formula: "8 + 4.5 · L^1.15",
    },
    {
        id: "heroHp",
        label: "Hero Health",
        short: "P.HP",
        color: "#3FD9A4",
        dash: "0",
        base: 140,
        factor: 32,
        exponent: 1.22,
        round: "floor",
        formula: "140 + 32 · L^1.22",
    },
    {
        id: "heroDamage",
        label: "Hero Damage",
        short: "P.DMG",
        color: "#E0A33E",
        dash: "0",
        base: 16,
        factor: 4.2,
        exponent: 1.15,
        round: "floor",
        formula: "16 + 4.2 · L^1.15",
    },
    {
        id: "armor",
        label: "Hero Armor",
        short: "ARM",
        color: "#4CC2FF",
        dash: "3 3",
        base: 6,
        factor: 2.4,
        exponent: 1.12,
        round: "floor",
        formula: "6 + 2.4 · L^1.12",
    },
    {
        id: "xpRequired",
        label: "XP to Next Level",
        short: "XP REQ",
        color: "#B57BFF",
        dash: "0",
        base: 0,
        factor: 100,
        exponent: 1.8,
        round: "floor",
        formula: "100 · L^1.8",
    },
    {
        id: "xpReward",
        label: "XP per Kill",
        short: "XP KILL",
        color: "#FF5FA2",
        dash: "8 3 2 3",
        base: 22,
        factor: 16,
        exponent: 1.22,
        round: "floor",
        formula: "22 + 16 · L^1.22",
    },
    {
        id: "itemPrimary",
        label: "Item Primary Stat",
        short: "ITEM",
        color: "#7FE3D0",
        dash: "2 4",
        base: 8,
        factor: 3.4,
        exponent: 1.16,
        round: "floor",
        formula: "8 + 3.4 · L^1.16",
    },
];
export function buildCurves(overrides) {
    const map = {};
    for (const seed of SPEC_CURVES) {
        map[seed.id] = { ...seed, visible: true, ...(overrides?.[seed.id] ?? {}) };
    }
    return map;
}
function patch(map, id, values) {
    return { ...map, [id]: { ...map[id], ...values } };
}
export const PRESETS = [
    {
        id: "spec",
        label: "Reference Spec",
        blurb: "The canonical curves. Exponents 1.15 – 1.8.",
        apply: () => buildCurves(),
    },
    {
        id: "gentle",
        label: "Gentle Ramp",
        blurb: "Lower exponents — long campaigns, small level gaps.",
        apply: () => {
            let c = buildCurves();
            c = patch(c, "monsterHp", { factor: 30, exponent: 1.08 });
            c = patch(c, "monsterDamage", { factor: 5.2, exponent: 1.02 });
            c = patch(c, "heroHp", { factor: 38, exponent: 1.06 });
            c = patch(c, "heroDamage", { factor: 5.0, exponent: 1.03 });
            c = patch(c, "xpRequired", { factor: 100, exponent: 1.55 });
            return c;
        },
    },
    {
        id: "brutal",
        label: "Brutal Climb",
        blurb: "High exponents — every level is a real power spike.",
        apply: () => {
            let c = buildCurves();
            c = patch(c, "monsterHp", { factor: 20, exponent: 1.55 });
            c = patch(c, "monsterDamage", { factor: 3.6, exponent: 1.48 });
            c = patch(c, "heroHp", { factor: 26, exponent: 1.5 });
            c = patch(c, "heroDamage", { factor: 3.4, exponent: 1.44 });
            c = patch(c, "xpRequired", { factor: 100, exponent: 2.1 });
            return c;
        },
    },
    {
        id: "softcap",
        label: "Soft Cap",
        blurb: "Sub-linear exponents tame late-game runaway power.",
        apply: () => {
            let c = buildCurves();
            c = patch(c, "monsterHp", { base: 90, factor: 60, exponent: 0.88 });
            c = patch(c, "monsterDamage", { base: 14, factor: 9, exponent: 0.82 });
            c = patch(c, "heroHp", { base: 220, factor: 70, exponent: 0.9 });
            c = patch(c, "heroDamage", { base: 24, factor: 9.5, exponent: 0.84 });
            c = patch(c, "xpRequired", { factor: 140, exponent: 1.6 });
            return c;
        },
    },
];
export function evaluate(curve, level) {
    const l = Math.max(1, level);
    const raw = curve.base + curve.factor * Math.pow(l, curve.exponent);
    if (curve.round === "floor")
        return Math.floor(raw);
    if (curve.round === "round")
        return Math.round(raw);
    return Number(raw.toFixed(2));
}
export const VERDICT_META = {
    trivial: { label: "Trivial", color: "#7FE3D0", note: "No threat — players will steamroll this tier." },
    easy: { label: "Easy", color: "#3FD9A4", note: "Comfortable. Good for trash mobs and warm-up waves." },
    balanced: { label: "Balanced", color: "#E0A33E", note: "Trading blows. The intended sweet spot." },
    tense: { label: "Tense", color: "#FF7A2F", note: "Punishing. Reserve for elites and boss openers." },
    lethal: { label: "Lethal", color: "#E0453C", note: "Player dies first. Check your damage exponent." },
};
function verdictFor(ratio) {
    if (ratio >= 6)
        return "trivial";
    if (ratio >= 2.6)
        return "easy";
    if (ratio >= 1.15)
        return "balanced";
    if (ratio >= 0.65)
        return "tense";
    return "lethal";
}
export function computeRow(curves, params, level, baseline) {
    const monsterHp = evaluate(curves.monsterHp, level);
    const monsterDamage = evaluate(curves.monsterDamage, level);
    const heroHp = evaluate(curves.heroHp, level);
    const heroDamage = evaluate(curves.heroDamage, level);
    const armor = evaluate(curves.armor, level);
    const xpRequired = evaluate(curves.xpRequired, level);
    const xpReward = evaluate(curves.xpReward, level);
    const itemPrimary = evaluate(curves.itemPrimary, level);
    const mitigated = monsterDamage * (params.armorMitigationK / (params.armorMitigationK + armor * 1.45));
    const partyDps = Math.max(0.001, heroDamage * params.attacksPerSecond * params.partySize);
    const ttk = monsterHp / partyDps;
    const ttd = heroHp / Math.max(0.001, mitigated / Math.max(0.1, params.monsterAttackInterval));
    const ratio = ttd / Math.max(0.001, ttk);
    const killsToLevel = xpReward > 0 ? xpRequired / xpReward : 0;
    const creep = baseline
        ? monsterHp / Math.max(1, baseline.monsterHp) / (heroDamage / Math.max(1, baseline.heroDamage))
        : 1;
    return {
        level,
        monsterHp,
        monsterDamage,
        heroHp,
        heroDamage,
        armor,
        xpRequired,
        xpReward,
        itemPrimary,
        ttk,
        ttd,
        ratio,
        hitsToKill: Math.ceil(monsterHp / Math.max(1, heroDamage)),
        hitsToDie: Math.ceil(heroHp / Math.max(1, mitigated)),
        killsToLevel,
        minutesToLevel: (killsToLevel * ttk) / 60,
        verdict: verdictFor(ratio),
        creep,
    };
}
export function computeTable(curves, params) {
    const first = computeRow(curves, params, 1);
    const baseline = { monsterHp: first.monsterHp, heroDamage: first.heroDamage };
    const rows = [];
    for (let l = 1; l <= Math.max(2, Math.min(200, params.maxLevel)); l++) {
        rows.push(computeRow(curves, params, l, baseline));
    }
    return rows;
}
export function diagnose(rows, curves, params) {
    const out = [];
    if (rows.length < 2)
        return out;
    const last = rows[rows.length - 1];
    const first = rows[0];
    const driftLevel = rows.find((r) => r.verdict === "lethal" || r.verdict === "trivial");
    if (driftLevel) {
        const isLethal = driftLevel.verdict === "lethal";
        out.push({
            id: "drift",
            severity: isLethal ? "danger" : "warn",
            title: `Difficulty drifts ${isLethal ? "lethal" : "trivial"} at level ${driftLevel.level}`,
            detail: isLethal
                ? `Monster damage outpaces hero health from Lv.${driftLevel.level}. Survivability ratio falls to ${driftLevel.ratio.toFixed(2)}×.`
                : `Hero damage overwhelms monster health from Lv.${driftLevel.level}. Survivability ratio reaches ${driftLevel.ratio.toFixed(2)}×.`,
            fix: isLethal
                ? {
                    label: "Soften monster damage exponent",
                    curve: "monsterDamage",
                    values: { exponent: Number(Math.max(0.7, curves.monsterDamage.exponent - 0.12).toFixed(2)) },
                }
                : {
                    label: "Raise monster health exponent",
                    curve: "monsterHp",
                    values: { exponent: Number((curves.monsterHp.exponent + 0.1).toFixed(2)) },
                },
        });
    }
    else {
        out.push({
            id: "band",
            severity: "good",
            title: "Difficulty holds its band across the whole range",
            detail: `Every level from 1 to ${last.level} stays inside the tense-to-easy window. Ratio moves ${first.ratio.toFixed(2)}× → ${last.ratio.toFixed(2)}×.`,
        });
    }
    const oneShot = rows.find((r) => r.hitsToDie <= 2);
    if (oneShot) {
        out.push({
            id: "oneshot",
            severity: "danger",
            title: `Two-hit kills begin at level ${oneShot.level}`,
            detail: `After mitigation a hero survives only ${oneShot.hitsToDie} hits. Raise hero health factor or lower the monster damage base.`,
            fix: {
                label: "Raise hero health factor +25%",
                curve: "heroHp",
                values: { factor: Number((curves.heroHp.factor * 1.25).toFixed(2)) },
            },
        });
    }
    const ttkGrowth = last.ttk / Math.max(0.01, first.ttk);
    if (ttkGrowth > 2.5) {
        out.push({
            id: "sponge",
            severity: "warn",
            title: `Fights get ${ttkGrowth.toFixed(1)}× longer by level ${last.level}`,
            detail: `Time-to-kill climbs ${first.ttk.toFixed(1)}s → ${last.ttk.toFixed(1)}s. Enemies become damage sponges; raise hero damage factor.`,
            fix: {
                label: "Raise hero damage factor +20%",
                curve: "heroDamage",
                values: { factor: Number((curves.heroDamage.factor * 1.2).toFixed(2)) },
            },
        });
    }
    else if (ttkGrowth < 0.5) {
        out.push({
            id: "shrink",
            severity: "info",
            title: `Fights get ${(1 / Math.max(0.01, ttkGrowth)).toFixed(1)}× shorter by level ${last.level}`,
            detail: "Late-game enemies melt. Consider a higher monster health exponent to preserve encounter pacing.",
            fix: {
                label: "Raise monster health exponent +0.1",
                curve: "monsterHp",
                values: { exponent: Number((curves.monsterHp.exponent + 0.1).toFixed(2)) },
            },
        });
    }
    const pacingRatio = last.minutesToLevel / Math.max(0.01, first.minutesToLevel);
    out.push({
        id: "pacing",
        severity: pacingRatio > 6 ? "warn" : "info",
        title: `Level pacing scales ${pacingRatio.toFixed(1)}× over the campaign`,
        detail: `Lv.1 takes ~${first.minutesToLevel.toFixed(1)} min (${Math.ceil(first.killsToLevel)} kills); Lv.${last.level} takes ~${last.minutesToLevel.toFixed(1)} min (${Math.ceil(last.killsToLevel)} kills).`,
        fix: pacingRatio > 6
            ? {
                label: "Lower XP exponent to 1.6",
                curve: "xpRequired",
                values: { exponent: 1.6 },
            }
            : undefined,
    });
    const encounterDps = (last.monsterDamage * params.monsterCount) / Math.max(0.1, params.monsterAttackInterval);
    const encounterTtd = last.heroHp / Math.max(0.001, encounterDps);
    out.push({
        id: "encounter",
        severity: encounterTtd < last.ttk ? "danger" : "good",
        title: `${params.monsterCount}-monster pull vs party of ${params.partySize}: ${encounterTtd < last.ttk ? "party wipes" : "party survives"}`,
        detail: `At Lv.${last.level} the pull deals ~${Math.round(encounterDps)} dmg/s. Party dies in ${encounterTtd.toFixed(1)}s, kills one mob in ${last.ttk.toFixed(1)}s.`,
    });
    return out;
}
/**
 * Solves the hero-damage factor so time-to-kill equals the target at a chosen level.
 * factor = ((monsterHp / (target · aps · party)) − base) / L^exponent
 */
export function autoFitHeroDamage(curves, params, atLevel) {
    const hp = evaluate(curves.monsterHp, atLevel);
    const dpsNeeded = hp / Math.max(0.1, params.targetTtk);
    const perHit = dpsNeeded / Math.max(0.01, params.attacksPerSecond * params.partySize);
    const c = curves.heroDamage;
    const factor = (perHit - c.base) / Math.pow(Math.max(1, atLevel), c.exponent);
    return Number(Math.max(0.05, factor).toFixed(3));
}
export function curvesToCsv(rows) {
    const head = [
        "level", "monster_hp", "monster_damage", "hero_hp", "hero_damage", "armor",
        "xp_required", "xp_per_kill", "item_primary", "ttk_s", "ttd_s", "ratio",
        "hits_to_kill", "hits_to_die", "kills_to_level", "minutes_to_level", "verdict",
    ];
    const body = rows.map((r) => [
        r.level, r.monsterHp, r.monsterDamage, r.heroHp, r.heroDamage, r.armor,
        r.xpRequired, r.xpReward, r.itemPrimary, r.ttk.toFixed(3), r.ttd.toFixed(3),
        r.ratio.toFixed(3), r.hitsToKill, r.hitsToDie, r.killsToLevel.toFixed(2),
        r.minutesToLevel.toFixed(2), r.verdict,
    ].join(","));
    return [head.join(","), ...body].join("\n");
}
export function formatNumber(n) {
    if (!Number.isFinite(n))
        return "—";
    if (Math.abs(n) >= 1_000_000)
        return `${(n / 1_000_000).toFixed(2)}M`;
    if (Math.abs(n) >= 10_000)
        return `${(n / 1000).toFixed(1)}k`;
    return n.toLocaleString("en-US");
}
