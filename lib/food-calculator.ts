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
  'ghormeh-sabzi': ['قرمه سبزی', 'قورمه سبزی'],
  fesenjan: ['فسنجون'],
  'kabab-tabei': ['کباب تابه ای'],
}

export function matchesCalculatorFood(food: { slug: string; nameFa: string }, query: string) {
  const needle = normalizeSearch(query)
  return [food.nameFa, ...(aliases[food.slug] ?? [])].some(name => normalizeSearch(name).includes(needle))
}
