import { getServerSession } from "next-auth/next";
import { authOptions, DEMO_ADMIN_EMAIL, DEMO_ADMIN_ID } from "@/pages/api/auth/[...nextauth]";
import { prisma } from "@/lib/prisma";
import { NextApiRequest, NextApiResponse } from "next";

export async function requireAdmin(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user) {
    res.status(401).json({ error: "Unauthorized. Admin access required." });
    return null;
  }

  return session.user;
}

/**
 * Resolves a valid Admin UUID from PostgreSQL so foreign-key writes
 * (PointEntry, AuditLog) succeed even when signed in via the perpetual demo account.
 */
export async function resolveDbAdminId(sessionAdminId: string): Promise<string | null> {
  try {
    if (sessionAdminId && sessionAdminId !== DEMO_ADMIN_ID) {
      const existing = await prisma.admin.findUnique({
        where: { id: sessionAdminId },
        select: { id: true },
      });
      if (existing) return existing.id;
    }

    const demoOrAny =
      (await prisma.admin.findUnique({ where: { email: DEMO_ADMIN_EMAIL }, select: { id: true } })) ??
      (await prisma.admin.findFirst({ select: { id: true } }));

    return demoOrAny?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * Records an admin audit entry without failing the parent mutation when DB logging is unavailable.
 */
export async function safeAuditLog(params: {
  adminId: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, any>;
}) {
  try {
    const dbAdminId = await resolveDbAdminId(params.adminId);
    if (!dbAdminId) return;
    await prisma.auditLog.create({
      data: {
        adminId: dbAdminId,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        details: params.details,
      },
    });
  } catch (error) {
    console.warn("AuditLog skipped:", error);
  }
}
