import { Router } from "express";
import { db, subjectsTable, tutorProfilesTable } from "@workspace/db";
import { requireAuth, requireRole, AuthRequest } from "../lib/auth.js";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  const subjects = await db.select().from(subjectsTable);

  const result = await Promise.all(subjects.map(async (s) => {
    const [row] = await db.execute(
      sql`SELECT COUNT(*) as count FROM tutor_profiles WHERE ${s.name} = ANY(subjects) AND verification_status = 'approved'`
    );
    return {
      id: s.id,
      name: s.name,
      icon: s.icon,
      tutorCount: parseInt(String((row as any).count || 0), 10),
    };
  }));

  res.json(result);
});

router.post("/", requireAuth, requireRole("admin"), async (req: AuthRequest, res) => {
  try {
    const { name, icon } = req.body;
    if (!name) {
      res.status(400).json({ error: "Name is required" });
      return;
    }
    const [subject] = await db.insert(subjectsTable).values({ name, icon }).returning();
    res.status(201).json({ id: subject.id, name: subject.name, icon: subject.icon });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
