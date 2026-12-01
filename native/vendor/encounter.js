export function composeEncounter(input = {}) {
  const ir = input.ir || null;
  const level = input.level || (ir && input.levelId ? ir.levels?.[input.levelId] : null) || { levelId: input.levelId };
  const pool = input.pool || (ir && input.poolId ? ir.spawnPools?.[input.poolId] : null) || { entries: input.entries || [] };
  const bestiary = input.bestiary || (ir ? ir.bestiary : null) || {};
  const levelId = input.levelId || level?.levelId || null;
  const poolId = input.poolId || pool?.poolId || null;

  const waveCount = Number(input.waveCount || 3);
  const totalBudget = Number(input.threatBudget || input.threat_budget || 150);
  const playerDps = Number(input.expectedPlayerDps || input.playerDps || 45);
  const budgetPerWave = Math.max(25, Math.round(totalBudget / waveCount));

  const waves = [];
  for (let w = 1; w <= waveCount; w++) {
    let remaining = Math.round(budgetPerWave * (1 + (w - 1) * 0.2));
    const spawns = [];
    let waveHp = 0;
    for (const entry of pool.entries || []) {
      const bio = bestiary[entry.bioId];
      if (!bio) continue;
      const threatCost = Number(entry.threatCost ?? entry.threat_cost ?? 1);
      const maxConc = Number(entry.maxConcurrent ?? entry.maxConcurrentCount ?? 6);
      const count = Math.min(maxConc, Math.max(1, Math.floor(remaining / threatCost)));
      if (count > 0) {
        remaining -= count * threatCost;
        const unitEffectiveHp = Number(bio.baseHp || 0) + Number(bio.baseShield || 0);
        waveHp += count * unitEffectiveHp;
        spawns.push({
          bioId: entry.bioId,
          npcId: bio.npcId || null,
          count,
          threatSpent: count * threatCost,
          estimatedWaveTtkSec: Number(((count * unitEffectiveHp) / playerDps).toFixed(1)),
        });
      }
    }
    waves.push({
      waveIndex: w,
      spawns,
      totalWaveEffectiveHp: waveHp,
      estimatedClearTimeSec: Number((waveHp / playerDps).toFixed(1)),
    });
  }

  if (level) level.encounters = waves;
  return {
    levelId,
    poolId,
    waves,
    threatBudget: totalBudget,
  };
}

export const encounterCompose = composeEncounter;
export const cdb_encounter_compose = composeEncounter;

export default { composeEncounter, encounterCompose, cdb_encounter_compose };