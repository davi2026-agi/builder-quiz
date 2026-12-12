import type { DecorId, Locale } from "../../../src/types";
import type { GameRuntime, GameScreen, RuntimeSnapshot } from "../../../src/client-runtime";

export interface YunJianRuntimeHost {
  runtime: GameRuntime;
  boot(locale?: Locale): Promise<RuntimeSnapshot>;
}

declare global {
  // The release bundler must install this factory before the first Cocos scene loads.
  var __YUNJIAN_CREATE_RUNTIME__: (() => YunJianRuntimeHost) | undefined;
}

export type { DecorId, GameScreen, RuntimeSnapshot };
