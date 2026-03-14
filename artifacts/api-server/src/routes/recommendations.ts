import { Router } from "express";
import { db, tutorProfilesTable, usersTable, reviewsTable } from "@workspace/db";
import { eq, sql, avg, count, ilike } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { subject, location, limit = 6 } = req.query;

    const profiles = await db
      .select()
      .from(tutorProfilesTable)
      .where(eq(tutorProfilesTable.verificationStatus, "approved"))
      .limit(50);

    const scoredTutors = await Promise.all(profiles.map(async (profile) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, profile.userId)).limit(1);
      if (!user) return null;

      const [ratingRow] = await db
        .select({ avg: avg(reviewsTable.rating), count: count() })
        .from(reviewsTable)
        .where(eq(reviewsTable.tutorId, profile.id));

      const rating = ratingRow?.avg ? Number(ratingRow.avg) : 0;
      const reviewCount = Number(ratingRow?.count || 0);

      let score = 0;
      let badge: string = "best_match";

      // Subject match
      if (subject && profile.subjects.includes(String(subject))) {
        score += 30;
      }

      // Location match
      if (location && profile.location.toLowerCase().includes(String(location).toLowerCase())) {
        score += 20;
        badge = "nearby";
      }

      // Rating score
      score += rating * 10;
      if (rating >= 4.5) badge = "top_rated";

      // Experience score
      score += Math.min(profile.experience * 2, 20);
      if (profile.experience >= 5 && badge === "best_match") badge = "highly_experienced";

      // Response rate
      const responseRate = profile.responseRate ? Number(profile.responseRate) : 100;
      score += responseRate * 0.1;
      if (responseRate >= 95 && badge === "best_match") badge = "quick_responder";

      return {
        tutor: {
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
          responseRate,
          profileViews: profile.profileViews,
          createdAt: profile.createdAt,
        },
        badge,
        matchScore: score,
      };
    }));

    const sorted = scoredTutors
      .filter(Boolean)
      .sort((a: any, b: any) => b.matchScore - a.matchScore)
      .slice(0, Number(limit));

    res.json(sorted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
