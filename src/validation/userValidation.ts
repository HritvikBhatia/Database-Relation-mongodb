import z from "zod"

export const userValidation = z.object({
    name: z.string().min(3).max(20),
    email: z.email(),
    password: z.string().min(6),
    age: z.number().min(3).max(120)
})

export const userUpdateValidation = userValidation.partial();