import Link from 'next/link'
import { useMemo, useState } from 'react'
import { normalizePersianInput } from '../lib/food-calculator'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface FoodSwapPageProps {
  lang: 'en' | 'fa'
}

interface SwapFood {
  id: string
  en: string
  fa: string
  kcalPer100g: number
  proteinPer100g: number
  tag: 'high_protein' | 'high_volume' | 'balanced'
  unitHintEn: string
  unitHintFa: string
  linkEn?: string
  linkFa?: string
}

const SWAP_FOODS: ReadonlyArray<SwapFood> = [
  { id: 'white_rice', en: 'Cooked White Rice', fa: 'برنج سفید پخته', kcalPer100g: 130, proteinPer100g: 2.7, tag: 'balanced', unitHintEn: '100 g ≈ 4–5 tbsp cooked', unitHintFa: 'هر ۱۰۰ گرم ≈ ۴ تا ۵ قاشق غذاخوری', linkEn: '/calories/white-rice/', linkFa: '/fa/calories/rice/' },
  { id: 'chicken_breast', en: 'Roasted Chicken Breast', fa: 'سینه مرغ پخته بدون پوست', kcalPer100g: 165, proteinPer100g: 31, tag: 'high_protein', unitHintEn: 'High protein per calorie', unitHintFa: 'بسیار پرپروتئین و سیرکننده', linkEn: '/calories/chicken-breast/' },
  { id: 'egg', en: 'Hard-Boiled Egg', fa: 'تخم‌مرغ آبپز کامل', kcalPer100g: 155, proteinPer100g: 12.6, tag: 'high_protein', unitHintEn: '1 large egg ≈ 50 g (78 kcal)', unitHintFa: '۱ عدد تخم‌مرغ ≈ ۵۰ گرم (۷۸ کالری)', linkEn: '/calories/egg/' },
  { id: 'greek_yogurt', en: 'Nonfat Plain Greek Yogurt', fa: 'ماست یونانی بدون چربی', kcalPer100g: 59, proteinPer100g: 10.2, tag: 'high_protein', unitHintEn: '170 g cup ≈ 100 kcal', unitHintFa: '۱ پیاله ۱۷۰ گرمی ≈ ۱۰۰ کالری', linkEn: '/calories/greek-yogurt/' },
  { id: 'tuna', en: 'Canned Light Tuna in Water', fa: 'تن ماهی در آب (بدون روغن)', kcalPer100g: 86, proteinPer100g: 19.4, tag: 'high_protein', unitHintEn: 'Ultra-lean protein option', unitHintFa: 'پروتئین بالا با کالری بسیار کم', linkEn: '/calories/tuna/' },
  { id: 'lentils', en: 'Cooked Lentils', fa: 'عدس پخته (عدسی کم‌روغن)', kcalPer100g: 114, proteinPer100g: 9, tag: 'balanced', unitHintEn: 'Rich in fiber & plant protein', unitHintFa: 'سرشار از فیبر و پروتئین گیاهی', linkEn: '/calories/lentils/' },
  { id: 'apple', en: 'Raw Apple (with skin)', fa: 'سیب خام با پوست', kcalPer100g: 52, proteinPer100g: 0.3, tag: 'high_volume', unitHintEn: '1 medium apple ≈ 182 g (95 kcal)', unitHintFa: '۱ سیب متوسط ≈ ۱۸۲ گرم (۹۵ کالری)', linkEn: '/calories/apple/', linkFa: '/fa/calories/reference/apples-raw-with-skin-includes-foods-for-usda-s-food-distribution-program-171688/' },
  { id: 'strawberry', en: 'Raw Strawberries', fa: 'توت‌فرنگی تازه', kcalPer100g: 32, proteinPer100g: 0.7, tag: 'high_volume', unitHintEn: 'Huge bowl for very few calories', unitHintFa: 'حجم بسیار زیاد با کالری ناچیز', linkEn: '/calories/strawberry/' },
  { id: 'baked_potato', en: 'Baked White Potato', fa: 'سیب‌زمینی تنوری یا آبپز', kcalPer100g: 93, proteinPer100g: 2.5, tag: 'high_volume', unitHintEn: 'Top satiety index carb', unitHintFa: 'یکی از سیرکننده‌ترین کربوهیدرات‌ها', linkEn: '/calories/baked-potato/' },
  { id: 'oatmeal', en: 'Cooked Oatmeal (Water)', fa: 'جو دوسر پخته با آب', kcalPer100g: 71, proteinPer100g: 2.5, tag: 'high_volume', unitHintEn: '1 cooked cup ≈ 234 g (166 kcal)', unitHintFa: '۱ پیمانه پخته ≈ ۱۶۶ کالری', linkEn: '/calories/oatmeal/' },
  { id: 'whole_wheat_bread', en: 'Whole Wheat Bread', fa: 'نان سبوس‌دار (سنگک / نان کامل)', kcalPer100g: 252, proteinPer100g: 12.5, tag: 'balanced', unitHintEn: '1 slice ≈ 32 g (81 kcal)', unitHintFa: '۱ کف دست ≈ ۳۰ گرم (۷۵ کالری)', linkEn: '/calories/whole-wheat-bread/' },
  { id: 'almonds', en: 'Raw Almonds', fa: 'بادام درختی خام', kcalPer100g: 579, proteinPer100g: 21.2, tag: 'balanced', unitHintEn: '28 g (~23 almonds) ≈ 162 kcal', unitHintFa: '۱۰ عدد بادام ≈ ۷۰ کالری', linkEn: '/calories/almonds/' },
  { id: 'cheese_pizza', en: 'Cheese Pizza (Regular Crust)', fa: 'پیتزا پنیر (یک اسلایس)', kcalPer100g: 266, proteinPer100g: 11.4, tag: 'balanced', unitHintEn: '1 slice ≈ 107 g (285 kcal)', unitHintFa: '۱ اسلایس ≈ ۱۰۷ گرم (۲۸۵ کالری)', linkEn: '/calories/cheese-pizza/', linkFa: '/fa/calories/pizza/' },
]

export default function FoodSwapPage({ lang }: FoodSwapPageProps) {
  const isFa = lang === 'fa'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', { maximumFractionDigits: 1 }), [isFa])
  const [targetKcalInput, setTargetKcalInput] = useState('300')
  const [filterTag, setFilterTag] = useState<'all' | 'high_protein' | 'high_volume' | 'balanced'>('all')

  const targetKcal = useMemo(() => {
    const n = Number(normalizePersianInput(targetKcalInput).trim())
    return Number.isFinite(n) && n >= 50 && n <= 2000 ? n : 300
  }, [targetKcalInput])

  const presets = isFa
    ? [
        { kcal: 150, label: 'میان‌وعده سبک (۱۵۰ کالری)' },
        { kcal: 260, label: '۱۰ قاشق برنج (۲۶۰ کالری)' },
        { kcal: 300, label: 'یک اسلایس پیتزا (~۳۰۰ کالری)' },
        { kcal: 500, label: 'وعده کامل (۵۰۰ کالری)' },
      ]
    : [
        { kcal: 150, label: 'Quick Snack (150 kcal)' },
        { kcal: 250, label: '1 Cup Rice / Pasta (~250 kcal)' },
        { kcal: 300, label: '1 Slice Pizza (~300 kcal)' },
        { kcal: 500, label: 'Full Meal Budget (500 kcal)' },
      ]

  const matches = useMemo(
    () =>
      SWAP_FOODS.filter((item) => filterTag === 'all' || item.tag === filterTag).map((item) => {
        const grams = Math.round((targetKcal / item.kcalPer100g) * 100)
        const protein = Math.round(((grams * item.proteinPer100g) / 100) * 10) / 10
        return { ...item, grams, protein }
      }),
    [filterTag, targetKcal],
  )

  const fullUrl = `${SITE_URL}${isFa ? '/fa/food-swap/' : '/food-swap/'}`
  const title = isFa
    ? 'ابزار جایگزین غذایی و «با کالری باقی‌مانده چه بخورم؟» | کالکیلو'
    : 'Free Food Swap & "Calories Left Today" Meal Finder | Calkilo'
  const description = isFa
    ? 'میزان کالری باقی‌مانده یا کالری غذای مورد نظرتان را وارد کنید تا دقیقاً ببینید چه مقدار از غذاهای پرپروتئین یا کم‌کالری جایگزین آن می‌شود.'
    : 'Enter your remaining calorie budget or a food you want to swap and instantly see exact gram portions of high-protein and high-volume USDA foods with the same calories.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: isFa ? 'ابزار جایگزین غذایی کالکیلو' : 'Calkilo Food Swap & Calories-Left Finder',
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
        { '@type': 'ListItem', position: 3, name: isFa ? 'جایگزین غذایی' : 'Food Swap Finder', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/food-swap/"
      heading={isFa ? 'ابزار جایگزین غذایی و کالری باقی‌مانده' : 'Food Swap & "Calories Left" Finder'}
      intro={description}
      kicker={isFa ? 'جایگزین هوشمند غذاها' : 'Smart Food Swaps'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={[
        { lang: 'en', path: '/food-swap/' },
        { lang: 'fa', path: '/fa/food-swap/' },
      ]}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>{isFa ? 'کالری هدف یا بودجه باقی‌مانده خود را وارد کنید' : 'Enter your calorie budget or meal to swap'}</h2>
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '16px' }}>
          <label>
            <span>{isFa ? 'مقدار کالری (کیلوکالری)' : 'Calorie budget (kcal)'}</span>
            <input
              type="text"
              inputMode="numeric"
              value={targetKcalInput}
              onChange={(e) => setTargetKcalInput(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}
            />
          </label>
          <label>
            <span>{isFa ? 'اولویت جایگزین' : 'Swap preference'}</span>
            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value as typeof filterTag)}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}
            >
              <option value="all">{isFa ? 'همه گزینه‌ها' : 'All verified foods'}</option>
              <option value="high_protein">{isFa ? 'بیشترین پروتئین (سیرکننده)' : 'Highest Protein'}</option>
              <option value="high_volume">{isFa ? 'بیشترین حجم غذا (کم‌کالری)' : 'Highest Volume (Biggest Portion)'}</option>
              <option value="balanced">{isFa ? 'گزینه‌های روزمره متعادل' : 'Balanced Everyday Staples'}</option>
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '14px' }}>
          {presets.map((preset) => (
            <button
              key={preset.kcal}
              type="button"
              onClick={() => setTargetKcalInput(String(preset.kcal))}
              className={targetKcal === preset.kcal ? 'lp-btn lp-btn--solid' : 'lp-btn'}
              aria-pressed={targetKcal === preset.kcal}
              style={{ padding: '8px 14px', fontSize: '0.88rem' }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      <section className="lp-static-card" aria-live="polite">
        <h2>{isFa ? `معادل ${fmt.format(targetKcal)} کیلوکالری در غذاهای مختلف` : `What ${fmt.format(targetKcal)} kcal Looks Like Across Real Foods`}</h2>
        <div className="food-comparison-scroll" style={{ marginTop: '14px' }}>
          <table className="food-comparison">
            <thead>
              <tr>
                <th scope="col">{isFa ? 'ماده غذایی' : 'Food'}</th>
                <th scope="col">{isFa ? 'وزن معادل (گرم)' : 'Portion Size'}</th>
                <th scope="col">{isFa ? 'پروتئین دریافتی' : 'Protein'}</th>
                <th scope="col">{isFa ? 'نکته کاربردی' : 'Practical Note'}</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((item) => {
                const href = isFa ? item.linkFa : item.linkEn
                return (
                  <tr key={item.id}>
                    <th scope="row">
                      {href ? <Link href={href}>{isFa ? item.fa : item.en}</Link> : (isFa ? item.fa : item.en)}
                    </th>
                    <td><strong>{fmt.format(item.grams)} {isFa ? 'گرم' : 'g'}</strong></td>
                    <td>{fmt.format(item.protein)} {isFa ? 'گرم' : 'g'}</td>
                    <td>{isFa ? item.unitHintFa : item.unitHintEn}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="fa-guide-links" style={{ marginTop: '16px' }}>
          <Link href={isFa ? '/fa/quiz/' : '/quiz/'}>{isFa ? 'دریافت برنامه ۶۰ ثانیه‌ای کالری و ماکرو ←' : 'Get Your 60-Second Personalized Plan →'}</Link>
          <Link href={isFa ? '/fa/compare/' : '/compare/'}>{isFa ? 'مقایسه دو به دوی غذاها ←' : 'Side-by-Side Food Comparisons →'}</Link>
          <Link href={isFa ? '/fa/snappfood-nutrition-calculator/' : '/uber-eats-nutrition-calculator/'}>{isFa ? 'محاسبه کالری غذای اسنپ‌فود ←' : 'Uber Eats Nutrition Calculator →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
