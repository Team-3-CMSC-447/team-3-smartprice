import { NextAuthOptions, User as NextAuthUser } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { getUserByUsername, createUser, createOAuthUser, getUserByOAuthId, verifyUsernamePassword } from "./database/dao/users";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    username?: string;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;
        const user = getUserByUsername(credentials.username);
        if (!user) return null;
        const valid = verifyUsernamePassword(credentials.username, credentials.password);
        if (!valid) return null;
        return { id: String(user.id), name: user.name, email: user.email };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const email = user.email!;
        const oauthId = account.providerAccountId;

        let dbUser = getUserByOAuthId("google", oauthId);
        if (!dbUser) {
          dbUser = getUserByUsername(email);
          if (!dbUser) {
            dbUser = createOAuthUser(email, user.name || email, "google", oauthId);
          }
        }

        if (!dbUser) return false;
        user.id = String(dbUser.id);
      }
      return true;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.username = token.username;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        if (account?.provider === "google") {
          const dbUser = getUserByOAuthId("google", account.providerAccountId);
          if (dbUser) token.username = dbUser.username;
        } else {
          const dbUser = getUserByUsername(user.name || "");
          if (dbUser) token.username = dbUser.username;
        }
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
};
