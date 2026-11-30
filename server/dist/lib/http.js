"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TtlCache = exports.wrap = void 0;
/** Forwards rejected promises to the error middleware (Express 4 does not do this itself). */
const wrap = (fn) => (req, res, next) => {
    fn(req, res, next).catch(next);
};
exports.wrap = wrap;
/** Tiny in-memory TTL cache for read-mostly catalogue queries. */
class TtlCache {
    constructor(ttlMs) {
        this.ttlMs = ttlMs;
        this.expires = 0;
        this.inflight = null;
        this.generation = 0;
    }
    async get(load) {
        if (this.value !== undefined && Date.now() < this.expires)
            return this.value;
        // Share one in-flight query between concurrent requests.
        if (!this.inflight) {
            const gen = this.generation;
            const p = load()
                .then((v) => {
                // Don't cache a result that was invalidated while it was loading.
                if (gen === this.generation) {
                    this.value = v;
                    this.expires = Date.now() + this.ttlMs;
                }
                return v;
            })
                .finally(() => {
                if (this.inflight === p)
                    this.inflight = null;
            });
            this.inflight = p;
        }
        return this.inflight;
    }
    invalidate() {
        this.generation++;
        this.value = undefined;
        this.expires = 0;
        this.inflight = null;
    }
}
exports.TtlCache = TtlCache;
//# sourceMappingURL=http.js.map