export type FoodType = "veg" | "non-veg" | "egg"

export interface MenuCategory {
  id: string
  tenantId: string
  name: string
  displayOrder: number
  color: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface MenuItemVariant {
  id: string
  name: string
  price: number
}

export interface MenuItem {
  id: string
  tenantId: string
  categoryId: string
  name: string
  onlineName: string | null
  shortCode: string | null
  price: number
  variants: MenuItemVariant[]
  taxId: string | null
  foodType: FoodType
  isFavourite: boolean
  isActive: boolean
  imageUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface AddOn {
  id: string
  itemId: string
  name: string
  price: number
  isRequired: boolean
}
