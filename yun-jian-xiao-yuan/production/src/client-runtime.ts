import type { DecorId, GameSave, Locale } from "./types";
import type { PlatformServices } from "./platform";
import { SaveService } from "./save-service";
import { createNewSave, placeDecor, unlockDecor } from "./game-rules";
import { careForPet, claimDailyReward, restoreAntique, serveTeaOrder, TEA_ORDERS } from "./game-service";
import { completePuzzle } from "./game-rules";
import { translate } from "./i18n";

export type GameScreen = "courtyard" | "puzzle" | "tea-house" | "decor" | "pet" | "friends";
export interface RuntimeSnapshot {
  ready: boolean;
  screen: GameScreen;
  save: GameSave | null;
  message: string;
}
export type RuntimeListener = (snapshot: RuntimeSnapshot) => void;

/**
 * Framework-neutral application runtime. Cocos Creator components can subscribe
 * to this controller and render its snapshot; platform login/payment remain
 * explicit adapter responsibilities and are never silently simulated.
 */
export class GameRuntime {
  private readonly saves: SaveService;
  private snapshot: RuntimeSnapshot = { ready: false, screen: "courtyard", save: null, message: "" };
  private readonly listeners = new Set<RuntimeListener>();

  constructor(private readonly platform: PlatformServices) {
    this.saves = new SaveService(platform.storage);
  }

  get state(): RuntimeSnapshot { return this.snapshot; }

  subscribe(listener: RuntimeListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => this.listeners.delete(listener);
  }

  async boot(locale: Locale = "zh-CN"): Promise<RuntimeSnapshot> {
    const existing = await this.saves.load();
    const save = existing ?? createNewSave("local-guest", "访客", locale);
    await this.saves.save(save);
    this.publish({ ...this.snapshot, ready: true, save, message: existing ? "欢迎回来" : "欢迎来到云间小院" });
    return this.snapshot;
  }

  navigate(screen: GameScreen): void {
    this.ensureReady();
    this.publish({ ...this.snapshot, screen, message: "" });
  }

  async setLocale(locale: Locale): Promise<void> {
    const save = this.requireSave();
    const updated = { ...save, profile: { ...save.profile, locale } };
    await this.commit(updated, translate(locale, "gameTitle"));
  }

  async claimDaily(now = Date.now()): Promise<void> {
    const result = claimDailyReward(this.requireSave(), now);
    await this.commit(result.save, `第${result.reward.day}天签到：+${result.reward.coins}金币`);
  }

  async completeStage(stageId: number, score: number): Promise<void> {
    const updated = completePuzzle(this.requireSave(), stageId, score);
    await this.commit(updated, "关卡完成，奖励已记入本地存档");
  }

  async serveOrder(orderId: string): Promise<void> {
    const order = TEA_ORDERS.find(item => item.id === orderId);
    const updated = serveTeaOrder(this.requireSave(), orderId);
    await this.commit(updated, order ? `已交付${order.title}，获得${order.rewardCoins}金币` : "订单已交付");
  }

  async unlockDecoration(id: DecorId): Promise<void> {
    await this.commit(unlockDecor(this.requireSave(), id), "装饰已解锁");
  }

  async placeDecoration(id: DecorId): Promise<void> {
    await this.commit(placeDecor(this.requireSave(), id), "庭院布置已更新");
  }

  async carePet(action: "feed" | "pet"): Promise<void> {
    await this.commit(careForPet(this.requireSave(), action), action === "feed" ? "宠物吃得很开心" : "宠物亲昵地蹭了蹭你");
  }

  async restore(): Promise<void> {
    await this.commit(restoreAntique(this.requireSave()), "旧物修复进度提升");
  }

  private requireSave(): GameSave {
    this.ensureReady();
    if (!this.snapshot.save) throw new Error("游戏尚未初始化");
    return this.snapshot.save;
  }

  private ensureReady(): void {
    if (!this.snapshot.ready) throw new Error("请先启动游戏");
  }

  private async commit(save: GameSave, message: string): Promise<void> {
    await this.saves.save(save);
    this.publish({ ...this.snapshot, save, message });
  }

  private publish(next: RuntimeSnapshot): void {
    this.snapshot = next;
    for (const listener of this.listeners) listener(next);
  }
}
