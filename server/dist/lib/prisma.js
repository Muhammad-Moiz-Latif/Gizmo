"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publicUserSelect = exports.prisma = void 0;
require("dotenv/config");
const client_1 = require("@prisma/client");
exports.prisma = new client_1.PrismaClient();
// Serverless Postgres (Neon) drops idle connections; retry once on a stale one.
exports.prisma.$use(async (params, next) => {
    try {
        return await next(params);
    }
    catch (err) {
        if (err.code === "P1001") {
            console.warn("Stale DB connection, retrying once...");
            await new Promise((r) => setTimeout(r, 300));
            return await next(params);
        }
        throw err;
    }
});
/** User columns that are safe to send to a client (never the password hash). */
exports.publicUserSelect = {
    id: true,
    role: true,
    username: true,
    authType: true,
    identifier: true,
    createdAt: true,
    img: true,
    WishListDevices: true,
};
//# sourceMappingURL=prisma.js.map