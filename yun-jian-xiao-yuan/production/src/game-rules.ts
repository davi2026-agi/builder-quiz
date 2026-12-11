import type { DecorId, GameSave } from "./types";

export const DECOR_COST: Record<DecorId, number> = {
  tea: 0, pond: 180, cherry: 120, lantern: 90,
  bench: 100, bridge: 220, cat: 160, bamboo: 80
};

export function createNewSave(playerId: string, displayName: string, locale: GameSave["profile"]["locale"]): GameSave {
  const now = Date.now();
  return {
    schemaVersion: 1,
    profile: { playerId, displayName, locale, createdAt: now, lastSeenAt: now },
    economy: { coins: 680, stars: 3, premiumCurrency: 0 },
    progress: { level: 1, experience: 0, day: 1, completedStages: [] },
    courtyard: { unlocked: ["tea", "bamboo"], placed: ["tea"], restoration: 0 },
    pet: { affection: 0, hunger: 50, level: 1 },
    stats: { ordersCompleted: 0, puzzleWins: 0, visitsReceived: 0 }
  };
}

export function unlockDecor(save: GameSave, decorId: DecorId): GameSave {
  if (save.courtyard.unlocked.includes(decorId)) return save;
  const cost = DECOR_COST[decorId];
  if (save.economy.coins < cost) throw new Error("金币不足");
  return {
    ...save,
    economy: { ...save.economy, coins: save.economy.coins - cost },
    courtyard: { ...save.courtyard, unlocked: [...save.courtyard.unlocked, decorId] }
  };
}

export function placeDecor(save: GameSave, decorId: DecorId): GameSave {
  if (!save.courtyard.unlocked.includes(decorId)) throw new Error("请先解锁装饰");
  return {
    ...save,
    courtyard: { ...save.courtyard, placed: [...save.courtyard.placed.filter(id => id !== decorId), decorId] }
  };
}

export function completePuzzle(save: GameSave, stageId: number, score: number): GameSave {
  if (!Number.isInteger(stageId) || stageId < 1 || !Number.isFinite(score) || score < 0) {
    throw new Error("无效的关卡结果");
  }
  const alreadyCompleted = save.progress.completedStages.includes(stageId);
  const reward = Math.max(10, Math.min(120, Math.floor(score / 20)));
  return {
    ...save,
    economy: { ...save.economy, coins: save.economy.coins + (alreadyCompleted ? Math.floor(reward / 4) : reward), stars: save.economy.stars + (alreadyCompleted ? 0 : 1) },
    progress: {
      ...save.progress,
      experience: save.progress.experience + reward,
      level: 1 + Math.floor((save.progress.experience + reward) / 500),
      completedStages: alreadyCompleted ? save.progress.completedStages : [...save.progress.completedStages, stageId]
    },
    stats: { ...save.stats, puzzleWins: save.stats.puzzleWins + 1 }
  };
}
