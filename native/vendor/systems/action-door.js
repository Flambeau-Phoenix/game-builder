/**
 * Local authoritative action door — B-inspired single mutation path (no Postgres).
 */
import { createMulberry32 } from '../rng.js';

export function createGameState(seed = 1337420) {
  return {
    seed,
    level: 1,
    xp: 0,
    xpToNext: 100,
    gold: 0,
    hp: 100,
    maxHp: 100,
    inventory: [],
    quests: {
      active: { id: 'q_intro_kills', title: 'Clear the ash husks', kills: 0, target: 5, status: 'active' },
      completed: [],
    },
    log: [],
  };
}

function pushLog(state, message) {
  state.log.unshift({ at: Date.now(), message });
  if (state.log.length > 40) state.log.length = 40;
}

function grantXp(state, amount) {
  state.xp += amount;
  while (state.xp >= state.xpToNext) {
    state.xp -= state.xpToNext;
    state.level += 1;
    state.maxHp += 20;
    state.hp = state.maxHp;
    state.xpToNext = Math.floor(100 * Math.pow(1.35, state.level - 1));
    pushLog(state, `Level up → ${state.level}`);
  }
}

/**
 * @param {ReturnType<typeof createGameState>} state
 * @param {{ type: string, [k: string]: unknown }} action
 */
export function applyAction(state, action) {
  const next = structuredClone
    ? structuredClone(state)
    : JSON.parse(JSON.stringify(state));
  const rng = createMulberry32((next.seed + next.log.length * 9973) >>> 0);

  switch (action.type) {
    case 'combat.resolve': {
      const dmg = Math.round((action.damage ?? 20) * rng.nextRange(0.85, 1.15));
      next.hp = Math.max(0, next.hp - Math.round(dmg * 0.15));
      next.gold += Math.floor(8 * rng.nextRange(0.8, 1.2));
      grantXp(next, Math.round(18 * rng.nextRange(0.9, 1.1)));
      if (next.quests.active?.status === 'active') {
        next.quests.active.kills += 1;
        if (next.quests.active.kills >= next.quests.active.target) {
          next.quests.active.status = 'completed';
          next.quests.completed.push(next.quests.active.id);
          grantXp(next, 50);
          next.gold += 40;
          pushLog(next, `Quest completed: ${next.quests.active.title}`);
          next.quests.active = null;
        }
      }
      pushLog(next, `Combat resolved for ${dmg} (player hp ${next.hp})`);
      break;
    }
    case 'inventory.pickup': {
      const item = action.item || { id: `item_${next.inventory.length + 1}`, name: 'Ash Shard' };
      next.inventory.push(item);
      pushLog(next, `Picked up ${item.name}`);
      break;
    }
    case 'quest.accept': {
      next.quests.active = {
        id: action.id || 'q_custom',
        title: action.title || 'Custom contract',
        kills: 0,
        target: action.target || 3,
        status: 'active',
      };
      pushLog(next, `Quest accepted: ${next.quests.active.title}`);
      break;
    }
    case 'session.reset': {
      return createGameState(action.seed ?? next.seed);
    }
    default:
      pushLog(next, `Unknown action ${action.type}`);
  }

  return next;
}
