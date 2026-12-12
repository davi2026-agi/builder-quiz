import type { GameSave } from "./types";

export interface CloudSaveEnvelope {
  save: GameSave;
  revision: number;
  updatedAt: number;
}

export interface CloudTransport {
  getSave(playerId: string): Promise<CloudSaveEnvelope | null>;
  putSave(playerId: string, save: GameSave, expectedRevision: number | null): Promise<CloudSaveEnvelope>;
}

export type SyncResult =
  | { status: "uploaded"; envelope: CloudSaveEnvelope }
  | { status: "downloaded"; envelope: CloudSaveEnvelope }
  | { status: "conflict"; local: GameSave; remote: CloudSaveEnvelope };

export class CloudSaveService {
  constructor(private readonly transport: CloudTransport) {}

  async sync(local: GameSave, localRevision: number | null): Promise<SyncResult> {
    const remote = await this.transport.getSave(local.profile.playerId);
    if (!remote) {
      const created = await this.transport.putSave(local.profile.playerId, local, null);
      return { status: "uploaded", envelope: created };
    }
    if (remote.revision === localRevision) {
      const uploaded = await this.transport.putSave(local.profile.playerId, local, remote.revision);
      return { status: "uploaded", envelope: uploaded };
    }
    const localTime = local.profile.lastSeenAt;
    const remoteTime = remote.save.profile.lastSeenAt;
    if (localTime > remoteTime && localRevision === remote.revision) {
      const uploaded = await this.transport.putSave(local.profile.playerId, local, remote.revision);
      return { status: "uploaded", envelope: uploaded };
    }
    if (remoteTime > localTime) return { status: "downloaded", envelope: remote };
    return { status: "conflict", local, remote };
  }
}
