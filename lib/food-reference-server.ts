// Build-time access only. Import exclusively from getStaticPaths/getStaticProps.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import categories from '../data/food-categories.json'
import persianNames from '../data/food-reference-names-fa.json'
import { type ReferenceFood } from './food-reference'
import { referenceFoodSlug, referenceFoodPath, FOOD_CATEGORY_PAGE_SIZE, isIndexableFoodCategory } from './food-reference-routes.mjs'

const persianNameMap = persianNames as Record<string, string>
const isCuratedPersianFood = (food: Pick<ReferenceFood, 'id'>) => Boolean(persianNameMap[String(food.id)])

export const referenceFoods: ReferenceFood[] = JSON.parse(readFileSync(join(process.cwd(), 'public/data/usda-foods.json'), 'utf8')).foods
const bySlug = new Map(referenceFoods.map(food => [referenceFoodSlug(food), food]))
export const curatedReferenceFoods: ReferenceFood[] = referenceFoods.filter(food => isCuratedPersianFood(food) && referenceFoodPath(food).includes('/reference/'))
export const referenceCategories = categories.map(category => ({
  ...category,
  count: referenceFoods.filter(food => food.category === category.name).length,
  curatedCount: referenceFoods.filter(food => food.category === category.name && isCuratedPersianFood(food)).length,
  indexable: isIndexableFoodCategory(category.slug),
}))
const byCategory = new Map(referenceCategories.map(category => [
  category.slug,
  referenceFoods
    .filter(food => food.category === category.name)
    .sort((a, b) => Number(isCuratedPersianFood(b)) - Number(isCuratedPersianFood(a)) || a.name.localeCompare(b.name)),
]))
export function getReferenceFood(slug: string) { return bySlug.get(slug) }
export function getCategoryFoods(slug: string) { return byCategory.get(slug) || [] }
export function getCategoryPages() {
  return referenceCategories.flatMap(category => Array.from({ length: Math.ceil(category.count / FOOD_CATEGORY_PAGE_SIZE) }, (_,i) => ({ category, page: i+1 })))
}
export function relatedReferenceFoods(food: ReferenceFood) {
  const category = referenceCategories.find(c => c.name === food.category)!
  const foods = getCategoryFoods(category.slug)
  const root = food.name.split(',')[0].toLowerCase()
  const curated = foods.filter(f => f.id !== food.id && isCuratedPersianFood(f))
  const sameRoot = foods.filter(f => f.id !== food.id && !isCuratedPersianFood(f) && f.name.split(',')[0].toLowerCase() === root)
  const fallback = foods.filter(f => f.id !== food.id && !isCuratedPersianFood(f) && f.name.split(',')[0].toLowerCase() !== root)
  return [...curated.filter(f => f.name.split(',')[0].toLowerCase() === root), ...curated.filter(f => f.name.split(',')[0].toLowerCase() !== root), ...sameRoot, ...fallback].slice(0, 6)
}
