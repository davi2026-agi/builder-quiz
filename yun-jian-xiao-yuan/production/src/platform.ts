import type { Platform, StorageAdapter } from "./types";

export interface PlatformServices {
  readonly platform: Platform;
  readonly storage: StorageAdapter;
  login(): Promise<{ userId: string; displayName?: string }>;
  share(title: string, path?: string): Promise<void>;
  requestPayment(order: { orderId: string; productId: string; amountMinor: number; currency: string }): Promise<void>;
}

const unavailable = async (): Promise<never> => {
  throw new Error("This platform service has not been configured for the release build.");
};

export function createPlatformServices(overrides?: Partial<PlatformServices>): PlatformServices {
  const platform = overrides?.platform ?? detectPlatform();
  const storage = overrides?.storage ?? createBrowserStorage();
  return {
    platform,
    storage,
    login: overrides?.login ?? unavailable,
    share: overrides?.share ?? (async () => undefined),
    requestPayment: overrides?.requestPayment ?? unavailable
  };
}

export function detectPlatform(): Platform {
  const root = globalThis as typeof globalThis & { wx?: unknown; jsb?: unknown };
  if (root.wx) return "wechat";
  if (root.jsb) return "android";
  return typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "ios" : "web";
}

function createBrowserStorage(): StorageAdapter {
  return {
    async get(key) {
      if (typeof localStorage === "undefined") return null;
      return localStorage.getItem(key);
    },
    async set(key, value) {
      if (typeof localStorage === "undefined") throw new Error("Storage adapter required on this platform.");
      localStorage.setItem(key, value);
    },
    async remove(key) {
      if (typeof localStorage !== "undefined") localStorage.removeItem(key);
    }
  };
}
