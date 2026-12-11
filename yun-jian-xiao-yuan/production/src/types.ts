export type Locale = "zh-CN" | "en" | "ar" | "es" | "ja" | "ko";
export type Platform = "wechat" | "android" | "ios" | "web";
export type DecorId = "tea" | "pond" | "cherry" | "lantern" | "bench" | "bridge" | "cat" | "bamboo";

export interface PlayerProfile { playerId: string; displayName: string; locale: Locale; createdAt: number; lastSeenAt: number; }
export interface GameSaveV1 {
  schemaVersion: 1;
  profile: PlayerProfile;
  economy: { coins: number; stars: number; premiumCurrency: number };
  progress: { level: number; experience: number; day: number; completedStages: number[] };
  courtyard: { unlocked: DecorId[]; placed: DecorId[]; restoration: number };
  pet: { affection: number; hunger: number; level: number };
  stats: { ordersCompleted: number; puzzleWins: number; visitsReceived: number };
  dailyReward?: { claimedAt: number; streak: number };
}
export type GameSave = GameSaveV1;
export interface StorageAdapter { get(key: string): Promise<string | null>; set(key: string, value: string): Promise<void>; remove(key: string): Promise<void>; }
