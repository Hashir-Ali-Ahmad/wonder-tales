import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Child from "@/models/Child";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb-client";
import { NextAuthOptions } from "next-auth";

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
          role: profile.role ?? "parent",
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
        await dbConnect();

        if (!credentials?.username || !credentials?.password) {
          throw new Error("Missing credentials");
        }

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
          username: child.username,
          role: "child",
          parentId: child.parentId.toString(),
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
        if ((user as any).parentId) {
          token.parentId = (user as any).parentId;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
        if (token.parentId) {
          (session.user as any).parentId = token.parentId;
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
