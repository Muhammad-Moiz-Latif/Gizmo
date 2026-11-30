import "dotenv/config";
import { PrismaClient } from "@prisma/client";
export declare const prisma: PrismaClient<import(".prisma/client").Prisma.PrismaClientOptions, never, import("@prisma/client/runtime/library").DefaultArgs>;
/** User columns that are safe to send to a client (never the password hash). */
export declare const publicUserSelect: {
    readonly id: true;
    readonly role: true;
    readonly username: true;
    readonly authType: true;
    readonly identifier: true;
    readonly createdAt: true;
    readonly img: true;
    readonly WishListDevices: true;
};
//# sourceMappingURL=prisma.d.ts.map