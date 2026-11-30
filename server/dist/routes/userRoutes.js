"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const multer_1 = __importDefault(require("multer"));
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const prisma_1 = require("../lib/prisma");
const stripe_1 = require("../lib/stripe");
const http_1 = require("../lib/http");
exports.router = (0, express_1.Router)();
const cloudinary = require("cloudinary").v2;
// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const storage = new multer_storage_cloudinary_1.CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        //@ts-ignore
        folder: "devices", // The folder in Cloudinary where files will be stored
        allowed_formats: ["jpeg", "png", "jpg"], // Allowed file formats
    },
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 10 * 1024 * 1024, files: 10 },
});
/* -------------------------------------------------------------------------- */
/* Catalogue caches                                                           */
/* The storefront loads devices + categories on every visit. A short TTL cache */
/* removes that DB load; every admin write below invalidates it immediately.  */
/* -------------------------------------------------------------------------- */
const CATALOGUE_TTL_MS = 15000;
const devicesCache = new http_1.TtlCache(CATALOGUE_TTL_MS);
const categoriesCache = new http_1.TtlCache(CATALOGUE_TTL_MS);
function invalidateCatalogue() {
    devicesCache.invalidate();
    categoriesCache.invalidate();
}
/* -------------------------------------------------------------------------- */
/* Health                                                                     */
/* -------------------------------------------------------------------------- */
exports.router.get("/", (req, res) => {
    res.send("Im a fucking genius I am");
});
// Status route to check server health
exports.router.get("/status", (req, res) => {
    res.json({ status: "Server is running", timestamp: new Date().toISOString() });
});
// Keep-alive target for the scheduled ping (.github/workflows/keep-alive.yml).
// Unlike /status it makes a real round trip to Postgres, so a ping also wakes
// the (auto-suspending) database, not just the web server.
exports.router.get("/health", async (req, res) => {
    res.set("Cache-Control", "no-store");
    const started = Date.now();
    try {
        await prisma_1.prisma.$queryRaw `SELECT 1`;
        res.json({ status: "ok", db: "ok", dbMs: Date.now() - started });
    }
    catch (error) {
        console.error("Health check: database unreachable:", error);
        res.status(503).json({ status: "degraded", db: "unreachable" });
    }
});
/* -------------------------------------------------------------------------- */
/* Admin: data                                                                */
/* -------------------------------------------------------------------------- */
exports.router.get("/AdminDashboard/getData", (0, http_1.wrap)(async (req, res) => {
    var _a;
    // Counts and a SUM instead of loading three whole tables into memory.
    const [userCount, deviceCount, orderCount, revenue, recentUsers] = await Promise.all([
        prisma_1.prisma.user.count(),
        prisma_1.prisma.device.count(),
        prisma_1.prisma.order.count(),
        prisma_1.prisma.order.aggregate({ _sum: { totalPrice: true } }),
        prisma_1.prisma.user.findMany({ take: 3, select: { id: true, username: true } }),
    ]);
    res.status(200).json({
        userCount,
        deviceCount,
        orderCount,
        recentUsers,
        totalPrice: (_a = revenue._sum.totalPrice) !== null && _a !== void 0 ? _a : 0,
    });
}));
exports.router.get("/AdminDashboard/GetDevices", (0, http_1.wrap)(async (req, res) => {
    const payload = await devicesCache.get(async () => {
        const [fixedDevices, categories] = await Promise.all([
            prisma_1.prisma.device.findMany(),
            prisma_1.prisma.category.findMany(),
        ]);
        return { fixedDevices, categories };
    });
    res.status(200).json(payload);
}));
exports.router.get("/AdminDashboard/GetDevice/:id", (0, http_1.wrap)(async (req, res) => {
    const found = await prisma_1.prisma.device.findUnique({
        where: { DeviceId: req.params.id },
        include: { Category: true },
    });
    if (!found) {
        res.status(404).json({ error: "Device not found" });
        return;
    }
    const { Category, ...fixedDevices } = found;
    res.status(200).json({ fixedDevices, categories: Category });
}));
exports.router.get("/AdminDashboard/Users", (0, http_1.wrap)(async (req, res) => {
    const allUsers = await prisma_1.prisma.user.findMany({ select: prisma_1.publicUserSelect });
    res.json(allUsers);
}));
exports.router.get("/AdminDashboard/getCategory", (0, http_1.wrap)(async (req, res) => {
    const categories = await categoriesCache.get(async () => {
        const allCategories = await prisma_1.prisma.category.findMany({
            include: { _count: { select: { devices: true } } },
        });
        return allCategories.map(({ _count, ...category }) => ({
            ...category,
            ProductCount: _count.devices,
        }));
    });
    res.json(categories);
}));
/* -------------------------------------------------------------------------- */
/* Admin: auth                                                                */
/* -------------------------------------------------------------------------- */
exports.router.post("/AdminLogin", (req, res) => {
    const { password } = req.body;
    if (password != "iamadmin") {
        // Without this return the handler kept going, tried to set headers on an
        // already-sent response, and threw an unhandled rejection that crashed Node.
        res.status(401).json({ message: "Invalid Password" });
        return;
    }
    const token = jsonwebtoken_1.default.sign("Thisisthepayloadfornow", "Thisisthejwtsecretfornow");
    res.cookie("AdminToken", token, {
        httpOnly: true, // Prevents JS access
        sameSite: "strict", // Prevents CSRF attacks
        secure: process.env.NODE_ENV === "production", // Ensure same attributes as when setting the cookie
        maxAge: 60 * 60 * 1000, // 1 hour expiration
    });
    res.json({ message: "Login successful" });
});
exports.router.get("/AdminLogout", async (req, res) => {
    res.clearCookie("AdminToken");
    res.status(200).json({ message: "Logged out successfully" });
});
/* -------------------------------------------------------------------------- */
/* Admin: devices & categories                                                */
/* -------------------------------------------------------------------------- */
exports.router.post("/AdminDashboard/AddDevice", upload.array("images"), (0, http_1.wrap)(async (req, res) => {
    const { name, model, brand, quantity, category, price, description, condition, serialNumber, specifications, } = req.body;
    // Cloudinary provides each file's URL as `path`
    const files = req.files;
    const imageUrls = [];
    if (files && Array.isArray(files)) {
        for (const file of files) {
            imageUrls.push(file.path);
        }
    }
    const newDevice = await prisma_1.prisma.device.create({
        data: {
            DeviceName: name,
            Model: model,
            Brand: brand,
            Quantity: parseInt(quantity, 10),
            Category: {
                connect: { CategoryName: category },
            },
            Price: parseFloat(price),
            Description: description,
            Condition: condition,
            SerialNumber: serialNumber,
            Specifications: JSON.parse(specifications),
            Images: imageUrls,
            status: "PENDING",
        },
    });
    invalidateCatalogue();
    res.status(200).json({ message: "Device added successfully", device: newDevice });
}));
exports.router.post("/AdminDashboard/UpdateDevice/:id", (0, http_1.wrap)(async (req, res) => {
    const { id } = req.params;
    const { DeviceName, category, Quantity, Price, Description, Brand, Specifications, Images } = req.body;
    await prisma_1.prisma.device.update({
        where: { DeviceId: id },
        data: {
            DeviceName,
            Quantity,
            Price,
            Description,
            Brand,
            Specifications,
            Images,
            ...(category ? { Category: { connect: { CategoryName: category } } } : {}),
        },
    });
    invalidateCatalogue();
    res.json({ message: "Device has been updated sucessfully" });
}));
exports.router.post("/AdminDashboard/AddCategory", upload.single("images"), (0, http_1.wrap)(async (req, res) => {
    var _a;
    const { CategoryName, Description } = req.body;
    const Image = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path;
    const addCategory = await prisma_1.prisma.category.create({
        data: {
            CategoryName: CategoryName,
            Description: Description,
            //@ts-ignore
            Image: Image,
        },
    });
    invalidateCatalogue();
    res.status(200).json(addCategory);
}));
exports.router.post("/AdminDashboard/DeleteCategory/:id", (0, http_1.wrap)(async (req, res) => {
    await prisma_1.prisma.category.delete({ where: { CategoryId: req.params.id } });
    invalidateCatalogue();
    res.status(200).json({ message: "Deleted category successfully" });
}));
exports.router.post("/AdminDashboard/DeleteDevice/:id", (0, http_1.wrap)(async (req, res) => {
    const deletedDevice = await prisma_1.prisma.device.delete({ where: { DeviceId: req.params.id } });
    invalidateCatalogue();
    res.status(200).json(deletedDevice);
}));
/* -------------------------------------------------------------------------- */
/* Users                                                                      */
/* -------------------------------------------------------------------------- */
exports.router.post("/UserLogin", (0, http_1.wrap)(async (req, res) => {
    const { username, password } = req.body;
    const checkUser = await prisma_1.prisma.user.findUnique({ where: { username: username } });
    if (!checkUser) {
        res.status(401).json({ message: "Incorrect info" });
        return;
    }
    const check = await bcrypt_1.default.compare(password, checkUser.password);
    if (!check) {
        res.json({ message: "Incorrect info" });
        return;
    }
    const payload = { id: checkUser.id, username: checkUser.username };
    const token = jsonwebtoken_1.default.sign(payload, "SECRET_KEY", { expiresIn: "1h" });
    res.cookie("authToken", token);
    res.json({
        message: "User has logged in successfully",
        user: { id: checkUser.id, username: checkUser.username },
    });
}));
exports.router.post("/Signup", (0, http_1.wrap)(async (req, res) => {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt_1.default.hash(password, 10);
    const user = await prisma_1.prisma.user.create({
        data: {
            username: username,
            password: hashedPassword,
            identifier: email,
            authType: "EMAIL",
            img: "",
        },
        select: prisma_1.publicUserSelect,
    });
    res.json(user);
}));
// Profile route to mimic a protected resource
exports.router.get("/profile", (req, res) => {
    res.send("This is a user profile page. Authentication required.");
});
exports.router.get("/UserDashboard/:id", (0, http_1.wrap)(async (req, res) => {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: req.params.id },
        select: { ...prisma_1.publicUserSelect, transactions: true },
    });
    if (user) {
        res.status(200).json({ UserInfo: user });
    }
    else {
        res.status(400).json({ message: "No user found" });
    }
}));
/* -------------------------------------------------------------------------- */
/* Wishlist                                                                   */
/* -------------------------------------------------------------------------- */
exports.router.get("/UserDashboard/:UserId/Wishlist/Get", (0, http_1.wrap)(async (req, res) => {
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: req.params.UserId },
        select: { WishListDevices: true },
    });
    if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
    }
    res.status(200).json({ User: user.WishListDevices });
}));
exports.router.post("/UserDashboard/:UserId/WishList/Add", (0, http_1.wrap)(async (req, res) => {
    const { UserId } = req.params;
    const { productId } = req.body;
    // Only the one column is read (not the whole user row). A `has` filter in the
    // WHERE clause can't be used here: the column is NULL for users created
    // without a wishlist, and NOT (NULL @> ...) matches nothing.
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: UserId },
        select: { WishListDevices: true },
    });
    if (!user) {
        res.status(404).json({ message: "User not found in the database." });
        return;
    }
    if (user.WishListDevices.includes(productId)) {
        res.status(200).json({ message: "Device already exists in the wishlist." });
        return;
    }
    await prisma_1.prisma.user.update({
        where: { id: UserId },
        data: { WishListDevices: { push: productId } },
    });
    res.status(200).json({ message: "Device added to wishlist" });
}));
exports.router.post("/UserDashboard/:UserId/WishList/Delete", (0, http_1.wrap)(async (req, res) => {
    const { UserId } = req.params;
    const { productId } = req.body;
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: UserId },
        select: { WishListDevices: true },
    });
    if (!user) {
        res.status(404).json({ message: "User not found in the database." });
        return;
    }
    if (!user.WishListDevices.includes(productId)) {
        res.status(400).json({ message: "Device not found in the user's wishlist." });
        return;
    }
    await prisma_1.prisma.user.update({
        where: { id: UserId },
        data: { WishListDevices: user.WishListDevices.filter((item) => item !== productId) },
    });
    res.status(200).json({ message: "Device removed from wishlist" });
}));
/* -------------------------------------------------------------------------- */
/* Cart                                                                       */
/* -------------------------------------------------------------------------- */
exports.router.get("/UserDashboard/:UserId/Cart/Set", (0, http_1.wrap)(async (req, res) => {
    const Cart = await prisma_1.prisma.cart.findMany({ where: { userId: req.params.UserId } });
    res.status(200).json({ Cart });
}));
exports.router.post("/UserDashboard/:UserId/Cart/Add", (0, http_1.wrap)(async (req, res) => {
    const { UserId } = req.params;
    const { DeviceId } = req.body;
    // One atomic upsert instead of find-user + find-item + create/update.
    // An unknown user violates the foreign key (P2003) and becomes a 404 below.
    const item = await prisma_1.prisma.cart.upsert({
        where: { DeviceId_userId: { DeviceId, userId: UserId } },
        create: { DeviceId, userId: UserId, Quantity: 1 },
        update: { Quantity: { increment: 1 } },
    });
    res.status(200).json(item);
}));
exports.router.post("/UserDashboard/:UserId/Cart/Remove", (0, http_1.wrap)(async (req, res) => {
    const { UserId } = req.params;
    const { DeviceId } = req.body;
    const { count } = await prisma_1.prisma.cart.deleteMany({ where: { userId: UserId, DeviceId } });
    if (count === 0) {
        res.status(404).json({ error: "Device not found in cart" });
        return;
    }
    const newCart = await prisma_1.prisma.cart.findMany({ where: { userId: UserId } });
    res.status(200).json({ message: "Device removed", newCart });
}));
exports.router.post("/UserDashboard/:UserId/Cart/Update", (0, http_1.wrap)(async (req, res) => {
    const { UserId } = req.params;
    const { DeviceId, Quantity } = req.body;
    const { count } = await prisma_1.prisma.cart.updateMany({
        where: { userId: UserId, DeviceId },
        data: { Quantity },
    });
    if (count === 0) {
        res.status(404).json({ message: "Cart item not found" });
        return;
    }
    const updatedCart = await prisma_1.prisma.cart.findMany({ where: { userId: UserId } });
    res.status(200).json(updatedCart);
}));
exports.router.post("/UserDashboard/:UserId/Cart/Clear", (0, http_1.wrap)(async (req, res) => {
    await prisma_1.prisma.cart.deleteMany({ where: { userId: req.params.UserId } });
    res.status(200).json({ message: "Cart Deleted", currentCart: { CartDevices: [] } });
}));
/* -------------------------------------------------------------------------- */
/* Reviews                                                                    */
/* -------------------------------------------------------------------------- */
exports.router.get("/UserDashboard/:UserId/Device/:DeviceId/Get", (0, http_1.wrap)(async (req, res) => {
    const { UserId, DeviceId } = req.params;
    const [user, getReview] = await Promise.all([
        prisma_1.prisma.user.findUnique({
            where: { id: UserId },
            select: { img: true, username: true },
        }),
        prisma_1.prisma.review.findUnique({
            where: { userId_deviceId: { userId: UserId, deviceId: DeviceId } },
        }),
    ]);
    if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
    }
    if (getReview) {
        res.status(200).json({ getReview, UserImg: user.img, UserUsername: user.username });
    }
    else {
        res.status(200).json({ UserImg: user.img, UserUsername: user.username });
    }
}));
exports.router.post("/UserDashboard/:UserId/Device/:DeviceId/Create", (0, http_1.wrap)(async (req, res) => {
    const { UserId, DeviceId } = req.params;
    const { rating, review } = req.body;
    const saved = await prisma_1.prisma.review.upsert({
        where: { userId_deviceId: { userId: UserId, deviceId: DeviceId } },
        update: { rating: rating, description: review },
        create: { rating: rating, description: review, userId: UserId, deviceId: DeviceId },
    });
    res.status(200).json(saved);
}));
/* -------------------------------------------------------------------------- */
/* Checkout                                                                   */
/* -------------------------------------------------------------------------- */
exports.router.post("/dashboard/:UserId/create-checkout-session", (0, http_1.wrap)(async (req, res) => {
    const products = req.body;
    const { UserId } = req.params;
    if (!Array.isArray(products) || products.length === 0) {
        res.status(400).json({ error: "Invalid product data" });
        return;
    }
    const lineItems = products.map((product) => {
        var _a;
        return ({
            price_data: {
                currency: "usd",
                product_data: {
                    name: product.DeviceName,
                    images: ((_a = product.Images) === null || _a === void 0 ? void 0 : _a.length) > 0 ? [product.Images[0]] : [], // Use the first image
                },
                unit_amount: Math.round(Number(product.Price) * 100), // Convert to cents
            },
            quantity: Number(product.Quantity), // Ensure it's a number
        });
    });
    const session = await stripe_1.stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        success_url: `${process.env.FRONTEND_URL}/success/${UserId}/{CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/dashboard/${UserId}`,
        metadata: { UserId },
    });
    res.json({ id: session.id });
}));
exports.router.get("/transactionData/:sessionId", (0, http_1.wrap)(async (req, res) => {
    const found = await prisma_1.prisma.transaction.findUnique({
        where: { sessionId: req.params.sessionId },
        include: { user: { select: { id: true, username: true } } },
    });
    if (!found) {
        res.status(404).json({ message: "Transaction not found" });
        return;
    }
    const { user, ...data } = found;
    res.status(200).send({ data, User: user });
}));
//# sourceMappingURL=userRoutes.js.map