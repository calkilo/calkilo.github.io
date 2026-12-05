import Link from 'next/link'
import { useRouter } from 'next/router'
import { useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { APP_STORE_URL, getAndroidStoreLinks } from '../lib/app-links'
import { normalizePersianInput } from '../lib/food-calculator'
import { SITE_URL } from '../lib/seo'
import { LANGUAGE_DISPLAY_FONT_FAMILIES, LANGUAGE_FONT_FAMILIES, type SiteLanguage } from '../lib/site-language'
import SeoHead from './SeoHead'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import StoreLogo from './StoreLogo'

type Sex = 'male' | 'female'
type Goal = 'lose' | 'maintain' | 'gain'
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra'

const ACTIVITY_OPTIONS: Array<{
  value: ActivityLevel
  label: string
  description: string
  multiplier: number
}> = [
  { value: 'sedentary', label: 'کم‌تحرک', description: 'بیشتر روز نشسته، بدون ورزش منظم', multiplier: 1.2 },
  { value: 'light', label: 'فعالیت سبک', description: 'پیاده‌روی یا ورزش سبک ۱ تا ۳ روز در هفته', multiplier: 1.375 },
  { value: 'moderate', label: 'فعالیت متوسط', description: 'ورزش متوسط ۳ تا ۵ روز در هفته', multiplier: 1.55 },
  { value: 'very', label: 'فعالیت زیاد', description: 'تمرین سنگین ۶ تا ۷ روز در هفته', multiplier: 1.725 },
  { value: 'extra', label: 'بسیار پرانرژی', description: 'تمرین شدید روزانه یا شغل بسیار پرتحرک', multiplier: 1.9 },
]

const GOAL_OPTIONS: Array<{ value: Goal; label: string; description: string }> = [
  { value: 'lose', label: 'کاهش وزن', description: 'ایجاد کسری کالری تخمینی متناسب با بازه زمانی' },
  { value: 'maintain', label: 'تثبیت وزن', description: 'حفظ وزن فعلی بر اساس کالری نگهداری (TDEE)' },
  { value: 'gain', label: 'افزایش وزن', description: 'ایجاد مازاد کالری تخمینی برای افزایش وزن تدریجی' },
]

const FAQS = [
  {
    question: 'روزانه چند کالری باید بخورم؟',
    answer:
      'کالری مورد نیاز روزانه به سن، قد، وزن، جنسیت و سطح فعالیت بدنی بستگی دارد. این ابزار ابتدا متابولیسم پایه (BMR) را با فرمول Mifflin-St Jeor محاسبه می‌کند، ضریب فعالیت (TDEE) را اعمال می‌کند و سپس بر اساس هدف کاهش، تثبیت یا افزایش وزن، عدد هدف روزانه را تخمین می‌زند.',
  },
  {
    question: 'تفاوت BMR و TDEE چیست؟',
    answer:
      'BMR انرژی مصرفی بدن در حالت استراحت کامل است و به‌تنهایی برابر کالری مصرفی روزانه نیست. TDEE کل انرژی مصرفی روزانه با احتساب فعالیت بدنی است و مبنای کالری تثبیت وزن محسوب می‌شود.',
  },
  {
    question: 'کسری کالری مناسب برای لاغری چقدر است؟',
    answer:
      'کاهش وزن تدریجی حدود ۰٫۵ تا ۰٫۹ کیلوگرم در هفته معمولاً پایدارتر است. کسری کالری بسیار شدید یا دریافت کمتر از ۱۰۰۰ کیلوکالری در روز بدون نظر متخصص تغذیه یا پزشک توصیه نمی‌شود.',
  },
  {
    question: 'تفاوت این محاسبه‌گر با کالری شمار غذا چیست؟',
    answer:
      'این صفحه نیاز انرژی روزانه بدن شما (BMR و TDEE) را برآورد می‌کند؛ در حالی که کالری شمار آنلاین صفحه اصلی و بانک غذا، کالری غذاها و وعده‌های مصرفی را بر اساس وزن حساب می‌کنند.',
  },
  {
    question: 'آیا این عدد نسخه پزشکی یا رژیم درمانی است؟',
    answer:
      'خیر. این ابزار یک برآورد آموزشی برای بزرگسالان ۱۸ تا ۱۰۰ سال است و جایگزین مشاوره پزشک یا متخصص تغذیه نیست. در بارداری، شیردهی، بیماری‌های زمینه‌ای یا تمرینات حرفه‌ای با متخصص مشورت کنید.',
  },
] as const

const ALTERNATE_LANGUAGES: Array<{ lang: SiteLanguage; path: string }> = [
  { lang: 'en', path: '/calorie-calculator/' },
  { lang: 'fa', path: '/fa/calorie-calculator/' },
]

const numberFormatter = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 })
const decimalFormatter = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 })
const androidStoreLinks = getAndroidStoreLinks('fa')

function parseNum(value: string): number {
  const normalized = normalizePersianInput(value).trim()
  if (!normalized) return Number.NaN
  return Number(normalized)
}

export default function PersianCalorieCalculatorPage() {
  const router = useRouter()
  const [sex, setSex] = useState<Sex>('female')
  const [ageInput, setAgeInput] = useState('30')
  const [heightInput, setHeightInput] = useState('165')
  const [weightInput, setWeightInput] = useState('72')
  const [activity, setActivity] = useState<ActivityLevel>('moderate')
  const [goal, setGoal] = useState<Goal>('lose')
  const [targetWeightInput, setTargetWeightInput] = useState('65')
  const [weeksInput, setWeeksInput] = useState('14')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(true)

  const parsed = useMemo(() => ({
    age: parseNum(ageInput),
    height: parseNum(heightInput),
    currentWeight: parseNum(weightInput),
    targetWeight: parseNum(targetWeightInput),
    weeks: parseNum(weeksInput),
  }), [ageInput, heightInput, targetWeightInput, weeksInput, weightInput])

  const results = useMemo(() => {
    const validCore =
      Number.isFinite(parsed.age) && parsed.age >= 18 && parsed.age <= 100 &&
      Number.isFinite(parsed.height) && parsed.height >= 120 && parsed.height <= 230 &&
      Number.isFinite(parsed.currentWeight) && parsed.currentWeight >= 35 && parsed.currentWeight <= 300
    if (!validCore) return null

    const selectedActivity = ACTIVITY_OPTIONS.find((item) => item.value === activity) ?? ACTIVITY_OPTIONS[2]
    const sexAdjustment = sex === 'male' ? 5 : -161
    const bmr = 10 * parsed.currentWeight + 6.25 * parsed.height - 5 * parsed.age + sexAdjustment
    const maintenance = bmr * selectedActivity.multiplier
    const targetKg = goal === 'maintain' ? parsed.currentWeight : parsed.targetWeight
    const weeks = goal === 'maintain' ? 1 : parsed.weeks
    const directionMatches =
      goal === 'maintain' ||
      (Number.isFinite(targetKg) && Number.isFinite(weeks) && weeks >= 1 && weeks <= 104 &&
        ((goal === 'lose' && targetKg < parsed.currentWeight) || (goal === 'gain' && targetKg > parsed.currentWeight)))

    const weightChangeKg = directionMatches ? targetKg - parsed.currentWeight : 0
    const requestedWeeklyKg = goal === 'maintain' || !directionMatches ? 0 : Math.abs(weightChangeKg) / weeks
    const dailyAdjustment = goal === 'maintain' || !directionMatches ? 0 : (weightChangeKg * 7700) / (weeks * 7)
    const rawDailyTarget = maintenance + dailyAdjustment
    const dailyTarget = Math.max(1000, rawDailyTarget)
    const timelineNeedsReview = goal === 'lose' && directionMatches && (requestedWeeklyKg > 0.9 || rawDailyTarget < 1000)
    const gradualRange = goal === 'lose' && directionMatches
      ? {
          fastest: Math.max(1, Math.ceil(Math.abs(weightChangeKg) / 0.9)),
          slowest: Math.max(1, Math.ceil(Math.abs(weightChangeKg) / 0.45)),
        }
      : null

    return {
      activity: selectedActivity,
      bmr,
      maintenance,
      dailyAdjustment,
      dailyTarget,
      rawDailyTarget,
      requestedWeeklyKg,
      directionMatches,
      timelineNeedsReview,
      gradualRange,
    }
  }, [activity, goal, parsed, sex])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!Number.isFinite(parsed.age) || parsed.age < 18 || parsed.age > 100) {
      setError('این محاسبه‌گر برای بزرگسالان ۱۸ تا ۱۰۰ سال طراحی شده است.')
      return
    }
    if (!Number.isFinite(parsed.height) || parsed.height < 120 || parsed.height > 230) {
      setError('قد باید عددی بین ۱۲۰ تا ۲۳۰ سانتی‌متر باشد.')
      return
    }
    if (!Number.isFinite(parsed.currentWeight) || parsed.currentWeight < 35 || parsed.currentWeight > 300) {
      setError('وزن فعلی باید عددی بین ۳۵ تا ۳۰۰ کیلوگرم باشد.')
      return
    }
    if (goal !== 'maintain') {
      if (!Number.isFinite(parsed.targetWeight) || parsed.targetWeight <= 0) {
        setError('وزن هدف معتبر وارد کنید.')
        return
      }
      if (!Number.isFinite(parsed.weeks) || parsed.weeks < 1 || parsed.weeks > 104) {
        setError('مدت زمان رسیدن به هدف باید بین ۱ تا ۱۰۴ هفته باشد.')
        return
      }
      if (goal === 'lose' && parsed.targetWeight >= parsed.currentWeight) {
        setError('برای هدف کاهش وزن، وزن هدف باید کمتر از وزن فعلی باشد.')
        return
      }
      if (goal === 'gain' && parsed.targetWeight <= parsed.currentWeight) {
        setError('برای هدف افزایش وزن، وزن هدف باید بیشتر از وزن فعلی باشد.')
        return
      }
    }
    setError('')
    setSubmitted(true)
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'calculator_complete', { calculator: 'daily_calorie_fa' })
    }
  }

  const pageJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'محاسبه کالری مورد نیاز روزانه (BMR و TDEE) | کالکیلو',
      description:
        'محاسبه آنلاین و رایگان کالری مورد نیاز روزانه، BMR، TDEE و کسری کالری برای کاهش، تثبیت یا افزایش وزن با فرمول علمی Mifflin-St Jeor.',
      url: `${SITE_URL}/fa/calorie-calculator/`,
      inLanguage: 'fa',
      isPartOf: { '@type': 'WebSite', name: 'Calkilo', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'محاسبه‌گر آنلاین کالری روزانه کالکیلو',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Any',
      inLanguage: 'fa',
      url: `${SITE_URL}/fa/calorie-calculator/`,
      description: 'ابزار رایگان محاسبه کالری مورد نیاز روزانه، BMR، TDEE و کالری لاغری بر اساس سن، قد، وزن و سطح فعالیت.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'IRR' },
      featureList: ['محاسبه کالری روزانه', 'محاسبه BMR و TDEE', 'محاسبه کسری کالری برای لاغری', 'بررسی سرعت ایمن کاهش وزن'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'خانه', item: `${SITE_URL}/fa/` },
        { '@type': 'ListItem', position: 2, name: 'محاسبه کالری روزانه', item: `${SITE_URL}/fa/calorie-calculator/` },
      ],
    },
  ] as const

  const footerSections = [
    {
      title: 'ابزارهای آنلاین',
      links: [
        { label: 'کالری شمار آنلاین غذا', href: '/fa/' },
        { label: 'محاسبه کالری روزانه (TDEE)', href: '/fa/calorie-calculator/' },
        { label: 'محاسبه آنلاین BMI', href: '/fa/bmi-calculator/' },
        { label: 'بانک کالری غذاها', href: '/fa/calories/' },
      ],
    },
    {
      title: 'راهنماها',
      links: [
        { label: 'کالری شمار با عکس', href: '/fa/photo-calorie-calculator/' },
        { label: 'دفتر ثبت روزانه و ماکرو', href: '/fa/ai-calorie-tracker/' },
        { label: 'پیگیری ماکروها', href: '/fa/macro-tracker/' },
        { label: 'محاسبه کالری اسنپ‌فود', href: '/fa/snappfood-nutrition-calculator/' },
      ],
    },
    {
      title: 'پشتیبانی',
      links: [
        { label: 'سیاست حریم خصوصی', href: '/fa/privacy-policy/' },
        { label: 'شرایط استفاده', href: '/fa/terms-of-service/' },
        { label: 'حذف حساب و داده‌ها', href: '/fa/account-deletion/' },
        { label: 'تماس با ما', href: '/fa/contact/' },
      ],
    },
  ] as const

  return (
    <div
      className="lp-page lp-page--light lp-static-page lp-calculator-page"
      dir="rtl"
      lang="fa"
      style={{
        '--lp-language-font': LANGUAGE_FONT_FAMILIES.fa,
        '--lp-display-font': LANGUAGE_DISPLAY_FONT_FAMILIES.fa,
      } as CSSProperties}
    >
      <SeoHead
        title="محاسبه کالری مورد نیاز روزانه (BMR و TDEE) رایگان | کالکیلو"
        description="کالری مورد نیاز روزانه، متابولیسم پایه (BMR)، انرژی کل روزانه (TDEE) و کسری کالری برای لاغری یا افزایش وزن را رایگان و آنلاین محاسبه کنید."
        path="/fa/calorie-calculator/"
        keywords={[
          'محاسبه کالری روزانه',
          'محاسبه کالری مورد نیاز روزانه',
          'محاسبه کالری برای لاغری',
          'محاسبه TDEE',
          'محاسبه BMR',
          'کالری مجاز روزانه',
        ]}
        imagePath="/assets/hero-main.png"
        imageAlt="محاسبه‌گر آنلاین کالری مورد نیاز روزانه کالکیلو"
        jsonLd={pageJsonLd}
        language="fa"
        alternateLanguages={ALTERNATE_LANGUAGES}
      />

      <SiteHeader
        ctaHref="/fa/#download"
        ctaLabel="دانلود کالکیلو"
        homeAriaLabel="صفحه اصلی کالکیلو"
        homeHref="/fa/"
        language="fa"
        languageLabel="زبان"
        navAriaLabel="ناوبری اصلی"
        navItems={[
          { key: 'home', href: '/fa/', label: 'خانه' },
          { key: 'calculator', href: '/fa/calorie-calculator/', label: 'کالری روزانه', isActive: true },
          { key: 'bmi', href: '/fa/bmi-calculator/', label: 'محاسبه BMI' },
          { key: 'foods', href: '/fa/calories/', label: 'کالری غذاها' },
          { key: 'blog', href: '/fa/blog/', label: 'بلاگ' },
        ]}
        onLanguageChange={(nextLanguage) => {
          if (nextLanguage === 'en') void router.push('/calorie-calculator/')
          else if (nextLanguage !== 'fa') void router.push(`/${nextLanguage}/`)
        }}
      />

      <main className="lp-static-main">
        <section className="lp-section lp-calculator-hero">
          <div className="lp-container lp-calculator-hero-grid">
            <div className="lp-calculator-hero-copy">
              <nav className="food-breadcrumb" aria-label="مسیر صفحه">
                <Link href="/fa/">خانه</Link><span aria-hidden="true"> / </span><span>محاسبه کالری روزانه</span>
              </nav>
              <p className="lp-kicker">ابزار رایگان محاسبه انرژی بدن</p>
              <h1>محاسبه کالری مورد نیاز روزانه (BMR و TDEE)</h1>
              <p>
                بر اساس سن، قد، وزن، جنسیت و سطح فعالیت بدنی، میزان کالری مجاز روزانه برای کاهش وزن، تثبیت وزن یا
                افزایش وزن را به شکل آنلاین و بدون نصب حساب کنید.
              </p>
              <div className="lp-calculator-benefits" aria-label="ویژگی‌های ابزار">
                <span>کالری هدف روزانه</span>
                <span>محاسبه BMR و TDEE</span>
                <span>بررسی سرعت ایمن لاغری</span>
              </div>
            </div>

            <aside className="lp-calculator-hero-note">
              <span className="lp-calculator-note-icon" aria-hidden="true">۰۱</span>
              <p>اطلاعات شما فقط در مرورگر خودتان پردازش می‌شود و به هیچ سروری ارسال نمی‌گردد.</p>
            </aside>
          </div>
        </section>

        <section className="lp-calculator-tool-section" aria-labelledby="fa-calorie-calc-heading">
          <div className="lp-container">
            <div className="lp-calculator-shell">
              <header className="lp-calculator-tool-header">
                <div>
                  <p className="lp-calculator-eyebrow">فرمول Mifflin-St Jeor</p>
                  <h2 id="fa-calorie-calc-heading">مشخصات خود را وارد کنید</h2>
                </div>
              </header>

              <form className="lp-calculator-form" onSubmit={handleSubmit}>
                <fieldset>
                  <legend>اطلاعات بدنی</legend>
                  <div className="lp-calculator-field-grid">
                    <div className="lp-calculator-field">
                      <span id="fa-calc-sex-label" className="lp-calculator-field-label">جنسیت در معادله</span>
                      <div className="lp-calculator-segmented" role="group" aria-labelledby="fa-calc-sex-label">
                        <button
                          type="button"
                          className={sex === 'female' ? 'is-active' : undefined}
                          aria-pressed={sex === 'female'}
                          onClick={() => setSex('female')}
                        >
                          زن
                        </button>
                        <button
                          type="button"
                          className={sex === 'male' ? 'is-active' : undefined}
                          aria-pressed={sex === 'male'}
                          onClick={() => setSex('male')}
                        >
                          مرد
                        </button>
                      </div>
                    </div>
                    <label>
                      <span>سن (۱۸ تا ۱۰۰ سال)</span>
                      <div className="lp-calculator-input-wrap">
                        <input inputMode="numeric" value={ageInput} onChange={(e) => { setAgeInput(e.target.value); setError('') }} required />
                        <span>سال</span>
                      </div>
                    </label>
                    <label>
                      <span>قد</span>
                      <div className="lp-calculator-input-wrap">
                        <input inputMode="decimal" value={heightInput} onChange={(e) => { setHeightInput(e.target.value); setError('') }} required />
                        <span>سانتی‌متر</span>
                      </div>
                    </label>
                    <label>
                      <span>وزن فعلی</span>
                      <div className="lp-calculator-input-wrap">
                        <input inputMode="decimal" value={weightInput} onChange={(e) => { setWeightInput(e.target.value); setError('') }} required />
                        <span>کیلوگرم</span>
                      </div>
                    </label>
                  </div>
                </fieldset>

                <fieldset>
                  <legend>سطح فعالیت هفتگی</legend>
                  <div className="lp-calculator-option-grid lp-calculator-option-grid--activity">
                    {ACTIVITY_OPTIONS.map((option) => (
                      <label key={option.value} className={activity === option.value ? 'is-selected' : undefined}>
                        <input type="radio" name="fa-activity" value={option.value} checked={activity === option.value} onChange={() => setActivity(option.value)} />
                        <span className="lp-calculator-option-check" aria-hidden="true" />
                        <strong>{option.label}</strong>
                        <small>{option.description}</small>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend>هدف وزنی و بازه زمانی</legend>
                  <div className="lp-calculator-option-grid lp-calculator-option-grid--goal">
                    {GOAL_OPTIONS.map((option) => (
                      <label key={option.value} className={goal === option.value ? 'is-selected' : undefined}>
                        <input type="radio" name="fa-goal" value={option.value} checked={goal === option.value} onChange={() => { setGoal(option.value); setError('') }} />
                        <span className="lp-calculator-option-check" aria-hidden="true" />
                        <strong>{option.label}</strong>
                        <small>{option.description}</small>
                      </label>
                    ))}
                  </div>

                  {goal !== 'maintain' && (
                    <div className="lp-calculator-field-grid lp-calculator-goal-fields">
                      <label>
                        <span>وزن هدف</span>
                        <div className="lp-calculator-input-wrap">
                          <input inputMode="decimal" value={targetWeightInput} onChange={(e) => { setTargetWeightInput(e.target.value); setError('') }} required />
                          <span>کیلوگرم</span>
                        </div>
                      </label>
                      <label>
                        <span>مدت زمان هدف (هفته)</span>
                        <div className="lp-calculator-input-wrap">
                          <input inputMode="numeric" value={weeksInput} onChange={(e) => { setWeeksInput(e.target.value); setError('') }} required />
                          <span>هفته</span>
                        </div>
                      </label>
                    </div>
                  )}
                </fieldset>

                {error && <p className="lp-calculator-error" role="alert">{error}</p>}

                <div className="lp-calculator-form-actions">
                  <span />
                  <button type="submit" className="lp-calculator-next">محاسبه کالری روزانه</button>
                </div>
              </form>

              {submitted && results && (
                <section className="lp-calculator-results" aria-live="polite">
                  <div className="lp-calculator-result-hero">
                    <p>کالری هدف روزانه تخمینی شما</p>
                    <strong>{numberFormatter.format(results.dailyTarget)}</strong>
                    <span>کیلوکالری در روز</span>
                    <small>
                      {goal === 'lose' ? 'برای کاهش وزن' : goal === 'gain' ? 'برای افزایش وزن' : 'برای تثبیت وزن فعلی'}
                    </small>
                  </div>

                  <div className="lp-calculator-result-grid">
                    <article>
                      <span>کالری تثبیت وزن (TDEE)</span>
                      <strong>{numberFormatter.format(results.maintenance)}</strong>
                      <small>کل انرژی مصرفی روزانه</small>
                    </article>
                    <article>
                      <span>متابولیسم پایه (BMR)</span>
                      <strong>{numberFormatter.format(results.bmr)}</strong>
                      <small>انرژی مصرفی در حالت استراحت</small>
                    </article>
                    <article>
                      <span>تغییر کالری روزانه</span>
                      <strong>
                        {results.dailyAdjustment > 0 ? '+' : ''}
                        {numberFormatter.format(results.dailyAdjustment)}
                      </strong>
                      <small>{goal === 'maintain' ? 'بدون کسری یا مازاد' : goal === 'lose' ? 'کسری کالری روزانه' : 'مازاد کالری روزانه'}</small>
                    </article>
                    <article>
                      <span>سرعت تغییر وزن</span>
                      <strong className="lp-calculator-result-text">
                        {goal === 'maintain'
                          ? results.activity.label
                          : `${decimalFormatter.format(results.requestedWeeklyKg)} کیلو در هفته`}
                      </strong>
                      <small>ضریب فعالیت: {decimalFormatter.format(results.activity.multiplier)}</small>
                    </article>
                  </div>

                  {results.timelineNeedsReview ? (
                    <div className="lp-calculator-warning" role="status">
                      <strong>بازه زمانی انتخاب‌شده خیلی سریع است.</strong>
                      <p>
                        سرعت درخواستی از محدوده رایج کاهش وزن تدریجی (حدود ۰٫۴۵ تا ۰٫۹ کیلوگرم در هفته) بالاتر است یا
                        عدد هدف را زیر ۱۰۰۰ کیلوکالری می‌برد.
                        {results.gradualRange
                          ? ` بازه ملایم‌تر برای این تغییر وزن حدود ${numberFormatter.format(results.gradualRange.fastest)} تا ${numberFormatter.format(results.gradualRange.slowest)} هفته است.`
                          : ''}
                      </p>
                    </div>
                  ) : (
                    <div className="lp-calculator-summary">
                      <strong>چطور از این عدد استفاده کنیم؟</strong>
                      <p>
                        این عدد یک نقطه شروع برآوردی است. روند میانگین وزن خود را در طول ۲ تا ۴ هفته بررسی کنید و در
                        صورت نیاز بر اساس تغییر واقعی وزن، مقدار کالری را تعدیل کنید.
                      </p>
                    </div>
                  )}
                </section>
              )}

              <p className="lp-calculator-disclaimer">
                مناسب بزرگسالان بالای ۱۸ سال؛ غیرقابل استفاده برای بارداری و شیردهی. این محاسبه یک تخمین آموزشی است و
                توصیه پزشکی محسوب نمی‌شود.
              </p>
            </div>
          </div>
        </section>

        <section className="lp-section lp-calculator-content-section">
          <div className="lp-container lp-calculator-content-wrap">
            <section className="lp-calculator-intro-card">
              <div>
                <p className="lp-calculator-eyebrow">روش علمی محاسبه</p>
                <h2>محاسبه کالری روزانه چگونه انجام می‌شود؟</h2>
              </div>
              <p>
                در این صفحه از معادله شناخته‌شده Mifflin-St Jeor برای برآورد متابولیسم پایه (BMR) استفاده می‌شود و سپس
                ضریب سطح فعالیت برای محاسبه TDEE اعمال می‌گردد. هر کیلوگرم تغییر بافت چربی به‌طور تقریبی حدود ۷٬۷۰۰
                کیلوکالری انرژی معادل‌سازی می‌شود.
              </p>
            </section>

            <section className="lp-calculator-content-card">
              <p className="lp-calculator-eyebrow">جدول ضریب فعالیت</p>
              <h2>انتخاب سطح فعالیت متناسب با هفته معمول شما</h2>
              <div className="lp-calculator-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">سطح فعالیت</th>
                      <th scope="col">الگوی حرکت هفتگی</th>
                      <th scope="col">ضریب TDEE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ACTIVITY_OPTIONS.map((option) => (
                      <tr key={option.value}>
                        <th scope="row">{option.label}</th>
                        <td>{option.description}</td>
                        <td>{decimalFormatter.format(option.multiplier)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lp-calculator-content-card">
              <p className="lp-calculator-eyebrow">گام بعدی پس از شناخت کالری روزانه</p>
              <h2>وعده‌های غذایی خود را اندازه‌گیری و ثبت کنید</h2>
              <p>
                دانستن عدد کالری روزانه زمانی کاربردی است که بدانید هر وعده غذایی حدوداً چند کالری دارد. می‌توانید بدون
                نصب از ابزارهای رایگان وب استفاده کنید یا ثبت روزانه و عکس غذا را در اپ کالکیلو انجام دهید.
              </p>
              <div className="fa-guide-links">
                <Link href="/fa/#online-calorie-counter">کالری شمار آنلاین غذا (رایگان و بدون نصب){'\u00A0'}←</Link>
                <Link href="/fa/calories/">جدول کالری غذاهای ایرانی و بانک غذا{'\u00A0'}←</Link>
                <Link href="/fa/bmi-calculator/">محاسبه آنلاین BMI و محدوده وزن سالم{'\u00A0'}←</Link>
                <Link href="/fa/photo-calorie-calculator/">محاسبه کالری غذا با عکس در اپ{'\u00A0'}←</Link>
              </div>
            </section>

            <section className="lp-calculator-content-card">
              <p className="lp-calculator-eyebrow">سوالات متداول</p>
              <h2>پرسش‌های رایج درباره کالری مورد نیاز روزانه</h2>
              <div className="lp-calculator-faq-grid">
                {FAQS.map((faq) => (
                  <details key={faq.question}>
                    <summary>{faq.question}</summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className="lp-calculator-app-cta">
              <div>
                <p className="lp-calculator-eyebrow">ثبت سریع‌تر وعده‌ها در اپ</p>
                <h2>کالری و ماکروهای روزانه را با عکس غذا پیگیری کنید</h2>
                <p>دانلود کالکیلو رایگان است و دارای خرید درون‌برنامه‌ای است. شرایط دسترسی را داخل اپ ببینید.</p>
              </div>
              <div className="lp-resource-actions">
                {androidStoreLinks.map((store, index) => (
                  <a
                    key={store.href}
                    className={index === 0 ? 'lp-btn lp-btn--solid' : 'lp-btn lp-resource-btn-secondary'}
                    href={store.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <StoreLogo href={store.href} />{store.label}
                  </a>
                ))}
                <a className="lp-btn lp-resource-btn-secondary" href={APP_STORE_URL} target="_blank" rel="noreferrer">
                  نسخه آیفون (App Store)
                </a>
              </div>
            </section>
          </div>
        </section>
      </main>

      <SiteFooter
        copyright={`© ${new Date().getFullYear()} Calkilo. تمام حقوق محفوظ است.`}
        description="ردیابی تغذیه را با تخمین کالری مبتنی بر هوش مصنوعی ساده‌تر می‌کنیم."
        homeAriaLabel="صفحه اصلی کالکیلو"
        homeHref="/fa/"
        sections={footerSections}
        socialLinksLabel="شبکه‌های اجتماعی"
      />
    </div>
  )
}
