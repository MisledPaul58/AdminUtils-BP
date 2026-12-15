/**
 * A feature that can be enabled and loaded independently from the server.
 *
 * Plugins are loaded in registration order. `load()` must be safe to call more
 * than once. It should rebuild any cached state from the database instead of
 * appending to it, because the plugin manager also calls it after a database
 * restore.
 */
export interface Plugin {
    readonly id: string;

    isEnabled(): boolean;
    load(): Generator<void, void, void>;
}
