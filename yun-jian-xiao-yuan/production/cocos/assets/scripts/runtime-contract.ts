export type Locale = "zh-CN" | "en" | "ar" | "es" | "ja" | "ko";
export type DecorId = "tea" | "pond" | "cherry" | "lantern" | "bench" | "bridge" | "cat" | "bamboo";
export type GameScreen = "courtyard" | "puzzle" | "tea-house" | "decor" | "pet" | "friends";

export interface RuntimeSnapshot {
  ready: boolean;
  screen: GameScreen;
  save: {
    economy: { coins: number; stars: number };
    progress: { level: number };
  } | null;
  message: string;
}

export interface RuntimeController {
  subscribe(listener: (snapshot: RuntimeSnapshot) => void): () => void;
  navigate(screen: GameScreen): void;
  claimDaily(): Promise<void>;
  serveOrder(orderId: string): Promise<void>;
  unlockDecoration(id: DecorId): Promise<void>;
  carePet(action: "feed" | "pet"): Promise<void>;
}

export interface YunJianRuntimeHost {
  runtime: RuntimeController;
  boot(locale?: Locale): Promise<RuntimeSnapshot>;
}

declare global {
  // The release bundler must install this factory before the first Cocos scene loads.
  var __YUNJIAN_CREATE_RUNTIME__: (() => YunJianRuntimeHost) | undefined;
}
