import { Router } from "express";
import { db, reviewsTable, usersTable, tutorProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole, AuthRequest } from "../lib/auth.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { tutorId } = req.query;
    if (!tutorId) {
      res.status(400).json({ error: "tutorId is required" });
      return;
    }

    const reviews = await db.select().from(reviewsTable)
      .where(eq(reviewsTable.tutorId, Number(tutorId)))
      .orderBy(reviewsTable.createdAt);

    const formatted = await Promise.all(reviews.map(async (r) => {
      const [parent] = await db.select().from(usersTable).where(eq(usersTable.id, r.parentId)).limit(1);
      return {
        id: r.id,
        tutorId: r.tutorId,
        parentId: r.parentId,
        parentName: parent?.name || "Parent",
        parentAvatarUrl: parent?.avatarUrl || null,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      };
    }));

    res.json(formatted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", requireAuth, requireRole("parent"), async (req: AuthRequest, res) => {
  try {
    const { tutorId, rating, comment } = req.body;

    if (!tutorId || !rating) {
      res.status(400).json({ error: "tutorId and rating are required" });
      return;
    }

    if (rating < 1 || rating > 5) {
      res.status(400).json({ error: "Rating must be between 1 and 5" });
      return;
    }

    const [profile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.id, tutorId)).limit(1);
    if (!profile) {
      res.status(404).json({ error: "Tutor not found" });
      return;
    }

    const [review] = await db.insert(reviewsTable).values({
      tutorId,
      parentId: req.user!.id,
      rating,
      comment,
    }).returning();

    const [parent] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);

    res.status(201).json({
      id: review.id,
      tutorId: review.tutorId,
      parentId: review.parentId,
      parentName: parent?.name || "Parent",
      parentAvatarUrl: parent?.avatarUrl || null,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
