import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { referenceFoodPath, foodCategoryPath, isIndexableFoodCategory } from '../lib/food-reference-routes.mjs'

const foods = JSON.parse(readFileSync(new URL('../public/data/usda-foods.json', import.meta.url), 'utf8')).foods
const categories = JSON.parse(readFileSync(new URL('../data/food-categories.json', import.meta.url), 'utf8'))
const persianNames = JSON.parse(readFileSync(new URL('../data/food-reference-names-fa.json', import.meta.url), 'utf8'))
const categorySlugByName = new Map(categories.map(category => [category.name, category.slug]))

// Only submit curated Persian-localized reference pages and primary Persian-relevant category hubs
// to avoid scaled untranslated English boilerplate index bloat inside /fa/.
export const FOOD_SEO_PATHS = [
  ...foods
    .filter(food => {
      const slug = categorySlugByName.get(food.category)
      return Boolean(persianNames[String(food.id)]) && Boolean(slug && isIndexableFoodCategory(slug)) && referenceFoodPath(food).includes('/reference/')
    })
    .map(referenceFoodPath),
  ...categories
    .filter(category => isIndexableFoodCategory(category.slug))
    .map(category => foodCategoryPath(category.slug, 1)),
]

if (new Set(FOOD_SEO_PATHS).size !== FOOD_SEO_PATHS.length) throw new Error('Duplicate food SEO paths')
if (foods.some(food => !categorySlugByName.has(food.category))) throw new Error('A food is missing its crawlable category')

export async function writeFoodSitemap(siteUrl) {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...FOOD_SEO_PATHS.map(path => `  <url><loc>${`${siteUrl}${path}`.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
  await writeFile(new URL('../public/food-sitemap.xml', import.meta.url), xml, 'utf8')
}
