import { Router } from "express";
import { db, tutorProfilesTable, usersTable, savedTutorsTable, reviewsTable } from "@workspace/db";
import { eq, and, gte, lte, ilike, sql, avg, count } from "drizzle-orm";
import { requireAuth, requireRole, AuthRequest } from "../lib/auth.js";

const router = Router();

function formatTutor(profile: any, user: any, rating: number, reviewCount: number) {
  return {
    id: profile.id,
    userId: profile.userId,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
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
}

async function getTutorRating(tutorId: number) {
  const [row] = await db
    .select({ avg: avg(reviewsTable.rating), count: count() })
    .from(reviewsTable)
    .where(eq(reviewsTable.tutorId, tutorId));
  return { rating: row?.avg ? Number(row.avg) : 0, reviewCount: Number(row?.count || 0) };
}

router.get("/saved", requireAuth, requireRole("parent"), async (req: AuthRequest, res) => {
  const saved = await db
    .select()
    .from(savedTutorsTable)
    .where(eq(savedTutorsTable.parentId, req.user!.id));

  const tutors = await Promise.all(saved.map(async (s) => {
    const [profile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.id, s.tutorId)).limit(1);
    if (!profile) return null;
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, profile.userId)).limit(1);
    if (!user) return null;
    const { rating, reviewCount } = await getTutorRating(profile.id);
    return formatTutor(profile, user, rating, reviewCount);
  }));

  res.json(tutors.filter(Boolean));
});

router.get("/profile", requireAuth, requireRole("tutor"), async (req: AuthRequest, res) => {
  const [profile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.userId, req.user!.id)).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Profile not found", message: "Tutor profile does not exist yet" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  const { rating, reviewCount } = await getTutorRating(profile.id);
  res.json(formatTutor(profile, user, rating, reviewCount));
});

router.post("/profile", requireAuth, requireRole("tutor"), async (req: AuthRequest, res) => {
  try {
    const { bio, qualification, experience, location, teachingMode, hourlyRate, subjects, classLevels, demoVideoUrl, isAvailable } = req.body;

    const [existing] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.userId, req.user!.id)).limit(1);
    if (existing) {
      res.status(400).json({ error: "Profile already exists", message: "Use PUT to update your profile" });
      return;
    }

    const [profile] = await db.insert(tutorProfilesTable).values({
      userId: req.user!.id,
      bio,
      qualification,
      experience: experience || 0,
      location,
      teachingMode: teachingMode || "online",
      hourlyRate: hourlyRate ? String(hourlyRate) : null,
      subjects: subjects || [],
      classLevels: classLevels || [],
      demoVideoUrl,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      verificationStatus: "pending",
    }).returning();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
    res.status(201).json(formatTutor(profile, user, 0, 0));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/profile", requireAuth, requireRole("tutor"), async (req: AuthRequest, res) => {
  try {
    const { bio, qualification, experience, location, teachingMode, hourlyRate, subjects, classLevels, demoVideoUrl, isAvailable } = req.body;

    const [profile] = await db
      .update(tutorProfilesTable)
      .set({
        bio,
        qualification,
        experience,
        location,
        teachingMode,
        hourlyRate: hourlyRate ? String(hourlyRate) : undefined,
        subjects,
        classLevels,
        demoVideoUrl,
        isAvailable,
        updatedAt: new Date(),
      })
      .where(eq(tutorProfilesTable.userId, req.user!.id))
      .returning();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
    const { rating, reviewCount } = await getTutorRating(profile.id);
    res.json(formatTutor(profile, user, rating, reviewCount));
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [profile] = await db.select().from(tutorProfilesTable).where(eq(tutorProfilesTable.id, id)).limit(1);
  if (!profile) {
    res.status(404).json({ error: "Tutor not found" });
    return;
  }

  // increment views
  await db.update(tutorProfilesTable).set({ profileViews: profile.profileViews + 1 }).where(eq(tutorProfilesTable.id, id));

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, profile.userId)).limit(1);
  const { rating, reviewCount } = await getTutorRating(profile.id);
  res.json(formatTutor({ ...profile, profileViews: profile.profileViews + 1 }, user, rating, reviewCount));
});

router.post("/:id/save", requireAuth, requireRole("parent"), async (req: AuthRequest, res) => {
  const tutorId = parseInt(req.params.id);
  const parentId = req.user!.id;

  const [existing] = await db.select().from(savedTutorsTable)
    .where(and(eq(savedTutorsTable.parentId, parentId), eq(savedTutorsTable.tutorId, tutorId)))
    .limit(1);

  if (existing) {
    await db.delete(savedTutorsTable).where(eq(savedTutorsTable.id, existing.id));
    res.json({ message: "Tutor removed from saved list", success: true });
  } else {
    await db.insert(savedTutorsTable).values({ parentId, tutorId });
    res.json({ message: "Tutor saved successfully", success: true });
  }
});

router.get("/", async (req, res) => {
  try {
    const { subject, location, classLevel, minExperience, maxBudget, minRating, teachingMode, page = 1, limit = 12 } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    let conditions: any[] = [eq(tutorProfilesTable.verificationStatus, "approved")];

    if (teachingMode && teachingMode !== "both") {
      conditions.push(
        sql`(${tutorProfilesTable.teachingMode} = ${teachingMode} OR ${tutorProfilesTable.teachingMode} = 'both')`
      );
    }

    if (minExperience) {
      conditions.push(gte(tutorProfilesTable.experience, Number(minExperience)));
    }

    if (maxBudget) {
      conditions.push(lte(sql`CAST(${tutorProfilesTable.hourlyRate} AS NUMERIC)`, Number(maxBudget)));
    }

    if (location) {
      conditions.push(ilike(tutorProfilesTable.location, `%${location}%`));
    }

    if (subject) {
      conditions.push(sql`${subject} = ANY(${tutorProfilesTable.subjects})`);
    }

    if (classLevel) {
      conditions.push(sql`${classLevel} = ANY(${tutorProfilesTable.classLevels})`);
    }

    const profiles = await db
      .select()
      .from(tutorProfilesTable)
      .where(and(...conditions))
      .limit(Number(limit))
      .offset(offset);

    const [countRow] = await db
      .select({ count: count() })
      .from(tutorProfilesTable)
      .where(and(...conditions));

    const total = Number(countRow?.count || 0);

    const tutors = await Promise.all(profiles.map(async (profile) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, profile.userId)).limit(1);
      if (!user) return null;
      const { rating, reviewCount } = await getTutorRating(profile.id);

      if (minRating && rating < Number(minRating)) return null;

      return formatTutor(profile, user, rating, reviewCount);
    }));

    const filtered = tutors.filter(Boolean);

    res.json({
      tutors: filtered,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
