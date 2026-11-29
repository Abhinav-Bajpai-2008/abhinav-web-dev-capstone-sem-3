export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const makeWeeklyMenu = (tiersByDay) => Object.fromEntries(
  WEEK_DAYS.map((day) => [day, tiersByDay[day]]),
)

const makePlan = (plan) => ({ ...plan, isSample: true })

export const sampleMealPlans = [
  makePlan({
    _id: 'sample-north-indian-veg-lunch',
    title: 'Homestyle North Indian Veg Lunch',
    cookId: { name: 'Savitri’s Home Kitchen' },
    dietType: 'veg',
    mealSlot: 'lunch',
    pricePerMeal: 95,
    monthlyBasePrice: 2470,
    spiceLevel: 'Medium spice',
    tags: ['North Indian', 'Vegetarian', 'Freshly cooked'],
    tiffinTiers: [
      { tier: 1, title: 'Dal & curry', items: ['Dal Tadka', 'Rajma', 'Kadhi Pakora'] },
      { tier: 2, title: 'Seasonal sabzi', items: ['Paneer Butter Masala', 'Aloo Gobhi', 'Bhindi Do Pyaza'] },
      { tier: 3, title: 'Roti, rice & sides', items: ['4 Tawa Rotis', 'Jeera Rice', 'Salad & Chutney'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Dal Tadka', 'Paneer Butter Masala', '4 Tawa Rotis + Jeera Rice + Salad & Chutney'],
      Tuesday: ['Rajma', 'Aloo Gobhi', '4 Tawa Rotis + Jeera Rice + Salad & Chutney'],
      Wednesday: ['Kadhi Pakora', 'Bhindi Do Pyaza', '4 Tawa Rotis + Jeera Rice + Salad & Chutney'],
      Thursday: ['Dal Tadka', 'Aloo Gobhi', '4 Tawa Rotis + Jeera Rice + Salad & Chutney'],
      Friday: ['Rajma', 'Paneer Butter Masala', '4 Tawa Rotis + Jeera Rice + Salad & Chutney'],
      Saturday: ['Kadhi Pakora', 'Bhindi Do Pyaza', '4 Tawa Rotis + Jeera Rice + Salad & Chutney'],
      Sunday: ['Dal Tadka', 'Paneer Butter Masala', '4 Tawa Rotis + Jeera Rice + Salad & Chutney'],
    }),
  }),
  makePlan({
    _id: 'sample-nonveg-power-dabba',
    title: 'Ghar Ka Non-Veg Power Dabba',
    cookId: { name: 'Arjun’s Family Kitchen' },
    dietType: 'non-veg',
    mealSlot: 'both',
    pricePerMeal: 135,
    monthlyBasePrice: 3510,
    spiceLevel: 'Medium-hot',
    tags: ['North Indian', 'Non-vegetarian', 'Hearty portions'],
    tiffinTiers: [
      { tier: 1, title: 'Homestyle main', items: ['Homestyle Chicken Curry', 'Egg Masala', 'Mutton Rassa'] },
      { tier: 2, title: 'Seasonal side', items: ['Seasonal Dry Sabzi', 'Dal'] },
      { tier: 3, title: 'Rice, breads & salad', items: ['Steamed Basmati Rice', '3 Phulkas', 'Onion Salad'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Homestyle Chicken Curry', 'Seasonal Dry Sabzi', 'Steamed Basmati Rice + 3 Phulkas + Onion Salad'],
      Tuesday: ['Egg Masala', 'Dal', 'Steamed Basmati Rice + 3 Phulkas + Onion Salad'],
      Wednesday: ['Mutton Rassa', 'Seasonal Dry Sabzi', 'Steamed Basmati Rice + 3 Phulkas + Onion Salad'],
      Thursday: ['Homestyle Chicken Curry', 'Dal', 'Steamed Basmati Rice + 3 Phulkas + Onion Salad'],
      Friday: ['Egg Masala', 'Seasonal Dry Sabzi', 'Steamed Basmati Rice + 3 Phulkas + Onion Salad'],
      Saturday: ['Mutton Rassa', 'Dal', 'Steamed Basmati Rice + 3 Phulkas + Onion Salad'],
      Sunday: ['Homestyle Chicken Curry', 'Seasonal Dry Sabzi', 'Steamed Basmati Rice + 3 Phulkas + Onion Salad'],
    }),
  }),
  makePlan({
    _id: 'sample-light-balanced-dinner',
    title: 'Light & Balanced Dinner Tiffin',
    cookId: { name: 'Nirmala’s Everyday Meals' },
    dietType: 'veg',
    mealSlot: 'dinner',
    pricePerMeal: 85,
    monthlyBasePrice: 2210,
    spiceLevel: 'Mild spice',
    tags: ['Light dinner', 'Vegetarian', 'Balanced'],
    tiffinTiers: [
      { tier: 1, title: 'Comforting dal', items: ['Yellow Dal', 'Moong Dal'] },
      { tier: 2, title: 'Seasonal sabzi', items: ['Lauki', 'Tinda', 'Palak Sabzi'] },
      { tier: 3, title: 'Roti & accompaniments', items: ['3 Soft Rotis', 'Roasted Papad', 'Curd'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Yellow Dal', 'Lauki Sabzi', '3 Soft Rotis + Roasted Papad'],
      Tuesday: ['Moong Dal', 'Tinda Sabzi', '3 Soft Rotis + Curd'],
      Wednesday: ['Yellow Dal', 'Palak Sabzi', '3 Soft Rotis + Roasted Papad'],
      Thursday: ['Moong Dal', 'Lauki Sabzi', '3 Soft Rotis + Curd'],
      Friday: ['Yellow Dal', 'Tinda Sabzi', '3 Soft Rotis + Roasted Papad'],
      Saturday: ['Moong Dal', 'Palak Sabzi', '3 Soft Rotis + Curd'],
      Sunday: ['Yellow Dal', 'Lauki Sabzi', '3 Soft Rotis + Roasted Papad'],
    }),
  }),
  makePlan({
    _id: 'sample-exam-study-dabba',
    title: 'Exam & Late-Night Study Dabba',
    cookId: { name: 'Study Break Tiffins' },
    dietType: 'veg',
    mealSlot: 'dinner',
    pricePerMeal: 110,
    monthlyBasePrice: 2860,
    spiceLevel: 'Mild-medium',
    tags: ['Student favourite', 'Vegetarian', 'Comfort food'],
    tiffinTiers: [
      { tier: 1, title: 'Protein-rich main', items: ['Chole', 'Matar Paneer'] },
      { tier: 2, title: 'Filling second course', items: ['Aloo Paratha', 'Veg Pulao'] },
      { tier: 3, title: 'Sweet treat & cooling side', items: ['Kheer', 'Gulab Jamun', 'Raita'] },
    ],
    weeklyMenu: makeWeeklyMenu({
      Monday: ['Chole', 'Aloo Paratha', 'Kheer + Raita'],
      Tuesday: ['Matar Paneer', 'Veg Pulao', 'Gulab Jamun + Raita'],
      Wednesday: ['Chole', 'Veg Pulao', 'Kheer + Raita'],
      Thursday: ['Matar Paneer', 'Aloo Paratha', 'Gulab Jamun + Raita'],
      Friday: ['Chole', 'Aloo Paratha', 'Kheer + Raita'],
      Saturday: ['Matar Paneer', 'Veg Pulao', 'Gulab Jamun + Raita'],
      Sunday: ['Chole', 'Aloo Paratha', 'Kheer + Raita'],
    }),
  }),
]

export const cookMenuPresets = {
  veg: {
    title: 'Homestyle North Indian Veg Lunch',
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
    title: 'Ghar Ka Non-Veg Power Dabba',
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

export const sampleDeliveryPresets = [
  {
    customerName: 'Aarav Sharma',
    address: '14, Green Park Extension',
    planId: sampleMealPlans[0]._id,
    mealSlot: 'lunch',
    status: 'scheduled',
  },
  {
    customerName: 'Meera Iyer',
    address: '8, Lake View Road',
    planId: sampleMealPlans[1]._id,
    mealSlot: 'dinner',
    status: 'scheduled',
  },
]

export const sampleBillingPresets = [
  { month: '2026-01', deliveredMeals: 22, mealRate: 95, skippedDays: 4, totalAmount: 2090 },
  { month: '2026-01', deliveredMeals: 18, mealRate: 135, skippedDays: 3, totalAmount: 2430 },
]

export function getMenuItemsForDay(plan, day) {
  const menu = plan?.weeklyMenu?.[day]
  if (Array.isArray(menu)) return menu
  if (typeof menu === 'string' && menu.trim()) return menu.split(',').map((item) => item.trim()).filter(Boolean)
  return []
}

export function getTiffinTiers(plan, day) {
  if (Array.isArray(plan?.tiffinTiers) && plan.tiffinTiers.length) return plan.tiffinTiers
  const menuItems = getMenuItemsForDay(plan, day)
  return [1, 2, 3].map((tier) => ({
    tier,
    title: `Dabba tier ${tier}`,
    items: menuItems[tier - 1] ? [menuItems[tier - 1]] : ['Menu to be announced'],
  }))
}

export function getDailyTiffinTiers(plan, day) {
  const menuItems = getMenuItemsForDay(plan, day)
  return [1, 2, 3].map((tier) => ({
    tier,
    title: plan?.tiffinTiers?.[tier - 1]?.title || `Dabba tier ${tier}`,
    items: menuItems[tier - 1] ? [menuItems[tier - 1]] : ['Menu to be announced'],
  }))
}

export function getCurrentWeekday() {
  return new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' }).format(new Date())
}
