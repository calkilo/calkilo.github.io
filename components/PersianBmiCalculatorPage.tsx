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

interface BmiCategory {
  label: string
  detail: string
  rangeLabel: string
  min: number
  max: number
  tone: string
}

const BMI_CATEGORIES: BmiCategory[] = [
  { label: 'کمبود وزن', detail: 'پایین‌تر از محدوده وزن سالم بزرگسالان', rangeLabel: 'کمتر از ۱۸٫۵', min: 0, max: 18.5, tone: '#69a8e6' },
  { label: 'وزن سالم (نرمال)', detail: 'در محدوده وزن سالم بزرگسالان', rangeLabel: '۱۸٫۵ تا ۲۴٫۹', min: 18.5, max: 25, tone: '#00d448' },
  { label: 'اضافه‌وزن', detail: 'بالاتر از محدوده وزن سالم بزرگسالان', rangeLabel: '۲۵٫۰ تا ۲۹٫۹', min: 25, max: 30, tone: '#f4bc3f' },
  { label: 'چاقی درجه ۱', detail: 'شاخص توده بدنی بین ۳۰ تا ۳۴٫۹', rangeLabel: '۳۰٫۰ تا ۳۴٫۹', min: 30, max: 35, tone: '#f58a42' },
  { label: 'چاقی درجه ۲', detail: 'شاخص توده بدنی بین ۳۵ تا ۳۹٫۹', rangeLabel: '۳۵٫۰ تا ۳۹٫۹', min: 35, max: 40, tone: '#ef5b4c' },
  { label: 'چاقی درجه ۳', detail: 'شاخص توده بدنی ۴۰ یا بالاتر', rangeLabel: '۴۰٫۰ و بیشتر', min: 40, max: Number.POSITIVE_INFINITY, tone: '#ca3645' },
]

const FAQS = [
  {
    question: 'BMI نرمال و سالم چقدر است؟',
    answer:
      'برای بزرگسالان ۲۰ سال به بالا، محدوده BMI سالم طبق دسته‌بندی CDC و سازمان جهانی بهداشت بین ۱۸٫۵ تا ۲۴٫۹ تعریف می‌شود. BMI یک شاخص غربالگری اولیه است و باید در کنار سایر معیارهای سلامت تفسیر شود.',
  },
  {
    question: 'فرمول محاسبه BMI چیست؟',
    answer:
      'شاخص توده بدنی برابر است با وزن به کیلوگرم تقسیم بر مجذور قد به متر (وزن ÷ (قد × قد)). برای مثال فردی با قد ۱٫۷۰ متر و وزن ۶۸ کیلوگرم، BMI حدود ۲۳٫۵ دارد.',
  },
  {
    question: 'آیا BMI برای همه افراد دقیق است؟',
    answer:
      'خیر. BMI درصد چربی بدن را مستقیم اندازه نمی‌گیرد و تفاوت میان توده عضلانی و بافت چربی را نشان نمی‌دهد. برای ورزشکاران با عضله بالا، سالمندان و دوران بارداری ممکن است به‌تنهایی معیار مناسبی نباشد.',
  },
  {
    question: 'آیا کودکان و نوجوانان می‌توانند از این جدول استفاده کنند؟',
    answer:
      'خیر. دسته‌بندی این صفحه ویژه بزرگسالان ۲۰ سال به بالاست. برای کودکان و نوجوانان باید از نمودار صدکی BMI متناسب با سن و جنسیت استفاده شود.',
  },
] as const

const ALTERNATE_LANGUAGES: Array<{ lang: SiteLanguage; path: string }> = [
  { lang: 'en', path: '/bmi-calculator/' },
  { lang: 'fa', path: '/fa/bmi-calculator/' },
]

const decimalFormatter = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 })
const androidStoreLinks = getAndroidStoreLinks('fa')

function parseNum(value: string): number {
  const normalized = normalizePersianInput(value).trim()
  if (!normalized) return Number.NaN
  return Number(normalized)
}

export default function PersianBmiCalculatorPage() {
  const router = useRouter()
  const [heightInput, setHeightInput] = useState('170')
  const [weightInput, setWeightInput] = useState('68')
  const [error, setError] = useState('')

  const result = useMemo(() => {
    const heightCm = parseNum(heightInput)
    const weightKg = parseNum(weightInput)
    if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm < 100 || heightCm > 250 || weightKg < 25 || weightKg > 350) {
      return null
    }
    const heightM = heightCm / 100
    const bmi = weightKg / (heightM ** 2)
    const category = BMI_CATEGORIES.find((item) => bmi >= item.min && bmi < item.max) ?? BMI_CATEGORIES[0]
    const healthyMin = 18.5 * (heightM ** 2)
    const healthyMax = 24.9 * (heightM ** 2)
    const markerPosition = Math.min(98, Math.max(2, ((bmi - 12) / (45 - 12)) * 100))

    return { bmi, category, healthyMin, healthyMax, markerPosition }
  }, [heightInput, weightInput])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const heightCm = parseNum(heightInput)
    const weightKg = parseNum(weightInput)
    if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
      setError('قد باید عددی بین ۱۰۰ تا ۲۵۰ سانتی‌متر باشد.')
      return
    }
    if (!Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350) {
      setError('وزن باید عددی بین ۲۵ تا ۳۵۰ کیلوگرم باشد.')
      return
    }
    setError('')
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'calculator_complete', { calculator: 'bmi_fa' })
    }
  }

  const pageJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'محاسبه آنلاین BMI (شاخص توده بدنی) و محدوده وزن سالم | کالکیلو',
      description: 'شاخص توده بدنی (BMI) بزرگسالان و محدوده وزن سالم متناسب با قد خود را آنلاین و رایگان محاسبه کنید.',
      url: `${SITE_URL}/fa/bmi-calculator/`,
      inLanguage: 'fa',
      isPartOf: { '@type': 'WebSite', name: 'Calkilo', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'محاسبه‌گر آنلاین BMI کالکیلو',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Any',
      inLanguage: 'fa',
      url: `${SITE_URL}/fa/bmi-calculator/`,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'IRR' },
      featureList: ['محاسبه آنلاین BMI بزرگسالان', 'تعیین وضعیت وزن', 'محدوده وزن سالم بر اساس قد'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'خانه', item: `${SITE_URL}/fa/` },
        { '@type': 'ListItem', position: 2, name: 'محاسبه BMI', item: `${SITE_URL}/fa/bmi-calculator/` },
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
      className="lp-page lp-page--light lp-static-page lp-calculator-page lp-bmi-page"
      dir="rtl"
      lang="fa"
      style={{
        '--lp-language-font': LANGUAGE_FONT_FAMILIES.fa,
        '--lp-display-font': LANGUAGE_DISPLAY_FONT_FAMILIES.fa,
      } as CSSProperties}
    >
      <SeoHead
        title="محاسبه آنلاین BMI (شاخص توده بدنی) و محدوده وزن سالم | کالکیلو"
        description="با وارد کردن قد و وزن، شاخص توده بدنی (BMI)، وضعیت وزن بزرگسالان و محدوده وزن سالم متناسب با قد خود را رایگان و فوری محاسبه کنید."
        path="/fa/bmi-calculator/"
        keywords={[
          'محاسبه BMI',
          'محاسبه شاخص توده بدنی',
          'محاسبه وزن ایده آل',
          'جدول BMI بزرگسالان',
          'محاسبه آنلاین BMI',
        ]}
        imagePath="/assets/hero-main.png"
        imageAlt="محاسبه‌گر آنلاین شاخص توده بدنی BMI کالکیلو"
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
          { key: 'bmi', href: '/fa/bmi-calculator/', label: 'محاسبه BMI', isActive: true },
          { key: 'calculator', href: '/fa/calorie-calculator/', label: 'کالری روزانه' },
          { key: 'foods', href: '/fa/calories/', label: 'کالری غذاها' },
          { key: 'blog', href: '/fa/blog/', label: 'بلاگ' },
        ]}
        onLanguageChange={(nextLanguage) => {
          if (nextLanguage === 'en') void router.push('/bmi-calculator/')
          else if (nextLanguage !== 'fa') void router.push(`/${nextLanguage}/`)
        }}
      />

      <main className="lp-static-main">
        <section className="lp-section lp-calculator-hero lp-bmi-hero">
          <div className="lp-container lp-calculator-hero-grid">
            <div className="lp-calculator-hero-copy">
              <nav className="food-breadcrumb" aria-label="مسیر صفحه">
                <Link href="/fa/">خانه</Link><span aria-hidden="true"> / </span><span>محاسبه BMI</span>
              </nav>
              <p className="lp-kicker">ابزار رایگان پایش وزن بزرگسالان</p>
              <h1>محاسبه آنلاین BMI (شاخص توده بدنی)</h1>
              <p>
                قد و وزن خود را وارد کنید تا شاخص توده بدنی (BMI)، دسته وزنی بزرگسالان و محدوده وزن سالم متناسب با
                قدتان را در چند ثانیه ببینید.
              </p>
              <div className="lp-calculator-benefits" aria-label="ویژگی‌های ابزار">
                <span>نتیجه فوری</span>
                <span>محدوده وزن سالم</span>
                <span>بدون ارسال اطلاعات</span>
              </div>
            </div>

            <aside className="lp-bmi-hero-stat" aria-label="محدوده BMI سالم">
              <span>محدوده وزن سالم</span>
              <strong>۱۸٫۵ تا ۲۴٫۹</strong>
              <p>محدوده مرجع بزرگسالان ۲۰ سال به بالا بر اساس دسته‌بندی CDC.</p>
            </aside>
          </div>
        </section>

        <section className="lp-calculator-tool-section" aria-labelledby="fa-bmi-heading">
          <div className="lp-container">
            <div className="lp-bmi-tool">
              <form className="lp-bmi-form" onSubmit={handleSubmit}>
                <header className="lp-bmi-form-header">
                  <div>
                    <p className="lp-calculator-eyebrow">محاسبه‌گر شاخص توده بدنی</p>
                    <h2 id="fa-bmi-heading">قد و وزن خود را وارد کنید</h2>
                  </div>
                </header>

                <p className="lp-calculator-step-copy">این دسته‌بندی برای بزرگسالان ۲۰ سال به بالا طراحی شده است.</p>

                <div className="lp-calculator-field-grid">
                  <label>
                    <span>قد</span>
                    <div className="lp-calculator-input-wrap">
                      <input inputMode="decimal" value={heightInput} onChange={(e) => { setHeightInput(e.target.value); setError('') }} required />
                      <span>سانتی‌متر</span>
                    </div>
                  </label>
                  <label>
                    <span>وزن</span>
                    <div className="lp-calculator-input-wrap">
                      <input inputMode="decimal" value={weightInput} onChange={(e) => { setWeightInput(e.target.value); setError('') }} required />
                      <span>کیلوگرم</span>
                    </div>
                  </label>
                </div>

                {error && <p className="lp-calculator-error" role="alert">{error}</p>}

                <button type="submit" className="lp-calculator-next lp-bmi-submit">محاسبه BMI</button>
                <p className="lp-bmi-privacy">اعداد واردشده فقط روی دستگاه شما محاسبه می‌شوند.</p>
              </form>

              <section
                className="lp-bmi-result"
                aria-live="polite"
                style={{ '--bmi-tone': result?.category.tone ?? '#00d448' } as CSSProperties}
              >
                <p>شاخص توده بدنی (BMI) شما</p>
                <div className="lp-bmi-number-row">
                  <strong>{result ? decimalFormatter.format(result.bmi) : '—'}</strong>
                  <span>{result ? result.category.label : 'مقدار معتبر وارد کنید'}</span>
                </div>
                <p className="lp-bmi-result-detail">
                  {result ? result.category.detail : 'قد بین ۱۰۰ تا ۲۵۰ سانتی‌متر و وزن بین ۲۵ تا ۳۵۰ کیلوگرم وارد کنید.'}
                </p>

                {result && (
                  <>
                    <div className="lp-bmi-scale" dir="ltr" role="img" aria-label={`وضعیت BMI: ${result.category.label}`}>
                      <div className="lp-bmi-scale-track">
                        <span className="is-under" />
                        <span className="is-healthy" />
                        <span className="is-over" />
                        <span className="is-obesity" />
                      </div>
                      <span className="lp-bmi-scale-marker" style={{ left: `${result.markerPosition}%` }} aria-hidden="true" />
                      <div className="lp-bmi-scale-labels" aria-hidden="true">
                        <span>۱۸٫۵</span>
                        <span>۲۵</span>
                        <span>۳۰</span>
                        <span>۴۰+</span>
                      </div>
                    </div>

                    <div className="lp-bmi-healthy-range">
                      <span>محدوده وزن سالم برای قد شما</span>
                      <strong>
                        {decimalFormatter.format(result.healthyMin)} تا {decimalFormatter.format(result.healthyMax)} کیلوگرم
                      </strong>
                    </div>
                  </>
                )}

                <p className="lp-bmi-screening-note">
                  BMI یک شاخص غربالگری است و تشخیص پزشکی محسوب نمی‌شود. تفسیر دقیق‌تر نیازمند بررسی ترکیب بدن، دور
                  کمر و سابقه سلامت توسط پزشک یا متخصص تغذیه است.
                </p>
              </section>
            </div>
          </div>
        </section>

        <section className="lp-section lp-calculator-content-section">
          <div className="lp-container lp-calculator-content-wrap">
            <section className="lp-bmi-category-card" aria-labelledby="fa-bmi-categories-heading">
              <div>
                <p className="lp-calculator-eyebrow">جدول BMI بزرگسالان</p>
                <h2 id="fa-bmi-categories-heading">تفسیر محدوده‌های شاخص توده بدنی</h2>
              </div>
              <div className="lp-bmi-category-list">
                {BMI_CATEGORIES.map((category) => {
                  const isActive = result?.category.label === category.label
                  return (
                    <article key={category.label} className={isActive ? 'is-active' : undefined}>
                      <span style={{ background: category.tone }} />
                      <div>
                        <strong>{category.label}</strong>
                        <small>{category.rangeLabel}</small>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>

            <section className="lp-calculator-content-card lp-calculator-two-column">
              <div>
                <p className="lp-calculator-eyebrow">محدودیت‌های شاخص BMI</p>
                <h2>چرا BMI همه تصویر سلامت نیست؟</h2>
                <p>
                  شاخص توده بدنی فقط نسبت وزن به قد را می‌سنجد و تفاوتی میان عضله و چربی یا محل تجمع چربی در بدن قائل
                  نمی‌شود. به همین دلیل ممکن است ورزشکاری با توده عضلانی بالا BMI بالای ۲۵ داشته باشد.
                </p>
                <div className="fa-guide-links">
                  <Link href="/fa/calorie-calculator/">محاسبه کالری مورد نیاز روزانه (TDEE){'\u00A0'}←</Link>
                  <Link href="/fa/snappfood-nutrition-calculator/">محاسبه کالری غذای اسنپ‌فود{'\u00A0'}←</Link>
                  <Link href="/fa/calories/">جدول کالری غذاهای ایرانی{'\u00A0'}←</Link>
                </div>
              </div>
              <div className="lp-calculator-callout">
                <strong>ویژه بزرگسالان ۲۰ سال به بالا</strong>
                <p>برای کودکان، نوجوانان و دوران بارداری از دسته‌بندی BMI بزرگسالان استفاده نکنید.</p>
                <a href="https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html" target="_blank" rel="noreferrer">
                  مشاهده مرجع رسمی CDC درباره دسته‌بندی BMI
                </a>
              </div>
            </section>

            <section className="lp-calculator-content-card">
              <p className="lp-calculator-eyebrow">سوالات متداول</p>
              <h2>پرسش‌های رایج درباره محاسبه BMI</h2>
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
                <p className="lp-calculator-eyebrow">فراتر از یک عدد</p>
                <h2>تغذیه روزانه و روند وزن را با کالکیلو دنبال کنید</h2>
                <p>دانلود اپ رایگان است و دارای خرید درون‌برنامه‌ای است. شرایط دسترسی را در اپ ببینید.</p>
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
