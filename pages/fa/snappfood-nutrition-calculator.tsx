import Link from 'next/link'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useMemo, useRef, useState, type ClipboardEvent, type FormEvent } from 'react'
import StaticPageLayout from '../../components/StaticPageLayout'
import SnappfoodEstimate, { type SnappfoodBasketEntry } from '../../components/SnappfoodEstimate'
import {
  isSuccessPayload,
  requestPublicSnappfoodAnalysis,
  type FoodPageAnalysisResponse,
} from '../../lib/food-page-analysis'
import { SITE_URL } from '../../lib/seo'
import {
  analysisError,
  exampleUrl,
  extractSnappfoodUrl,
  validateProductUrl,
  withProductVariation,
} from '../../lib/snappfood'
import styles from '../../styles/snappfood.module.css'

const heading = 'محاسبه کالری غذای اسنپ‌فود'
const pageDescription =
  'لینک غذای رستوران، کافه یا نانوایی در اسنپ‌فود را وارد کنید تا بدون نیاز به ورود، کالری، پروتئین، کربوهیدرات، چربی و جمع کالری سفارش‌تان را در یک صفحه ببینید.'

const RECENT_STORAGE_KEY = 'calkilo_snappfood_recent_v1'
const digits = (value: unknown) => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
const round1 = (n: number) => Math.round(n * 10) / 10

interface RecentSnappfoodItem {
  url: string
  title: string
  restaurantName?: string
  result: FoodPageAnalysisResponse
}

const example: FoodPageAnalysisResponse = {
  source_page: {
    title: 'جوجه مخصوص ۱۰ سیخ (ران)',
    restaurant_name: 'رستوران عمارت لاله',
    description: 'پنج سیخ جوجه کباب سینه مرغ بدون استخوان 200 گرمی',
  },
  quantity: 1,
  unit: 'پرس',
  summary: { calories: 1200, protein: '100', carbs: '20', fat: '70', health_score: '6/10' },
  food_list: [
    { name: 'جوجه کباب ران', calories: 1100 },
    { name: 'فلفل سبز گریل‌شده', calories: 10 },
    { name: 'روغن و مواد مزه‌دارکننده', calories: 90 },
  ],
  nutrition_facts: [
    { name: 'فیبر', value: 2 },
    { name: 'سدیم', value: 1200 },
  ],
}

const pageJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${heading} | کالکیلو`,
    description: pageDescription,
    url: `${SITE_URL}/fa/snappfood-nutrition-calculator/`,
    inLanguage: 'fa',
    isPartOf: { '@type': 'WebSite', name: 'Calkilo', url: SITE_URL },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'محاسبه‌گر کالری غذای اسنپ‌فود کالکیلو',
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Any',
    inLanguage: 'fa',
    isAccessibleForFree: true,
    url: `${SITE_URL}/fa/snappfood-nutrition-calculator/`,
    description: pageDescription,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'IRR',
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'خانه', item: `${SITE_URL}/fa/` },
      { '@type': 'ListItem', position: 2, name: heading, item: `${SITE_URL}/fa/snappfood-nutrition-calculator/` },
    ],
  },
] as const

export default function SnappfoodCalculator() {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<FoodPageAnalysisResponse | null>(null)
  const [resultUrl, setResultUrl] = useState('')
  const [basket, setBasket] = useState<SnappfoodBasketEntry[]>([])
  const [recent, setRecent] = useState<RecentSnappfoodItem[]>([])
  const busy = useRef(false)
  const autoSubmittedRef = useRef<string>('')
  const field = useRef<HTMLInputElement>(null)
  const resultSectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(RECENT_STORAGE_KEY)
      if (!saved) return
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) {
        setRecent(parsed.slice(0, 5))
      }
    } catch {
      // Ignore storage restrictions.
    }
  }, [])

  const saveRecent = useCallback((entryUrl: string, payload: FoodPageAnalysisResponse) => {
    const title = payload.source_page?.title || payload.name || 'غذای اسنپ‌فود'
    const restaurantName = payload.source_page?.restaurant_name || undefined
    setRecent(prev => {
      const next = [
        { url: entryUrl, title, restaurantName, result: payload },
        ...prev.filter(item => item.url !== entryUrl),
      ].slice(0, 5)
      try {
        window.sessionStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage restrictions.
      }
      return next
    })
  }, [])

  function edit(value: string) {
    setUrl(value)
    setError('')
    setResult(null)
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text')
    if (!pasted) return
    const extracted = extractSnappfoodUrl(pasted)
    if (extracted && extracted !== pasted.trim()) {
      event.preventDefault()
      edit(extracted)
    }
  }

  const runAnalysis = useCallback(
    async (rawInput: string, productIdOverride?: string) => {
      if (busy.current) return
      const candidate = extractSnappfoodUrl(rawInput)
      const targetUrl = productIdOverride ? withProductVariation(candidate, productIdOverride) : candidate
      const invalid = validateProductUrl(targetUrl)
      if (invalid) {
        setResult(null)
        setError(invalid)
        field.current?.focus()
        return
      }
      if (targetUrl !== rawInput) {
        setUrl(targetUrl)
      }
      busy.current = true
      setLoading(true)
      setError('')
      setResult(null)
      try {
        const { response, payload } = await requestPublicSnappfoodAnalysis(targetUrl, {
          language: 'fa',
          productId: productIdOverride,
          signal: AbortSignal.timeout(120000),
        })
        if (response.ok && isSuccessPayload(payload) && payload.status === 'success') {
          setResult(payload)
          setResultUrl(targetUrl)
          saveRecent(targetUrl, payload)
          requestAnimationFrame(() => {
            resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          })
        } else {
          setError(analysisError(response.status))
        }
      } catch {
        setError('ارتباط با سرویس برقرار نشد یا زمان پاسخ به پایان رسید. اتصال اینترنت را بررسی کنید.')
      } finally {
        busy.current = false
        setLoading(false)
      }
    },
    [saveRecent],
  )

  useEffect(() => {
    if (!router.isReady) return
    const queryUrl = typeof router.query.url === 'string' ? router.query.url.trim() : ''
    if (!queryUrl || autoSubmittedRef.current === queryUrl) return
    autoSubmittedRef.current = queryUrl
    const cleaned = extractSnappfoodUrl(queryUrl)
    setUrl(cleaned)
    if (!validateProductUrl(cleaned)) {
      void runAnalysis(cleaned)
    }
  }, [router.isReady, router.query.url, runAnalysis])

  async function submit(event: FormEvent) {
    event.preventDefault()
    await runAnalysis(url)
  }

  function handleAddToBasket(entry: SnappfoodBasketEntry) {
    setBasket(prev => [...prev, entry])
  }

  const basketTotals = useMemo(() => {
    return basket.reduce(
      (acc, item) => ({
        calories: round1(acc.calories + item.calories),
        protein: round1(acc.protein + item.protein),
        carbs: round1(acc.carbs + item.carbs),
        fat: round1(acc.fat + item.fat),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    )
  }, [basket])

  return (
    <StaticPageLayout
      lang="fa"
      path="/snappfood-nutrition-calculator/"
      activeNav="snappfood"
      kicker="ابزار آنلاین اسنپ‌فود"
      hasLocalizedVersions={false}
      title={`${heading} | تخمین آنلاین کالری و ماکرو غذاهای اسنپ‌فود - کالکیلو`}
      heading={heading}
      description={pageDescription}
      keywords={[
        'محاسبه کالری غذای اسنپ فود',
        'کالری غذاهای رستورانی',
        'ارزش غذایی منوی اسنپ فود',
        'تخمین کالری غذا آنلاین',
        'کالری شمار اسنپ فود',
      ]}
      jsonLd={pageJsonLd}
      intro="لینک هر غذا را از منوی رستوران، کافه یا نانوایی در اسنپ‌فود وارد کنید تا در همین صفحه، کالری، پروتئین، کربوهیدرات، چربی و جمع سفارش‌تان را ببینید."
    >
      <nav className="food-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/fa/">خانه</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{heading}</span>
      </nav>

      <div className={styles.workspace}>
        <div className={styles.grid}>
          <form className={styles.card} noValidate onSubmit={submit}>
            <div className={styles.badgeRow}>
              <span className={styles.badge}>آنلاین و رایگان در یک صفحه</span>
              <span className={`${styles.badge} ${styles.badgeMuted}`}>بدون نیاز به ورود</span>
            </div>
            <h2>تحلیل غذای اسنپ‌فود شما</h2>
            <label htmlFor="product-url">لینک غذای اسنپ‌فود (یا متن اشتراک‌گذاری اپ)</label>
            <input
              ref={field}
              id="product-url"
              dir="ltr"
              type="url"
              inputMode="url"
              autoComplete="url"
              placeholder="https://snappfood.ir/restaurant/menu/…"
              value={url}
              disabled={loading}
              onPaste={handlePaste}
              onChange={e => edit(e.target.value)}
            />
            <div className={styles.inputActions}>
              <button
                type="button"
                className={styles.fill}
                disabled={loading}
                onClick={() => {
                  edit(exampleUrl)
                  field.current?.focus()
                }}
              >
                پر کردن با لینک نمونه (جوجه مخصوص)
              </button>
              {url && (
                <button
                  type="button"
                  className={styles.fill}
                  disabled={loading}
                  onClick={() => {
                    edit('')
                    field.current?.focus()
                  }}
                >
                  پاک کردن
                </button>
              )}
            </div>

            <div className={styles.submitRow}>
              <button type="submit" className="lp-btn lp-btn--solid" disabled={loading}>
                {loading ? 'در حال محاسبه کالری…' : 'محاسبه کالری و ارزش غذایی'}
              </button>
              <Link href="/fa/#download">نصب اپ کالکیلو برای ثبت روزانه ←</Link>
            </div>

            <p className={styles.notice}>
              لینک محصولات رستوران، کافه، شیرینی‌فروشی، آبمیوه‌بستنی و نانوایی در snappfood.ir پشتیبانی می‌شود.
            </p>

            <div role="status" aria-live="polite">
              {loading && (
                <div className={styles.statusBox}>
                  <span className={styles.spinner} aria-hidden="true" />
                  <span>در حال دریافت مشخصات غذا از اسنپ‌فود و محاسبه ارزش غذایی…</span>
                </div>
              )}
              {!loading && result && <span className="sr-only">تحلیل غذا آماده است.</span>}
            </div>

            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}

            {recent.length > 0 && (
              <div className={styles.recentWrap}>
                <p className={styles.recentTitle}>تحلیل‌های اخیر شما در این نشست:</p>
                <div className={styles.variationList}>
                  {recent.map(item => (
                    <button
                      key={item.url}
                      type="button"
                      className={styles.chip}
                      disabled={loading}
                      onClick={() => {
                        setUrl(item.url)
                        setError('')
                        setResult(item.result)
                        setResultUrl(item.url)
                      }}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          <div ref={resultSectionRef}>
            {result ? (
              <SnappfoodEstimate
                key={resultUrl || 'live-result'}
                result={result}
                url={resultUrl || url.trim()}
                loadingVariation={loading}
                onSelectVariation={variationId => void runAnalysis(resultUrl || url, variationId)}
                onAddToBasket={handleAddToBasket}
              />
            ) : (
              <SnappfoodEstimate
                result={example}
                url={exampleUrl}
                example
                onAddToBasket={handleAddToBasket}
              />
            )}
          </div>
        </div>

        {basket.length > 0 && (
          <section className={styles.card} aria-label="سبد کالری سفارش اسنپ‌فود">
            <div className={styles.badgeRow}>
              <span className={styles.badge}>جمع کل سفارش در یک صفحه</span>
              <span className={`${styles.badge} ${styles.badgeMuted}`}>
                {digits(basket.length)} مورد
              </span>
            </div>
            <h2>سبد کالری این وعده اسنپ‌فود</h2>
            <dl className={styles.metrics}>
              <div className={styles.metricHero}>
                <dt>جمع کل انرژی</dt>
                <dd>{digits(basketTotals.calories)} کیلوکالری</dd>
              </div>
              <div>
                <dt>جمع پروتئین</dt>
                <dd>{digits(basketTotals.protein)} گرم</dd>
              </div>
              <div>
                <dt>جمع کربوهیدرات</dt>
                <dd>{digits(basketTotals.carbs)} گرم</dd>
              </div>
              <div>
                <dt>جمع چربی</dt>
                <dd>{digits(basketTotals.fat)} گرم</dd>
              </div>
            </dl>

            <ul className={styles.basketList}>
              {basket.map((item, idx) => (
                <li key={item.id} className={styles.basketItem}>
                  <div>
                    <strong>{item.title}</strong>
                    <div className={styles.basketItemMeta}>
                      {item.restaurantName ? `${item.restaurantName} · ` : ''}
                      {item.quantityLabel} · {digits(item.calories)} کیلوکالری · پروتئین {digits(item.protein)} گرم · کربوهیدرات{' '}
                      {digits(item.carbs)} گرم · چربی {digits(item.fat)} گرم
                    </div>
                  </div>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => setBasket(prev => prev.filter((_, i) => i !== idx))}
                    aria-label={`حذف ${item.title} از سبد`}
                  >
                    حذف
                  </button>
                </li>
              ))}
            </ul>

            <button type="button" className={styles.fill} onClick={() => setBasket([])}>
              پاک کردن کل سبد
            </button>
          </section>
        )}

        <section className="lp-static-card">
          <h2>چطور در ۳ مرحله کالری غذای اسنپ‌فود را حساب کنیم؟</h2>
          <div className={styles.stepsGrid}>
            <div className={styles.stepCard}>
              <span className={styles.stepNum}>۱</span>
              <h3>غذا را در اسنپ‌فود باز کنید</h3>
              <p>در سایت یا اپلیکیشن اسنپ‌فود وارد منوی رستوران یا کافه شوید و روی غذای دلخواه کلیک کنید.</p>
            </div>
            <div className={styles.stepCard}>
              <span className={styles.stepNum}>۲</span>
              <h3>لینک غذا را کپی کنید</h3>
              <p>آدرس صفحه محصول (URL) را کپی کنید یا گزینه اشتراک‌گذاری را بزنید و مستقیم در کادر بالا جای‌گذاری کنید.</p>
            </div>
            <div className={styles.stepCard}>
              <span className={styles.stepNum}>۳</span>
              <h3>کالری، سهم و جمع سفارش را ببینید</h3>
              <p>کالری و ماکروها محاسبه می‌شوند؛ می‌توانید سهم مصرفی را تغییر دهید یا چند غذا را به سبد وعده اضافه کنید.</p>
            </div>
          </div>

          <ul className="lp-policy-list">
            <li>خروجی این ابزار یک تخمین هوشمند بر اساس نام، توضیحات و تصویر منوی اسنپ‌فود است و اندازه‌گیری آزمایشگاهی رستوران نیست.</li>
            <li>روغن پخت، سس اضافه، نان، برنج همراه یا نوشیدنی در هر رستوران ممکن است متفاوت باشد؛ برای دقت بیشتر کنارغذاها را هم به سبد اضافه کنید.</li>
            <li>برای ثبت سابقه روزانه، تحلیل عکس غذا و پیگیری هدف کاهش یا افزایش وزن، اپلیکیشن کالکیلو را دریافت کنید.</li>
          </ul>

          <div className="fa-guide-links">
            <Link href="/fa/#online-calorie-counter">کالری شمار آنلاین غذاهای ایرانی ←</Link>
            <Link href="/fa/calories/">جدول کالری غذاهای ایرانی ←</Link>
            <Link href="/fa/calorie-calculator/">محاسبه کالری مورد نیاز روزانه (TDEE) ←</Link>
            <Link href="/fa/bmi-calculator/">محاسبه آنلاین BMI ←</Link>
          </div>
        </section>
      </div>
    </StaticPageLayout>
  )
}
