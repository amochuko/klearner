import * as z from "zod";

export const UserIdSchema = z.object({
  id: z
    .uuid({
      error: "ID must not be empty",
    })
    .toLowerCase()
    .trim(),
});
