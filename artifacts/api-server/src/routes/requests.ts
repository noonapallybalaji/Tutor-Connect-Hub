import { Router } from "express";
import { db, requestsTable, tutorProfilesTable, usersTable, conversationsTable } from "@workspace/db";
import { eq, or } from "drizzle-orm";
import { requireAuth, requireRole, AuthRequest } from "../lib/auth.js";

const router = Router();

async function formatRequest(req_: any, parentUser: any, tutorProfile: any, tutorUser: any) {
  return {
    id: req_.id,
    parentId: req_.parentId,
    tutorId: req_.tutorId,
    parentName: parentUser?.name || "Unknown",
    tutorName: tutorUser?.name || "Unknown",
    tutorAvatarUrl: tutorUser?.avatarUrl || null,
    parentAvatarUrl: parentUser?.avatarUrl || null,
    subject: req_.subject,
    classLevel: req_.classLevel,
    message: req_.message,
    status: req_.status,
    scheduledDate: req_.scheduledDate,
    budget: req_.budget ? Number(req_.budget) : null,
    teachingMode: req_.teachingMode,
    createdAt: req_.createdAt,
    updatedAt: req_.updatedAt,
  };
}

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    let requests;

    if (user.role === "parent") {
      requests = await db.select().from(requestsTable).where(eq(requestsTable.parentId, user.id));
    } else if (user.role === "tutor") {
      const [profile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.userId, user.id)).limit(1);
      if (!profile) {
        res.json([]);
        return;
      }
      requests = await db.select().from(requestsTable).where(eq(requestsTable.tutorId, profile.id));
    } else {
      requests = await db.select().from(requestsTable);
    }

    const formatted = await Promise.all(requests.map(async (r) => {
      const [parentUser] = await db.select().from(usersTable).where(eq(usersTable.id, r.parentId)).limit(1);
      const [tutorProfile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.id, r.tutorId)).limit(1);
      const [tutorUser] = tutorProfile ? await db.select().from(usersTable).where(eq(usersTable.id, tutorProfile.userId)).limit(1) : [null];
      return formatRequest(r, parentUser, tutorProfile, tutorUser);
    }));

    res.json(formatted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", requireAuth, requireRole("parent"), async (req: AuthRequest, res) => {
  try {
    const { tutorId, subject, classLevel, message, scheduledDate, budget, teachingMode } = req.body;

    if (!tutorId || !subject) {
      res.status(400).json({ error: "tutorId and subject are required" });
      return;
    }

    const [profile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.id, tutorId)).limit(1);
    if (!profile) {
      res.status(404).json({ error: "Tutor not found" });
      return;
    }

    const [request] = await db.insert(requestsTable).values({
      parentId: req.user!.id,
      tutorId,
      subject,
      classLevel,
      message,
      status: "pending",
      scheduledDate,
      budget: budget ? String(budget) : null,
      teachingMode,
    }).returning();

    const [parentUser] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
    const [tutorUser] = await db.select().from(usersTable).where(eq(usersTable.id, profile.userId)).limit(1);

    res.status(201).json(await formatRequest(request, parentUser, profile, tutorUser));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id/status", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (!["accepted", "rejected", "completed"].includes(status)) {
      res.status(400).json({ error: "Invalid status" });
      return;
    }

    const [existing] = await db.select().from(requestsTable).where(eq(requestsTable.id, id)).limit(1);
    if (!existing) {
      res.status(404).json({ error: "Request not found" });
      return;
    }

    const [request] = await db
      .update(requestsTable)
      .set({ status, updatedAt: new Date() })
      .where(eq(requestsTable.id, id))
      .returning();

    // Create conversation when request is accepted
    if (status === "accepted") {
      const [tutorProfile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.id, existing.tutorId)).limit(1);
      if (tutorProfile) {
        const [existingConversation] = await db.select().from(conversationsTable)
          .where(eq(conversationsTable.requestId, id)).limit(1);

        if (!existingConversation) {
          await db.insert(conversationsTable).values({
            requestId: id,
            parentId: existing.parentId,
            tutorUserId: tutorProfile.userId,
          });
        }
      }
    }

    const [parentUser] = await db.select().from(usersTable).where(eq(usersTable.id, request.parentId)).limit(1);
    const [tutorProfile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.id, request.tutorId)).limit(1);
    const [tutorUser] = tutorProfile ? await db.select().from(usersTable).where(eq(usersTable.id, tutorProfile.userId)).limit(1) : [null];

    res.json(await formatRequest(request, parentUser, tutorProfile, tutorUser));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
