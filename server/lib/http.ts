import { NextFunction, Request, RequestHandler, Response } from "express";

/** Forwards rejected promises to the error middleware (Express 4 does not do this itself). */
export const wrap =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };

/** Tiny in-memory TTL cache for read-mostly catalogue queries. */
export class TtlCache<T> {
  private value: T | undefined;
  private expires = 0;
  private inflight: Promise<T> | null = null;
  private generation = 0;

  constructor(private ttlMs: number) {}

  async get(load: () => Promise<T>): Promise<T> {
    if (this.value !== undefined && Date.now() < this.expires) return this.value;
    // Share one in-flight query between concurrent requests.
    if (!this.inflight) {
      const gen = this.generation;
      const p: Promise<T> = load()
        .then((v) => {
          // Don't cache a result that was invalidated while it was loading.
          if (gen === this.generation) {
            this.value = v;
            this.expires = Date.now() + this.ttlMs;
          }
          return v;
        })
        .finally(() => {
          if (this.inflight === p) this.inflight = null;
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
