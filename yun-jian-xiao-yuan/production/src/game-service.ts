import type { DecorId, GameSave } from "./types";
import { DECOR_COST, completePuzzle, placeDecor, unlockDecor } from "./game-rules";

export interface TeaOrder { id: string; title: string; rewardCoins: number; rewardExperience: number; requiredDecor?: DecorId; }
export const TEA_ORDERS: readonly TeaOrder[] = [
  { id: "spring-tea", title: "春日龙井", rewardCoins: 45, rewardExperience: 18 },
  { id: "osmanthus", title: "桂花乌龙", rewardCoins: 60, rewardExperience: 24, requiredDecor: "cherry" },
  { id: "moon-cake", title: "月下茶点", rewardCoins: 75, rewardExperience: 30, requiredDecor: "lantern" }
];

export function claimDailyReward(save: GameSave, now = Date.now()): { save: GameSave; reward: { day: number; coins: number; stars: number } } {
  const lastClaim = save.dailyReward?.claimedAt ?? 0;
  const dayMs = 24 * 60 * 60 * 1000;
  if (lastClaim && new Date(lastClaim).toDateString() === new Date(now).toDateString()) throw new Error("今日奖励已领取");
  const streak = lastClaim && now - lastClaim < dayMs * 2 ? Math.min((save.dailyReward?.streak ?? 0) + 1, 7) : 1;
  const reward = { day: streak, coins: 40 + streak * 10, stars: streak === 7 ? 2 : 0 };
  return { reward, save: { ...save, dailyReward: { claimedAt: now, streak }, economy: { ...save.economy, coins: save.economy.coins + reward.coins, stars: save.economy.stars + reward.stars } } };
}

export function serveTeaOrder(save: GameSave, orderId: string): GameSave {
  const order = TEA_ORDERS.find(item => item.id === orderId);
  if (!order) throw new Error("订单不存在");
  if (order.requiredDecor && !save.courtyard.unlocked.includes(order.requiredDecor)) throw new Error("尚未解锁制作该订单所需的庭院装饰");
  return {
    ...save,
    economy: { ...save.economy, coins: save.economy.coins + order.rewardCoins },
    progress: { ...save.progress, experience: save.progress.experience + order.rewardExperience, level: 1 + Math.floor((save.progress.experience + order.rewardExperience) / 500) },
    stats: { ...save.stats, ordersCompleted: save.stats.ordersCompleted + 1 }
  };
}

export function careForPet(save: GameSave, action: "feed" | "pet"): GameSave {
  if (action === "feed") {
    if (save.economy.coins < 10) throw new Error("金币不足，无法购买宠物食物");
    return { ...save, economy: { ...save.economy, coins: save.economy.coins - 10 }, pet: { ...save.pet, hunger: Math.min(100, save.pet.hunger + 35), affection: Math.min(100, save.pet.affection + 2) } };
  }
  return { ...save, pet: { ...save.pet, affection: Math.min(100, save.pet.affection + 8), hunger: Math.max(0, save.pet.hunger - 2) } };
}

export function restoreAntique(save: GameSave): GameSave {
  if (save.economy.coins < 35) throw new Error("金币不足");
  return { ...save, economy: { ...save.economy, coins: save.economy.coins - 35 }, courtyard: { ...save.courtyard, restoration: Math.min(100, save.courtyard.restoration + 10) } };
}

export const GameActions = { completePuzzle, unlockDecor, placeDecor, serveTeaOrder, careForPet, restoreAntique, decorationCost: (id: DecorId) => DECOR_COST[id] };
