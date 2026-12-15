import type { ServerBootstrap } from "../server";
import { ChatRankManager } from "./chatRanks/chatRankManager";

/**
 * Composition root for plugins.
 *
 * This is the only file outside the plugin folders that should import concrete
 * plugin implementations. Registration order is load order, so foundational
 * plugins must be registered before plugins that depend on them.
 */
export function registerPlugins(server: ServerBootstrap): void {
    server.plugins.register(server.permission);
    server.plugins.register(new ChatRankManager(server.permission));
}
