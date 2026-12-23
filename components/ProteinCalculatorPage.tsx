import Link from 'next/link'
import { useMemo, useState } from 'react'
import { normalizePersianInput } from '../lib/food-calculator'
import { calculateDailyProtein, type ProteinGoalKey } from '../lib/nutrition-calculators'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface ProteinCalculatorPageProps {
  lang: 'en' | 'fa'
}

const ALTERNATE_LANGUAGES = [
  { lang: 'en', path: '/protein-calculator/' },
  { lang: 'fa', path: '/fa/protein-calculator/' },
] as const

const PROTEIN_FOOD_SOURCES = [
  { en: 'Grilled chicken breast (100g)', fa: 'سینه مرغ گریل‌شده (۱۰۰ گرم)', protein: 31, kcal: 165 },
  { en: 'Large whole egg (1 egg / ~50g)', fa: 'تخم‌مرغ آبپز (۱ عدد متوسط)', protein: 6.3, kcal: 78 },
  { en: 'Cooked lentils (1 cup / 198g)', fa: 'عدس پخته (۱ پیمانه / ۲۰۰ گرم)', protein: 18, kcal: 230 },
  { en: 'Plain Greek yogurt (170g)', fa: 'ماست یونانی ساده (۱۷۰ گرم)', protein: 17, kcal: 100 },
  { en: 'Canned tuna in water (100g)', fa: 'تن ماهی در آب (۱۰۰ گرم)', protein: 25, kcal: 116 },
  { en: 'Cottage cheese / low-fat paneer (100g)', fa: 'پنیر کاتیج کم‌چرب (۱۰۰ گرم)', protein: 11, kcal: 84 },
] as const

export default function ProteinCalculatorPage({ lang }: ProteinCalculatorPageProps) {
  const isFa = lang === 'fa'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', { maximumFractionDigits: 1 }), [isFa])
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg')
  const [weightInput, setWeightInput] = useState('72')
  const [goal, setGoal] = useState<ProteinGoalKey>('fat_loss')

  const weightKg = useMemo(() => {
    const num = Number(normalizePersianInput(weightInput).trim())
    if (!Number.isFinite(num) || num <= 0) return 72
    const converted = unit === 'lb' ? num * 0.453592 : num
    return Math.min(250, Math.max(30, converted))
  }, [unit, weightInput])

  const result = useMemo(() => calculateDailyProtein(weightKg, goal), [weightKg, goal])
  const fullUrl = `${SITE_URL}${isFa ? '/fa/protein-calculator/' : '/protein-calculator/'}`
  const title = isFa
    ? 'محاسبه پروتئین مورد نیاز روزانه بر اساس وزن و هدف | کالکیلو'
    : 'Daily Protein Intake Calculator for Fat Loss & Muscle Gain | Calkilo'
  const description = isFa
    ? 'میزان پروتئین مورد نیاز روزانه خود به گرم را بر اساس وزن بدن و هدف (کاهش وزن، عضله‌سازی، ورزش استقامتی یا سلامت عمومی) آنلاین محاسبه کنید.'
    : 'Calculate how many grams of protein you need per day based on body weight and goal—fat loss, muscle building, endurance training, or everyday health.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: isFa ? 'محاسبه‌گر پروتئین روزانه کالکیلو' : 'Calkilo Daily Protein Calculator',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Any',
      inLanguage: lang,
      isAccessibleForFree: true,
      url: fullUrl,
      description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: isFa ? 'IRR' : 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isFa ? 'خانه' : 'Home', item: `${SITE_URL}${isFa ? '/fa/' : '/'}` },
        { '@type': 'ListItem', position: 2, name: isFa ? 'ابزارهای تغذیه' : 'Nutrition Tools', item: `${SITE_URL}${isFa ? '/fa/tools/' : '/tools/'}` },
        { '@type': 'ListItem', position: 3, name: isFa ? 'محاسبه پروتئین' : 'Protein Calculator', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/protein-calculator/"
      heading={isFa ? 'محاسبه پروتئین مورد نیاز روزانه' : 'Daily Protein Intake Calculator'}
      intro={description}
      kicker={isFa ? 'ابزار رایگان پروتئین' : 'Free Protein Tool'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={ALTERNATE_LANGUAGES}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>{isFa ? 'وزن و هدف خود را انتخاب کنید' : 'Choose your weight and goal'}</h2>
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '16px' }}>
          <label>
            <span>{isFa ? 'واحد وزن' : 'Weight unit'}</span>
            <select value={unit} onChange={(e) => setUnit(e.target.value as 'kg' | 'lb')} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              <option value="kg">{isFa ? 'کیلوگرم (kg)' : 'Kilograms (kg)'}</option>
              <option value="lb">{isFa ? 'پوند (lb)' : 'Pounds (lb)'}</option>
            </select>
          </label>
          <label>
            <span>{isFa ? `وزن بدن (${unit === 'kg' ? 'کیلوگرم' : 'پوند'})` : `Body weight (${unit})`}</span>
            <input type="text" inputMode="decimal" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
          </label>
          <label>
            <span>{isFa ? 'هدف شما' : 'Primary goal'}</span>
            <select value={goal} onChange={(e) => setGoal(e.target.value as ProteinGoalKey)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              <option value="fat_loss">{isFa ? 'کاهش وزن و حفظ عضله (۱٫۶–۲٫۲ گرم/کیلو)' : 'Fat loss & muscle retention (1.6–2.2 g/kg)'}</option>
              <option value="muscle_gain">{isFa ? 'عضله‌سازی و بدنسازی (۱٫۶–۲٫۲ گرم/کیلو)' : 'Muscle gain / strength (1.6–2.2 g/kg)'}</option>
              <option value="endurance">{isFa ? 'ورزش‌های استقامتی (۱٫۲–۱٫۶ گرم/کیلو)' : 'Endurance training (1.2–1.6 g/kg)'}</option>
              <option value="general">{isFa ? 'تناسب اندام و سلامت عمومی (۱٫۰–۱٫۳ گرم/کیلو)' : 'Active general health (1.0–1.3 g/kg)'}</option>
              <option value="older_adult">{isFa ? 'حفظ توده عضلانی بالای ۵۵ سال (۱٫۲–۱٫۵ گرم/کیلو)' : 'Healthy aging 55+ (1.2–1.5 g/kg)'}</option>
              <option value="sedentary">{isFa ? 'حداقل پایه کم‌تحرک (۰٫۸–۱٫۰ گرم/کیلو)' : 'Sedentary baseline RDA (0.8–1.0 g/kg)'}</option>
            </select>
          </label>
        </div>
      </section>

      <section className="lp-static-card" aria-live="polite">
        <h2>{isFa ? 'پروتئین پیشنهادی روزانه شما' : 'Your Recommended Daily Protein'}</h2>
        <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: '14px' }}>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? 'هدف پیشنهادی روزانه' : 'Suggested Daily Target'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.85rem', fontWeight: 800 }}>{fmt.format(result.recommendedGrams)} <small>{isFa ? 'گرم' : 'g/day'}</small></p>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{isFa ? `محدوده مناسب: ${fmt.format(result.minGrams)} تا ${fmt.format(result.maxGrams)} گرم` : `Effective range: ${fmt.format(result.minGrams)}–${fmt.format(result.maxGrams)} g`}</p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#eef7ff', border: '1px solid #cce2f8' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? 'تقسیم در ۳ وعده' : 'Split Across 3 Meals'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>~{fmt.format(result.perMeal3)} <small>{isFa ? 'گرم/وعده' : 'g/meal'}</small></p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#fff8ec', border: '1px solid #f7dfb5' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? 'تقسیم در ۴ وعده' : 'Split Across 4 Meals'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>~{fmt.format(result.perMeal4)} <small>{isFa ? 'گرم/وعده' : 'g/meal'}</small></p>
          </article>
        </div>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? 'منابع رایج پروتئین (مقایسه تقریبی)' : 'Common High-Protein Foods (Approximate Reference)'}</h2>
        <div className="food-comparison-scroll">
          <table className="food-comparison">
            <thead>
              <tr>
                <th scope="col">{isFa ? 'ماده غذایی' : 'Food'}</th>
                <th scope="col">{isFa ? 'پروتئین (گرم)' : 'Protein (g)'}</th>
                <th scope="col">{isFa ? 'کالری' : 'Calories'}</th>
              </tr>
            </thead>
            <tbody>
              {PROTEIN_FOOD_SOURCES.map((row) => (
                <tr key={row.en}>
                  <th scope="row">{isFa ? row.fa : row.en}</th>
                  <td>{fmt.format(row.protein)}</td>
                  <td>{fmt.format(row.kcal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fa-guide-links" style={{ marginTop: '16px' }}>
          <Link href={isFa ? '/fa/macro-calculator/' : '/macro-calculator/'}>{isFa ? 'محاسبه کامل ماکروها ←' : 'Full Macro Calculator →'}</Link>
          <Link href={isFa ? '/fa/calorie-calculator/' : '/calorie-calculator/'}>{isFa ? 'محاسبه کالری روزانه ←' : 'Daily Calorie Calculator →'}</Link>
          <Link href={isFa ? '/fa/compare/' : '/compare/'}>{isFa ? 'مقایسه پروتئین و کالری غذاها ←' : 'Compare Foods Side by Side →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
