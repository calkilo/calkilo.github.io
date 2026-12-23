import Link from 'next/link'
import { useMemo, useState } from 'react'
import { normalizePersianInput } from '../lib/food-calculator'
import { ACTIVITY_MET_CATALOG, calculateCaloriesBurned } from '../lib/nutrition-calculators'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface CaloriesBurnedCalculatorPageProps {
  lang: 'en' | 'fa'
}

const ALTERNATE_LANGUAGES = [
  { lang: 'en', path: '/calories-burned-calculator/' },
  { lang: 'fa', path: '/fa/calories-burned-calculator/' },
] as const

export default function CaloriesBurnedCalculatorPage({ lang }: CaloriesBurnedCalculatorPageProps) {
  const isFa = lang === 'fa'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US'), [isFa])
  const [activityId, setActivityId] = useState('walking_brisk')
  const [weightInput, setWeightInput] = useState('72')
  const [minutesInput, setMinutesInput] = useState('45')

  const weightKg = useMemo(() => {
    const n = Number(normalizePersianInput(weightInput).trim())
    return Number.isFinite(n) && n >= 25 && n <= 250 ? n : 72
  }, [weightInput])

  const durationMinutes = useMemo(() => {
    const n = Number(normalizePersianInput(minutesInput).trim())
    return Number.isFinite(n) && n >= 1 && n <= 600 ? n : 45
  }, [minutesInput])

  const selected = ACTIVITY_MET_CATALOG.find((item) => item.id === activityId) ?? ACTIVITY_MET_CATALOG[1]
  const burned = calculateCaloriesBurned(weightKg, durationMinutes, selected.met)
  const burnedPerHour = calculateCaloriesBurned(weightKg, 60, selected.met)
  const fullUrl = `${SITE_URL}${isFa ? '/fa/calories-burned-calculator/' : '/calories-burned-calculator/'}`

  const title = isFa
    ? 'محاسبه کالری‌سوزی ورزش و پیاده‌روی آنلاین (MET) | کالکیلو'
    : 'Calories Burned Calculator for Walking, Running & Workouts | Calkilo'
  const description = isFa
    ? 'تخمین کالری سوزانده‌شده در پیاده‌روی، دویدن، بدنسازی، شنا، دوچرخه‌سواری و یوگا بر اساس وزن و مدت تمرین با فرمول استاندارد MET.'
    : 'Estimate calories burned during walking, running, cycling, swimming, HIIT, weight training, and yoga using body weight, workout duration, and MET values.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: isFa ? 'محاسبه‌گر کالری‌سوزی ورزش کالکیلو' : 'Calkilo Calories Burned Calculator',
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
        { '@type': 'ListItem', position: 3, name: isFa ? 'کالری‌سوزی ورزش' : 'Calories Burned Calculator', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/calories-burned-calculator/"
      heading={isFa ? 'محاسبه‌گر آنلاین کالری‌سوزی ورزش و پیاده‌روی' : 'Calories Burned Calculator'}
      intro={description}
      kicker={isFa ? 'ابزار رایگان ورزش' : 'Free Activity Tool'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={ALTERNATE_LANGUAGES}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>{isFa ? 'فعالیت، وزن و مدت زمان را وارد کنید' : 'Select activity, body weight, and duration'}</h2>
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '16px' }}>
          <label>
            <span>{isFa ? 'نوع فعالیت یا ورزش' : 'Exercise or activity'}</span>
            <select value={activityId} onChange={(e) => setActivityId(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              {ACTIVITY_MET_CATALOG.map((item) => (
                <option key={item.id} value={item.id}>{isFa ? item.labelFa : item.labelEn}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{isFa ? 'وزن بدن (کیلوگرم)' : 'Body weight (kg)'}</span>
            <input type="text" inputMode="decimal" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
          </label>
          <label>
            <span>{isFa ? 'مدت زمان (دقیقه)' : 'Duration (minutes)'}</span>
            <input type="text" inputMode="numeric" value={minutesInput} onChange={(e) => setMinutesInput(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
          </label>
        </div>
      </section>

      <section className="lp-static-card" aria-live="polite">
        <h2>{isFa ? 'تخمین کالری سوزانده‌شده' : 'Estimated Calories Burned'}</h2>
        <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', marginTop: '14px' }}>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? `در ${fmt.format(durationMinutes)} دقیقه` : `In ${fmt.format(durationMinutes)} minutes`}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.85rem', fontWeight: 800 }}>{fmt.format(burned)} <small>{isFa ? 'کالری' : 'kcal'}</small></p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#eef7ff', border: '1px solid #cce2f8' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? 'نرخ ساعتی (۶۰ دقیقه)' : 'Hourly rate (60 min)'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>{fmt.format(burnedPerHour)} <small>{isFa ? 'کالری/ساعت' : 'kcal/hr'}</small></p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#fff8ec', border: '1px solid #f7dfb5' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? 'ضریب شدت (MET)' : 'Intensity factor (MET)'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.65rem', fontWeight: 800 }}>{selected.met}</p>
          </article>
        </div>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? `مقایسه کالری‌سوزی در ۳۰ دقیقه برای وزن ${fmt.format(weightKg)} کیلوگرم` : `30-Minute Burn Comparison at ${fmt.format(weightKg)} kg`}</h2>
        <div className="food-comparison-scroll">
          <table className="food-comparison">
            <thead>
              <tr>
                <th scope="col">{isFa ? 'فعالیت' : 'Activity'}</th>
                <th scope="col">MET</th>
                <th scope="col">{isFa ? 'کالری در ۳۰ دقیقه' : '30 min (kcal)'}</th>
                <th scope="col">{isFa ? 'کالری در ۶۰ دقیقه' : '60 min (kcal)'}</th>
              </tr>
            </thead>
            <tbody>
              {ACTIVITY_MET_CATALOG.map((item) => (
                <tr key={item.id}>
                  <th scope="row">{isFa ? item.labelFa : item.labelEn}</th>
                  <td>{item.met}</td>
                  <td>{fmt.format(calculateCaloriesBurned(weightKg, 30, item.met))}</td>
                  <td>{fmt.format(calculateCaloriesBurned(weightKg, 60, item.met))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fa-guide-links" style={{ marginTop: '16px' }}>
          <Link href={isFa ? '/fa/calorie-calculator/' : '/calorie-calculator/'}>{isFa ? 'محاسبه کالری مورد نیاز روزانه ←' : 'Daily Calorie Calculator →'}</Link>
          <Link href={isFa ? '/fa/macro-calculator/' : '/macro-calculator/'}>{isFa ? 'محاسبه ماکروهای روزانه ←' : 'Macro Calculator →'}</Link>
          <Link href={isFa ? '/fa/bmi-calculator/' : '/bmi-calculator/'}>{isFa ? 'محاسبه آنلاین BMI ←' : 'BMI Calculator →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
