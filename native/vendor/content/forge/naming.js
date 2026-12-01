import { chance, pick, pickMany, randInt } from "./rng.js";
export const RARITIES = [
    "Common",
    "Uncommon",
    "Rare",
    "Epic",
    "Legendary",
];
export const RARITY_MULT = {
    Common: 1.0,
    Uncommon: 1.25,
    Rare: 1.6,
    Epic: 2.1,
    Legendary: 2.8,
};
export const RARITY_COLOR = {
    Common: "#C9C6BD",
    Uncommon: "#3FD9A4",
    Rare: "#4CC2FF",
    Epic: "#B57BFF",
    Legendary: "#FF9E2C",
};
export const SLOTS = ["weapon", "helmetchest", "boots", "ring"];
export const SLOT_LABEL = {
    weapon: "Weapon",
    helmetchest: "Helm / Chest",
    boots: "Boots",
    ring: "Ring",
};
export const CULTURES = {
    chthonic: {
        id: "chthonic",
        label: "Chthonic Hellenic",
        blurb: "Underworld Greek — bronze, marble and the ferryman's toll.",
        accent: "#E0A33E",
        onsets: ["Kal", "Thal", "Phleg", "Styg", "Myr", "Drak", "Aeth", "Tart", "Ereb", "Kron", "Xan", "Zeph"],
        nuclei: ["a", "e", "i", "o", "ae", "ei", "ou"],
        codas: ["thos", "rion", "nos", "don", "lis", "kos", "mos", "phon", "xos", "rus"],
        given: {
            feminine: ["Ianthe", "Melira", "Kassandra", "Thessa", "Eudora", "Nyxara", "Phaedra", "Alcestis"],
            masculine: ["Kallistos", "Dorios", "Theron", "Alexios", "Menekrates", "Stavros", "Lykaios", "Orestes"],
            neutral: ["Aion", "Kore", "Nyx", "Erebos", "Chara", "Lethe"],
        },
        surnames: ["Anaktes", "Phthianos", "Stygios", "Bronzehelm", "Nekropolis", "Threnos", "Ossuary-Born"],
        epithets: ["the Unburied", "Coin-Eater", "the Twice-Drowned", "Keeper of the Ford", "the Ashen-Tongued", "Who Counts the Dead", "the Lampless"],
        prefixes: {
            Common: ["Weathered", "Bronze", "Forged", "Traveler's", "Tempered"],
            Uncommon: ["Gleaming", "Hoplite's", "Vigilant", "Runed", "Stalwart"],
            Rare: ["Stygian", "Ashen", "Gilded", "Sanguine", "Moonlit"],
            Epic: ["Obsidian", "Tartarean", "Aegis-Bound", "Blood-Forged", "Dread"],
            Legendary: ["Olympian", "Titan-Slaying", "Erebus-Touched", "Deicide", "Immortal"],
        },
        nouns: {
            weapon: ["Xiphos", "Kopis", "Dory", "Labrys", "Falcata", "Sarissa"],
            helmetchest: ["Corinthian Helm", "Linothorax", "Cuirass", "Phalanx Mantle", "Gorgon Visor"],
            boots: ["Greaves", "Cnemides", "War Treads", "Winged Sandals", "Striders"],
            ring: ["Signet", "Ouroboros Band", "Oracle Seal", "Drachma Coil", "Styx Band"],
        },
        suffixes: ["of Erebus", "of the Ferryman", "of Phlegethon", "of the Phalanx", "of Achilles", "of Nemesis", "of the Bronze Gate", "of Eternal Night"],
        places: ["the Bronze Gate", "the Ash Ford", "the Silent Agora", "the Marble Steps"],
    },
    norska: {
        id: "norska",
        label: "Norska Frostmark",
        blurb: "Rime-carved northern tongues — iron, whalebone and long winters.",
        accent: "#4CC2FF",
        onsets: ["Hjal", "Skar", "Bryn", "Tor", "Grim", "Ulf", "Fro", "Varg", "Ragn", "Sten", "Yng", "Hra"],
        nuclei: ["a", "o", "u", "ei", "y", "ja"],
        codas: ["dottir", "son", "heim", "gard", "ulf", "brand", "stein", "vik", "mund", "fold"],
        given: {
            feminine: ["Sigrun", "Hjaldis", "Yrsa", "Astrid", "Torvi", "Runa", "Solveig", "Brynhild"],
            masculine: ["Halvard", "Stenrik", "Ulfarr", "Torvald", "Grimvald", "Ragnvald", "Eirik", "Frode"],
            neutral: ["Vinter", "Skarn", "Iseld", "Nord", "Rime"],
        },
        surnames: ["Iceborn", "Whalebone", "Ravenfell", "Stormshield", "Frostbeard", "Gravefjord", "Ironvow"],
        epithets: ["the Long-Wintered", "Wolfskorn", "the Oathbreaker", "Ninefold Scarred", "the Hearthless", "Icejaw", "the Unthawed"],
        prefixes: {
            Common: ["Pitted", "Iron", "Whittled", "Trapper's", "Cold-Forged"],
            Uncommon: ["Rimewrought", "Bearded", "Shieldbit", "Hardened", "Wolftooth"],
            Rare: ["Frostbitten", "Stormcalled", "Runecarved", "Glacier-Fed", "Howling"],
            Epic: ["Jotun-Hewn", "Wyrmcoiled", "Thunderstruck", "Everfrozen", "Doom-Marked"],
            Legendary: ["Worldsplitter", "Ragnarok-Born", "Allfather's", "Ymirbone", "Deathless"],
        },
        nouns: {
            weapon: ["Bearded Axe", "Seax", "Warhammer", "Spear", "Greatsword", "Splitting Maul"],
            helmetchest: ["Spectacle Helm", "Lamellar Byrnie", "Wolfskin Mantle", "Shieldwall Harness", "Iron Cowl"],
            boots: ["Snowtreads", "Fur Bindings", "Iron Shod Boots", "Fjord Walkers", "Studded Greaves"],
            ring: ["Oathring", "Armband", "Bone Circlet", "Knotwork Band", "Jarl's Seal"],
        },
        suffixes: ["of the Long Winter", "of Jotunheim", "of the Broken Oath", "of Ravenfell", "of the Nine Realms", "of the Whale Road", "of Thunder", "of the Last Hearth"],
        places: ["the Whale Road", "the Broken Stair", "the Last Hearth", "the Rime Gate"],
    },
    sylvan: {
        id: "sylvan",
        label: "Sylvan Highcourt",
        blurb: "Old elven cadence — living wood, starlight and long memory.",
        accent: "#3FD9A4",
        onsets: ["Ael", "Cael", "Syl", "Thal", "Elen", "Fael", "Ithil", "Nym", "Vaer", "Lor", "Aer", "Mir"],
        nuclei: ["ae", "ia", "ei", "ua", "ie", "a"],
        codas: ["dris", "wen", "thil", "rian", "las", "mir", "nuin", "vael", "dor", "ys"],
        given: {
            feminine: ["Aelirien", "Sylvaine", "Nymira", "Thalestra", "Ithilwen", "Faelira", "Elowen", "Miriath"],
            masculine: ["Caelodor", "Aerthan", "Vaerion", "Lorathil", "Elenmir", "Thalorin", "Faelan", "Ithildor"],
            neutral: ["Aelys", "Sorrel", "Vaelin", "Thistle", "Nuin"],
        },
        surnames: ["Duskwhisper", "Moonhollow", "Everleaf", "Starweft", "Thornmantle", "Silverbough", "Ninefold Bloom"],
        epithets: ["the Long-Remembering", "Duskwhisper", "Who Speaks to Roots", "the Starlit", "Keeper of the Ninth Bloom", "the Sap-Blooded"],
        prefixes: {
            Common: ["Sapwood", "Woven", "Green", "Forager's", "Simple"],
            Uncommon: ["Livingwood", "Dewbound", "Mossgrown", "Songcarved", "Verdant"],
            Rare: ["Moonwoven", "Starlit", "Thornbound", "Whispering", "Silverleaf"],
            Epic: ["Evergreen", "Dreamroot", "Starfall", "Ancient-Bough", "Heartwood"],
            Legendary: ["Worldtree", "Firstborn", "Dawn-Sung", "Undying Bloom", "Star-Eternal"],
        },
        nouns: {
            weapon: ["Glaive", "Longbow", "Curveblade", "Thornlance", "Warden's Saber", "Branchblade"],
            helmetchest: ["Leafweave Cowl", "Bark Cuirass", "Circlet", "Warden's Mantle", "Petal Harness"],
            boots: ["Soft Treads", "Rootwalkers", "Dewstep Boots", "Vine Bindings", "Silent Striders"],
            ring: ["Seed Ring", "Dewband", "Bloom Signet", "Vine Coil", "Starlit Loop"],
        },
        suffixes: ["of the Worldtree", "of Nine Blooms", "of Falling Stars", "of the Long Memory", "of the Deep Grove", "of First Light", "of the Sleeping Court"],
        places: ["the Deep Grove", "the Sleeping Court", "the Ninth Bloom", "the Silver Stair"],
    },
    ashen: {
        id: "ashen",
        label: "Ashen Gothic",
        blurb: "Cathedral ruin and plague-smoke — grief given an edge.",
        accent: "#B57BFF",
        onsets: ["Mor", "Vesp", "Corv", "Grav", "Sep", "Mourn", "Bleak", "Cind", "Oss", "Dol", "Wraith", "Nih"],
        nuclei: ["a", "e", "i", "o", "ou", "u"],
        codas: ["grave", "mourne", "vane", "thorn", "crest", "hollow", "veil", "bane", "reach", "sorrow"],
        given: {
            feminine: ["Morrigan", "Vespera", "Corvina", "Isolde", "Lenore", "Sepulchra", "Ashild", "Mourna"],
            masculine: ["Corvath", "Graveus", "Mordane", "Severin", "Dolor", "Bleakhelm", "Osric", "Vane"],
            neutral: ["Ash", "Vespers", "Requiem", "Cinder", "Veil"],
        },
        surnames: ["Gravewright", "Blackvein", "Hollowbell", "Cinderborn", "Mournhold", "Plagueglass", "Last-Rites"],
        epithets: ["the Bell-Ringer", "Ashlunged", "the Unmourned", "Who Keeps the Vigil", "the Hollow Choir", "Grave-Kissed", "the Candleless"],
        prefixes: {
            Common: ["Rusted", "Soot-Stained", "Penitent's", "Cracked", "Plain"],
            Uncommon: ["Vigilant", "Ashbound", "Iron-Shod", "Bellcast", "Mourner's"],
            Rare: ["Graveblessed", "Sorrowbound", "Blackveined", "Candlelit", "Sepulchral"],
            Epic: ["Plagueforged", "Cathedral", "Wraithbound", "Requiem", "Bonecrowned"],
            Legendary: ["Deathless", "God-Rotted", "Last-Rite", "Evermourning", "Voidconsecrate"],
        },
        nouns: {
            weapon: ["Flanged Mace", "Executioner's Sword", "Censer-Flail", "Warpick", "Requiem Blade", "Grave Spade"],
            helmetchest: ["Plague Mask", "Reliquary Plate", "Penitent Hood", "Ossuary Harness", "Bellkeeper Cowl"],
            boots: ["Mourner's Treads", "Grave Soil Boots", "Iron Sabatons", "Vigil Walkers", "Ashen Greaves"],
            ring: ["Mourning Band", "Relic Signet", "Bone Loop", "Vigil Ring", "Cinder Seal"],
        },
        suffixes: ["of the Last Rite", "of the Hollow Choir", "of Black Bells", "of Unmarked Graves", "of the Long Vigil", " of the Rotting Saint", "of Nine Sorrows"],
        places: ["the Hollow Choir", "the Black Bell Tower", "the Unmarked Field", "the Rotting Chapel"],
    },
    sunscar: {
        id: "sunscar",
        label: "Sunscar Dominion",
        blurb: "Glass desert and solar law — brass, salt and merciless noon.",
        accent: "#FF7A2F",
        onsets: ["Zah", "Sar", "Rakh", "Amun", "Khet", "Sol", "Nas", "Tar", "Ish", "Qad", "Ubar", "Hel"],
        nuclei: ["a", "aa", "i", "u", "ai", "ei"],
        codas: ["rahn", "seth", "mir", "kad", "thys", "zar", "neth", "sul", "qir", "had"],
        given: {
            feminine: ["Zahira", "Nasira", "Amunet", "Solkara", "Ishara", "Qadira", "Tarrah", "Sethys"],
            masculine: ["Rakhem", "Amunzar", "Sarkhad", "Ubaris", "Nasrath", "Khetamun", "Solhadr", "Ishkar"],
            neutral: ["Solar", "Dune", "Glass", "Noon", "Siroc"],
        },
        surnames: ["Glassborn", "Saltbound", "Suncaller", "Dunewalker", "Brasstongue", "Ninefold Noon", "Mirage-Kin"],
        epithets: ["the Sun-Flayed", "Glassborn", "Who Drinks the Mirage", "the Noon-Tongued", "Keeper of Salt", "the Unshaded"],
        prefixes: {
            Common: ["Sun-Bleached", "Salt-Crusted", "Caravan", "Brass", "Dust-Worn"],
            Uncommon: ["Glassed", "Duneforged", "Mirrored", "Kiln-Fired", "Nomad's"],
            Rare: ["Sunscarred", "Miragebound", "Solar", "Saltbound", "Obsidian-Edged"],
            Epic: ["Noonforged", "Pharaoh's", "Glassheart", "Sirocco", "Sun-Tyrant"],
            Legendary: ["Sun-Eater", "Godglass", "Eternal Noon", "First Dawn", "Dominion"],
        },
        nouns: {
            weapon: ["Khopesh", "Sunlance", "Glass Scimitar", "War Sickle", "Solar Discus", "Salt Dagger"],
            helmetchest: ["Sun Visor", "Scale Hauberk", "Glass Pectoral", "Nomad Shroud", "Noon Helm"],
            boots: ["Dune Striders", "Salt Wraps", "Glass Treads", "Caravan Boots", "Brass Greaves"],
            ring: ["Sun Seal", "Salt Band", "Scarab Ring", "Glass Coil", "Dominion Signet"],
        },
        suffixes: ["of Eternal Noon", "of the Glass Sea", "of Nine Suns", "of the Salt Road", "of the Mirage King", "of the First Dawn", "of Burning Law"],
        places: ["the Glass Sea", "the Salt Road", "the Noon Gate", "the Mirage Court"],
    },
};
export const CULTURE_IDS = Object.keys(CULTURES);
export const NPC_ROLES = [
    {
        id: "smith",
        label: "Smith",
        titles: ["Forgekeeper", "Anvil-Master", "Ironwright"],
        motivations: ["Repay a debt owed to a dead patron", "Forge one flawless piece before their hands fail", "Recover stolen forging plans"],
        hooks: ["Will reforge a broken heirloom — for a name they refuse to speak.", "Needs ore from a seam now buried under a nest.", "Offers a discount if you retrieve their apprentice."],
        dialogue: ["\"Steel remembers every hand that touched it. Yours shakes.\"", "\"I don't sell weapons. I sell the last mistake someone else makes.\""],
    },
    {
        id: "oracle",
        label: "Oracle",
        titles: ["Seer", "Reader of Smoke", "Voice-Beyond"],
        motivations: ["Prevent a prophecy they already saw come true", "Buy silence from the thing that speaks through them", "Find someone whose future is blank"],
        hooks: ["Trades one true answer for one true memory.", "Warns you about a companion who has not yet betrayed you.", "Asks you to kill a child who has not yet been born."],
        dialogue: ["\"You've died here before. Sit. Let's try it differently.\"", "\"I see three roads. Two of them end in this room.\""],
    },
    {
        id: "mercenary",
        label: "Mercenary",
        titles: ["Sellsword", "Captain of the Broken Company", "Blade-for-Hire"],
        motivations: ["Buy back the company banner pawned in a bad year", "Die somewhere that will remember the name", "Kill the officer who signed the order"],
        hooks: ["Joins for a share and a promise you will regret.", "Wants a rival company's ledger, not their blood.", "Will hold a doorway for exactly as long as you paid for."],
        dialogue: ["\"Loyalty's a rate, not a virtue. What's yours paying?\"", "\"I've buried better plans than this. Deeper, too.\""],
    },
    {
        id: "innkeeper",
        label: "Innkeeper",
        titles: ["Hearthkeeper", "Host of the Last Lamp", "Tapmaster"],
        motivations: ["Keep the doors open one more winter", "Hide a guest nobody is allowed to find", "Learn what really happened to their sibling"],
        hooks: ["Sells rumours by the cup and lies by the bottle.", "Has a cellar that goes further down than the building goes up.", "Will forgive your tab for a favour, once."],
        dialogue: ["\"Warm food, cold beer, and I heard nothing. That's the whole business.\"", "\"Sit by the fire. The other table's listening.\""],
    },
    {
        id: "necromancer",
        label: "Necromancer",
        titles: ["Grave-Caller", "Warden of the Second Life", "Bone-Scribe"],
        motivations: ["Resurrect one specific person and no one else", "Prove the soul is only a mechanism", "Undo the thing they raised last spring"],
        hooks: ["Will animate a corpse you provide — and keep a copy.", "Needs a name spoken aloud at the correct grave.", "Pays well for bodies with intact hands."],
        dialogue: ["\"Death is a door. I simply object to the lock.\"", "\"Don't thank me. Thank whoever they used to be.\""],
    },
    {
        id: "merchant",
        label: "Merchant",
        titles: ["Factor", "Caravan Master", "Keeper of the Ledger"],
        motivations: ["Corner a market before the roads close", "Recover a shipment insured at four times its worth", "Purchase a title they were born too low for"],
        hooks: ["Sells a map that is accurate except for one deliberate lie.", "Wants an escort and will not say what the cargo is.", "Offers rare stock to anyone who ruins a competitor."],
        dialogue: ["\"Everything's for sale. Some things just cost more than coin.\"", "\"I never cheat. I round.\""],
    },
    {
        id: "warden",
        label: "Guard Captain",
        titles: ["Warden", "Shield-Captain", "Keeper of the Gate"],
        motivations: ["Hold the wall until relief that is not coming arrives", "Expose corruption in their own command", "Find the recruit who deserted with their sigil"],
        hooks: ["Grants passage for a report on what's really in the ruins.", "Needs a quiet arrest with no paperwork.", "Will look away once, and only once."],
        dialogue: ["\"Law's a wall. Stand behind it or under it.\"", "\"I've signed nine death warrants this week. Don't be the tenth.\""],
    },
    {
        id: "hermit",
        label: "Hermit",
        titles: ["Ash-Eater", "The One Who Left", "Stone-Sitter"],
        motivations: ["Finish a penance nobody assigned them", "Forget a face they cannot stop carving", "Warn the valley before it happens again"],
        hooks: ["Teaches one technique in exchange for one confession.", "Knows the true name of the thing in the deep.", "Asks you to burn their old journals unread."],
        dialogue: ["\"I left the world to stop shouting. You brought it with you.\"", "\"Sit. The stone is patient. I am learning.\""],
    },
    {
        id: "archivist",
        label: "Archivist",
        titles: ["Keeper of Leaves", "Marginalian", "Dust-Scribe"],
        motivations: ["Reassemble a book deliberately torn apart", "Erase their own name from a record", "Publish a truth that will get them killed"],
        hooks: ["Trades a translated page for a rubbing from the ruins.", "Has the index but not the volume.", "Wants a rival scholar's private correspondence."],
        dialogue: ["\"Every archive is a crime scene. Mind the ink.\"", "\"This page was cut out. Politely. With a very sharp knife.\""],
    },
    {
        id: "smuggler",
        label: "Smuggler",
        titles: ["Night-Factor", "The Quiet Route", "Salt-Runner"],
        motivations: ["Buy a ship with their own name on the hull", "Get one person past one border", "Retire before the ledger catches up"],
        hooks: ["Moves anything, anywhere, if you never ask how.", "Needs a customs seal lifted from a living officer.", "Will trade a route for a favour owed by a corpse."],
        dialogue: ["\"I don't move contraband. I move misunderstood cargo.\"", "\"Two rules: don't look in the crate, don't be late.\""],
    },
    {
        id: "pilgrim",
        label: "Pilgrim",
        titles: ["Road-Walker", "The Vow-Bound", "Ash-Footed"],
        motivations: ["Reach a shrine before their illness reaches their lungs", "Carry a relic to a place that no longer exists", "Be forgiven by someone already dead"],
        hooks: ["Will follow you if your road bends toward the shrine.", "Carries a reliquary that whispers at night.", "Trades a blessing for a night's watch."],
        dialogue: ["\"Nine hundred miles. Ask me again at the last one.\"", "\"I don't need saving. I need arriving.\""],
    },
    {
        id: "beastkeeper",
        label: "Beast-Keeper",
        titles: ["Kennelmaster", "Wyrm-Warden", "The Handler"],
        motivations: ["Raise a creature the guild ordered put down", "Recover an escaped specimen before it breeds", "Prove the beast is not the monster"],
        hooks: ["Sells a mount that will only obey one specific command.", "Needs a live capture — no wounds, no exceptions.", "Warns that something has been taking the livestock."],
        dialogue: ["\"She doesn't bite strangers. She bites decisions.\"", "\"Feed her at dusk. Don't be there at dusk.\""],
    },
];
export const TRAITS_FRIENDLY = [
    "warm", "wry", "protective", "candid", "patient", "generous", "curious",
    "steadfast", "gently mocking", "encouraging", "quietly brave", "unflappable",
];
export const TRAITS_NEUTRAL = [
    "precise", "guarded", "world-weary", "superstitious", "transactional", "absent-minded",
    "meticulous", "restless", "formal", "nostalgic", "observant", "unhurried",
];
export const TRAITS_HOSTILE = [
    "venomous", "paranoid", "greedy", "zealous", "contemptuous", "volatile",
    "manipulative", "bitter", "imperious", "vindictive", "cold", "fanatical",
];
export const QUIRKS = [
    "counts coins aloud while thinking",
    "never sits with their back to a door",
    "hums a marching song slightly out of tune",
    "refers to themselves in the third person when lying",
    "polishes a ring that is no longer there",
    "answers questions one beat too late",
    "keeps a running tally on their forearm in charcoal",
    "cannot say the word 'tomorrow'",
    "salutes an officer who died years ago",
    "speaks to their weapon before drawing it",
    "always offers food, even when there is none",
    "flinches at bells",
    "collects teeth from things they have killed",
    "mispronounces one common word, consistently",
    "repeats the last three words of every sentence",
    "wears mourning colours for someone still alive",
];
export const SECRETS = [
    "is the sole survivor of a massacre they helped arrange",
    "has been dead before, and does not intend to repeat it",
    "owes a debt to something that does not accept coin",
    "is not the person whose papers they carry",
    "poisoned their mentor and calls it mercy",
    "can hear the ruin breathing and pretends not to",
    "is feeding information to the opposing faction",
    "sold their true name and cannot be scryed",
    "keeps a sibling locked in the cellar",
    "was the one who opened the gate",
    "cannot remember the last four years and fears being told",
    "is slowly turning into the thing they hunt",
    "faked the prophecy that made them famous",
    "buried the real heir under the millstone",
];
export const APPEARANCE = [
    "burn-scarred knuckles and a faraway stare",
    "a coat patched with nine different uniforms",
    "ink-stained fingers and a scholar's stoop",
    "one milk-white eye that tracks separately",
    "salt-crusted boots and a sun-flayed neck",
    "a voice like gravel dragged over silk",
    "a shrine of small bones worn as a necklace",
    "immaculate clothes, three seasons out of date",
    "a limp they refuse to explain or favour",
    "hair shorn to the scalp with a fresh brand",
    "hands too steady for someone that frightened",
    "a smell of cold ash that never washes out",
];
export function resolveCulture(id, rng) {
    if (id === "mixed")
        return CULTURES[pick(CULTURE_IDS, rng)];
    return CULTURES[id];
}
/** Builds a pronounceable root from the culture's syllable matrices. */
export function syllableRoot(culture, syllables, rng) {
    const count = Math.max(1, Math.min(3, syllables));
    let out = "";
    for (let i = 0; i < count; i++) {
        const onset = pick(culture.onsets, rng);
        const coda = pick(culture.codas, rng);
        if (i === 0) {
            out += onset + (count > 1 ? pick(culture.nuclei, rng) : "") + coda;
        }
        else {
            out += onset.toLowerCase().slice(0, 2) + coda.slice(0, 3);
        }
    }
    return out.charAt(0).toUpperCase() + out.slice(1);
}
/** Pattern: [Prefix] [Base Noun] [optional Suffix of Power] */
export function makeItemName(opts) {
    const { culture, slot, rarity, suffixChance, useRootNoun, rng } = opts;
    const prefix = pick(culture.prefixes[rarity], rng);
    const noun = useRootNoun
        ? `${syllableRoot(culture, 1, rng)} ${pick(culture.nouns[slot], rng)}`
        : pick(culture.nouns[slot], rng);
    const base = `${prefix} ${noun}`;
    return chance(suffixChance, rng) ? `${base} ${pick(culture.suffixes, rng)}` : base;
}
export function makeNpcName(opts) {
    const { culture, presentation, syllables, epithetChance, useFamily, rng } = opts;
    const pool = presentation === "any"
        ? [...culture.given.feminine, ...culture.given.masculine, ...culture.given.neutral]
        : culture.given[presentation];
    const given = chance(0.45, rng) ? syllableRoot(culture, syllables, rng) : pick(pool, rng);
    const name = useFamily ? `${given} ${pick(culture.surnames, rng)}` : given;
    const epithet = chance(epithetChance, rng) ? pick(culture.epithets, rng) : "";
    return { name, epithet };
}
export function makePlaceName(culture, rng) {
    return `${syllableRoot(culture, randInt(1, 2, rng), rng)} ${pick(culture.places, rng)}`;
}
export function traitsFor(disposition, count, rng) {
    // disposition: -100 (hostile) .. +100 (friendly)
    const friendlyWeight = (disposition + 100) / 200;
    const pool = [
        ...pickMany(TRAITS_FRIENDLY, Math.round(count * friendlyWeight), rng),
        ...pickMany(TRAITS_HOSTILE, Math.round(count * (1 - friendlyWeight)), rng),
        ...pickMany(TRAITS_NEUTRAL, count, rng),
    ];
    return pickMany(Array.from(new Set(pool)), count, rng);
}
