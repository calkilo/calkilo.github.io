export interface EnglishFoodEntryData {
  slug: string
  id: string
  name: string
  usdaName: string
  category: string
  servingLabel: string
  servingGrams: number
  calories: number
  protein: number | null
  carbs: number | null
  fat: number | null
  fiber: number | null
  sugar: number | null
  saturatedFat: number | null
  sodium: number | null
  potassium: number | null
  calcium: number | null
  iron: number | null
  cholesterol: number | null
}

export declare const ENGLISH_FOODS: ReadonlyArray<EnglishFoodEntryData>
export declare const ENGLISH_FOOD_SLUGS: ReadonlyArray<string>
