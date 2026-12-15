import { DB } from "../../database/databaseManager";
import type { PermissionManager } from "../permissions/permissionManager";
import type { Plugin } from "../plugin";

export class ChatRankManager implements Plugin {
    public readonly id = "chatRanks";
    private readonly permissions: PermissionManager;

    constructor(permissions: PermissionManager) {
        this.permissions = permissions;
    }

    public isEnabled(): boolean {
        return !!DB.ChatRanks.get("-auEnabled") && this.permissions.isEnabled();
    }

    public *load(): Generator<void, void, void> {
        // TODO: Load ranks from DB.ChatRanks once the ChatRanks schema is expanded.
        yield;
    }
}
