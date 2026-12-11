import type { GameSave } from "./types";
import type { StorageAdapter } from "./types";

const SAVE_KEY = "yun-jian-xiao-yuan.save";
const CURRENT_SCHEMA = 1;

export class SaveService {
  constructor(private readonly storage: StorageAdapter) {}

  async load(): Promise<GameSave | null> {
    const raw = await this.storage.get(SAVE_KEY);
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isGameSave(parsed)) return null;
      return migrate(parsed);
    } catch {
      return null;
    }
  }

  async save(save: GameSave): Promise<void> {
    if (!isGameSave(save)) throw new Error("Refusing to save invalid game data.");
    await this.storage.set(SAVE_KEY, JSON.stringify({ ...save, schemaVersion: CURRENT_SCHEMA }));
  }

  async clear(): Promise<void> {
    await this.storage.remove(SAVE_KEY);
  }
}

function isGameSave(value: unknown): value is GameSave {
  if (!value || typeof value !== "object") return false;
  const save = value as Partial<GameSave>;
  return save.schemaVersion === 1 &&
    !!save.profile && !!save.economy && !!save.progress &&
    !!save.courtyard && !!save.pet && !!save.stats;
}

function migrate(save: GameSave): GameSave {
  return { ...save, schemaVersion: CURRENT_SCHEMA };
}
