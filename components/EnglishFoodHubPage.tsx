import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ENGLISH_FOODS } from '../lib/english-foods'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

const CATEGORIES = ['All', ...Array.from(new Set(ENGLISH_FOODS.map((f) => f.category)))]

export default function EnglishFoodHubPage() {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ENGLISH_FOODS.filter((food) => {
      if (selectedCategory !== 'All' && food.category !== selectedCategory) return false
      if (!q) return true
      return (
        food.name.toLowerCase().includes(q) ||
        food.usdaName.toLowerCase().includes(q) ||
        food.category.toLowerCase().includes(q)
      )
    })
  }, [query, selectedCategory])

  const fullUrl = `${SITE_URL}/calories/`
  const title = 'Food Calorie Database & USDA Nutrition Facts (Per 100g & Serving) | Calkilo'
  const description =
    'Look up verified USDA FoodData Central calories, protein, carbs, fat, and fiber for 50 everyday foods with interactive gram, ounce, and serving calculators.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: fullUrl,
      inLanguage: 'en',
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: ENGLISH_FOODS.map((food, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: food.name,
          url: `${SITE_URL}/calories/${food.slug}/`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Food Calorie Database', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/calories/"
      heading="Food Calorie & Nutrition Facts Database"
      intro="Search 50 everyday foods backed by USDA FoodData Central (SR Legacy). Adjust grams, ounces, or household servings to estimate calories and macros accurately."
      kicker="USDA Reference Database"
      lang="en"
      hasLocalizedVersions={false}
      jsonLd={jsonLd}
      keywords={['food calorie database', 'calories per 100g', 'usda nutrition facts', 'food macros lookup']}
    >
      <section className="lp-static-card">
        <h2>Search everyday foods</h2>
        <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '14px' }}>
          <label>
            <span>Food name or keyword</span>
            <input
              type="search"
              placeholder="e.g. chicken breast, banana, white rice..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}
            />
          </label>
          <label>
            <span>Category</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="food-comparison-scroll" style={{ marginTop: '18px' }}>
          <table className="food-comparison">
            <thead>
              <tr>
                <th scope="col">Food</th>
                <th scope="col">Category</th>
                <th scope="col">100 g kcal</th>
                <th scope="col">Common Serving</th>
                <th scope="col">Protein (100 g)</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((food) => {
                const servingKcal = Math.round((food.calories * food.servingGrams) / 100)
                return (
                  <tr key={food.slug}>
                    <th scope="row">
                      <Link href={`/calories/${food.slug}/`} prefetch={false}>
                        {food.name}
                      </Link>
                    </th>
                    <td>{food.category}</td>
                    <td>{Math.round(food.calories)} kcal</td>
                    <td>
                      {food.servingLabel} ({food.servingGrams} g): <strong>{servingKcal} kcal</strong>
                    </td>
                    <td>{food.protein === null ? '—' : `${food.protein} g`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 ? <p style={{ marginTop: '12px' }}>No matching foods found. Try a broader term like rice, egg, or fruit.</p> : null}
      </section>

      <section className="lp-static-card">
        <h2>Combine with free calculators &amp; comparisons</h2>
        <div className="fa-guide-links">
          <Link href="/compare/">Compare Foods Side by Side →</Link>
          <Link href="/macro-calculator/">Daily Macro Calculator →</Link>
          <Link href="/protein-calculator/">Daily Protein Intake Calculator →</Link>
          <Link href="/calorie-calculator/">Daily Calorie &amp; TDEE Calculator →</Link>
          <Link href="/editorial-policy/">Data Sources &amp; Editorial Policy →</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
