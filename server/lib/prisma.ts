import "dotenv/config";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

// Serverless Postgres (Neon) drops idle connections; retry once on a stale one.
prisma.$use(async (params, next) => {
  try {
    return await next(params);
  } catch (err: any) {
    if (err.code === "P1001") {
      console.warn("Stale DB connection, retrying once...");
      await new Promise((r) => setTimeout(r, 300));
      return await next(params);
    }
    throw err;
  }
});

/** User columns that are safe to send to a client (never the password hash). */
export const publicUserSelect = {
  id: true,
  role: true,
  username: true,
  authType: true,
  identifier: true,
  createdAt: true,
  img: true,
  WishListDevices: true,
} as const;
