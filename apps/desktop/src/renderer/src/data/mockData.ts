export interface MockCategory {
  id: string
  name: string
  color: string
  icon: string // emoji
}

export interface MockMenuItem {
  id: string
  categoryId: string
  name: string
  price: number
  shortCode: string
  foodType: 'veg' | 'non-veg' | 'egg'
  isFavourite: boolean
  isAvailable: boolean
}

export interface MockTable {
  id: string
  section: string
  tableNumber: string
  capacity: number
  status: 'available' | 'running' | 'printed' | 'paid' | 'running-kot'
  currentAmount?: number
  elapsedTime?: string
  waiterName?: string
  orderCount?: number
}

export const MOCK_CATEGORIES: MockCategory[] = [
  { id: 'bev', name: 'Beverages', color: '#185FA5', icon: '☕' },
  { id: 'ind', name: 'Indian', color: '#C0392B', icon: '🍛' },
  { id: 'moc', name: 'Mocktails', color: '#1A7F5A', icon: '🍹' },
  { id: 'des', name: 'Dessert', color: '#BA7517', icon: '🍮' },
  { id: 'sta', name: 'Starters', color: '#6B3FA0', icon: '🥗' },
  { id: 'mai', name: 'Main Course', color: '#C05621', icon: '🍽️' },
  { id: 'bre', name: 'Breads', color: '#B7791F', icon: '🫓' },
  { id: 'chi', name: 'Chinese', color: '#2C7A7B', icon: '🥢' },
]

export const MOCK_ITEMS: MockMenuItem[] = [
  // Beverages
  { id: 'bev1', categoryId: 'bev', name: 'Masala Chai', price: 30, shortCode: 'MC', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'bev2', categoryId: 'bev', name: 'Cold Coffee', price: 80, shortCode: 'CC', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'bev3', categoryId: 'bev', name: 'Fresh Lime Soda', price: 60, shortCode: 'FLS', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'bev4', categoryId: 'bev', name: 'Mango Lassi', price: 70, shortCode: 'ML', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'bev5', categoryId: 'bev', name: 'Filter Coffee', price: 40, shortCode: 'FC', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'bev6', categoryId: 'bev', name: 'Green Tea', price: 50, shortCode: 'GT', foodType: 'veg', isFavourite: false, isAvailable: false },
  // Indian
  { id: 'ind1', categoryId: 'ind', name: 'Dal Makhani', price: 180, shortCode: 'DM', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'ind2', categoryId: 'ind', name: 'Paneer Butter Masala', price: 220, shortCode: 'PBM', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'ind3', categoryId: 'ind', name: 'Veg Biryani', price: 200, shortCode: 'VB', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'ind4', categoryId: 'ind', name: 'Chicken Biryani', price: 280, shortCode: 'CB', foodType: 'non-veg', isFavourite: true, isAvailable: true },
  { id: 'ind5', categoryId: 'ind', name: 'Butter Naan', price: 40, shortCode: 'BN', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'ind6', categoryId: 'ind', name: 'Roti', price: 20, shortCode: 'ROT', foodType: 'veg', isFavourite: false, isAvailable: true },
  // Mocktails
  { id: 'moc1', categoryId: 'moc', name: 'Virgin Mojito', price: 120, shortCode: 'VM', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'moc2', categoryId: 'moc', name: 'Watermelon Cooler', price: 140, shortCode: 'WC', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'moc3', categoryId: 'moc', name: 'Blue Lagoon', price: 150, shortCode: 'BL', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'moc4', categoryId: 'moc', name: 'Passion Fruit Punch', price: 130, shortCode: 'PFP', foodType: 'veg', isFavourite: false, isAvailable: true },
  // Dessert
  { id: 'des1', categoryId: 'des', name: 'Gulab Jamun', price: 80, shortCode: 'GJ', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'des2', categoryId: 'des', name: 'Chocolate Brownie', price: 150, shortCode: 'CHB', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'des3', categoryId: 'des', name: 'Kulfi', price: 90, shortCode: 'KUL', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'des4', categoryId: 'des', name: 'Rasmalai', price: 100, shortCode: 'RM', foodType: 'veg', isFavourite: false, isAvailable: true },
  // Starters
  { id: 'sta1', categoryId: 'sta', name: 'Veg Spring Roll', price: 160, shortCode: 'VSR', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'sta2', categoryId: 'sta', name: 'Paneer Tikka', price: 240, shortCode: 'PT', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'sta3', categoryId: 'sta', name: 'Chicken Wings', price: 280, shortCode: 'CW', foodType: 'non-veg', isFavourite: true, isAvailable: true },
  { id: 'sta4', categoryId: 'sta', name: 'Fish Finger', price: 260, shortCode: 'FF', foodType: 'non-veg', isFavourite: false, isAvailable: true },
  { id: 'sta5', categoryId: 'sta', name: 'Veg Manchurian', price: 180, shortCode: 'VMN', foodType: 'veg', isFavourite: false, isAvailable: true },
  // Main Course
  { id: 'mai1', categoryId: 'mai', name: 'Kadai Chicken', price: 320, shortCode: 'KC', foodType: 'non-veg', isFavourite: false, isAvailable: true },
  { id: 'mai2', categoryId: 'mai', name: 'Palak Paneer', price: 200, shortCode: 'PP', foodType: 'veg', isFavourite: true, isAvailable: true },
  { id: 'mai3', categoryId: 'mai', name: 'Mutton Curry', price: 380, shortCode: 'MUT', foodType: 'non-veg', isFavourite: false, isAvailable: true },
  // Breads
  { id: 'bre1', categoryId: 'bre', name: 'Garlic Naan', price: 50, shortCode: 'GN', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'bre2', categoryId: 'bre', name: 'Tandoori Roti', price: 30, shortCode: 'TR', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'bre3', categoryId: 'bre', name: 'Paratha', price: 60, shortCode: 'PAR', foodType: 'veg', isFavourite: false, isAvailable: true },
  // Chinese
  { id: 'chi1', categoryId: 'chi', name: 'Veg Fried Rice', price: 160, shortCode: 'VFR', foodType: 'veg', isFavourite: false, isAvailable: true },
  { id: 'chi2', categoryId: 'chi', name: 'Chicken Chilli', price: 260, shortCode: 'CHC', foodType: 'non-veg', isFavourite: false, isAvailable: true },
  { id: 'chi3', categoryId: 'chi', name: 'Hakka Noodles', price: 180, shortCode: 'HN', foodType: 'veg', isFavourite: false, isAvailable: true },
]

export const MOCK_TABLES: MockTable[] = [
  // AC Section
  { id: 't1', section: 'AC', tableNumber: 'AC1', capacity: 4, status: 'running', currentAmount: 840, elapsedTime: '45m', waiterName: 'Rahul', orderCount: 2 },
  { id: 't2', section: 'AC', tableNumber: 'AC2', capacity: 2, status: 'available' },
  { id: 't3', section: 'AC', tableNumber: 'AC3', capacity: 6, status: 'printed', currentAmount: 1560, elapsedTime: '1h 20m', waiterName: 'Priya', orderCount: 3 },
  { id: 't4', section: 'AC', tableNumber: 'AC4', capacity: 4, status: 'running-kot', currentAmount: 420, elapsedTime: '15m', waiterName: 'Amit', orderCount: 1 },
  { id: 't5', section: 'AC', tableNumber: 'AC5', capacity: 4, status: 'paid', currentAmount: 980, elapsedTime: '2h 5m', waiterName: 'Sunita', orderCount: 4 },
  { id: 't6', section: 'AC', tableNumber: 'AC6', capacity: 8, status: 'available' },
  // Garden Section
  { id: 't7', section: 'Garden', tableNumber: 'GD1', capacity: 4, status: 'running', currentAmount: 620, elapsedTime: '30m', waiterName: 'Ravi', orderCount: 1 },
  { id: 't8', section: 'Garden', tableNumber: 'GD2', capacity: 4, status: 'available' },
  { id: 't9', section: 'Garden', tableNumber: 'GD3', capacity: 6, status: 'running', currentAmount: 1240, elapsedTime: '1h 10m', waiterName: 'Kavita', orderCount: 3 },
  { id: 't10', section: 'Garden', tableNumber: 'GD4', capacity: 2, status: 'available' },
  { id: 't11', section: 'Garden', tableNumber: 'GD5', capacity: 4, status: 'printed', currentAmount: 760, elapsedTime: '55m', waiterName: 'Deepak', orderCount: 2 },
  { id: 't12', section: 'Garden', tableNumber: 'GD6', capacity: 8, status: 'available' },
  // Rooftop Section
  { id: 't13', section: 'Rooftop', tableNumber: 'RT1', capacity: 4, status: 'available' },
  { id: 't14', section: 'Rooftop', tableNumber: 'RT2', capacity: 4, status: 'running-kot', currentAmount: 540, elapsedTime: '20m', waiterName: 'Neha', orderCount: 1 },
  { id: 't15', section: 'Rooftop', tableNumber: 'RT3', capacity: 2, status: 'available' },
  { id: 't16', section: 'Rooftop', tableNumber: 'RT4', capacity: 6, status: 'available' },
]
