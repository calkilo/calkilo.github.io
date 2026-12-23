import Link from 'next/link'
import { useMemo, useState } from 'react'
import { FOOD_COMPARISONS, type FoodComparisonEntry } from '../lib/food-comparisons'
import { normalizePersianInput } from '../lib/food-calculator'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface FoodComparisonPageProps {
  comparison: FoodComparisonEntry
  lang: 'en' | 'fa'
}

export default function FoodComparisonPage({ comparison, lang }: FoodComparisonPageProps) {
  const isFa = lang === 'fa'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', { maximumFractionDigits: 1 }), [isFa])
  const [gramsInput, setGramsInput] = useState('100')

  const grams = useMemo(() => {
    const n = Number(normalizePersianInput(gramsInput).trim())
    return Number.isFinite(n) && n >= 1 && n <= 2000 ? n : 100
  }, [gramsInput])

  const scale = (value: number | null) => (value === null ? null : Math.round((value * grams) / 10) / 10)
  const { foodA, foodB } = comparison
  const nameA = isFa ? foodA.nameFa : foodA.nameEn
  const nameB = isFa ? foodB.nameFa : foodB.nameEn
  const path = `/compare/${comparison.slug}/`
  const fullUrl = `${SITE_URL}${isFa ? `/fa${path}` : path}`

  const title = isFa
    ? `مقایسه کالری ${nameA} و ${nameB} (در ۱۰۰ گرم و وعده) | کالکیلو`
    : `${nameA} vs ${nameB}: Calories, Protein & Macros Compared | Calkilo`
  const description = isFa ? comparison.summaryFa : comparison.summaryEn
  const heading = isFa ? `مقایسه ${nameA} در برابر ${nameB}` : `${nameA} vs ${nameB}: Nutrition Comparison`

  const rows: Array<{ label: string; a: number | null; b: number | null; unit: string }> = [
    { label: isFa ? 'کالری' : 'Calories', a: scale(foodA.calories), b: scale(foodB.calories), unit: isFa ? 'کالری' : 'kcal' },
    { label: isFa ? 'پروتئین' : 'Protein', a: scale(foodA.protein), b: scale(foodB.protein), unit: isFa ? 'گرم' : 'g' },
    { label: isFa ? 'کربوهیدرات' : 'Carbs', a: scale(foodA.carbs), b: scale(foodB.carbs), unit: isFa ? 'گرم' : 'g' },
    { label: isFa ? 'چربی' : 'Fat', a: scale(foodA.fat), b: scale(foodB.fat), unit: isFa ? 'گرم' : 'g' },
    { label: isFa ? 'فیبر' : 'Fiber', a: scale(foodA.fiber), b: scale(foodB.fiber), unit: isFa ? 'گرم' : 'g' },
  ]

  const lowerCalName = foodA.calories <= foodB.calories ? nameA : nameB
  const calDiff = Math.abs(Math.round(((foodA.calories - foodB.calories) * grams) / 100))
  const related = FOOD_COMPARISONS.filter((item) => item.slug !== comparison.slug).slice(0, 6)

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: fullUrl,
      inLanguage: lang,
      isPartOf: { '@type': 'WebSite', name: 'Calkilo', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isFa ? 'خانه' : 'Home', item: `${SITE_URL}${isFa ? '/fa/' : '/'}` },
        { '@type': 'ListItem', position: 2, name: isFa ? 'مقایسه غذاها' : 'Food Comparisons', item: `${SITE_URL}${isFa ? '/fa/compare/' : '/compare/'}` },
        { '@type': 'ListItem', position: 3, name: `${nameA} vs ${nameB}`, item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path={path}
      heading={heading}
      intro={description}
      kicker={isFa ? 'مقایسه ارزش غذایی' : 'Nutrition Comparison'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={[
        { lang: 'en', path },
        { lang: 'fa', path: `/fa${path}` },
      ]}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>{isFa ? 'انتخاب وزن وعده برای مقایسه' : 'Adjust portion weight'}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>{isFa ? 'وزن (گرم):' : 'Weight (g):'}</span>
            <input
              type="text"
              inputMode="numeric"
              value={gramsInput}
              onChange={(e) => setGramsInput(e.target.value)}
              style={{ width: '110px', padding: '10px 12px', borderRadius: '10px', border: '1px solid #d4dfd7' }}
            />
          </label>
          {[50, 100, 150, 200].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setGramsInput(String(preset))}
              className={grams === preset ? 'lp-btn lp-btn--solid' : 'lp-btn'}
              aria-pressed={grams === preset}
              style={{ padding: '8px 14px', fontSize: '0.9rem' }}
            >
              {fmt.format(preset)} {isFa ? 'گرم' : 'g'}
            </button>
          ))}
        </div>

        <div className="food-comparison-scroll" style={{ marginTop: '18px' }}>
          <table className="food-comparison">
            <thead>
              <tr>
                <th scope="col">{isFa ? `ماده مغذی (در ${fmt.format(grams)} گرم)` : `Nutrient (per ${fmt.format(grams)} g)`}</th>
                <th scope="col">{nameA}</th>
                <th scope="col">{nameB}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.a === null ? (isFa ? 'وابسته به دستور' : 'Varies by recipe') : `${fmt.format(row.a)} ${row.unit}`}</td>
                  <td>{row.b === null ? (isFa ? 'وابسته به دستور' : 'Varies by recipe') : `${fmt.format(row.b)} ${row.unit}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ marginTop: '14px' }}>
          {isFa
            ? `در وزن ${fmt.format(grams)} گرم، «${lowerCalName}» حدود ${fmt.format(calDiff)} کیلوکالری انرژی کمتری دارد.`
            : `At ${fmt.format(grams)} g, ${lowerCalName} has approximately ${fmt.format(calDiff)} fewer calories.`}
        </p>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? 'منابع داده و نکات مهم' : 'Data sources & practical notes'}</h2>
        <p>
          {comparison.sourceType === 'usda'
            ? isFa
              ? 'اعداد این مقایسه از پایگاه داده USDA FoodData Central (SR Legacy) استخراج شده‌اند و برای بخش خوراکی استاندارد نمونه مرجع هستند.'
              : 'Nutrition figures are sourced directly from USDA FoodData Central (SR Legacy) for standard 100 g edible portions.'
            : isFa
              ? 'اعداد این مقایسه تخمین آشپزی برای دستور رایج خانگی هستند؛ میزان روغن، نوع گوشت و آب غذا می‌تواند کالری واقعی را تغییر دهد.'
              : 'These figures are culinary estimates for typical home-style recipes; added cooking oils, meat fat percentage, and portion water content can materially change actual calories.'}
        </p>
        <ul>
          {foodA.sourceUrl ? (
            <li>
              <a href={foodA.sourceUrl} target="_blank" rel="noreferrer">{nameA} — USDA FDC #{foodA.id}</a>
            </li>
          ) : null}
          {foodB.sourceUrl ? (
            <li>
              <a href={foodB.sourceUrl} target="_blank" rel="noreferrer">{nameB} — USDA FDC #{foodB.id}</a>
            </li>
          ) : null}
        </ul>
        {isFa && (foodA.faPagePath || foodB.faPagePath) ? (
          <div className="fa-guide-links">
            {foodA.faPagePath ? <Link href={foodA.faPagePath}>صفحه کامل کالری {nameA} ←</Link> : null}
            {foodB.faPagePath ? <Link href={foodB.faPagePath}>صفحه کامل کالری {nameB} ←</Link> : null}
          </div>
        ) : null}
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? 'مقایسه‌های مشابه و ابزارهای رایگان' : 'More Food Comparisons & Free Calculators'}</h2>
        <div className="fa-guide-links">
          {related.map((item) => (
            <Link key={item.slug} href={`${isFa ? '/fa' : ''}/compare/${item.slug}/`}>
              {isFa ? `${item.foodA.nameFa} در برابر ${item.foodB.nameFa} ←` : `${item.foodA.nameEn} vs ${item.foodB.nameEn} →`}
            </Link>
          ))}
          <Link href={isFa ? '/fa/tools/' : '/tools/'}>{isFa ? 'همه ابزارهای محاسبه کالری و ماکرو ←' : 'Explore All Free Nutrition Calculators →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
