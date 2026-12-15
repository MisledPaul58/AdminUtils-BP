import { describe, expect, it } from "vitest";
import { Plugin } from "../src/plugins/plugin";
import { PluginManager } from "../src/plugins/pluginManager";

class TestPlugin implements Plugin {
    public loads = 0;

    constructor(
        public readonly id: string,
        private readonly events: string[],
        private readonly enabled: boolean = true
    ) {}

    public isEnabled(): boolean {
        return this.enabled;
    }

    public *load(): Generator<void, void, void> {
        this.loads++;
        this.events.push(this.id);
        yield;
    }
}

describe("PluginManager", () => {
    it("loads enabled plugins in registration order and skips disabled ones", () => {
        const events: string[] = [];
        const first = new TestPlugin("first", events);
        const disabled = new TestPlugin("disabled", events, false);
        const last = new TestPlugin("last", events);
        const manager = new PluginManager()
            .register(first)
            .register(disabled)
            .register(last);

        Array.from(manager.loadAll());

        expect(events).toEqual(["first", "last"]);
        expect(first.loads).toBe(1);
        expect(disabled.loads).toBe(0);
        expect(last.loads).toBe(1);
    });

    it("loads a single plugin by id", () => {
        const events: string[] = [];
        const first = new TestPlugin("first", events);
        const second = new TestPlugin("second", events);
        const manager = new PluginManager()
            .register(first)
            .register(second);

        Array.from(manager.load("second"));

        expect(events).toEqual(["second"]);
        expect(first.loads).toBe(0);
    });

    it("does not load a disabled plugin by id", () => {
        const events: string[] = [];
        const disabled = new TestPlugin("disabled", events, false);
        const manager = new PluginManager().register(disabled);

        Array.from(manager.load("disabled"));

        expect(events).toEqual([]);
    });

    it("returns the registered plugin instance", () => {
        const plugin = new TestPlugin("plugin", []);
        const manager = new PluginManager().register(plugin);

        expect(manager.get("plugin")).toBe(plugin);
    });

    it("rejects duplicate plugin ids", () => {
        const manager = new PluginManager().register(new TestPlugin("same", []));

        expect(() => manager.register(new TestPlugin("same", []))).toThrow(
            "Plugin 'same' is already registered."
        );
    });

    it("throws when an unknown plugin id is requested", () => {
        const manager = new PluginManager();

        expect(() => manager.get("missing")).toThrow("Unknown plugin 'missing'.");
    });
});
