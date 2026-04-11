import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";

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

  // Trash detection router
  trash: router({
    detectType: publicProcedure
      .input(z.object({
        imageUrl: z.string().url(),
      }))
      .mutation(async ({ input }) => {
        const systemPrompt = `You are a trash material detection AI. Analyze the image at the provided URL and identify what type of trash material is shown.

Respond with ONLY a JSON object (no markdown, no explanation) with this exact structure:
{
  "trashType": "metal" | "glass" | "paper" | "plastic" | "electronic" | "organic" | "medical",
  "confidence": number between 0 and 1,
  "description": "brief description of what you see"
}

Trash type definitions:
- metal: metal cans, aluminum foil, metal scraps, etc.
- glass: glass bottles, jars, broken glass, etc.
- paper: cardboard, paper, newspapers, magazines, etc.
- plastic: plastic bottles, bags, containers, etc.
- electronic: phones, computers, cables, batteries, etc.
- organic: food waste, leaves, wood, compost, etc.
- medical: pills, syringes, medical waste, etc.

If you cannot identify the trash type with reasonable confidence, set confidence to 0 and trashType to "paper" as default.`;

        const userMessage = `Analyze this trash image and identify the material type. Image URL: ${input.imageUrl}`;

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: systemPrompt,
            } as any,
            {
              role: "user",
              content: userMessage,
            } as any,
          ] as any,
          response_format: { type: "json_object" },
        } as any);

        try {
          const content = response.choices[0].message.content;
          const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
          const result = JSON.parse(contentStr);
          return {
            trashType: result.trashType,
            confidence: result.confidence,
            description: result.description,
          };
        } catch (error) {
          console.error("Failed to parse LLM response:", error);
          return {
            trashType: "paper" as const,
            confidence: 0,
            description: "Could not identify trash type",
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
