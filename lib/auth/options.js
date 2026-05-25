import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { prompt: "select_account" } },
    }),
    CredentialsProvider({
      name: "Email y contraseña",
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        const email = creds?.email?.toLowerCase().trim();
        const password = creds?.password ?? "";
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;

        // Bloquear si NO está verificado
        if (!user.emailVerified) return null;

        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          roleChosen: user.roleChosen,
          subscribed: user.subscribed,
        };
      },
    }),
  ],

  pages: { signIn: "/signin" },
  session: { strategy: "jwt" },

  events: {
    async signIn({ user, account, isNewUser }) {
      if (account?.provider === "google" && isNewUser) {
        const email = (user?.email || "").toLowerCase().trim();
        const name = user?.name;
        
        // Get active event for new Google users
        const eventId = await getActiveEventId();

        // Upsert user with proper id generation
        await prisma.user.upsert({
          where: { email },
          update: {
            name,
            updatedAt: new Date(),
          },
          create: {
            id: crypto.randomUUID(),
            email,
            name,
            eventId: eventId, // Associate with active event
            updatedAt: new Date(),
          },
        });
      }
    },
  },
  callbacks: {
    // Bloquea Google si existe cuenta manual (con passwordHash)
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const email = (user?.email || "").toLowerCase().trim();
        const dbUser = await prisma.user.findUnique({ where: { email } });
        if (dbUser?.passwordHash) {
          return "/signin?error=google_blocked";
        }
      }
      return true;
    },

    async jwt({ token, user }) {
      // ✅ si hay user (primer login), hidrata todo
      if (user) {
        token.email = user.email ?? token.email; // 👈 necesario para Header
        token.name = user.name ?? token.name;
        token.role = user.role ?? token.role ?? null;
        token.roleChosen = user.roleChosen ?? token.roleChosen ?? false;
        token.subscribed = user.subscribed ?? token.subscribed ?? false;
      }
      if (!user && token?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email.toLowerCase() },
        });
        if (dbUser) {
          token.role = dbUser.role ?? null;
          token.roleChosen = !!dbUser.roleChosen;
          token.subscribed = !!dbUser.subscribed; // 👈 agrega el flag
        }
      }
      return token;
    },

    async session({ session, token }) {
      session.user = {
        email: token.email,
        name: token.name,
        role: token.role ?? null, // 👈 sin default
        roleChosen: !!token.roleChosen,
        subscribed: !!token.subscribed, // 👈 pasa el flag
      };
      return session;
    },
  },
};
