import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("Code Analysis System", () => {
  it("should require authentication for analysis", async () => {
    const publicCtx: TrpcContext = {
      user: undefined,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(publicCtx);

    await expect(
      caller.analysis.analyze({
        code: "console.log('test')",
        language: "javascript",
        title: "Test",
      })
    ).rejects.toThrow();
  });

  it("should validate required fields for analysis", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.analysis.analyze({
        code: "",
        language: "javascript",
        title: "Test",
      })
    ).rejects.toThrow();

    await expect(
      caller.analysis.analyze({
        code: "console.log('test')",
        language: "",
        title: "Test",
      })
    ).rejects.toThrow();

    await expect(
      caller.analysis.analyze({
        code: "console.log('test')",
        language: "javascript",
        title: "",
      })
    ).rejects.toThrow();
  });

  it("should return user stats", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.analysis.stats();

    expect(stats).toBeDefined();
    expect(stats).toHaveProperty("totalAnalyses");
    expect(stats).toHaveProperty("averageQualityScore");
    expect(stats).toHaveProperty("totalIssues");
    expect(stats).toHaveProperty("totalSecurityIssues");
    expect(stats).toHaveProperty("totalPerformanceIssues");
    expect(stats).toHaveProperty("languageDistribution");
  });

  it("should list user analyses", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const analyses = await caller.analysis.list({ limit: 10 });

    expect(Array.isArray(analyses)).toBe(true);
  });

  it("should get user settings with defaults", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const settings = await caller.settings.get();

    expect(settings).toBeDefined();
    expect(settings).toHaveProperty("defaultLanguage");
    expect(settings).toHaveProperty("autoAnalyze");
    expect(settings).toHaveProperty("qualityThreshold");
  });

  it("should update user settings", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.settings.update({
      defaultLanguage: "python",
      autoAnalyze: true,
      qualityThreshold: 80,
    });

    expect(result).toEqual({ success: true });
  });
});
