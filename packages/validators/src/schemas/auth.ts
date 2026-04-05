import { z } from "zod"

export const loginSchema = z.object({
  phone: z.string().min(10).max(15),
  pin: z.string().min(4).max(6),
  deviceId: z.string().optional(),
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
})

export type LoginInput = z.infer<typeof loginSchema>
