import { DefaultSession } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "parent" | "child" | "admin";
      parentId?: string;
      avatar?: string;
    } & DefaultSession["user"];
  }

  // Keep User fields optional — the adapter creates users
  // without role/parentId, those are set in JWT callbacks
  interface User {
    role?: "parent" | "child" | "admin";
    parentId?: string;
    avatar?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role: "parent" | "child" | "admin";
    parentId?: string;
    avatar?: string;
  }
}
