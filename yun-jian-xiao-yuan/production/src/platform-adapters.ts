import type { Platform, StorageAdapter } from "./types";
import type { PlatformServices } from "./platform";

export interface WeChatMiniGameApi {
  getStorageSync(key: string): string;
  setStorageSync(key: string, value: string): void;
  removeStorageSync(key: string): void;
  login(options: { success(result: { code?: string }): void; fail(error: unknown): void }): void;
  shareAppMessage(options: { title: string; query?: string }): void;
}

export function createWeChatAdapter(api: WeChatMiniGameApi, exchangeLoginCode: (code: string) => Promise<{ userId: string; displayName?: string }>): PlatformServices {
  const storage: StorageAdapter = {
    async get(key) { return api.getStorageSync(key) || null; },
    async set(key, value) { api.setStorageSync(key, value); },
    async remove(key) { api.removeStorageSync(key); }
  };
  return {
    platform: "wechat", storage,
    login: () => new Promise((resolve, reject) => {
      api.login({
        success: result => result.code ? exchangeLoginCode(result.code).then(resolve, reject) : reject(new Error("微信登录未返回 code")),
        fail: reject
      });
    }),
    share: async (title, path) => api.shareAppMessage({ title, query: path }),
    requestPayment: async () => { throw new Error("微信支付必须先由服务端创建并签名订单，当前未配置支付服务"); }
  };
}

export interface CocosNativeBridge {
  readonly os: "android" | "ios";
  readonly storage: { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void };
  login(): Promise<{ userId: string; displayName?: string }>;
  share(title: string, path?: string): Promise<void>;
  pay(order: { orderId: string; productId: string; amountMinor: number; currency: string }): Promise<void>;
}

export function createCocosNativeAdapter(bridge: CocosNativeBridge): PlatformServices {
  const storage: StorageAdapter = {
    async get(key) { return bridge.storage.getItem(key); },
    async set(key, value) { bridge.storage.setItem(key, value); },
    async remove(key) { bridge.storage.removeItem(key); }
  };
  const platform: Platform = bridge.os;
  return { platform, storage, login: () => bridge.login(), share: (title, path) => bridge.share(title, path), requestPayment: order => bridge.pay(order) };
}
