import { FOOD_COMPARISONS as RAW_COMPARISONS } from './food-comparisons-data.mjs'

export interface ComparisonFoodItem {
  id: string
  nameEn: string
  nameFa: string
  calories: number
  protein: number | null
  carbs: number | null
  fat: number | null
  fiber: number | null
  sourceUrl?: string
  faPagePath?: string
}

export interface FoodComparisonEntry {
  slug: string
  sourceType: 'usda' | 'recipe_estimate'
  foodA: ComparisonFoodItem
  foodB: ComparisonFoodItem
  summaryEn: string
  summaryFa: string
}

export const FOOD_COMPARISONS: ReadonlyArray<FoodComparisonEntry> = RAW_COMPARISONS as ReadonlyArray<FoodComparisonEntry>

export function getFoodComparisonBySlug(slug: string): FoodComparisonEntry | null {
  return FOOD_COMPARISONS.find((entry) => entry.slug === slug) ?? null
}
