import { NextFunction, Request, RequestHandler, Response } from "express";
/** Forwards rejected promises to the error middleware (Express 4 does not do this itself). */
export declare const wrap: (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) => RequestHandler;
/** Tiny in-memory TTL cache for read-mostly catalogue queries. */
export declare class TtlCache<T> {
    private ttlMs;
    private value;
    private expires;
    private inflight;
    private generation;
    constructor(ttlMs: number);
    get(load: () => Promise<T>): Promise<T>;
    invalidate(): void;
}
//# sourceMappingURL=http.d.ts.map