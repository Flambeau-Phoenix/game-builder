/**
 * Quest DAG — define quests and verify DAG integrity.
 */

export function defineQuest(input = {}) {
  return {
    questId: input.questId ?? input.id ?? null,
    title: input.title ?? '',
    giverNpcId: input.giverNpcId ?? null,
    prerequisiteQuestIds: input.prerequisiteQuestIds || [],
    stages: input.stages || [],
    rewards: input.rewards || [],
    branchConditions: input.branchConditions || [],
  };
}

function toQuestList(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (input.quest && input.quest.stages) return [input.quest];
  if (input.quests) {
    if (Array.isArray(input.quests)) return input.quests;
    return Object.values(input.quests);
  }
  if (input.stages) return [input];
  if (input.questId) return [input];
  return [];
}

function getNpc(input, id) {
  const npcs = input?.npcs;
  if (!npcs) return null;
  if (Array.isArray(npcs)) return npcs.find((n) => n.npcId === id || n.id === id) || null;
  return npcs[id] || null;
}

function getItems(input) {
  const items = input?.items;
  if (!items) return [];
  if (Array.isArray(items)) return items;
  return Object.values(items);
}

function getRecipes(input) {
  const r = input?.recipes;
  if (!r) return [];
  if (Array.isArray(r)) return r;
  return Object.values(r);
}

export function verifyQuestDag(input = {}) {
  const quests = toQuestList(input);
  const issues = [];
  const verifierPayloads = [];

  for (const q of quests) {
    if (!q) continue;
    const stageMap = new Map((q.stages || []).map((s) => [s.stageId, s]));
    const visited = new Set();
    const inStack = new Set();

    function dfs(stageId) {
      if (inStack.has(stageId)) {
        issues.push({ questId: q.questId, code: 'QUEST_DAG_CYCLE', message: `Cycle detected at ${stageId}` });
        return;
      }
      if (visited.has(stageId)) return;
      visited.add(stageId);
      inStack.add(stageId);
      const stg = stageMap.get(stageId);
      if (stg) {
        for (const nextId of stg.nextStageIds || []) {
          if (!stageMap.has(nextId)) {
            issues.push({ questId: q.questId, code: 'MISSING_STAGE_TARGET', message: `Stage ${stageId} points to missing stage ${nextId}` });
          } else {
            dfs(nextId);
          }
        }
      }
      inStack.delete(stageId);
    }

    if ((q.stages || []).length > 0) dfs(q.stages[0].stageId);

    for (const stg of q.stages || []) {
      if (!visited.has(stg.stageId)) {
        issues.push({ questId: q.questId, code: 'UNREACHABLE_STAGE', message: `Stage ${stg.stageId} is unreachable from start stage ${q.stages[0]?.stageId}` });
      }
      // dead end: no next stages and not terminal
      if ((stg.nextStageIds || []).length === 0 && stg.isTerminal !== true && (q.stages || []).length > 1) {
        // only flag if not the natural last? We'll flag as dead end
        issues.push({ questId: q.questId, code: 'DEAD_END_STAGE', message: `Stage ${stg.stageId} has no outgoing transitions and is not marked terminal.` });
      }
      if (stg.objectiveType === 'talk_to_npc') {
        const npc = getNpc(input, stg.targetId);
        if (npc === null && input.npcs) {
          issues.push({ questId: q.questId, code: 'MISSING_NPC', message: `Stage ${stg.stageId} references missing NPC ${stg.targetId}` });
        } else if (npc && Number(npc.disposition) < 0) {
          issues.push({ questId: q.questId, code: 'HOSTILE_TALK_OBJECTIVE', message: `Stage ${stg.stageId} asks player to talk_to_npc ${stg.targetId}, which has hostile disposition (${npc.disposition}).` });
        }
      }
      if (stg.objectiveType === 'eliminate') {
        const npc = getNpc(input, stg.targetId);
        if (npc && Number(npc.disposition) >= 0) {
          issues.push({ questId: q.questId, code: 'NON_HOSTILE_ELIMINATE_OBJECTIVE', message: `Stage ${stg.stageId} targets non-hostile NPC ${stg.targetId} (disposition ${npc.disposition}).` });
        }
      }
      // item softlock: collect item that is consumable in a recipe
      if (stg.objectiveType === 'collect') {
        const recipes = getRecipes(input);
        for (const r of recipes) {
          const inputs = r.inputs || [];
          if (inputs.some((i) => i.id === stg.targetId || i.itemId === stg.targetId || i.materialId === stg.targetId)) {
            issues.push({ questId: q.questId, code: 'ITEM_SOFTLOCK_RISK', message: `Quest item ${stg.targetId} can be consumed in recipe ${r.recipeId || r.id}.` });
          }
        }
      }
    }

    verifierPayloads.push({
      questId: q.questId,
      initialState: q.stages?.[0]?.stageId || null,
      terminalStates: (q.stages || []).filter((s) => s.isTerminal).map((s) => s.stageId),
      transitions: (q.stages || []).flatMap((s) => (s.nextStageIds || []).map((to) => ({ from: s.stageId, to }))),
    });
  }

  // orphan stages: stages not in any quest? handled above. Also detect orphan quest (no stages)
  for (const q of quests) {
    if (!q.stages || q.stages.length === 0) {
      issues.push({ questId: q.questId, code: 'EMPTY_QUEST', message: `Quest ${q.questId} has no stages.` });
    }
  }

  return {
    valid: issues.length === 0,
    issues,
    quests,
    wbFsmVerifierPayloads: verifierPayloads,
  };
}

export const questDefine = defineQuest;
export const verifyQuest = verifyQuestDag;
export const questVerifyExport = verifyQuestDag;
export const cdb_quest_define = defineQuest;
export const cdb_quest_verify_export = verifyQuestDag;

export default { defineQuest, questDefine, verifyQuestDag, verifyQuest, questVerifyExport, cdb_quest_define, cdb_quest_verify_export };