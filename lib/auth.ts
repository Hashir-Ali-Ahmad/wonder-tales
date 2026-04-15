import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import dbConnect from "@/lib/mongoose";
import Child from "@/models/Child";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb-client";
import { NextAuthOptions } from "next-auth";
import { rateLimit } from "@/lib/rate-limit";

export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
          role: "parent",
        };
      },
    }),
    CredentialsProvider({
      name: "Child Login",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error("Missing credentials");
        }

        // Brute-force protection: 5 attempts per 15 minutes per username.
        // Keyed by username (case-insensitive) so attackers can't rotate case
        // to bypass. We rate-limit BEFORE the DB lookup to avoid leaking
        // whether a username exists via timing.
        const rateLimitKey = `login:${credentials.username.toLowerCase()}`;
        const { limited } = rateLimit(rateLimitKey, {
          maxRequests: 5,
          windowMs: 15 * 60_000,
        });
        if (limited) {
          throw new Error(
            "Too many login attempts. Please wait 15 minutes and try again."
          );
        }

        await dbConnect();

        const child = await Child.findOne({ username: credentials.username });

        if (!child) {
          throw new Error("No child found with this username");
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          child.password,
        );

        if (!isPasswordCorrect) {
          throw new Error("Invalid password");
        }

        return {
          id: child._id.toString(),
          name: child.name,
          role: "child",
          parentId: child.parentId.toString(),
          avatar: child.avatar,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role || "parent";
        token.id = user.id!;
        if (user.parentId) {
          token.parentId = user.parentId;
        }
        if (user.avatar) {
          token.avatar = user.avatar;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role;
        session.user.id = token.id;
        if (token.parentId) {
          session.user.parentId = token.parentId;
        }
        if (token.avatar) {
          session.user.avatar = token.avatar;
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt",
  },
};
