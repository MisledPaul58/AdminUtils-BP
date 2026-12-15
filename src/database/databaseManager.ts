import { Database } from "./database";
import { GroupSerializedData, UserSerializedData } from "../plugins/permissions/model/permissionHolder";
import { GameMode, Vector3, world } from "@minecraft/server";

export type GenericSchema = Record<string, any>;

export interface LoadDataSchema {
    loadedAtLeastOnce: boolean;
}

export interface ServerSchema {
    admins: string[];
}

export interface ConfigSchema {
    startupMsg: boolean;
    ownerTag: string;
    adminTag: string;
    autoBackup: boolean;
    autoBackupIntervalMinutes: number;
}

interface PlayerData {
    lastDimension: string;
    lastLoc: Vector3;
    lastGameMode: GameMode;
}
export interface PlayerDataSchema {
    [playerName: string]: Partial<PlayerData>
}

// export interface FreecamSchema {
//     config: {
//         autoChunkLoad: {
//             forceLoad: boolean;
//         }
//     };
//     players: Record<string, {
//         hasToLeaveFreeCam: boolean;
//     }>
// }

export interface PermissionsSchema {
    "-auEnabled": boolean;
    "users": Record<string, UserSerializedData>;
    "groups": Record<string, GroupSerializedData>;
}

export interface ChatRanksSchema {
    "-auEnabled": boolean;
}

class DatabaseManager {
    public loaded: boolean = false;

    public readonly tables = {
        LoadData: new Database<LoadDataSchema>("LoadData"),
        Server: new Database<ServerSchema>("Server"),
        Config: new Database<ConfigSchema>("Config"),
        PlayerData: new Database<PlayerDataSchema>("PlayerData"),
        Freecam: new Database<GenericSchema>("Freecam"),
        Permissions: new Database<PermissionsSchema>("Permissions"),
        ChatRanks: new Database<ChatRanksSchema>("ChatRanks")
    };

    public *loadAll() {
        yield* this.tables.LoadData.fetch();
        yield* this.tables.Server.fetch();
        yield* this.tables.Config.fetch();
        yield* this.tables.PlayerData.fetch();
        yield* this.tables.Freecam.fetch();
        yield* this.tables.Permissions.fetch();
        yield* this.tables.ChatRanks.fetch();

        this.loaded = true;
        console.warn("[DATABASE] All databases have been loaded successfully.");
    }

    /**
     * Saves all tables that have unsaved in-memory changes.
     * Called by AutoSaveManager to flush any deferred writes.
     */
    public flushAll(): void {
        for (const table of Object.values(this.tables)) {
            if (table.isDirty) {
                table.saveData();
            }
        }
    }
}

export const DBManager = new DatabaseManager();

export const DB = DBManager.tables;
