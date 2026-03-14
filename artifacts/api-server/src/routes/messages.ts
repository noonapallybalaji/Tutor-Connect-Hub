import { Router } from "express";
import { db, messagesTable, conversationsTable, usersTable } from "@workspace/db";
import { eq, or, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

router.get("/conversations", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    const conversations = await db.select().from(conversationsTable)
      .where(or(
        eq(conversationsTable.parentId, userId),
        eq(conversationsTable.tutorUserId, userId)
      ));

    const formatted = await Promise.all(conversations.map(async (conv) => {
      const otherUserId = conv.parentId === userId ? conv.tutorUserId : conv.parentId;
      const [otherUser] = await db.select().from(usersTable).where(eq(usersTable.id, otherUserId)).limit(1);

      const messages = await db.select().from(messagesTable)
        .where(eq(messagesTable.conversationId, conv.id))
        .orderBy(messagesTable.createdAt);

      const lastMsg = messages[messages.length - 1];
      const unreadCount = messages.filter(m => m.senderId !== userId && !m.isRead).length;

      return {
        id: conv.id,
        requestId: conv.requestId,
        participantId: otherUserId,
        participantName: otherUser?.name || "User",
        participantAvatarUrl: otherUser?.avatarUrl || null,
        lastMessage: lastMsg?.content || null,
        lastMessageAt: lastMsg?.createdAt || conv.createdAt,
        unreadCount,
      };
    }));

    res.json(formatted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:conversationId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const convId = parseInt(req.params.conversationId);
    const userId = req.user!.id;

    const [conversation] = await db.select().from(conversationsTable)
      .where(and(
        eq(conversationsTable.id, convId),
        or(eq(conversationsTable.parentId, userId), eq(conversationsTable.tutorUserId, userId))
      )).limit(1);

    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const messages = await db.select().from(messagesTable)
      .where(eq(messagesTable.conversationId, convId))
      .orderBy(messagesTable.createdAt);

    // Mark messages as read
    await db.update(messagesTable)
      .set({ isRead: true })
      .where(and(
        eq(messagesTable.conversationId, convId),
        eq(messagesTable.senderId, userId === conversation.parentId ? conversation.tutorUserId : conversation.parentId)
      ));

    const formatted = await Promise.all(messages.map(async (m) => {
      const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId)).limit(1);
      return {
        id: m.id,
        conversationId: m.conversationId,
        senderId: m.senderId,
        senderName: sender?.name || "User",
        senderAvatarUrl: sender?.avatarUrl || null,
        content: m.content,
        createdAt: m.createdAt,
      };
    }));

    res.json(formatted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { conversationId, content } = req.body;
    const userId = req.user!.id;

    if (!conversationId || !content) {
      res.status(400).json({ error: "conversationId and content are required" });
      return;
    }

    const [conversation] = await db.select().from(conversationsTable)
      .where(and(
        eq(conversationsTable.id, conversationId),
        or(eq(conversationsTable.parentId, userId), eq(conversationsTable.tutorUserId, userId))
      )).limit(1);

    if (!conversation) {
      res.status(404).json({ error: "Conversation not found or access denied" });
      return;
    }

    const [message] = await db.insert(messagesTable).values({
      conversationId,
      senderId: userId,
      content,
    }).returning();

    await db.update(conversationsTable).set({ updatedAt: new Date() }).where(eq(conversationsTable.id, conversationId));

    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);

    res.status(201).json({
      id: message.id,
      conversationId: message.conversationId,
      senderId: message.senderId,
      senderName: sender?.name || "User",
      senderAvatarUrl: sender?.avatarUrl || null,
      content: message.content,
      createdAt: message.createdAt,
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
