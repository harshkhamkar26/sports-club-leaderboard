import NextAuth, { type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const DEMO_ADMIN_EMAIL = "demo@uaiu.edu";
export const DEMO_ADMIN_PASSWORD = "UAiSports@2026";
export const DEMO_ADMIN_ID = "demo-presentation-admin";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || "uai-sports-os-perpetual-jwt-secret-2026",
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const normalizedEmail = credentials.email.trim().toLowerCase();

        // Perpetual Dummy / Presentation Admin: runs forever even if Postgres is cold or unseeded
        if (normalizedEmail === DEMO_ADMIN_EMAIL && credentials.password === DEMO_ADMIN_PASSWORD) {
          try {
            const passwordHash = await bcrypt.hash(DEMO_ADMIN_PASSWORD, 10);
            const dbDemoAdmin = await prisma.admin.upsert({
              where: { email: DEMO_ADMIN_EMAIL },
              update: { role: "SUPER_ADMIN", name: "UAi Demo Presenter" },
              create: {
                email: DEMO_ADMIN_EMAIL,
                name: "UAi Demo Presenter",
                passwordHash,
                role: "SUPER_ADMIN",
              },
            });
            return {
              id: dbDemoAdmin.id,
              email: dbDemoAdmin.email,
              name: dbDemoAdmin.name,
              role: dbDemoAdmin.role,
            };
          } catch {
            return {
              id: DEMO_ADMIN_ID,
              email: DEMO_ADMIN_EMAIL,
              name: "UAi Demo Presenter",
              role: "SUPER_ADMIN",
            };
          }
        }

        try {
          const admin = await prisma.admin.findUnique({
            where: { email: normalizedEmail }
          });

          if (!admin) {
            return null;
          }

          const isValid = await bcrypt.compare(credentials.password, admin.passwordHash);

          if (!isValid) {
            return null;
          }

          return {
            id: admin.id,
            email: admin.email,
            name: admin.name,
            role: admin.role,
          };
        } catch {
          return null;
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 hours
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    }
  },
  pages: {
    signIn: "/admin/login",
  },
};

export default NextAuth(authOptions);
