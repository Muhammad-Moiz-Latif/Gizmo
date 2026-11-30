"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const dns_1 = __importDefault(require("dns"));
dns_1.default.setDefaultResultOrder("ipv4first");
const express_1 = __importDefault(require("express"));
const express_session_1 = __importDefault(require("express-session"));
const compression_1 = __importDefault(require("compression"));
const cors_1 = __importDefault(require("cors"));
const passport_1 = __importDefault(require("passport"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const authRoutes_1 = require("./routes/authRoutes");
const userRoutes_1 = require("./routes/userRoutes");
const prisma_1 = require("./lib/prisma");
const stripe_1 = require("./lib/stripe");
const app = (0, express_1.default)();
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://gizmo-jb17.vercel.app",
    process.env.FRONTEND_URL || "",
].filter(Boolean); // Remove empty strings
app.use((0, compression_1.default)());
// Apply CORS with explicit configuration
app.use((0, cors_1.default)({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or server requests)
        if (!origin)
            return callback(null, true);
        if (!allowedOrigins.includes(origin)) {
            // Still allow but log - don't block
            console.warn(`CORS request from untrusted origin: ${origin}`);
        }
        callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use((0, cookie_parser_1.default)());
// Stripe needs the raw body, so this is registered before express.json().
app.post("/stripe/webhook", express_1.default.raw({ type: "application/json" }), async (req, res) => {
    var _a;
    const sig = req.headers["stripe-signature"];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
    let event;
    try {
        event = stripe_1.stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    }
    catch (err) {
        console.error("Webhook signature verification failed:", err.message);
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
    }
    if (event.type === "checkout.session.completed") {
        const checkout = event.data.object;
        const userId = (_a = checkout.metadata) === null || _a === void 0 ? void 0 : _a.UserId;
        if (!userId) {
            // Not one of our sessions - acknowledge so Stripe doesn't retry it forever.
            console.warn("Checkout session has no UserId metadata, ignoring:", checkout.id);
            res.json({ received: true });
            return;
        }
        try {
            // Upsert on the unique sessionId so Stripe re-deliveries are harmless.
            await prisma_1.prisma.transaction.upsert({
                where: { sessionId: checkout.id },
                update: {},
                create: {
                    userId,
                    price: checkout.amount_total ? checkout.amount_total / 100 : 0,
                    paymentStatus: "COMPLETED",
                    sessionId: checkout.id,
                },
            });
        }
        catch (err) {
            console.error("Error storing transaction:", err);
            res.status(500).send("Internal Server Error");
            return;
        }
    }
    res.json({ received: true });
});
app.use(express_1.default.json({ limit: "1mb" }));
app.use(express_1.default.urlencoded({ extended: true }));
// Sessions are only needed by the Google OAuth flow, so only /auth pays for them.
const sessionMiddleware = (0, express_session_1.default)({
    secret: process.env.SESSIONKEY || "default_secret_key", // Fallback if SESSIONKEY is not set
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
});
app.use("/auth", sessionMiddleware, passport_1.default.initialize(), passport_1.default.session(), authRoutes_1.router);
app.use("/", userRoutes_1.router);
// Last-resort error handler: map common Prisma errors, never leave a request hanging.
app.use((err, req, res, next) => {
    if (res.headersSent)
        return next(err);
    let status = 500;
    let message = "Internal server error";
    if ((err === null || err === void 0 ? void 0 : err.code) === "P2025") {
        status = 404;
        message = "Record not found";
    }
    else if ((err === null || err === void 0 ? void 0 : err.code) === "P2003") {
        status = 404;
        message = "Related record not found";
    }
    else if ((err === null || err === void 0 ? void 0 : err.code) === "P2002") {
        status = 409;
        message = "Record already exists";
    }
    else if ((err === null || err === void 0 ? void 0 : err.name) === "MulterError") {
        status = 400;
        message = err.message;
    }
    if (status === 500)
        console.error(`${req.method} ${req.originalUrl}:`, err);
    res.status(status).json({ message, error: message });
});
prisma_1.prisma
    .$connect()
    .then(() => console.log("DB connected"))
    .catch((err) => console.error("DB connection failed:", err));
const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => {
    console.log(`App listening on port ${port}`);
});
function shutdown() {
    server.close(async () => {
        await prisma_1.prisma.$disconnect();
        process.exit(0);
    });
    // Don't hang forever on keep-alive connections.
    setTimeout(() => process.exit(0), 10000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
//# sourceMappingURL=index.js.map