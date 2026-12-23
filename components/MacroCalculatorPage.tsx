import Link from 'next/link'
import { useMemo, useState } from 'react'
import { normalizePersianInput } from '../lib/food-calculator'
import {
  calculateMacros,
  type ActivityLevelKey,
  type CalculatorSex,
  type MacroDietKey,
  type MacroGoalKey,
} from '../lib/nutrition-calculators'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface MacroCalculatorPageProps {
  lang: 'en' | 'fa'
}

const ALTERNATE_LANGUAGES = [
  { lang: 'en', path: '/macro-calculator/' },
  { lang: 'fa', path: '/fa/macro-calculator/' },
] as const

function parseNumeric(raw: string, fallback: number, min: number, max: number): number {
  const num = Number(normalizePersianInput(raw).trim())
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

export default function MacroCalculatorPage({ lang }: MacroCalculatorPageProps) {
  const isFa = lang === 'fa'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US'), [isFa])
  const [sex, setSex] = useState<CalculatorSex>('female')
  const [age, setAge] = useState('30')
  const [height, setHeight] = useState('168')
  const [weight, setWeight] = useState('70')
  const [activity, setActivity] = useState<ActivityLevelKey>('moderate')
  const [goal, setGoal] = useState<MacroGoalKey>('lose')
  const [diet, setDiet] = useState<MacroDietKey>('high_protein')
  const [copied, setCopied] = useState(false)

  const result = useMemo(
    () =>
      calculateMacros({
        sex,
        age: parseNumeric(age, 30, 18, 95),
        heightCm: parseNumeric(height, 168, 120, 240),
        weightKg: parseNumeric(weight, 70, 35, 250),
        activity,
        goal,
        diet,
      }),
    [sex, age, height, weight, activity, goal, diet],
  )

  const pagePath = '/macro-calculator/'
  const fullUrl = `${SITE_URL}${isFa ? '/fa/macro-calculator/' : '/macro-calculator/'}`
  const title = isFa
    ? 'محاسبه ماکروها آنلاین (پروتئین، کربوهیدرات و چربی) رایگان | کالکیلو'
    : 'Free Macro Calculator for Fat Loss, Maintenance & Muscle Gain | Calkilo'
  const description = isFa
    ? 'نیاز روزانه پروتئین، کربوهیدرات و چربی خود را بر اساس سن، وزن، قد، فعالیت و هدف (کاهش وزن، تثبیت یا عضله‌سازی) آنلاین و رایگان محاسبه کنید.'
    : 'Calculate your daily protein, carbs, and fat targets in grams for weight loss, maintenance, or muscle gain using Mifflin-St Jeor TDEE and flexible macro splits.'
  const heading = isFa
    ? 'محاسبه‌گر آنلاین ماکروها (پروتئین، کربوهیدرات و چربی)'
    : 'Daily Macro Calculator (Protein, Carbs & Fat)'
  const intro = isFa
    ? 'بر اساس فرمول Mifflin-St Jeor و هدف تغذیه‌ای شما، میزان کالری هدف و سهم دقیق هر درشت‌مغذی به گرم را در چند ثانیه محاسبه کنید.'
    : 'Estimate your daily calorie target and exact gram breakdown for protein, carbohydrates, and fats tailored to your body, activity, and diet style.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: isFa ? 'محاسبه‌گر آنلاین ماکرو کالکیلو' : 'Calkilo Free Macro Calculator',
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
        { '@type': 'ListItem', position: 3, name: isFa ? 'محاسبه ماکرو' : 'Macro Calculator', item: fullUrl },
      ],
    },
  ]

  const copySummary = async () => {
    const summaryText = isFa
      ? `هدف روزانه من در کالکیلو: ${fmt.format(result.targetCalories)} کالری | پروتئین: ${fmt.format(result.proteinGrams)} گرم | کربوهیدرات: ${fmt.format(result.carbsGrams)} گرم | چربی: ${fmt.format(result.fatGrams)} گرم (${fullUrl})`
      : `My Calkilo Daily Macros: ${fmt.format(result.targetCalories)} kcal | Protein: ${fmt.format(result.proteinGrams)}g | Carbs: ${fmt.format(result.carbsGrams)}g | Fat: ${fmt.format(result.fatGrams)}g (${fullUrl})`
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path={pagePath}
      heading={heading}
      intro={intro}
      kicker={isFa ? 'ابزار رایگان ماکرو' : 'Free Macro Tool'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={ALTERNATE_LANGUAGES}
      jsonLd={jsonLd}
      keywords={
        isFa
          ? ['محاسبه ماکرو', 'محاسبه پروتئین کربوهیدرات چربی', 'درشت مغذی روزانه', 'کالکیلو']
          : ['macro calculator', 'macros for weight loss', 'protein carbs fat calculator', 'iifym calculator']
      }
    >
      <section className="lp-static-card">
        <h2>{isFa ? 'مشخصات و هدف خود را وارد کنید' : 'Enter your metrics and nutrition goal'}</h2>
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '16px' }}>
          <label>
            <span>{isFa ? 'جنسیت' : 'Sex'}</span>
            <select value={sex} onChange={(e) => setSex(e.target.value as CalculatorSex)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              <option value="female">{isFa ? 'زن' : 'Female'}</option>
              <option value="male">{isFa ? 'مرد' : 'Male'}</option>
            </select>
          </label>
          <label>
            <span>{isFa ? 'سن (سال)' : 'Age (years)'}</span>
            <input type="text" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
          </label>
          <label>
            <span>{isFa ? 'قد (سانتی‌متر)' : 'Height (cm)'}</span>
            <input type="text" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
          </label>
          <label>
            <span>{isFa ? 'وزن (کیلوگرم)' : 'Weight (kg)'}</span>
            <input type="text" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
          </label>
          <label>
            <span>{isFa ? 'سطح فعالیت' : 'Activity level'}</span>
            <select value={activity} onChange={(e) => setActivity(e.target.value as ActivityLevelKey)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              <option value="sedentary">{isFa ? 'کم‌تحرک (پشت‌میزنشین)' : 'Sedentary (desk job)'}</option>
              <option value="light">{isFa ? 'فعالیت سبک (۱ تا ۳ روز ورزش)' : 'Lightly active (1–3 days/wk)'}</option>
              <option value="moderate">{isFa ? 'فعالیت متوسط (۳ تا ۵ روز ورزش)' : 'Moderately active (3–5 days/wk)'}</option>
              <option value="very">{isFa ? 'پرفعالیت (۶ تا ۷ روز ورزش)' : 'Very active (6–7 days/wk)'}</option>
              <option value="extra">{isFa ? 'ورزشکار حرفه‌ای / کار سنگین' : 'Extra active (heavy training)'}</option>
            </select>
          </label>
          <label>
            <span>{isFa ? 'هدف وزنی' : 'Weight goal'}</span>
            <select value={goal} onChange={(e) => setGoal(e.target.value as MacroGoalKey)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              <option value="lose">{isFa ? 'کاهش وزن (کسری ~۱۸٪)' : 'Fat loss (~18% deficit)'}</option>
              <option value="maintain">{isFa ? 'تثبیت وزن (نگهداری)' : 'Maintain weight'}</option>
              <option value="gain">{isFa ? 'افزایش وزن / عضله‌سازی (+۱۲٪)' : 'Lean muscle gain (+12%)'}</option>
            </select>
          </label>
          <label>
            <span>{isFa ? 'الگوی ماکرو (سبک تغذیه)' : 'Macro split style'}</span>
            <select value={diet} onChange={(e) => setDiet(e.target.value as MacroDietKey)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              <option value="high_protein">{isFa ? 'پروتئین بالا (۳۵٪ پروتئین / ۴۰٪ کربوهیدرات / ۲۵٪ چربی)' : 'High Protein (35% P / 40% C / 25% F)'}</option>
              <option value="balanced">{isFa ? 'متعادل (۲۵٪ پروتئین / ۴۵٪ کربوهیدرات / ۳۰٪ چربی)' : 'Balanced (25% P / 45% C / 30% F)'}</option>
              <option value="low_carb">{isFa ? 'کم‌کربوهیدرات (۳۰٪ پروتئین / ۲۵٪ کربوهیدرات / ۴۵٪ چربی)' : 'Low Carb (30% P / 25% C / 45% F)'}</option>
              <option value="endurance">{isFa ? 'ورزش استقامتی (۲۰٪ پروتئین / ۵۵٪ کربوهیدرات / ۲۵٪ چربی)' : 'Endurance (20% P / 55% C / 25% F)'}</option>
              <option value="keto">{isFa ? 'کتوژنیک (۲۰٪ پروتئین / ۵٪ کربوهیدرات / ۷۵٪ چربی)' : 'Ketogenic (20% P / 5% C / 75% F)'}</option>
            </select>
          </label>
        </div>
      </section>

      <section className="lp-static-card" aria-live="polite">
        <h2>{isFa ? 'نتیجه تخمین ماکروهای روزانه شما' : 'Your Estimated Daily Macro Targets'}</h2>
        <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', marginTop: '16px' }}>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? 'کالری هدف روزانه' : 'Daily Calorie Target'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.75rem', fontWeight: 800 }}>{fmt.format(result.targetCalories)} <small>{isFa ? 'کالری' : 'kcal'}</small></p>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{isFa ? `TDEE: ${fmt.format(result.tdee)} · BMR: ${fmt.format(result.bmr)}` : `TDEE: ${fmt.format(result.tdee)} · BMR: ${fmt.format(result.bmr)}`}</p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#eef7ff', border: '1px solid #cce2f8' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? `پروتئین (${fmt.format(result.proteinPct)}٪)` : `Protein (${result.proteinPct}%)`}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.75rem', fontWeight: 800 }}>{fmt.format(result.proteinGrams)} <small>{isFa ? 'گرم' : 'g'}</small></p>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{fmt.format(result.proteinCalories)} {isFa ? 'کالری' : 'kcal'}</p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#fff8ec', border: '1px solid #f7dfb5' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? `کربوهیدرات (${fmt.format(result.carbsPct)}٪)` : `Carbs (${result.carbsPct}%)`}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.75rem', fontWeight: 800 }}>{fmt.format(result.carbsGrams)} <small>{isFa ? 'گرم' : 'g'}</small></p>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{fmt.format(result.carbsCalories)} {isFa ? 'کالری' : 'kcal'}</p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#fdf2f4', border: '1px solid #f4cfd7' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.8 }}>{isFa ? `چربی (${fmt.format(result.fatPct)}٪)` : `Fat (${result.fatPct}%)`}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.75rem', fontWeight: 800 }}>{fmt.format(result.fatGrams)} <small>{isFa ? 'گرم' : 'g'}</small></p>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{fmt.format(result.fatCalories)} {isFa ? 'کالری' : 'kcal'}</p>
          </article>
        </div>

        <div aria-hidden="true" style={{ display: 'flex', height: '14px', borderRadius: '999px', overflow: 'hidden', marginTop: '18px' }}>
          <div style={{ width: `${result.proteinPct}%`, background: '#2563eb' }} />
          <div style={{ width: `${result.carbsPct}%`, background: '#f59e0b' }} />
          <div style={{ width: `${result.fatPct}%`, background: '#e11d48' }} />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '18px' }}>
          <button type="button" className="lp-btn lp-btn--solid" onClick={copySummary}>
            {copied ? (isFa ? 'خلاصه ماکرو کپی شد ✓' : 'Macro summary copied ✓') : (isFa ? 'کپی خلاصه نتیجه برای اشتراک‌گذاری' : 'Copy result summary')}
          </button>
          <Link href={isFa ? '/fa/#download' : '/#download'} className="lp-btn">
            {isFa ? 'ثبت روزانه ماکروها با عکس در اپ کالکیلو' : 'Track daily macros with food photos in Calkilo'}
          </Link>
        </div>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? 'چگونه از این اعداد استفاده کنیم؟' : 'How to apply your macro numbers'}</h2>
        <p>
          {isFa
            ? 'هر گرم پروتئین و کربوهیدرات ۴ کیلوکالری و هر گرم چربی ۹ کیلوکالری انرژی دارد. برای کاهش وزن پایدار، اولویت با حفظ پروتئین کافی برای سیری و محافظت از عضله است. این اعداد تخمین آموزشی برای بزرگسالان هستند و جایگزین مشاوره پزشکی یا متخصص تغذیه نیستند.'
            : 'Protein and carbohydrates provide 4 calories per gram, while fats provide 9 calories per gram. For sustainable fat loss or recomposition, hitting your daily calorie range and protein target consistently matters more than chasing exact single-gram perfection. These figures are educational estimates for adults, not medical advice.'}
        </p>
        <div className="fa-guide-links">
          <Link href={isFa ? '/fa/calorie-calculator/' : '/calorie-calculator/'}>{isFa ? 'محاسبه کالری روزانه (TDEE) ←' : 'Daily Calorie & Goal-Date Calculator →'}</Link>
          <Link href={isFa ? '/fa/protein-calculator/' : '/protein-calculator/'}>{isFa ? 'محاسبه دقیق پروتئین روزانه ←' : 'Daily Protein Intake Calculator →'}</Link>
          <Link href={isFa ? '/fa/calories-burned-calculator/' : '/calories-burned-calculator/'}>{isFa ? 'محاسبه کالری‌سوزی ورزش ←' : 'Calories Burned Calculator →'}</Link>
          <Link href={isFa ? '/fa/compare/' : '/compare/'}>{isFa ? 'مقایسه کالری غذاها ←' : 'Compare Food Calories & Macros →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
