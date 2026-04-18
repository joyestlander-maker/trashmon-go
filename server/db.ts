import { eq, desc, and, gte, lt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, sessions, InsertSession, dailyChallenges, InsertDailyChallenge } from "../drizzle/schema";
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

// Daily challenge functions
export async function createDailyChallenge(data: InsertDailyChallenge) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create daily challenge: database not available");
    return null;
  }

  try {
    await db.insert(dailyChallenges).values(data);
    const result = await db
      .select()
      .from(dailyChallenges)
      .where(eq(dailyChallenges.deviceId, data.deviceId))
      .orderBy(desc(dailyChallenges.dateAssigned))
      .limit(1);
    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to create daily challenge:", error);
    return null;
  }
}

export async function getTodayChallenge(deviceId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get today's challenge: database not available");
    return null;
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const result = await db
      .select()
      .from(dailyChallenges)
      .where(
        and(
          eq(dailyChallenges.deviceId, deviceId),
          gte(dailyChallenges.dateAssigned, today),
          lt(dailyChallenges.dateAssigned, tomorrow)
        )
      )
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to get today's challenge:", error);
    return null;
  }
}

export async function updateChallengeProgress(challengeId: number, currentValue: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update challenge: database not available");
    return null;
  }

  try {
    await db
      .update(dailyChallenges)
      .set({ currentValue })
      .where(eq(dailyChallenges.id, challengeId));

    const result = await db
      .select()
      .from(dailyChallenges)
      .where(eq(dailyChallenges.id, challengeId))
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to update challenge:", error);
    return null;
  }
}

export async function completeDailyChallenge(challengeId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot complete challenge: database not available");
    return null;
  }

  try {
    await db
      .update(dailyChallenges)
      .set({ isCompleted: 1, dateCompleted: new Date() })
      .where(eq(dailyChallenges.id, challengeId));

    const result = await db
      .select()
      .from(dailyChallenges)
      .where(eq(dailyChallenges.id, challengeId))
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error("[Database] Failed to complete challenge:", error);
    return null;
  }
}

export async function getDeviceStats(deviceId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get device stats: database not available");
    return null;
  }

  try {
    // Get session stats
    const sessionResults = await db
      .select({
        totalSessions: sql<number>`COUNT(*)`,
        lastSession: sql<Date>`MAX(createdAt)`,
        firstSession: sql<Date>`MIN(createdAt)`,
      })
      .from(sessions)
      .where(eq(sessions.deviceId, deviceId));

    // Get challenge stats
    const challengeResults = await db
      .select({
        totalChallenges: sql<number>`COUNT(*)`,
        completed: sql<number>`SUM(CASE WHEN isCompleted = 1 THEN 1 ELSE 0 END)`,
        bonusXp: sql<number>`SUM(CASE WHEN isCompleted = 1 THEN bonusXp ELSE 0 END)`,
      })
      .from(dailyChallenges)
      .where(eq(dailyChallenges.deviceId, deviceId));

    return {
      sessions: sessionResults[0] ? {
        ...sessionResults[0],
        totalXp: 0,
      } : {
        totalSessions: 0,
        totalXp: 0,
        lastSession: null,
        firstSession: null,
      },
      challenges: challengeResults[0] || {
        totalChallenges: 0,
        completed: 0,
        bonusXp: 0,
      },
    };
  } catch (error) {
    console.error("[Database] Failed to get device stats:", error);
    return null;
  }
}
