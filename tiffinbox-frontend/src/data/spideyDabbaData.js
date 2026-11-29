export const WEEK_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const makeWeeklyMenu = (menuByDay) => Object.fromEntries(
  WEEK_DAYS.map((day) => [day, menuByDay[day]]),
)

const makePlan = (plan) => ({ ...plan, isSample: true })

export const sampleMealPlans = [
  makePlan({
    _id: 'sample-north-indian-veg-lunch',
    title: 'HOMESTYLE NORTH INDIAN VEG LUNCH',
    cookId: { name: "Savitri's Home Kitchen" },
    dietType: 'veg',
    mealSlot: 'lunch',
    pricePerMeal: 95,
    monthlyBasePrice: 2470,
    spiceLevel: 'Medium spice',
    tags: ['North Indian', 'Vegetarian', 'Freshly cooked'],
    tiffinTiers: [
      { tier: 1, title: 'Dal & curry', items: ['Dal Tadka / Rajma / Kadhi Pakora'] },
      { tier: 2, title: 'Seasonal sabzi', items: ['Paneer Butter Masala / Aloo Gobhi / Bhindi'] },
      { tier: 3, title: 'Roti, rice & salad', items: ['4 Tawa Rotis + Jeera Rice + Fresh Salad'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Dal Tadka', 'Aloo Gobhi', '4 Tawa Rotis', 'Jeera Rice'],
      Tuesday: ['Rajma Masala', 'Bhindi Do Pyaza', '4 Tawa Rotis', 'Steamed Rice'],
      Wednesday: ['Kadhi Pakora', 'Aloo Jeera', '4 Tawa Rotis', 'Jeera Rice'],
      Thursday: ['Chana Masala', 'Lauki Chana Dal', '4 Tawa Rotis', 'Steamed Rice'],
      Friday: ['Paneer Bhurji', 'Mix Veg', '4 Tawa Rotis', 'Jeera Rice'],
      Saturday: ['Dal Makhani', 'Aloo Matar', '4 Tawa Rotis', 'Veg Pulao'],
      Sunday: ['Dum Aloo', 'Yellow Dal Tadka', '4 Tawa Rotis', 'Jeera Rice'],
    }),
  }),
  makePlan({
    _id: 'sample-nonveg-power-dabba',
    title: 'GHAR KA NON-VEG POWER DABBA',
    cookId: { name: "Arjun's Family Kitchen" },
    dietType: 'non-veg',
    mealSlot: 'both',
    pricePerMeal: 135,
    monthlyBasePrice: 3510,
    spiceLevel: 'Medium-hot',
    tags: ['North Indian', 'Non-vegetarian', 'Hearty portions'],
    tiffinTiers: [
      { tier: 1, title: 'Homestyle main', items: ['Homestyle Chicken Curry / Egg Masala / Mutton Rassa'] },
      { tier: 2, title: 'Seasonal side', items: ['Seasonal Dry Sabzi or Yellow Dal'] },
      { tier: 3, title: 'Rice, phulkas & salad', items: ['Steamed Basmati Rice + 3 Phulkas + Onion Salad'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Homestyle Chicken Curry', 'Dal Fry', 'Steamed Rice', '3 Phulkas'],
      Tuesday: ['Egg Masala (2 Eggs)', 'Aloo Beans', 'Jeera Rice', '3 Phulkas'],
      Wednesday: ['Pepper Chicken Dry', 'Yellow Dal', 'Steamed Rice', '3 Phulkas'],
      Thursday: ['Egg Curry (2 Eggs)', 'Bhindi Masala', 'Steamed Rice', '3 Phulkas'],
      Friday: ['Butter Chicken Gravy', 'Dal Tadka', 'Jeera Rice', '3 Phulkas'],
      Saturday: ['Spiced Chicken / Keema', 'Dal Makhani', 'Steamed Rice', '3 Phulkas'],
      Sunday: ['Country Chicken Curry', 'Ghee Rice', '3 Phulkas', 'Salad'],
    }),
  }),
  makePlan({
    _id: 'sample-light-balanced-dinner',
    title: 'LIGHT & BALANCED DINNER TIFFIN',
    cookId: { name: "Nirmala's Everyday Meals" },
    dietType: 'veg',
    mealSlot: 'dinner',
    pricePerMeal: 85,
    monthlyBasePrice: 2210,
    spiceLevel: 'Mild spice',
    tags: ['Light dinner', 'Vegetarian', 'Balanced'],
    tiffinTiers: [
      { tier: 1, title: 'Comforting dal', items: ['Moong Dal / Masoor Dal / Yellow Dal'] },
      { tier: 2, title: 'Light sabzi', items: ['Lauki / Tinda / Palak Sabzi'] },
      { tier: 3, title: 'Phulkas & cooling side', items: ['3 Soft Phulkas + Curd or Cucumber Salad'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Moong Dal Dhuli', 'Lauki Sabzi', '3 Soft Rotis', 'Salad'],
      Tuesday: ['Yellow Dal', 'Tinda Masala', '3 Soft Rotis', 'Plain Curd'],
      Wednesday: ['Masoor Dal', 'Palak Aloo', '3 Soft Rotis', 'Salad'],
      Thursday: ['Moong Dal Tadka', 'Turai Sabzi', '3 Soft Rotis', 'Plain Curd'],
      Friday: ['Light Dal', 'Cabbage Peas Sabzi', '3 Soft Rotis', 'Salad'],
      Saturday: ['Moong Dal', 'Baingan Bharta', '3 Soft Rotis', 'Plain Curd'],
      Sunday: ['Yellow Dal', 'Bottle Gourd Sabzi', '3 Soft Rotis', 'Salad'],
    }),
  }),
  makePlan({
    _id: 'sample-exam-study-dabba',
    title: 'EXAM & LATE-NIGHT STUDY DABBA',
    cookId: { name: 'Study Break Tiffins' },
    dietType: 'veg',
    mealSlot: 'dinner',
    pricePerMeal: 110,
    monthlyBasePrice: 2860,
    spiceLevel: 'Mild-medium',
    tags: ['Student favourite', 'Vegetarian', 'Comfort food'],
    tiffinTiers: [
      { tier: 1, title: 'Protein-rich main', items: ['Matar Paneer / Chole / Rajma'] },
      { tier: 2, title: 'Filling second course', items: ['Veg Pulao or Stuffed Paratha'] },
      { tier: 3, title: 'Raita & sweet treat', items: ['Raita + Sweet Treat (Gulab Jamun / Halwa / Kheer)'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Matar Paneer', 'Veg Pulao', '2 Rotis', 'Boondi Raita', 'Gulab Jamun'],
      Tuesday: ['Amritsari Chole', '2 Aloo Parathas', 'Curd', 'Sweet Bundi'],
      Wednesday: ['Paneer Lababdar', 'Jeera Rice', '2 Rotis', 'Mint Raita', 'Suji Halwa'],
      Thursday: ['Rajma Masala', 'Steamed Rice', '2 Rotis', 'Salad', 'Kheer'],
      Friday: ['Paneer Chilli Gravy', 'Veg Fried Rice', '2 Rotis', 'Raita', 'Sweet'],
      Saturday: ['Gobhi Paratha (2)', 'Dal Tadka', 'Curd', 'Shahi Tukda'],
      Sunday: ['Kadhai Paneer', 'Matar Pulao', '2 Rotis', 'Raita', 'Gulab Jamun'],
    }),
  }),
]

export const spideyFeatureCards = [
  {
    key: 'diet',
    kicker: 'SPIDEYDABBA / 02',
    number: '02',
    title: 'VEG / NON-VEG',
    cta: 'SEE HOW ↗',
    description: 'A plan for the way you actually eat.',
    detail: 'Browse home kitchens by diet, meal slot, and full Monday–Sunday menu. Every plan displays its per-meal rate before you subscribe.',
    highlights: [
      'Filter kitchens by Veg, Non-Veg, Lunch, Dinner, or Both',
      'Inspect all 3 steel dabba tiers and Mon–Sun menus upfront',
      'Transparent per-meal pricing with zero hidden fees',
    ],
    actionLabel: 'BROWSE PLANS & REGISTER ↗',
    actionPath: '/register',
    customerActionPath: '/customer#plans',
  },
  {
    key: 'pause',
    kicker: 'SPIDEYDABBA / 03',
    number: '03',
    title: 'PAUSE & SKIP',
    cta: 'SEE HOW ↗',
    description: 'Life changes. Your meal plan can too.',
    detail: 'Tap any upcoming subscription day to pause it. Paused dates normalize to UTC midnight and are excluded from today’s cook delivery roster.',
    highlights: [
      'One-tap 14-day pause calendar on your active subscriptions',
      'Paused dates are skipped automatically on the kitchen roster',
      'Resume any upcoming date with a single tap if plans change back',
    ],
    actionLabel: 'OPEN YOUR PAUSE CALENDAR ↗',
    actionPath: '/register',
    customerActionPath: '/customer#subscriptions',
  },
  {
    key: 'roster',
    kicker: 'SPIDEYDABBA / 04',
    number: '04',
    title: 'DAILY ROSTER',
    cta: 'SEE HOW ↗',
    description: 'One checklist from kitchen to doorstep.',
    detail: 'Cooks see eligible deliveries for today—excluding paused days and expired plans—with each customer’s address, meal slot, and today’s dabba menu.',
    highlights: [
      'Live UTC-normalized roster filtered for active, unpaused meals',
      'Slot-aware lunch & dinner cards with customer address details',
      'Duplicate-proof delivery logging per subscription, date, and slot',
    ],
    actionLabel: 'OPEN COOK PORTAL ↗',
    actionPath: '/cook#roster',
    customerActionPath: '/customer#subscriptions',
  },
]

export const spideyPromiseCard = {
  key: 'zero',
  kicker: 'A SIMPLE PROMISE / 05',
  number: '05',
  title: 'PAUSED = ₹0.',
  cardTitle: 'PAUSED\n= ₹0.',
  cta: 'THE DETAILS ↗',
  description: 'A skipped day should stay that way on your bill.',
  detail: 'Monthly bills are aggregated strictly from confirmed DeliveryLog entries marked delivered inside the selected calendar month—so paused or skipped days cost ₹0.',
  highlights: [
    'Calculated by MongoDB aggregation over delivered meals only',
    'Itemized date-by-date receipt with meal slot and exact cost',
    'Zero charges recorded for skipped, paused, or inactive days',
  ],
  actionLabel: 'VIEW MONTHLY BILLING ↗',
  actionPath: '/register',
  customerActionPath: '/customer#bill',
}

export const cookMenuPresets = {
  veg: {
    title: sampleMealPlans[0].title,
    dietType: 'veg',
    mealSlot: 'lunch',
    pricePerMeal: '95',
    monthlyBasePrice: '2470',
    weeklyMenu: Object.fromEntries(WEEK_DAYS.map((day) => [
      day,
      sampleMealPlans[0].weeklyMenu[day].join(', '),
    ])),
  },
  nonVeg: {
    title: sampleMealPlans[1].title,
    dietType: 'non-veg',
    mealSlot: 'both',
    pricePerMeal: '135',
    monthlyBasePrice: '3510',
    weeklyMenu: Object.fromEntries(WEEK_DAYS.map((day) => [
      day,
      sampleMealPlans[1].weeklyMenu[day].join(', '),
    ])),
  },
}

export function getMenuItemsForDay(plan, day) {
  const menu = plan?.weeklyMenu?.[day]
  if (Array.isArray(menu)) return menu
  if (typeof menu === 'string' && menu.trim()) {
    return menu.split(',').map((item) => item.trim()).filter(Boolean)
  }
  return []
}

export function getTiffinTiers(plan, day) {
  if (Array.isArray(plan?.tiffinTiers) && plan.tiffinTiers.length) return plan.tiffinTiers
  return getDailyTiffinTiers(plan, day)
}

export function getDailyTiffinTiers(plan, day) {
  const menuItems = getMenuItemsForDay(plan, day)
  const tierSlices = [
    menuItems[0] ? [menuItems[0]] : ['Menu to be announced'],
    menuItems[1] ? [menuItems[1]] : ['Menu to be announced'],
    menuItems.length > 2 ? menuItems.slice(2) : ['Menu to be announced'],
  ]
  return [1, 2, 3].map((tier, index) => ({
    tier,
    title: plan?.tiffinTiers?.[index]?.title || `Dabba tier ${tier}`,
    items: tierSlices[index],
  }))
}

export function getCurrentWeekday() {
  return new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' }).format(new Date())
}

