import { UIManager } from "./ui/builder";
import { defaultConfig } from "./config/defaultConfig";
import { DB, DBManager } from "./database/databaseManager";
import { EventEmitter } from "./events/eventEmitter";
import { world, system, RawMessage } from "@minecraft/server";
import { TranslationsType } from "./utils/translations";
import { PermissionManager } from "./plugins/permissions/permissionManager";
import { loadUIs } from "./ui/index";
import { AutoSaveManager } from "./utils/persistence/autoSaveManager";
import { backups, BackupResult } from "./database/backups";
import { PluginManager } from "./plugins/pluginManager";
import type { ChatRankManager } from "./plugins/chatRanks/chatRankManager";
import { registerPlugins } from "./plugins/registerPlugins";

type ServerState = "idle" | "starting" | "ready";

export interface PluginMap {
    permissions: PermissionManager;
    chatRanks: ChatRankManager;
}

export abstract class ServerBootstrap extends EventEmitter {
    private _state: ServerState = "idle";
    public abstract ui: UIManager;
    public abstract permission: PermissionManager;
    public abstract resetConfig(): void;

    public readonly plugins: PluginManager<PluginMap>;

    protected constructor(plugins: PluginManager<PluginMap>) {
        super();
        this.plugins = plugins;

        // Plugins may cache database state, so reload them after a restore.
        this.on("databaseRestored", () => system.runJob(this.plugins.loadAll()));
    }

    /**
     * Starts the asynchronous initialization job. Call this once from the
     * composition root, after all plugins have been registered.
     */
    public start(): void {
        if (this._state !== "idle") {
            throw new Error("Server has already been started.");
        }

        this._state = "starting";

        const self = this;
        console.warn(`${JSON.stringify(Array.from(this.ui.forms.keys()))}`);
        system.runJob(function* () {
            yield* DBManager.loadAll();
            yield* loadUIs(self);

            if (DB.LoadData.get("loadedAtLeastOnce") === false) {
                // First time loading
                self.resetConfig();
            }

            yield* self.plugins.loadAll();

            self._state = "ready";
            console.warn(`${JSON.stringify(Array.from(self.ui.forms.keys()))}`);
        }() as Generator<void, void, void>);
    }

    get isInitialized(): boolean {
        return this._state === "ready";
    }
}

class Server extends ServerBootstrap {
    public readonly globalAutoSave = new AutoSaveManager(this);

    public ui: UIManager = new UIManager();
    public permission: PermissionManager = new PermissionManager(
        this.globalAutoSave,
        username => this.isAdmin(username)
    );

    constructor() {
        super(new PluginManager<PluginMap>());

        this.once("firstLoad", () => this.resetConfig());
        this.once("ready", () => backups.startAutoBackup());
        //TODO inicializar todas las variables como ui fuera de la clase en server.once("ready"), por ejemplo
    }

    public resetConfig() {
        DB.Config.clear();
        DB.Config.assignMemory(defaultConfig);
    }

    /**
     * Restores a database backup and notifies listeners (auto-save, plugin
     * manager) so they can drop cached state. Centralised here so callers don't
     * need to know which systems cache database data.
     */
    public restoreDatabase(slot: number): BackupResult {
        const result = backups.restore(slot);
        if (result.ok) this.emit("databaseRestored");
        return result;
    }

    /**
     * Send a custom message (AU >> ...) to the world.
     */
    //TODO acortar a sendMsg? para luego hacer algo para mandar mensajes solo a los admins o a los que tengan cierto permiso
    sendCustomMessage(msg: TranslationsType, args?: RawMessage | string[]): void {
        const rawMessage: RawMessage = {
            translate: msg,
            with: args
        };
        world.sendMessage(['§l§cAU §6>>§r ', rawMessage]);
    }

    getAdmins(): string[] {
        return Array.from(DB.Server.get("admins") ?? []);
    }

    isAdmin(username: string) {
        return this.getAdmins().includes(username);
    }

    isValidUsername(username: string): boolean {
        return !(/^ | $/.test(username) || /[^A-Za-z0-9À-ÿ\u00f1\u00d1 \(\)]+/.test(username) || username === "");
    }
}

export const server = new Server();
registerPlugins(server);
server.start();
