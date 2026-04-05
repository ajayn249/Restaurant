import { z } from "zod"

export const foodTypeSchema = z.enum(["veg", "non-veg", "egg"])

export const menuCategorySchema = z.object({
  name: z.string().min(1).max(100),
  displayOrder: z.number().int().nonnegative().default(0),
  color: z.string().nullable().optional(),
  isActive: z.boolean().default(true),
})

export const menuItemVariantSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  price: z.number().nonnegative(),
})

export const menuItemSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1).max(200),
  onlineName: z.string().max(200).nullable().optional(),
  shortCode: z.string().max(20).nullable().optional(),
  price: z.number().nonnegative(),
  variants: z.array(menuItemVariantSchema).default([]),
  taxId: z.string().uuid().nullable().optional(),
  foodType: foodTypeSchema.default("veg"),
  isFavourite: z.boolean().default(false),
  isActive: z.boolean().default(true),
})

export type MenuCategoryInput = z.infer<typeof menuCategorySchema>
export type MenuItemInput = z.infer<typeof menuItemSchema>
