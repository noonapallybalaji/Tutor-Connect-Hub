import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword, generateToken, requireAuth, AuthRequest } from "../lib/auth.js";
import { RegisterUserBody, LoginUserBody } from "@workspace/api-zod";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const body = RegisterUserBody.parse(req.body);

    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, body.email)).limit(1);
    if (existing) {
      res.status(400).json({ error: "Email already exists", message: "An account with this email already exists" });
      return;
    }

    const [user] = await db.insert(usersTable).values({
      name: body.name,
      email: body.email,
      passwordHash: hashPassword(body.password),
      role: body.role as "parent" | "tutor",
      phone: body.phone,
      location: body.location,
    }).returning();

    const token = generateToken(user.id, user.role);
    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    res.status(400).json({ error: "Validation error", message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const body = LoginUserBody.parse(req.body);

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, body.email)).limit(1);
    if (!user || user.passwordHash !== hashPassword(body.password)) {
      res.status(401).json({ error: "Invalid credentials", message: "Email or password is incorrect" });
      return;
    }

    const token = generateToken(user.id, user.role);
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (err: any) {
    res.status(400).json({ error: "Validation error", message: err.message });
  }
});

router.post("/logout", (_req, res) => {
  res.json({ message: "Logged out successfully", success: true });
});

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    location: user.location,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  });
});

export default router;
