import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, sessions, InsertSession } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Session tracking queries
export async function createSession(data: InsertSession & { deviceId?: string; deviceColor?: string }) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create session: database not available");
    return;
  }

  try {
    await db.insert(sessions).values({
      ...data,
      deviceId: data.deviceId || null,
      deviceColor: data.deviceColor || null,
    } as any);
  } catch (error) {
    console.error("[Database] Failed to create session:", error);
  }
}

export async function endSession(sessionId: number, duration: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot end session: database not available");
    return;
  }

  try {
    await db
      .update(sessions)
      .set({
        endTime: new Date(),
        duration: duration,
      })
      .where(eq(sessions.id, sessionId));
  } catch (error) {
    console.error("[Database] Failed to end session:", error);
  }
}

export async function getUserSessions(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get sessions: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.startTime));
  } catch (error) {
    console.error("[Database] Failed to get sessions:", error);
    return [];
  }
}

export async function createAnonymousSession(data: Omit<InsertSession, "userId"> & { deviceId?: string; deviceColor?: string }) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create anonymous session: database not available");
    return null;
  }

  try {
    await db.insert(sessions).values({
      ...data,
      userId: null,
      deviceId: data.deviceId || null,
      deviceColor: data.deviceColor || null,
    } as any);

    // Get the inserted session
    const allSessions = await db
      .select()
      .from(sessions)
      .orderBy(desc(sessions.startTime))
      .limit(1);

    return (allSessions[0] as any) || null;
  } catch (error) {
    console.error("[Database] Failed to create anonymous session:", error);
    return null;
  }
}

export async function getAllSessions() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get sessions: database not available");
    return [];
  }

  try {
    return await db
      .select()
      .from(sessions)
      .orderBy(desc(sessions.startTime));
  } catch (error) {
    console.error("[Database] Failed to get all sessions:", error);
    return [];
  }
}
