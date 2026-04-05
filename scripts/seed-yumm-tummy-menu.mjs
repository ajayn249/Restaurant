// Seed Yumm Tummy menu — clears existing data first
const API = 'http://localhost:3001/api'

const CATEGORIES = [
  { name: 'Sandwich',       color: '#C05621', displayOrder: 1 },
  { name: 'Samosa',         color: '#C0392B', displayOrder: 2 },
  { name: 'Wraps',          color: '#1A7F5A', displayOrder: 3 },
  { name: 'Pasta',          color: '#185FA5', displayOrder: 4 },
  { name: 'Maggi',          color: '#BA7517', displayOrder: 5 },
  { name: 'Momos',          color: '#6B3FA0', displayOrder: 6 },
  { name: 'Pizza',          color: '#C0392B', displayOrder: 7 },
  { name: 'Burger',         color: '#C05621', displayOrder: 8 },
  { name: 'Fri-Yums',       color: '#BA7517', displayOrder: 9 },
  { name: 'Chips & Nachos', color: '#2C7A7B', displayOrder: 10 },
  { name: 'Bread',          color: '#B7791F', displayOrder: 11 },
  { name: 'Shakes',         color: '#185FA5', displayOrder: 12 },
  { name: 'Mocktails',      color: '#1A7F5A', displayOrder: 13 },
  { name: 'Coffee',         color: '#6B3FA0', displayOrder: 14 },
  { name: 'Add On',         color: '#6B6B6B', displayOrder: 15 },
]

// [category, name, price, food_type, is_favourite, short_code]
const ITEMS = [
  // Sandwich — Cheese
  ['Sandwich', 'Cheese Chutney',           70,  'veg', false, 'CC'],
  ['Sandwich', 'Chinese Cheese Chutney',   80,  'veg', false, 'CCC'],
  ['Sandwich', 'Peri Peri Cheese',         80,  'veg', false, 'PPC'],
  ['Sandwich', 'Cheese Corn',              100, 'veg', true,  'CCN'],
  ['Sandwich', 'Cheese Burst',             140, 'veg', true,  'CB'],
  ['Sandwich', 'French Mayo',              80,  'veg', false, 'FM'],
  // Sandwich — Club
  ['Sandwich', 'Mini Club',                130, 'veg', false, 'MC'],
  ['Sandwich', 'Veg Cheese Club',          150, 'veg', true,  'VCC'],
  ['Sandwich', 'Andsand Club',             150, 'veg', false, 'ANC'],
  ['Sandwich', 'Spicy Club',               150, 'veg', false, 'SCL'],
  ['Sandwich', 'Tandoori Paneer Club',     160, 'veg', true,  'TPC'],
  ['Sandwich', 'Garlic Paneer Club',       170, 'veg', false, 'GPC'],
  // Sandwich — Kids
  ['Sandwich', 'Chocolate Sandwich',       80,  'veg', false, 'CHSW'],
  ['Sandwich', 'Chocolate Dream',          120, 'veg', false, 'CD'],
  ['Sandwich', 'Raspberry Sandwich',       90,  'veg', false, 'RASW'],
  ['Sandwich', 'Choco Brownie Sandwich',   70,  'veg', false, 'CBSW'],
  // Sandwich — Regular
  ['Sandwich', 'Masala Sandwich',          50,  'veg', false, 'MASW'],
  ['Sandwich', 'Vegetable Sandwich',       60,  'veg', false, 'VS'],
  ['Sandwich', 'Veg Mayo Sandwich',        70,  'veg', false, 'VMS'],
  ['Sandwich', 'Bombay Kaccha',            70,  'veg', false, 'BK'],
  // Sandwich — Pizza
  ['Sandwich', 'Pizza Cheese Sandwich',    80,  'veg', false, 'PCS'],
  ['Sandwich', 'Corn Pizza Sandwich',      90,  'veg', false, 'CPS'],
  ['Sandwich', 'Paneer Pizza Sandwich',    90,  'veg', false, 'PPS'],
  ['Sandwich', 'Mexican Pizza Sandwich',   110, 'veg', false, 'MPS'],
  // Sandwich — Spicy
  ['Sandwich', 'Mini Tandoori',            80,  'veg', false, 'MT'],
  ['Sandwich', 'Schezwan Chilli Cheese',   80,  'veg', false, 'SCC'],
  ['Sandwich', 'Schezwan Paneer Sw',       80,  'veg', false, 'SPS'],
  ['Sandwich', 'Chilli Cheese Sandwich',   90,  'veg', false, 'CCS'],

  // Samosa
  ['Samosa', 'Regular Samosa',             25,  'veg', false, 'RSAM'],
  ['Samosa', 'Mayo Samosa',                40,  'veg', false, 'MSAM'],
  ['Samosa', 'Samosa Chat',                60,  'veg', false, 'SC'],
  ['Samosa', 'Cheese Samosa Chat',         80,  'veg', true,  'CSC'],
  ['Samosa', 'Cheese Samosa',              70,  'veg', true,  'CSAM'],
  ['Samosa', 'Natkhat',                    70,  'veg', false, 'NAT'],
  ['Samosa', 'American Samosa',            70,  'veg', false, 'ASAM'],
  ['Samosa', 'Tandoori Samosa',            70,  'veg', false, 'TSAM'],
  ['Samosa', 'Indori Chatka',              70,  'veg', true,  'IC'],
  ['Samosa', 'Yummy Cheese Samosa',        80,  'veg', false, 'YCS'],
  ['Samosa', 'Y4 Cheese',                  80,  'veg', false, 'Y4C'],
  ['Samosa', 'Yt Special',                 90,  'veg', true,  'YTS'],

  // Wraps
  ['Wraps', 'Aloo Masti Wrap',             70,  'veg', false, 'AMW'],
  ['Wraps', 'Veggie Vibe Wrap',            80,  'veg', false, 'VVW'],
  ['Wraps', 'Aloo Crunchy Wrap',           90,  'veg', false, 'ACW'],
  ['Wraps', 'Paneer Tikka Wrap',           90,  'veg', true,  'PTW'],
  ['Wraps', 'Golden Paneer Wrap',          100, 'veg', true,  'GPW'],
  ['Wraps', 'Jain Jalwa Wrap',             0,   'veg', false, 'JJW'],

  // Pasta
  ['Pasta', 'Red Sauce Pasta',             90,  'veg', false, 'RSP'],
  ['Pasta', 'White Sauce Pasta',           100, 'veg', true,  'WSP'],
  ['Pasta', 'Pink Sauce Pasta',            100, 'veg', false, 'PSP'],

  // Maggi
  ['Maggi', 'Masala Maggi',                40,  'veg', false, 'MM'],
  ['Maggi', 'Veggie Maggi',                50,  'veg', false, 'VMG'],
  ['Maggi', 'Veg Double Masala Maggi',     70,  'veg', false, 'VDMM'],
  ['Maggi', 'Indori Maggi',                70,  'veg', true,  'IM'],
  ['Maggi', 'Cheese Corn Maggi',           80,  'veg', true,  'CCM'],
  ['Maggi', 'Chilli Cheese Maggi',         80,  'veg', false, 'CCHM'],
  ['Maggi', 'Tandoori Paneer Maggi',       100, 'veg', true,  'TPM'],

  // Momos
  ['Momos', 'Steam Momo',                  80,  'veg', false, 'SMMO'],
  ['Momos', 'Veg Momo',                    80,  'veg', false, 'VMO'],
  ['Momos', 'Cheese Corn Momo',            90,  'veg', true,  'CCMO'],
  ['Momos', 'Masala Paneer Momo',          90,  'veg', false, 'MPM'],
  ['Momos', 'Veg Cheese Momo',             90,  'veg', false, 'VCM'],

  // Pizza
  ['Pizza', 'Cheese Plain Pizza',          90,  'veg', false, 'CPP'],
  ['Pizza', 'Cheese Corn Pizza',           100, 'veg', true,  'CCP'],
  ['Pizza', 'Veg Delight Pizza',           110, 'veg', false, 'VDP'],
  ['Pizza', 'Veg Paneer Pizza',            120, 'veg', true,  'VPP'],
  ['Pizza', 'Peri Peri Paneer Pizza',      120, 'veg', true,  'PPPP'],
  ['Pizza', 'Tandoori Paneer Pizza',       130, 'veg', false, 'TPP'],
  ['Pizza', 'Farm House Pizza',            130, 'veg', true,  'FHP'],
  ['Pizza', 'Garlic Peri Paneer Pizza',    140, 'veg', false, 'GPPP'],

  // Burger
  ['Burger', 'Classy Aloo Tikki Burger',   40,  'veg', false, 'CATB'],
  ['Burger', 'Veggie Burger',              50,  'veg', false, 'VB'],
  ['Burger', 'Spicy Burger',               70,  'veg', false, 'SPBG'],
  ['Burger', 'Mexican Burger',             70,  'veg', false, 'MB'],
  ['Burger', 'Cheesy Garlic Burger',       90,  'veg', true,  'CGB'],
  ['Burger', 'Tandoori Zaika Burger',      80,  'veg', true,  'TZB'],
  ['Burger', 'Yumm Paneer Burger',         90,  'veg', true,  'YPB'],

  // Fri-Yums
  ['Fri-Yums', 'Simply Salted Fries',      40,  'veg', false, 'SSF'],
  ['Fri-Yums', 'Masala Fries',             50,  'veg', false, 'MF'],
  ['Fri-Yums', 'Peri Peri Fries',          60,  'veg', true,  'PPF'],
  ['Fri-Yums', 'Tandoori Fries',           80,  'veg', true,  'TF'],
  ['Fri-Yums', '3 Idiot Fries',            80,  'veg', false, '3IF'],
  ['Fri-Yums', 'Nacho Fries',              90,  'veg', false, 'NF'],
  ['Fri-Yums', 'Cheese Shots',             80,  'veg', false, 'CHS'],

  // Chips & Nachos
  ['Chips & Nachos', 'Cheesling Chips',    140, 'veg', false, 'CHC'],
  ['Chips & Nachos', 'Cheesy Nachos',      140, 'veg', true,  'CN'],

  // Bread
  ['Bread', 'Cheese Chilli Toast',         80,  'veg', false, 'CCT'],
  ['Bread', 'Garlic Bread',                90,  'veg', true,  'GB'],
  ['Bread', 'Cheese Corn Garlic Bread',    110, 'veg', true,  'CCGB'],

  // Shakes
  ['Shakes', 'Chocolate Shake',            70,  'veg', true,  'CHSH'],
  ['Shakes', 'Kitkat Shake',               80,  'veg', false, 'KKS'],
  ['Shakes', 'Oreo Shake',                 80,  'veg', true,  'ORS'],
  ['Shakes', 'Brownie Shake',              90,  'veg', true,  'BWS'],
  ['Shakes', 'Butterscotch Shake',         90,  'veg', false, 'BSS'],
  ['Shakes', 'Cookieberry Shake',          90,  'veg', false, 'CBS'],
  ['Shakes', 'Strawberry Shake',           70,  'veg', false, 'STS'],
  ['Shakes', 'Pineapple Shake',            70,  'veg', false, 'PNS'],

  // Mocktails
  ['Mocktails', 'Mint Mojito',             70,  'veg', true,  'MOM'],
  ['Mocktails', 'Blue Lagoon',             70,  'veg', false, 'BL'],
  ['Mocktails', 'Kiwi Mojito',             70,  'veg', false, 'KM'],
  ['Mocktails', 'Strawberry Mojito',       70,  'veg', false, 'STM'],
  ['Mocktails', 'Kala Khatta Mojito',      70,  'veg', false, 'KKM'],
  ['Mocktails', 'Orange Mojito',           70,  'veg', false, 'OM'],

  // Coffee
  ['Coffee', 'Hot Coffee',                 30,  'veg', false, 'HC'],
  ['Coffee', 'Cold Coffee',                60,  'veg', true,  'COFC'],
  ['Coffee', 'Double Chocolate Coffee',    80,  'veg', true,  'DCC'],
  ['Coffee', 'Brownie Cold Coffee',        70,  'veg', false, 'BCC'],

  // Add On
  ['Add On', 'Cheese Add On',              20,  'veg', false, 'CHAO'],
  ['Add On', 'Mayo Dip',                   20,  'veg', false, 'MD'],
  ['Add On', 'Chocolate Add On',           20,  'veg', false, 'CHOCO'],
  ['Add On', 'Paneer Add On',              20,  'veg', false, 'PNAO'],
  ['Add On', 'Icecream Add On',            20,  'veg', false, 'ICAO'],
  ['Add On', 'Brownie Add On',             20,  'veg', false, 'BRAO'],
  ['Add On', 'Delivery Charge',            30,  'veg', false, 'DEL'],
]

async function del(url) {
  const res = await fetch(url, { method: 'DELETE' })
  return res.json()
}

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return res.json()
}

async function main() {
  // Step 1: Delete all existing items first
  console.log('🗑️  Clearing existing menu items...')
  const itemsRes = await fetch(`${API}/menu/items`)
  const itemsData = await itemsRes.json()
  const existingItems = itemsData.data ?? []
  for (const item of existingItems) {
    await del(`${API}/menu/items/${item.id}`)
    process.stdout.write('.')
  }
  console.log(`\n   Deleted ${existingItems.length} items`)

  // Step 2: Delete all existing categories
  console.log('🗑️  Clearing existing categories...')
  const catsRes = await fetch(`${API}/menu/categories`)
  const catsData = await catsRes.json()
  const existingCats = catsData.data ?? []
  for (const cat of existingCats) {
    await del(`${API}/menu/categories/${cat.id}`)
    process.stdout.write('.')
  }
  console.log(`\n   Deleted ${existingCats.length} categories\n`)

  // Step 3: Create Yumm Tummy categories
  console.log('✨ Creating Yumm Tummy categories...')
  const catMap = {}
  for (const cat of CATEGORIES) {
    const res = await post(`${API}/menu/categories`, cat)
    if (res.data?.id) {
      catMap[cat.name] = res.data.id
      console.log(`   ✓ ${cat.name}`)
    } else {
      console.error(`   ✗ Failed: ${cat.name}`, res.error ?? res)
    }
  }

  // Step 4: Create all items
  console.log(`\n✨ Creating ${ITEMS.length} menu items...`)
  let created = 0, failed = 0
  for (const [catName, name, price, foodType, isFavourite, shortCode] of ITEMS) {
    const categoryId = catMap[catName]
    if (!categoryId) {
      console.error(`✗ No category for: ${catName}`)
      failed++
      continue
    }
    const res = await post(`${API}/menu/items`, { categoryId, name, price, foodType, isFavourite, shortCode })
    if (res.data?.id) {
      created++
      process.stdout.write('.')
    } else {
      console.error(`\n   ✗ Failed item: ${name}`, res.error ?? res)
      failed++
    }
  }

  console.log(`\n\n✅ Done! ${created} items created, ${failed} failed`)
  console.log('   → Refresh http://localhost:3000/menu to see the menu')
}

main().catch(console.error)
