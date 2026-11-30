export function normalizePersianInput(value: string) {
  return value.replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/٫/g, '.')
}

export function parseFoodWeight(value: string): number | null {
  const normalized = normalizePersianInput(value).trim()
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) return null
  const weight = Number(normalized)
  return Number.isFinite(weight) && weight > 0 && weight <= 5000 ? weight : null
}

function normalizeSearch(value: string) {
  return value.normalize('NFKC').replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[\u064B-\u065F]/g, '').replace(/[\s\u200c-]+/g, '').toLowerCase()
}

const aliases: Record<string, string[]> = {
  'ghormeh-sabzi': ['قرمه سبزی', 'قورمه سبزی', 'خورشت قرمه سبزی', 'خورشت قورمه سبزی'],
  fesenjan: ['فسنجون', 'خورشت فسنجان', 'خورش فسنجان'],
  'kabab-tabei': ['کباب تابه ای', 'کباب دیگی'],
  gheymeh: ['خورشت قیمه', 'خورش قیمه', 'قیمه سیب زمینی'],
  'gheymeh-bademjan': ['قیمه بادمجون', 'خورشت قیمه بادمجان'],
  bademjan: ['خورشت بادمجان', 'خورش بادمجون'],
  'kashk-bademjan': ['کشک بادمجون'],
  'mirza-ghasemi': ['میرزاقاسمی'],
  koobideh: ['کوبیده', 'چلوکباب کوبیده'],
  'joojeh-kebab': ['جوجه', 'چلوجوجه'],
  abgoosht: ['دیزی', 'ابگوشت'],
  'zereshk-polo': ['زرشک پلو', 'زرشکپلو'],
  tahchin: ['ته چین', 'تهچین'],
  'tahdig-rice': ['ته دیگ برنج', 'تهدیگ برنج'],
  'tahdig-potato': ['ته دیگ سیب زمینی', 'تهدیگ سیب زمینی'],
  'tahdig-bread': ['ته دیگ نان', 'تهدیگ نان'],
  'adas-polo': ['عدس پلو', 'عدسپلو'],
  'loobia-polo': ['لوبیا پلو', 'لوبیاپلو'],
  hamburger: ['برگر', 'چیزبرگر'],
  rice: ['برنج پخته', 'چلو', 'پلو ساده'],
}

export function matchesCalculatorFood(food: { slug: string; nameFa: string }, query: string) {
  const needle = normalizeSearch(query)
  return [food.nameFa, ...(aliases[food.slug] ?? [])].some(name => normalizeSearch(name).includes(needle))
}
