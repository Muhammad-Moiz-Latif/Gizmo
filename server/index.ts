import "dotenv/config";
import dns from "dns";
dns.setDefaultResultOrder("ipv4first");
import express, { NextFunction, Request, Response } from "express";
import session from "express-session";
import compression from "compression";
import cors from "cors";
import passport from "passport";
import cookieParser from "cookie-parser";
import Stripe from "stripe";
import { router as authRoutes } from "./routes/authRoutes";
import { router as appRoutes } from "./routes/userRoutes";
import { prisma } from "./lib/prisma";
import { stripe } from "./lib/stripe";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://gizmo-jb17.vercel.app",
  process.env.FRONTEND_URL || "",
].filter(Boolean); // Remove empty strings

app.use(compression());

// Apply CORS with explicit configuration
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or server requests)
      if (!origin) return callback(null, true);

      if (!allowedOrigins.includes(origin)) {
        // Still allow but log - don't block
        console.warn(`CORS request from untrusted origin: ${origin}`);
      }
      callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());

// Stripe needs the raw body, so this is registered before express.json().
app.post(
  "/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig!, endpointSecret!);
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      res.status(400).send(`Webhook Error: ${err.message}`);
      return;
    }

    if (event.type === "checkout.session.completed") {
      const checkout = event.data.object as Stripe.Checkout.Session;
      const userId = checkout.metadata?.UserId;

      if (!userId) {
        // Not one of our sessions - acknowledge so Stripe doesn't retry it forever.
        console.warn("Checkout session has no UserId metadata, ignoring:", checkout.id);
        res.json({ received: true });
        return;
      }

      try {
        // Upsert on the unique sessionId so Stripe re-deliveries are harmless.
        await prisma.transaction.upsert({
          where: { sessionId: checkout.id },
          update: {},
          create: {
            userId,
            price: checkout.amount_total ? checkout.amount_total / 100 : 0,
            paymentStatus: "COMPLETED",
            sessionId: checkout.id,
          },
        });
      } catch (err) {
        console.error("Error storing transaction:", err);
        res.status(500).send("Internal Server Error");
        return;
      }
    }

    res.json({ received: true });
  }
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Sessions are only needed by the Google OAuth flow, so only /auth pays for them.
const sessionMiddleware = session({
  secret: process.env.SESSIONKEY || "default_secret_key", // Fallback if SESSIONKEY is not set
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
});
app.use("/auth", sessionMiddleware, passport.initialize(), passport.session(), authRoutes);

app.use("/", appRoutes);

// Last-resort error handler: map common Prisma errors, never leave a request hanging.
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);

  let status = 500;
  let message = "Internal server error";
  if (err?.code === "P2025") {
    status = 404;
    message = "Record not found";
  } else if (err?.code === "P2003") {
    status = 404;
    message = "Related record not found";
  } else if (err?.code === "P2002") {
    status = 409;
    message = "Record already exists";
  } else if (err?.name === "MulterError") {
    status = 400;
    message = err.message;
  }

  if (status === 500) console.error(`${req.method} ${req.originalUrl}:`, err);
  res.status(status).json({ message, error: message });
});

prisma
  .$connect()
  .then(() => console.log("DB connected"))
  .catch((err) => console.error("DB connection failed:", err));

const port = Number(process.env.PORT) || 3000;

const server = app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});

function shutdown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  // Don't hang forever on keep-alive connections.
  setTimeout(() => process.exit(0), 10_000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
