import { z } from "zod";

export const StoryResponseSchema = z.object({
  narrative: z.string(),
  options: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        payload: z.string(),
      })
    )
    .min(2)
    .max(3),
});
