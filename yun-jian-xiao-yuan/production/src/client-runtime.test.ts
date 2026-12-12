import { describe, expect, it } from "vitest";
import { GameRuntime } from "./client-runtime";
import type { StorageAdapter } from "./types";
import type { PlatformServices } from "./platform";

function createPlatform(): PlatformServices {
  const data = new Map<string, string>();
  const storage: StorageAdapter = {
    async get(key) { return data.get(key) ?? null; },
    async set(key, value) { data.set(key, value); },
    async remove(key) { data.delete(key); }
  };
  return {
    platform: "web", storage,
    async login() { throw new Error("not configured"); },
    async share() {},
    async requestPayment() { throw new Error("not configured"); }
  };
}

describe("GameRuntime", () => {
  it("boots a local guest save and persists it", async () => {
    const runtime = new GameRuntime(createPlatform());
    const state = await runtime.boot();
    expect(state.ready).toBe(true);
    expect(state.save?.profile.playerId).toBe("local-guest");
    expect(runtime.state.save?.economy.coins).toBe(680);
  });

  it("notifies subscribers and updates the selected screen", async () => {
    const runtime = new GameRuntime(createPlatform());
    const screens: string[] = [];
    runtime.subscribe(state => screens.push(state.screen));
    await runtime.boot();
    runtime.navigate("tea-house");
    expect(screens).toContain("tea-house");
  });

  it("rejects a second daily claim on the same day", async () => {
    const runtime = new GameRuntime(createPlatform());
    await runtime.boot();
    await runtime.claimDaily(1_800_000_000_000);
    await expect(runtime.claimDaily(1_800_000_000_000 + 60_000)).rejects.toThrow("今日奖励已领取");
  });
});
