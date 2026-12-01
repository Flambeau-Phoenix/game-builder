export const TRIGGER_TYPES = ['stat_threshold', 'quest_complete', 'bestiary_kill', 'craft_mastery', 'hidden_discovery', 'level_reach'];

export function defineAchievement(input = {}) {
  return {
    achievementId: input.achievementId ?? input.id ?? null,
    title: input.title ?? '',
    triggerType: input.triggerType ?? 'stat_threshold',
    targetId: input.targetId ?? null,
    targetValue: Number(input.targetValue ?? 1),
    rewardId: input.rewardId ?? null,
  };
}

export const achievementDefine = defineAchievement;
export const createAchievement = defineAchievement;
export const cdb_achievement_define = defineAchievement;

export default { TRIGGER_TYPES, defineAchievement, achievementDefine, createAchievement, cdb_achievement_define };