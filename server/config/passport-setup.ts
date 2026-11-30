import crypto from "crypto";
import passport from "passport";
import dotenv from "dotenv";
import { prisma } from "../lib/prisma";

dotenv.config();

const clientID = process.env.clientID;
const clientSecret = process.env.clientSecret;
const GoogleStrategy = require("passport-google-oauth20").Strategy;

passport.serializeUser((user: any, done: any) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: any, done: any) => {
  try {
    // Find the user by ID when deserializing
    const user = await prisma.user.findUnique({
      where: { id: id },
    });

    // If user is found, pass it to done
    if (user) {
      done(null, user);
    } else {
      done(new Error("User not found"));
    }
  } catch (error) {
    done(error);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: clientID!,
      clientSecret: clientSecret!,

      callbackURL: `${process.env.BACKEND_URL}/auth/google/redirect`,
    },

    //@ts-ignore
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;

        // Check if the user already exists in the database by their email
        const existingUser = await prisma.user.findUnique({
          where: {
            identifier: email, // Use Google account's email as identifier
          },
        });

        if (existingUser) {
          // Keep the Google photo current, and fill it in for an account that signed up
          // another way and has no picture yet (it used to be copied only for brand-new users).
          const photo = profile.photos?.[0]?.value;
          if (photo && photo !== existingUser.img && (existingUser.authType === "GOOGLEID" || !existingUser.img?.trim())) {
            const updated = await prisma.user.update({ where: { id: existingUser.id }, data: { img: photo } });
            return done(null, updated);
          }
          return done(null, existingUser); // Pass the existing user to Passport
        }

        // Create a new user if they don't exist
        const newUser = await prisma.user.create({
          data: {
            username: profile.displayName,
            password: generateRandomPassword(12), // Generate random password
            identifier: email, // Store user's email as identifier
            authType: "GOOGLEID", // Set auth type to 'GOOGLE'
            img: profile.photos[0].value,
          },
        });
        return done(null, newUser); // Pass the new user to Passport
      } catch (error) {
        console.error("Error during Google strategy: ", error);
        return done(error); // Handle errors gracefully
      }
    }
  )
);

function generateRandomPassword(length: number) {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+[]{}|;:,.<>?";
  let password = "";
  for (let i = 0; i < length; i++) {
    password += characters[crypto.randomInt(characters.length)];
  }
  return password;
}
