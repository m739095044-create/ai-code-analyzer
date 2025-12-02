import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  createCodeAnalysis,
  getUserAnalyses,
  getAnalysisById,
  deleteAnalysis,
  getUserSettings,
  upsertUserSettings,
  getUserAnalyticsStats,
} from "./db";
import { analyzeCode, calculateIssueCounts } from "./codeAnalyzer";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Code Analysis Router
  analysis: router({
    // Analyze code and save to database
    analyze: protectedProcedure
      .input(
        z.object({
          code: z.string().min(1, "Code cannot be empty"),
          language: z.string().min(1, "Language is required"),
          title: z.string().min(1, "Title is required"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Perform AI analysis
        const analysisResult = await analyzeCode({
          code: input.code,
          language: input.language,
          title: input.title,
        });

        const { issuesCount, securityIssuesCount, performanceIssuesCount } =
          calculateIssueCounts(analysisResult);

        // Save to database
        await createCodeAnalysis({
          userId: ctx.user.id,
          title: input.title,
          language: input.language,
          code: input.code,
          analysisResult: JSON.stringify(analysisResult),
          qualityScore: analysisResult.qualityScore,
          issuesCount,
          securityIssuesCount,
          performanceIssuesCount,
        });

        return analysisResult;
      }),

    // Get user's analysis history
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(20),
        }).optional()
      )
      .query(async ({ ctx, input }) => {
        const limit = input?.limit ?? 20;
        const analyses = await getUserAnalyses(ctx.user.id, limit);

        return analyses.map(a => ({
          id: a.id,
          title: a.title,
          language: a.language,
          qualityScore: a.qualityScore,
          issuesCount: a.issuesCount,
          securityIssuesCount: a.securityIssuesCount,
          performanceIssuesCount: a.performanceIssuesCount,
          createdAt: a.createdAt,
        }));
      }),

    // Get specific analysis by ID
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const analysis = await getAnalysisById(input.id, ctx.user.id);
        
        if (!analysis) {
          throw new Error("Analysis not found");
        }

        return {
          ...analysis,
          analysisResult: JSON.parse(analysis.analysisResult),
        };
      }),

    // Delete analysis
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteAnalysis(input.id, ctx.user.id);
        return { success: true };
      }),

    // Get analytics stats
    stats: protectedProcedure.query(async ({ ctx }) => {
      return getUserAnalyticsStats(ctx.user.id);
    }),
  }),

  // User Settings Router
  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const settings = await getUserSettings(ctx.user.id);
      
      // Return default settings if none exist
      if (!settings) {
        return {
          defaultLanguage: "javascript",
          autoAnalyze: false,
          qualityThreshold: 70,
        };
      }

      return settings;
    }),

    update: protectedProcedure
      .input(
        z.object({
          defaultLanguage: z.string().optional(),
          autoAnalyze: z.boolean().optional(),
          qualityThreshold: z.number().min(0).max(100).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await upsertUserSettings({
          userId: ctx.user.id,
          ...input,
        });

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
