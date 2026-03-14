import { Router } from "express";
import { db, usersTable, tutorProfilesTable, requestsTable, reviewsTable, conversationsTable } from "@workspace/db";
import { eq, count, avg } from "drizzle-orm";
import { requireAuth, requireRole, AuthRequest } from "../lib/auth.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/stats", async (_req, res) => {
  try {
    const [tutorCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "tutor"));
    const [parentCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "parent"));
    const [requestCount] = await db.select({ count: count() }).from(requestsTable);
    const [pendingCount] = await db.select({ count: count() }).from(tutorProfilesTable).where(eq(tutorProfilesTable.verificationStatus, "pending"));
    const [reviewCount] = await db.select({ count: count() }).from(reviewsTable);
    const [convCount] = await db.select({ count: count() }).from(conversationsTable);
    const [approvedCount] = await db.select({ count: count() }).from(tutorProfilesTable).where(eq(tutorProfilesTable.verificationStatus, "approved"));
    const [completedCount] = await db.select({ count: count() }).from(requestsTable).where(eq(requestsTable.status, "completed"));

    res.json({
      totalTutors: Number(tutorCount?.count || 0),
      totalParents: Number(parentCount?.count || 0),
      totalRequests: Number(requestCount?.count || 0),
      pendingVerifications: Number(pendingCount?.count || 0),
      totalReviews: Number(reviewCount?.count || 0),
      activeConversations: Number(convCount?.count || 0),
      approvedTutors: Number(approvedCount?.count || 0),
      completedRequests: Number(completedCount?.count || 0),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/tutors", async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let profiles;
    if (status) {
      profiles = await db.select().from(tutorProfilesTable)
        .where(eq(tutorProfilesTable.verificationStatus, status as any))
        .limit(Number(limit)).offset(offset);
    } else {
      profiles = await db.select().from(tutorProfilesTable)
        .limit(Number(limit)).offset(offset);
    }

    const [{ count: total }] = await db.select({ count: count() }).from(tutorProfilesTable);

    const tutors = await Promise.all(profiles.map(async (profile) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, profile.userId)).limit(1);
      const [ratingRow] = await db.select({ avg: avg(reviewsTable.rating), count: count() })
        .from(reviewsTable).where(eq(reviewsTable.tutorId, profile.id));

      const rating = ratingRow?.avg ? Number(ratingRow.avg) : 0;
      const reviewCount = Number(ratingRow?.count || 0);

      return {
        id: profile.id,
        userId: profile.userId,
        name: user?.name || "Unknown",
        email: user?.email || "",
        avatarUrl: user?.avatarUrl || null,
        bio: profile.bio,
        qualification: profile.qualification,
        experience: profile.experience,
        location: profile.location,
        teachingMode: profile.teachingMode,
        hourlyRate: profile.hourlyRate ? Number(profile.hourlyRate) : null,
        rating: Math.round(rating * 10) / 10,
        reviewCount,
        subjects: profile.subjects,
        classLevels: profile.classLevels,
        demoVideoUrl: profile.demoVideoUrl,
        verificationStatus: profile.verificationStatus,
        isAvailable: profile.isAvailable,
        responseRate: profile.responseRate ? Number(profile.responseRate) : 100,
        profileViews: profile.profileViews,
        createdAt: profile.createdAt,
      };
    }));

    res.json({
      tutors,
      total: Number(total),
      page: Number(page),
      totalPages: Math.ceil(Number(total) / Number(limit)),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/tutors/:id/verify", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      res.status(400).json({ error: "Status must be approved or rejected" });
      return;
    }

    const [profile] = await db
      .update(tutorProfilesTable)
      .set({ verificationStatus: status, updatedAt: new Date() })
      .where(eq(tutorProfilesTable.id, id))
      .returning();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, profile.userId)).limit(1);
    const [ratingRow] = await db.select({ avg: avg(reviewsTable.rating), count: count() })
      .from(reviewsTable).where(eq(reviewsTable.tutorId, profile.id));

    res.json({
      id: profile.id,
      userId: profile.userId,
      name: user?.name || "Unknown",
      email: user?.email || "",
      avatarUrl: user?.avatarUrl || null,
      bio: profile.bio,
      qualification: profile.qualification,
      experience: profile.experience,
      location: profile.location,
      teachingMode: profile.teachingMode,
      hourlyRate: profile.hourlyRate ? Number(profile.hourlyRate) : null,
      rating: ratingRow?.avg ? Math.round(Number(ratingRow.avg) * 10) / 10 : 0,
      reviewCount: Number(ratingRow?.count || 0),
      subjects: profile.subjects,
      classLevels: profile.classLevels,
      demoVideoUrl: profile.demoVideoUrl,
      verificationStatus: profile.verificationStatus,
      isAvailable: profile.isAvailable,
      responseRate: profile.responseRate ? Number(profile.responseRate) : 100,
      profileViews: profile.profileViews,
      createdAt: profile.createdAt,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/users", async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let users;
    if (role) {
      users = await db.select().from(usersTable)
        .where(eq(usersTable.role, role as any))
        .limit(Number(limit)).offset(offset);
    } else {
      users = await db.select().from(usersTable)
        .limit(Number(limit)).offset(offset);
    }

    const [{ count: total }] = await db.select({ count: count() }).from(usersTable);

    const formatted = users.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      location: u.location,
      avatarUrl: u.avatarUrl,
      createdAt: u.createdAt,
    }));

    res.json({
      users: formatted,
      total: Number(total),
      page: Number(page),
      totalPages: Math.ceil(Number(total) / Number(limit)),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/reviews", async (_req, res) => {
  try {
    const reviews = await db.select().from(reviewsTable).orderBy(reviewsTable.createdAt);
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

export default router;
