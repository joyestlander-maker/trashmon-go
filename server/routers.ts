import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Session tracking router
  sessions: router({
    startSession: publicProcedure
      .input(z.object({
        platform: z.enum(["web", "ios", "android"]).default("web"),
        deviceId: z.string(),
        deviceColor: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          // Track sessions for logged-in users
          if (ctx.user) {
            await db.createSession({
              userId: ctx.user.id,
              platform: input.platform,
              deviceId: input.deviceId,
              deviceColor: input.deviceColor,
              startTime: new Date(),
            });

            const sessions = await db.getUserSessions(ctx.user.id);
            const latestSession = sessions[0];
            return { sessionId: latestSession?.id || null };
          } else {
            // For anonymous users, create a temporary session without userId
            // This allows tracking of all play sessions regardless of login status
            const result = await db.createAnonymousSession({
              platform: input.platform,
              deviceId: input.deviceId,
              deviceColor: input.deviceColor,
              startTime: new Date(),
            });
            return { sessionId: result?.id || null };
          }
        } catch (error) {
          console.error("Failed to start session:", error);
          return { sessionId: null };
        }
      }),

    endSession: publicProcedure
      .input(z.object({
        sessionId: z.number(),
        duration: z.number(),
        deviceId: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          if (input.sessionId) {
            await db.endSession(input.sessionId, input.duration);
          }
          return { success: true };
        } catch (error) {
          console.error("Failed to end session:", error);
          return { success: false };
        }
      }),

    getSessions: publicProcedure.query(async ({ ctx }) => {
      try {
        // Return all sessions (both user and anonymous)
        return await db.getAllSessions();
      } catch (error) {
        console.error("Failed to get sessions:", error);
        return [];
      }
    }),
  }),

  // Daily challenges router
  challenges: router({
    getTodayChallenge: publicProcedure
      .input(z.object({
        deviceId: z.string(),
      }))
      .query(async ({ input }) => {
        try {
          const challenge = await db.getTodayChallenge(input.deviceId);
          if (challenge) {
            return {
              ...challenge,
              challengeData: JSON.parse(challenge.challengeData),
            };
          }
          return null;
        } catch (error) {
          console.error("Failed to get today's challenge:", error);
          return null;
        }
      }),

    generateDailyChallenge: publicProcedure
      .input(z.object({
        deviceId: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          // Check if challenge already exists for today
          const existing = await db.getTodayChallenge(input.deviceId);
          if (existing) {
            return {
              ...existing,
              challengeData: JSON.parse(existing.challengeData),
            };
          }

          // Generate a new random challenge
          const challenges = [
            { type: "find_trash_type", trashType: "metal", title: "Find metaldåser", description: "Find og fang en metaldåse", target: 1 },
            { type: "find_trash_type", trashType: "plastic", title: "Find plastikflasker", description: "Find og fang en plastikflaske", target: 1 },
            { type: "find_trash_type", trashType: "paper", title: "Find papir", description: "Find og fang papir", target: 1 },
            { type: "find_trash_type", trashType: "glass", title: "Find glasflasker", description: "Find og fang en glasflaske", target: 1 },
            { type: "catch_count", title: "Fang 3 monstre", description: "Fang 3 skraldmonstre i dag", target: 3 },
            { type: "catch_count", title: "Fang 5 monstre", description: "Fang 5 skraldmonstre i dag", target: 5 },
          ];

          const randomChallenge = challenges[Math.floor(Math.random() * challenges.length)];

          const newChallenge = await db.createDailyChallenge({
            deviceId: input.deviceId,
            challengeType: randomChallenge.type,
            challengeData: JSON.stringify(randomChallenge),
            targetValue: randomChallenge.target,
            currentValue: 0,
            isCompleted: 0,
            bonusXp: 50,
          });

          if (newChallenge) {
            return {
              ...newChallenge,
              challengeData: JSON.parse(newChallenge.challengeData),
            };
          }
          return null;
        } catch (error) {
          console.error("Failed to generate daily challenge:", error);
          return null;
        }
      }),

    updateProgress: publicProcedure
      .input(z.object({
        challengeId: z.number(),
        currentValue: z.number(),
      }))
      .mutation(async ({ input }) => {
        try {
          const updated = await db.updateChallengeProgress(input.challengeId, input.currentValue);
          if (updated) {
            return {
              ...updated,
              challengeData: JSON.parse(updated.challengeData),
            };
          }
          return null;
        } catch (error) {
          console.error("Failed to update challenge progress:", error);
          return null;
        }
      }),

    completeChallenge: publicProcedure
      .input(z.object({
        challengeId: z.number(),
      }))
      .mutation(async ({ input }) => {
        try {
          const completed = await db.completeDailyChallenge(input.challengeId);
          if (completed) {
            return {
              ...completed,
              challengeData: JSON.parse(completed.challengeData),
              bonusXp: completed.bonusXp,
            };
          }
          return null;
        } catch (error) {
          console.error("Failed to complete challenge:", error);
          return null;
        }
      }),
  }),

  // Statistics router for parent dashboard
  stats: router({
    getDeviceStats: publicProcedure
      .input(z.object({
        deviceId: z.string(),
      }))
      .query(async ({ input }) => {
        try {
          const stats = await db.getDeviceStats(input.deviceId);
          return stats;
        } catch (error) {
          console.error("Failed to get device stats:", error);
          return null;
        }
      }),
  }),

  // Trash detection router
  trash: router({
    detectType: publicProcedure
      .input(z.object({
        imageBase64: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Step 1: Upload base64 image to S3
        let imageUrl: string;
        try {
          const base64Data = input.imageBase64.replace(/^data:image\/\w+;base64,/, "");
          const buffer = Buffer.from(base64Data, "base64");
          const fileName = `trash-scans/${Date.now()}.jpg`;
          const uploadResult = await storagePut(fileName, buffer, "image/jpeg");
          imageUrl = uploadResult.url;
        } catch (uploadError) {
          console.error("Failed to upload image to S3:", uploadError);
          return {
            trashType: "paper" as const,
            confidence: 0,
            description: "Failed to upload image for analysis",
          };
        }

        // Step 2: Send image URL to LLM for analysis
        const systemPrompt = `You are a trash material detection AI. Analyze the image and identify what type of trash material is shown.

Respond with ONLY a JSON object (no markdown, no explanation) with this exact structure:
{
  "trashType": "metal" | "glass" | "paper" | "plastic" | "electronic" | "organic" | "medical" | "food" | "toy" | "residual" | "textile" | "sharp" | "rubber",
  "confidence": number between 0 and 1,
  "description": "brief description of what you see in Danish"
}

Trash type definitions:
- metal: metal cans, aluminum foil, metal scraps, etc.
- glass: glass bottles, jars, broken glass, porcelain, pottery shards, ceramic pieces, etc.
- paper: cardboard, paper, newspapers, magazines, etc.
- plastic: plastic bottles, bags, containers, packaging, etc.
- electronic: batteries, old cables, wires, phones, computers, chargers, circuit boards, hazardous electronic waste, etc.
- organic: non-animal plant-based waste such as leaves, wood, garden waste, compost, rotten fruits and vegetables, banana peels, apple cores, carrot tops, plant trimmings, etc.
- medical: pills, syringes, medical waste, etc.
- food: cooked food leftovers, bread, meat scraps, dairy waste, processed food waste, etc. (NOT raw fruits/vegetables - those are organic)
- toy: broken toys, plastic figures, stuffed animals, toy parts, etc.
- residual: general waste, mixed trash that doesn't fit other categories, cigarette butts, dirty diapers, dust, vacuum cleaner bags, chewing gum, etc.
- textile: old clothes, fabric scraps, worn-out textiles, rags, worn-out shoes, fabric waste, etc.
- sharp: sharp objects, needles, pins, nails, broken glass, razor blades, knives, syringes, sharp metal pieces, etc. (dangerous items that need special handling)
- rubber: rubber gloves (gummihandsker), car tires (bildaek), rubber bands, rubber hoses, rubber seals, rubber mats, worn-out rubber products, etc.

If you cannot identify the trash type with reasonable confidence, set confidence to 0.3 and trashType to the best guess.`;

        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: systemPrompt,
              },
              {
                role: "user",
                content: [
                  { type: "text", text: "What type of trash material is shown in this image? Identify the material category." },
                  { type: "image_url", image_url: { url: imageUrl, detail: "low" } },
                ],
              },
            ],
            response_format: { type: "json_object" },
          });

          const content = response.choices?.[0]?.message?.content;
          if (!content) {
            console.error("LLM returned empty content");
            return {
              trashType: "paper" as const,
              confidence: 0.3,
              description: "Kunne ikke analysere billedet",
            };
          }

          const contentStr = typeof content === "string" ? content : JSON.stringify(content);
          const result = JSON.parse(contentStr);
          const detectedType = (result.trashType || "paper").trim().toLowerCase();
          return {
            trashType: detectedType,
            confidence: result.confidence || 0.3,
            description: result.description || "Ukendt materiale",
          };
        } catch (error) {
          console.error("LLM analysis failed:", error);
          return {
            trashType: "paper" as const,
            confidence: 0.3,
            description: "Analyse fejlede",
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
