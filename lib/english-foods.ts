import { ENGLISH_FOODS as RAW_FOODS, type EnglishFoodEntryData } from './english-foods-data.mjs'

export type EnglishFoodEntry = EnglishFoodEntryData

export const ENGLISH_FOODS: ReadonlyArray<EnglishFoodEntry> = RAW_FOODS

export function getEnglishFoodBySlug(slug: string): EnglishFoodEntry | null {
  return ENGLISH_FOODS.find((item) => item.slug === slug) ?? null
}

export function getRelatedEnglishFoods(food: EnglishFoodEntry, limit = 6): ReadonlyArray<EnglishFoodEntry> {
  const sameCategory = ENGLISH_FOODS.filter((item) => item.slug !== food.slug && item.category === food.category)
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit)
  const others = ENGLISH_FOODS.filter((item) => item.slug !== food.slug && item.category !== food.category)
  return [...sameCategory, ...others].slice(0, limit)
}
