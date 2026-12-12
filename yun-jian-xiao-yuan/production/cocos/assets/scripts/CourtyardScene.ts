import { _decorator, Component, Label, Node } from "cc";
import type { DecorId, GameScreen, RuntimeSnapshot, YunJianRuntimeHost } from "./runtime-contract";

const { ccclass, property } = _decorator;

@ccclass("YunJianCourtyardScene")
export class YunJianCourtyardScene extends Component {
  @property(Label)
  titleLabel: Label | null = null;

  @property(Label)
  economyLabel: Label | null = null;

  @property(Label)
  statusLabel: Label | null = null;

  @property(Node)
  dailyRewardButton: Node | null = null;

  @property(Node)
  puzzleButton: Node | null = null;

  @property(Node)
  teaHouseButton: Node | null = null;

  @property(Node)
  decorButton: Node | null = null;

  @property(Node)
  petButton: Node | null = null;

  private host: YunJianRuntimeHost | null = null;
  private unsubscribe: (() => void) | null = null;

  onEnable(): void {
    this.node.on("yun-jian-runtime-ready", this.onRuntimeReady, this);
    this.bind(this.dailyRewardButton, () => this.run(() => this.host!.runtime.claimDaily()));
    this.bind(this.puzzleButton, () => this.navigate("puzzle"));
    this.bind(this.teaHouseButton, () => this.run(() => this.host!.runtime.serveOrder("spring-tea")));
    this.bind(this.decorButton, () => this.run(() => this.host!.runtime.unlockDecoration("lantern")));
    this.bind(this.petButton, () => this.run(() => this.host!.runtime.carePet("pet")));
  }

  onDisable(): void {
    this.node.off("yun-jian-runtime-ready", this.onRuntimeReady, this);
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.unbind(this.dailyRewardButton);
    this.unbind(this.puzzleButton);
    this.unbind(this.teaHouseButton);
    this.unbind(this.decorButton);
    this.unbind(this.petButton);
  }

  private onRuntimeReady(host: YunJianRuntimeHost): void {
    this.host = host;
    this.unsubscribe?.();
    this.unsubscribe = host.runtime.subscribe(snapshot => this.render(snapshot));
  }

  private render(snapshot: RuntimeSnapshot): void {
    if (this.titleLabel) this.titleLabel.string = "云间小院 · 江南春日";
    if (this.economyLabel && snapshot.save) {
      this.economyLabel.string = `金币 ${snapshot.save.economy.coins}   星星 ${snapshot.save.economy.stars}   等级 ${snapshot.save.progress.level}`;
    }
    if (this.statusLabel) this.statusLabel.string = snapshot.message || this.screenName(snapshot.screen);
  }

  private navigate(screen: GameScreen): void {
    if (!this.host) return;
    this.host.runtime.navigate(screen);
  }

  private async run(action: () => Promise<void>): Promise<void> {
    if (!this.host) {
      if (this.statusLabel) this.statusLabel.string = "游戏正在启动，请稍候";
      return;
    }
    try {
      await action();
    } catch (error) {
      if (this.statusLabel) this.statusLabel.string = error instanceof Error ? error.message : "操作失败";
    }
  }

  private bind(node: Node | null, callback: () => void): void {
    node?.on(Node.EventType.TOUCH_END, callback, this);
  }

  private unbind(node: Node | null): void {
    node?.targetOff(this);
  }

  private screenName(screen: GameScreen): string {
    const names: Record<GameScreen, string> = {
      courtyard: "小院", puzzle: "消除闯关", "tea-house": "茶馆经营",
      decor: "庭院装修", pet: "灵宠", friends: "好友"
    };
    return names[screen];
  }
}
