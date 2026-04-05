import { useState, useEffect } from 'react'
import { MOCK_CATEGORIES, MOCK_ITEMS, type MockCategory, type MockMenuItem } from '../data/mockData'

// SQLite returns snake_case — map to the camelCase shape the UI expects
function mapCategory(c: Record<string, unknown>): MockCategory {
  return {
    id: c['id'] as string,
    name: c['name'] as string,
    color: (c['color'] as string) ?? '#6B6B6B',
    icon: (c['icon'] as string) ?? '●',
  }
}

function mapItem(i: Record<string, unknown>): MockMenuItem {
  return {
    id: i['id'] as string,
    categoryId: (i['category_id'] ?? i['categoryId']) as string,
    name: i['name'] as string,
    price: Number(i['price']),
    shortCode: ((i['short_code'] ?? i['shortCode']) as string) ?? '',
    foodType: ((i['food_type'] ?? i['foodType']) as MockMenuItem['foodType']) ?? 'veg',
    isFavourite: Boolean(i['is_favourite'] ?? i['isFavourite']),
    isAvailable: i['is_active'] !== undefined ? Boolean(i['is_active']) : true,
  }
}

export function useMenu() {
  const [categories, setCategories] = useState<MockCategory[]>(MOCK_CATEGORIES)
  const [items, setItems] = useState<MockMenuItem[]>(MOCK_ITEMS)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (window.api?.menu) {
      setLoading(true)
      Promise.all([
        window.api.menu.getCategories(),
        window.api.menu.getItems(),
      ]).then(([cats, itms]) => {
        const catArr = cats as Record<string, unknown>[]
        const itmArr = itms as Record<string, unknown>[]
        if (catArr.length > 0) setCategories(catArr.map(mapCategory))
        if (itmArr.length > 0) setItems(itmArr.map(mapItem))
      }).catch(() => {
        // Stay with mock data on error
      }).finally(() => setLoading(false))
    }
  }, [])

  return { categories, items, loading }
}
