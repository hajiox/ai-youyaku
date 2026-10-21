// /app/api/auth/[...nextauth]/route.ts ver.4 - エクスポート重複修正版

import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import type { NextAuthOptions } from "next-auth"

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      // ALLOWED_EMAILS が未設定なら全員許可（従来どおり）
      const allowed = (process.env.ALLOWED_EMAILS ?? "")
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (allowed.length === 0) return true;
      const email = (user?.email ?? "").toLowerCase();
      return allowed.includes(email);
    },
    async session({ session, token }) {
      if (session?.user && token?.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: '/sns',
    error: '/sns',
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
