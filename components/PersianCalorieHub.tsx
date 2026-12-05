import { trackUiEvent } from '../lib/analytics'
import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { FOOD_CALORIE_PAGES } from '../lib/food-calorie-pages'
import { matchesCalculatorFood, parseFoodWeight } from '../lib/food-calculator'
import { extractSnappfoodUrl, validateProductUrl } from '../lib/snappfood'

const format = (value: number) => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(value)

export default function PersianCalorieHub() {
  const router = useRouter()
  const hasTrackedCompletion = useRef(false)
  const [query, setQuery] = useState('')
  const [slug, setSlug] = useState('rice')
  const [grams, setGrams] = useState('100')
  const [items, setItems] = useState<{ name: string; grams: number; calories: number }[]>([])
  const [snappfoodUrl, setSnappfoodUrl] = useState('')
  const [snappfoodError, setSnappfoodError] = useState('')

  function submitSnappfood(event: FormEvent) {
    event.preventDefault()
    const extracted = extractSnappfoodUrl(snappfoodUrl)
    if (!extracted) {
      void router.push('/fa/snappfood-nutrition-calculator/')
      return
    }
    const invalid = validateProductUrl(extracted)
    if (invalid) {
      setSnappfoodError(invalid)
      return
    }
    setSnappfoodError('')
    void router.push(`/fa/snappfood-nutrition-calculator/?url=${encodeURIComponent(extracted)}`)
  }
  const matches = FOOD_CALORIE_PAGES.filter(item => matchesCalculatorFood(item, query))
  const food = matches.find(item => item.slug === slug) ?? matches[0]
  const weight = parseFoodWeight(grams)
  const valid = weight !== null
  const calories = food && valid ? (food.nutrition?.caloriesPer100g ?? food.estimate!.caloriesPer100g) * weight / 100 : 0
  return <section className="lp-section" id="online-calorie-counter" dir="rtl" aria-labelledby="online-counter-title">
    <div className="lp-container"><div className="lp-static-card">
      <h2 id="online-counter-title">کالری شمار آنلاین غذا؛ بدون نصب و رایگان</h2>
      <p>غذا را پیدا کنید، وزن آماده مصرف را وارد کنید و کالری وعده‌ها را جمع بزنید. این فهرست فقط تا زمان باز بودن صفحه نگه داشته می‌شود و با بارگذاری دوباره پاک می‌شود.</p>
      <div className="food-filters">
        <label htmlFor="hub-search">جست‌وجوی غذای ایرانی<input id="hub-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="برنج، فلافل، پیتزا…" /></label>
        <label htmlFor="hub-food">انتخاب غذا<select id="hub-food" value={food?.slug ?? ''} disabled={!food} onChange={e => setSlug(e.target.value)}>
          {!food && <option value="">غذایی پیدا نشد</option>}
          {matches.map(item => <option key={item.slug} value={item.slug}>{item.nameFa}</option>)}
        </select></label>
        <label htmlFor="hub-grams">وزن غذای آماده (گرم)<input id="hub-grams" inputMode="decimal" value={grams} onChange={e => setGrams(e.target.value)} aria-invalid={!valid} aria-describedby="hub-result" /></label>
      </div>
      {!matches.length && <p role="status">غذایی پیدا نشد؛ نام کوتاه‌تر را امتحان کنید یا بانک کامل غذا را ببینید.</p>}
      {food && <p>{food.nutrition?.preparation ?? food.estimate?.preparation} · <Link href={`/fa/calories/${food.slug}/`}>منبع و ارزش غذایی {food.nameFa}{'\u00A0'}←</Link></p>}
      <p><output id="hub-result" aria-live="polite">{!food ? 'برای محاسبه، یک غذای موجود را جست‌وجو و انتخاب کنید.' : valid ? `${format(calories)} کیلوکالری تخمینی برای ${format(weight)} گرم ${food.nameFa}` : 'وزن باید بیشتر از صفر و حداکثر ۵۰۰۰ گرم باشد.'}</output></p>
      <button type="button" className="lp-btn lp-btn--solid" disabled={!valid || !food} onClick={() => {
        if (!food || weight === null) return
        setItems(current => [...current, { name: food.nameFa, grams: weight, calories }])
        if (!hasTrackedCompletion.current) {
          trackUiEvent('calculator_complete', 'online_calorie_counter', { calculator: 'food_portion' })
          hasTrackedCompletion.current = true
        }
      }}>افزودن به جمع وعده‌ها</button>
      {items.length > 0 && <>
        <ul className="lp-policy-list">{items.map((item, index) => <li key={index}>{item.name}، {format(item.grams)} گرم: {format(item.calories)} کیلوکالری <button type="button" onClick={() => setItems(current => current.filter((_, i) => i !== index))} aria-label={`حذف ${item.name}، ردیف ${index + 1}`}>حذف</button></li>)}</ul>
        <p role="status"><strong>جمع: {format(items.reduce((sum, item) => sum + item.calories, 0))} کیلوکالری تخمینی</strong></p>
      </>}
      <p>دستور غذا، روغن و سس می‌توانند نتیجه را تغییر دهند. عدد مرجع را فقط برای غذای مشابه به کار ببرید و کنارغذاها را جدا اضافه کنید.</p>
      <details>
        <summary>روش محاسبه کالری غذا و تفاوت آن با نیاز روزانه</summary>
        <p>کالری وعده = کالری در ۱۰۰ گرم × وزن غذای آماده ÷ ۱۰۰. برای مثال، ۲۰۰ گرم برنج پخته از نمونه ۱۳۰ کیلوکالری، ۲۶۰ کیلوکالری دارد؛ روغن و خورشت را جدا حساب کنید.</p>
        <p>این ابزار کالری غذای انتخاب‌شده را جمع می‌زند و نیاز انرژی روزانه بدن را محاسبه نمی‌کند. محاسبه با وزن در مرورگر رایگان و بدون نصب است؛ تحلیل عکس و نگهداری سابقه روزانه در اپ انجام می‌شود و شرایط دسترسی آن متفاوت است.</p>
      </details>
      <div className="snappfood-quick-card" id="snappfood-calorie-counter">
        <h3>محاسبه آنلاین کالری غذای اسنپ‌فود</h3>
        <p>لینک غذای انتخابی‌تان در منوی اسنپ‌فود را اینجا وارد کنید تا در یک صفحه، کالری، پروتئین، کربوهیدرات، چربی و جمع سفارش‌تان محاسبه شود.</p>
        <form className="snappfood-quick-form" onSubmit={submitSnappfood} noValidate>
          <label className="sr-only" htmlFor="hub-snappfood-url">لینک غذای اسنپ‌فود</label>
          <input
            id="hub-snappfood-url"
            dir="ltr"
            type="url"
            inputMode="url"
            placeholder="snappfood.ir/restaurant/menu/…"
            value={snappfoodUrl}
            onChange={e => {
              setSnappfoodUrl(e.target.value)
              setSnappfoodError('')
            }}
          />
          <button type="submit" className="lp-btn lp-btn--solid">محاسبه کالری اسنپ‌فود</button>
          <Link className="lp-btn lp-btn--outline" href="/fa/snappfood-nutrition-calculator/">باز کردن صفحه ابزار</Link>
        </form>
        {snappfoodError && <p role="alert">{snappfoodError}</p>}
      </div>
      <div className="fa-guide-links">
        <Link href="/fa/calorie-calculator/">محاسبه کالری مورد نیاز روزانه (BMR و TDEE){'\u00A0'}←</Link>
        <Link href="/fa/bmi-calculator/">محاسبه آنلاین BMI و وزن سالم{'\u00A0'}←</Link>
        <Link href="/fa/snappfood-nutrition-calculator/">محاسبه کالری غذای اسنپ‌فود{'\u00A0'}←</Link>
        <Link href="/fa/calories/">بانک کامل غذا و جدول ماکروها{'\u00A0'}←</Link>
        <Link href="/fa/photo-calorie-calculator/">تحلیل عکس غذا در اپ{'\u00A0'}←</Link>
        <Link href="/fa/ai-calorie-tracker/">ثبت سابقه روزانه و ماکروها در اپ{'\u00A0'}←</Link>
      </div>
      <div aria-label="کالری پرجست‌وجوترین غذاهای ایرانی">
        <h3>کالری پرجست‌وجوترین غذاهای ایرانی</h3>
        <div className="fa-guide-links">
          {['rice', 'ghormeh-sabzi', 'gheymeh', 'koobideh', 'joojeh-kebab', 'falafel', 'pizza', 'adas-polo', 'fesenjan', 'zereshk-polo', 'ash-reshteh', 'kotlet'].map((itemSlug) => {
            const item = FOOD_CALORIE_PAGES.find((f) => f.slug === itemSlug)
            return item ? <Link key={item.slug} href={`/fa/calories/${item.slug}/`}>کالری {item.nameFa}</Link> : null
          })}
        </div>
      </div>
      <noscript><p>برای محاسبه تعاملی جاوااسکریپت را فعال کنید. جدول‌های کالری و منابع در بانک غذا بدون آن هم قابل خواندن هستند.</p></noscript>
    </div></div>
  </section>
}
