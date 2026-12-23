export interface ComparisonFoodItemData {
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

export interface FoodComparisonEntryData {
  slug: string
  sourceType: 'usda' | 'recipe_estimate'
  foodA: ComparisonFoodItemData
  foodB: ComparisonFoodItemData
  summaryEn: string
  summaryFa: string
}

export declare const FOOD_COMPARISONS: ReadonlyArray<FoodComparisonEntryData>
export declare const FOOD_COMPARISON_SLUGS: ReadonlyArray<string>
