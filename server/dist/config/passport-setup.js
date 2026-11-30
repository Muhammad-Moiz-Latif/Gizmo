"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_1 = __importDefault(require("crypto"));
const passport_1 = __importDefault(require("passport"));
const dotenv_1 = __importDefault(require("dotenv"));
const prisma_1 = require("../lib/prisma");
dotenv_1.default.config();
const clientID = process.env.clientID;
const clientSecret = process.env.clientSecret;
const GoogleStrategy = require("passport-google-oauth20").Strategy;
passport_1.default.serializeUser((user, done) => {
    done(null, user.id);
});
passport_1.default.deserializeUser(async (id, done) => {
    try {
        // Find the user by ID when deserializing
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: id },
        });
        // If user is found, pass it to done
        if (user) {
            done(null, user);
        }
        else {
            done(new Error("User not found"));
        }
    }
    catch (error) {
        done(error);
    }
});
passport_1.default.use(new GoogleStrategy({
    clientID: clientID,
    clientSecret: clientSecret,
    callbackURL: `${process.env.BACKEND_URL}/auth/google/redirect`,
}, 
//@ts-ignore
async (accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails[0].value;
        // Check if the user already exists in the database by their email
        const existingUser = await prisma_1.prisma.user.findUnique({
            where: {
                identifier: email, // Use Google account's email as identifier
            },
        });
        if (existingUser) {
            return done(null, existingUser); // Pass the existing user to Passport
        }
        // Create a new user if they don't exist
        const newUser = await prisma_1.prisma.user.create({
            data: {
                username: profile.displayName,
                password: generateRandomPassword(12), // Generate random password
                identifier: email, // Store user's email as identifier
                authType: "GOOGLEID", // Set auth type to 'GOOGLE'
                img: profile.photos[0].value,
            },
        });
        return done(null, newUser); // Pass the new user to Passport
    }
    catch (error) {
        console.error("Error during Google strategy: ", error);
        return done(error); // Handle errors gracefully
    }
}));
function generateRandomPassword(length) {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+[]{}|;:,.<>?";
    let password = "";
    for (let i = 0; i < length; i++) {
        password += characters[crypto_1.default.randomInt(characters.length)];
    }
    return password;
}
//# sourceMappingURL=passport-setup.js.map