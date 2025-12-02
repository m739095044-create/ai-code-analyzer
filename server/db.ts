import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, codeAnalyses, InsertCodeAnalysis, userSettings, InsertUserSettings } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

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
      values.role = 'admin';
      updateSet.role = 'admin';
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

// Code Analysis queries
export async function createCodeAnalysis(analysis: InsertCodeAnalysis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(codeAnalyses).values(analysis);
  return result;
}

export async function getUserAnalyses(userId: number, limit: number = 20) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(codeAnalyses)
    .where(eq(codeAnalyses.userId, userId))
    .orderBy(desc(codeAnalyses.createdAt))
    .limit(limit);
}

export async function getAnalysisById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(codeAnalyses)
    .where(eq(codeAnalyses.id, id))
    .limit(1);

  if (result.length === 0) return undefined;
  
  // Verify ownership
  if (result[0].userId !== userId) return undefined;
  
  return result[0];
}

export async function deleteAnalysis(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // First verify ownership
  const analysis = await getAnalysisById(id, userId);
  if (!analysis) throw new Error("Analysis not found or unauthorized");

  await db.delete(codeAnalyses).where(eq(codeAnalyses.id, id));
}

// User Settings queries
export async function getUserSettings(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(userSettings)
    .where(eq(userSettings.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function upsertUserSettings(settings: InsertUserSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserSettings(settings.userId);

  if (existing) {
    await db
      .update(userSettings)
      .set(settings)
      .where(eq(userSettings.userId, settings.userId));
  } else {
    await db.insert(userSettings).values(settings);
  }
}

// Analytics queries
export async function getUserAnalyticsStats(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const analyses = await db
    .select()
    .from(codeAnalyses)
    .where(eq(codeAnalyses.userId, userId));

  if (analyses.length === 0) {
    return {
      totalAnalyses: 0,
      averageQualityScore: 0,
      totalIssues: 0,
      totalSecurityIssues: 0,
      totalPerformanceIssues: 0,
      languageDistribution: {},
    };
  }

  const totalQuality = analyses.reduce((sum, a) => sum + a.qualityScore, 0);
  const languageDistribution: Record<string, number> = {};

  analyses.forEach(a => {
    languageDistribution[a.language] = (languageDistribution[a.language] || 0) + 1;
  });

  return {
    totalAnalyses: analyses.length,
    averageQualityScore: Math.round(totalQuality / analyses.length),
    totalIssues: analyses.reduce((sum, a) => sum + a.issuesCount, 0),
    totalSecurityIssues: analyses.reduce((sum, a) => sum + a.securityIssuesCount, 0),
    totalPerformanceIssues: analyses.reduce((sum, a) => sum + a.performanceIssuesCount, 0),
    languageDistribution,
  };
}
