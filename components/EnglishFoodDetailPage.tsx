import Link from 'next/link'
import { useMemo, useState } from 'react'
import { FOOD_COMPARISONS } from '../lib/food-comparisons'
import { getRelatedEnglishFoods, type EnglishFoodEntry } from '../lib/english-foods'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface EnglishFoodDetailPageProps {
  food: EnglishFoodEntry
}

const NUTRIENT_ROWS: ReadonlyArray<{
  key: keyof EnglishFoodEntry
  label: string
  unit: string
}> = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbohydrates', unit: 'g' },
  { key: 'fat', label: 'Total Fat', unit: 'g' },
  { key: 'saturatedFat', label: 'Saturated Fat', unit: 'g' },
  { key: 'fiber', label: 'Dietary Fiber', unit: 'g' },
  { key: 'sugar', label: 'Total Sugars', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
  { key: 'potassium', label: 'Potassium', unit: 'mg' },
  { key: 'calcium', label: 'Calcium', unit: 'mg' },
  { key: 'iron', label: 'Iron', unit: 'mg' },
  { key: 'cholesterol', label: 'Cholesterol', unit: 'mg' },
]

export default function EnglishFoodDetailPage({ food }: EnglishFoodDetailPageProps) {
  const [gramsInput, setGramsInput] = useState(String(food.servingGrams))

  const grams = useMemo(() => {
    const n = Number(gramsInput.trim())
    return Number.isFinite(n) && n >= 1 && n <= 3000 ? n : food.servingGrams
  }, [gramsInput, food.servingGrams])

  const scale = (value: number | null) => (value === null ? null : Math.round((value * grams) / 10) / 10)
  const servingCalories = Math.round((food.calories * food.servingGrams) / 100)
  const currentCalories = Math.round((food.calories * grams) / 100)
  const currentProtein = scale(food.protein)
  const currentCarbs = scale(food.carbs)
  const currentFat = scale(food.fat)

  const macroKcalTotal = (currentProtein ?? 0) * 4 + (currentCarbs ?? 0) * 4 + (currentFat ?? 0) * 9
  const proteinPct = macroKcalTotal > 0 ? Math.round(((currentProtein ?? 0) * 4 * 100) / macroKcalTotal) : 0
  const carbsPct = macroKcalTotal > 0 ? Math.round(((currentCarbs ?? 0) * 4 * 100) / macroKcalTotal) : 0
  const fatPct = macroKcalTotal > 0 ? Math.max(0, 100 - proteinPct - carbsPct) : 0

  const path = `/calories/${food.slug}/`
  const fullUrl = `${SITE_URL}${path}`
  const sourceUrl = `https://fdc.nal.usda.gov/food-details/${food.id}/nutrients`
  const title = `Calories in ${food.name}: ${Math.round(food.calories)} kcal per 100g & ${servingCalories} kcal per Serving | Calkilo`
  const description = `${food.name} has ${Math.round(food.calories)} calories per 100 g (${servingCalories} kcal per ${food.servingLabel}), with ${food.protein ?? 0} g protein, ${food.carbs ?? 0} g carbs, and ${food.fat ?? 0} g fat. Interactive USDA nutrition calculator.`

  const relatedFoods = getRelatedEnglishFoods(food, 6)
  const relatedComparisons = FOOD_COMPARISONS.filter((c) => c.foodA.id === food.id || c.foodB.id === food.id)
  const presets = Array.from(
    new Map([
      [food.servingGrams, `${food.servingLabel} (${food.servingGrams} g)`],
      [100, '100 g'],
      [28, '1 oz (28 g)'],
      [200, '200 g'],
    ]).entries(),
  )

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      '@id': `${fullUrl}#nutrition`,
      name: `${food.name} Nutrition Facts — USDA FDC ${food.id}`,
      description,
      url: fullUrl,
      inLanguage: 'en',
      isBasedOn: sourceUrl,
      identifier: `USDA FDC ${food.id}`,
      creator: { '@type': 'Organization', name: 'USDA FoodData Central', url: 'https://fdc.nal.usda.gov/' },
      license: 'https://creativecommons.org/publicdomain/zero/1.0/',
      measurementTechnique: 'USDA SR Legacy; values reported per 100 g edible portion',
      variableMeasured: NUTRIENT_ROWS.filter(({ key }) => typeof food[key] === 'number').map(({ key, label, unit }) => ({
        '@type': 'PropertyValue',
        name: label,
        value: food[key],
        unitText: unit,
        description: 'per 100 g',
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: fullUrl,
      inLanguage: 'en',
      mainEntity: { '@id': `${fullUrl}#nutrition` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Food Calorie Database', item: `${SITE_URL}/calories/` },
        { '@type': 'ListItem', position: 3, name: food.name, item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path={path}
      heading={`Calories & Nutrition Facts in ${food.name}`}
      intro={description}
      kicker={food.category}
      lang="en"
      hasLocalizedVersions={false}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>Interactive Portion &amp; Calorie Calculator</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginTop: '14px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>Portion weight (g):</span>
            <input
              type="text"
              inputMode="decimal"
              value={gramsInput}
              onChange={(e) => setGramsInput(e.target.value)}
              style={{ width: '110px', padding: '10px 12px', borderRadius: '10px', border: '1px solid #d4dfd7' }}
            />
          </label>
          {presets.map(([presetGrams, label]) => (
            <button
              key={presetGrams}
              type="button"
              onClick={() => setGramsInput(String(presetGrams))}
              className={grams === presetGrams ? 'lp-btn lp-btn--solid' : 'lp-btn'}
              aria-pressed={grams === presetGrams}
              style={{ padding: '8px 14px', fontSize: '0.9rem' }}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', marginTop: '18px' }}>
          <article style={{ padding: '14px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>Calories ({grams} g)</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>{currentCalories} <small>kcal</small></p>
          </article>
          <article style={{ padding: '14px', borderRadius: '14px', background: '#eef7ff', border: '1px solid #cce2f8' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>Protein ({proteinPct}%)</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>{currentProtein ?? 0} <small>g</small></p>
          </article>
          <article style={{ padding: '14px', borderRadius: '14px', background: '#fff8ec', border: '1px solid #f7dfb5' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>Carbs ({carbsPct}%)</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>{currentCarbs ?? 0} <small>g</small></p>
          </article>
          <article style={{ padding: '14px', borderRadius: '14px', background: '#fdf2f4', border: '1px solid #f4cfd7' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>Fat ({fatPct}%)</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>{currentFat ?? 0} <small>g</small></p>
          </article>
        </div>

        {macroKcalTotal > 0 ? (
          <div aria-hidden="true" style={{ display: 'flex', height: '12px', borderRadius: '999px', overflow: 'hidden', marginTop: '16px' }}>
            <div style={{ width: `${proteinPct}%`, background: '#2563eb' }} />
            <div style={{ width: `${carbsPct}%`, background: '#f59e0b' }} />
            <div style={{ width: `${fatPct}%`, background: '#e11d48' }} />
          </div>
        ) : null}
      </section>

      <section className="lp-static-card">
        <h2>Complete Nutrition Facts ({grams} g vs 100 g)</h2>
        <div className="food-comparison-scroll" style={{ marginTop: '14px' }}>
          <table className="food-comparison">
            <thead>
              <tr>
                <th scope="col">Nutrient</th>
                <th scope="col">Selected ({grams} g)</th>
                <th scope="col">Per 100 g</th>
              </tr>
            </thead>
            <tbody>
              {NUTRIENT_ROWS.map(({ key, label, unit }) => {
                const base = food[key]
                const numericBase = typeof base === 'number' ? base : null
                const scaled = scale(numericBase)
                return (
                  <tr key={String(key)}>
                    <th scope="row">{label}</th>
                    <td>{scaled === null ? 'Not reported' : `${scaled} ${unit}`}</td>
                    <td>{numericBase === null ? 'Not reported' : `${numericBase} ${unit}`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: '14px', fontSize: '0.92rem', opacity: 0.85 }}>
          Reference sample: <strong>{food.usdaName}</strong> · Source:{' '}
          <a href={sourceUrl} target="_blank" rel="noreferrer">
            USDA FoodData Central (SR Legacy, FDC #{food.id})
          </a>
          . <Link href="/editorial-policy/">Read our nutrition methodology →</Link>
        </p>
      </section>

      {relatedComparisons.length > 0 ? (
        <section className="lp-static-card">
          <h2>Compare {food.name} with Similar Foods</h2>
          <div className="fa-guide-links">
            {relatedComparisons.map((item) => (
              <Link key={item.slug} href={`/compare/${item.slug}/`}>
                {item.foodA.nameEn} vs {item.foodB.nameEn} →
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="lp-static-card">
        <h2>Related Foods &amp; Free Calculators</h2>
        <div className="fa-guide-links">
          {relatedFoods.map((item) => (
            <Link key={item.slug} href={`/calories/${item.slug}/`}>
              Calories in {item.name} ({Math.round(item.calories)} kcal/100g) →
            </Link>
          ))}
          <Link href="/calories/">Browse all 50 everyday foods →</Link>
          <Link href="/macro-calculator/">Calculate daily macro targets →</Link>
          <Link href="/#download">Log meals from photos in the Calkilo app →</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
