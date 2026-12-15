import type { Plugin } from "./plugin";

export class PluginManager<TPlugins extends object = Record<string, Plugin>> {
    private readonly plugins = new Map<string, Plugin>();

    public register(plugin: TPlugins[keyof TPlugins] & Plugin): this {
        if (this.plugins.has(plugin.id)) {
            throw new Error(`Plugin '${plugin.id}' is already registered.`);
        }

        this.plugins.set(plugin.id, plugin);
        return this;
    }

    public get<K extends keyof TPlugins & string>(id: K): TPlugins[K] & Plugin {
        const plugin = this.plugins.get(id);
        if (!plugin) {
            throw new Error(`Unknown plugin '${id}'.`);
        }

        return plugin as TPlugins[K] & Plugin;
    }

    public *loadAll(): Generator<void, void, void> {
        for (const plugin of this.plugins.values()) {
            if (!plugin.isEnabled()) continue;
            yield* plugin.load();
        }
    }

    public *load(id: keyof TPlugins & string): Generator<void, void, void> {
        const plugin = this.get(id);
        if (!plugin.isEnabled()) return;
        yield* plugin.load();
    }
}
