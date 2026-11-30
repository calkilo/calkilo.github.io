import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import StaticPageLayout from '../../components/StaticPageLayout'
import SnappfoodEstimate from '../../components/SnappfoodEstimate'
import { getAnalysisAuth, requestFoodPageAnalysis, isSuccessPayload, type FoodPageAnalysisResponse } from '../../lib/food-page-analysis'
import { SITE_URL } from '../../lib/seo'
import { exampleUrl, analysisError, validateProductUrl } from '../../lib/snappfood'
import styles from '../../styles/snappfood.module.css'

const heading = 'محاسبه کالری غذای اسنپ‌فود'
const pageDescription =
  'کالری، پروتئین، کربوهیدرات و چربی غذای انتخابی‌تان در اسنپ‌فود را با لینک غذا تخمین بزنید و نمونه تحلیل یک پرس جوجه کباب را ببینید.'

const example: FoodPageAnalysisResponse = {
  source_page: { title: 'جوجه مخصوص ۱۰ سیخ (ران)', restaurant_name: 'رستوران عمارت لاله' },
  quantity: 1, unit: 'پرس',
  summary: { calories: 1200, protein: '100', carbs: '20', fat: '70', health_score: '6/10' },
  food_list: [{ name: 'جوجه کباب ران', calories: 1100 }, { name: 'فلفل سبز گریل‌شده', calories: 10 }, { name: 'روغن و مواد مزه‌دارکننده', calories: 90 }],
  nutrition_facts: [{ name: 'فیبر', value: 2 }, { name: 'سدیم', value: 1200 }],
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
    url: `${SITE_URL}/fa/snappfood-nutrition-calculator/`,
    description: pageDescription,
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
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<FoodPageAnalysisResponse | null>(null)
  const busy = useRef(false)
  const field = useRef<HTMLInputElement>(null)
  function edit(value: string) { setUrl(value); setError(''); setResult(null) }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy.current) return
    setResult(null)
    const invalid = validateProductUrl(url)
    if (invalid) { setError(invalid); field.current?.focus(); return }
    busy.current = true
    setLoading(true)
    setError('')
    try {
      const { accessToken, requiresSignIn } = getAnalysisAuth(true)
      if (requiresSignIn) { setError(analysisError(401)); return }
      const { response, payload } = await requestFoodPageAnalysis(url, accessToken, false, AbortSignal.timeout(120000))
      if (response.ok && isSuccessPayload(payload) && payload.status === 'success') setResult(payload)
      else setError(analysisError(response.status))
    } catch {
      setError('ارتباط با سرویس برقرار نشد یا زمان پاسخ به پایان رسید. اتصال اینترنت را بررسی کنید.')
    } finally { busy.current = false; setLoading(false) }
  }
  return <StaticPageLayout lang="fa" path="/snappfood-nutrition-calculator/" hasLocalizedVersions={false}
    title={`${heading} | تخمین کالری و ماکرو غذاهای رستورانی - کالکیلو`} heading={heading}
    description={pageDescription}
    keywords={['محاسبه کالری غذای اسنپ فود', 'کالری غذاهای رستورانی', 'ارزش غذایی منوی اسنپ فود', 'تخمین کالری غذا آنلاین']}
    jsonLd={pageJsonLd}
    intro="لینک غذا را از منوی رستوران کپی کنید تا کالری و مواد مغذی همان گزینه را برای یک وعده ببینید.">
    <nav className="food-breadcrumb" aria-label="مسیر صفحه"><Link href="/fa/">خانه</Link><span aria-hidden="true"> / </span><span aria-current="page">{heading}</span></nav>
    <div className={styles.grid}>
      <form className={styles.card} noValidate onSubmit={submit}>
        <h2>تحلیل غذای شما</h2>
        <label htmlFor="product-url">لینک غذای اسنپ‌فود</label>
        <input ref={field} id="product-url" dir="ltr" type="url" inputMode="url" autoComplete="url"
          placeholder="https://snappfood.ir/…" value={url} disabled={loading} onChange={e => edit(e.target.value)} />
        <button type="button" className={styles.fill} disabled={loading} onClick={() => { edit(exampleUrl); field.current?.focus() }}>استفاده از لینک نمونه</button>
        <p id="coin-notice">تحلیل با حساب کالکیلو انجام می‌شود و ممکن است از موجودی شما سکه کم کند.</p>
        <button type="submit" className="lp-btn lp-btn--solid" disabled={loading} aria-describedby="coin-notice">محاسبه ارزش غذایی</button>
        <p><Link href="/fa/#download">دریافت اپ کالکیلو برای ورود به حساب</Link></p>
        <div role="status">{loading ? 'در حال تحلیل غذا…' : result ? 'تحلیل غذا آماده است.' : ''}</div>
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </form>
      {result && <SnappfoodEstimate result={result} url={url.trim()} />}
      <SnappfoodEstimate result={example} url={exampleUrl} example />
    </div>

    <section className="lp-static-card">
      <h2>چطور کالری غذای سفارش‌داده‌شده در اسنپ‌فود را محاسبه کنیم؟</h2>
      <p>برای بسیاری از غذاهای رستورانی در اسنپ‌فود جدول ارزش غذایی درج نشده است. کافی است صفحه محصول یا گزینه مورد نظرتان را در سایت اسنپ‌فود باز کنید، آدرس صفحه (URL) را کپی کرده و در کادر بالا وارد کنید تا کالکیلو بر اساس نام، توضیحات و ترکیب معمول آن غذا، تخمینی از کالری، پروتئین، کربوهیدرات و چربی نمایش دهد.</p>
      <ul className="lp-policy-list">
        <li>خروجی این ابزار یک تخمین بر اساس توضیحات منو است و اندازه‌گیری آزمایشگاهی رستوران محسوب نمی‌شود.</li>
        <li>روغن پخت، سس اضافه، نان، برنج همراه یا نوشیدنی ممکن است در هر رستوران متفاوت باشند و باید بررسی شوند.</li>
        <li>اگر بدون ورود به حساب می‌خواهید کالری غذای ایرانی را با وزن حساب کنید، از ابزار رایگان صفحه اصلی یا بانک غذا استفاده کنید.</li>
      </ul>
      <div className="fa-guide-links">
        <Link href="/fa/#online-calorie-counter">کالری شمار آنلاین غذا (رایگان و بدون ورود) ←</Link>
        <Link href="/fa/calories/">جدول کالری غذاهای ایرانی ←</Link>
        <Link href="/fa/calorie-calculator/">محاسبه کالری مورد نیاز روزانه (TDEE) ←</Link>
        <Link href="/fa/bmi-calculator/">محاسبه آنلاین BMI ←</Link>
      </div>
    </section>
  </StaticPageLayout>
}
