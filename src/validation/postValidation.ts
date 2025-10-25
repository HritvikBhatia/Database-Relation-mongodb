import z from "zod";

export const postValidation = z.object({
    title: z.string().min(3),
    details: z.string().min(3)
})

export const postUpdateValidation = postValidation.partial();