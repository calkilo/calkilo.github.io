import Image from 'next/image'
import { useRef, useState } from 'react'
import type { FoodPageAnalysisResponse } from '../lib/food-page-analysis'
import { parseMacroNumber, scaleNumeric, validateProductUrl } from '../lib/snappfood'
import styles from '../styles/snappfood.module.css'

const digits = (value: unknown) => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
const present = (value: unknown) => value != null && value !== ''

function measure(value: unknown, unit = '', multiplier = 1) {
  const raw = String(value).trim()
  if (/^[-+]?\d+(?:\.\d+)?$/.test(raw)) {
    const scaled = multiplier === 1 ? raw : String(scaleNumeric(Number(raw), multiplier))
    return [digits(scaled), unit].filter(Boolean).join(' ')
  }
  return raw
}

const factUnits = new Map([
  ['پروتئین', 'گرم'],
  ['کربوهیدرات', 'گرم'],
  ['چربی', 'گرم'],
  ['فیبر', 'گرم'],
  ['سدیم', 'میلی‌گرم'],
  ['قند', 'گرم'],
  ['چربی اشباع', 'گرم'],
  ['کلسترول', 'میلی‌گرم'],
])

const PORTION_OPTIONS = [
  { value: 0.5, label: '۰٫۵×' },
  { value: 1, label: '۱×' },
  { value: 1.5, label: '۱٫۵×' },
  { value: 2, label: '۲×' },
] as const

export interface SnappfoodBasketEntry {
  id: string
  title: string
  restaurantName?: string
  multiplier: number
  quantityLabel: string
  calories: number
  protein: number
  carbs: number
  fat: number
  url: string
}

export default function SnappfoodEstimate({
  result,
  url,
  example = false,
  loadingVariation = false,
  onSelectVariation,
  onAddToBasket,
}: {
  result: FoodPageAnalysisResponse
  url: string
  example?: boolean
  loadingVariation?: boolean
  onSelectVariation?: (variationId: string) => void
  onAddToBasket?: (entry: SnappfoodBasketEntry) => void
}) {
  const [multiplier, setMultiplier] = useState<number>(1)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const entryCount = useRef(0)

  const source = result.source_page
  const summary = result.summary
  const title = source?.title || result.name || 'ارزش غذایی'
  const link = source?.url && !validateProductUrl(source.url) ? source.url : url
  const image = [source?.image_url, source?.used_image_url].find(
    src => typeof src === 'string' && /^https:\/\/(?:[\w-]+\.)*snappfood\.ir\//i.test(src),
  )

  const caloriesNum = parseMacroNumber(summary?.calories)
  const proteinNum = parseMacroNumber(summary?.protein)
  const carbsNum = parseMacroNumber(summary?.carbs)
  const fatNum = parseMacroNumber(summary?.fat)

  const scaledCalories = caloriesNum != null ? scaleNumeric(caloriesNum, multiplier) : null
  const scaledProtein = proteinNum != null ? scaleNumeric(proteinNum, multiplier) : null
  const scaledCarbs = carbsNum != null ? scaleNumeric(carbsNum, multiplier) : null
  const scaledFat = fatNum != null ? scaleNumeric(fatNum, multiplier) : null

  const macroKcalTotal =
    (scaledProtein ?? 0) * 4 + (scaledCarbs ?? 0) * 4 + (scaledFat ?? 0) * 9
  const proteinPct = macroKcalTotal > 0 ? Math.round(((scaledProtein ?? 0) * 400) / macroKcalTotal) : 0
  const carbsPct = macroKcalTotal > 0 ? Math.round(((scaledCarbs ?? 0) * 400) / macroKcalTotal) : 0
  const fatPct = macroKcalTotal > 0 ? Math.max(0, 100 - proteinPct - carbsPct) : 0

  const metrics = [
    ['انرژی', scaledCalories ?? summary?.calories, 'کیلوکالری', true],
    ['پروتئین', scaledProtein ?? String(summary?.protein ?? '').split('/')[0].trim(), 'گرم', false],
    ['کربوهیدرات', scaledCarbs ?? String(summary?.carbs ?? '').split('/')[0].trim(), 'گرم', false],
    ['چربی', scaledFat ?? String(summary?.fat ?? '').split('/')[0].trim(), 'گرم', false],
  ] as const

  const foods = result.food_list?.filter(item => item?.name)
  const facts = result.nutrition_facts?.filter(fact => fact?.name && present(fact.value))
  const variations = source?.available_variations?.filter(v => v?.id && v?.title) ?? []
  const activeVariationId = source?.selected_variation_id ?? null

  const rawQuantity = parseMacroNumber(result.quantity)
  const scaledQuantityText =
    rawQuantity != null
      ? `${digits(scaleNumeric(rawQuantity, multiplier))} ${result.unit ?? ''}`.trim()
      : [present(result.quantity) ? digits(result.quantity) : '', result.unit ?? ''].filter(Boolean).join(' ')

  function handleAdd() {
    if (!onAddToBasket) return
    entryCount.current += 1
    onAddToBasket({
      id: `${link}-${multiplier}-${entryCount.current}`,
      title,
      restaurantName: source?.restaurant_name || undefined,
      multiplier,
      quantityLabel: scaledQuantityText || '۱ پرس',
      calories: scaledCalories ?? 0,
      protein: scaledProtein ?? 0,
      carbs: scaledCarbs ?? 0,
      fat: scaledFat ?? 0,
      url: link,
    })
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 2000)
  }

  return (
    <section
      className={`${styles.card} ${!example ? styles.resultCard : ''}`}
      aria-label={example ? 'نمونه تحلیل' : 'نتیجه تحلیل شما'}
    >
      <div className={styles.badgeRow}>
        <span className={example ? `${styles.badge} ${styles.badgeMuted}` : styles.badge}>
          {example ? 'نمونه تحلیل' : 'نتیجه تحلیل شما'}
        </span>
        {!example && result.cached && (
          <span className={`${styles.badge} ${styles.badgeMuted}`}>پاسخ فوری از حافظه</span>
        )}
      </div>

      <div className={styles.headerBlock}>
        <div>
          <h2>{title}</h2>
          {source?.restaurant_name && <p className={styles.restaurant}>{source.restaurant_name}</p>}
        </div>
        {image && (
          <Image
            unoptimized
            className={styles.photo}
            src={image}
            alt={title}
            width="88"
            height="88"
            loading="lazy"
          />
        )}
      </div>

      {source?.description && <p className={styles.description}>{source.description}</p>}

      {(example || (title === 'جوجه مخصوص ۱۰ سیخ (ران)' && source?.description?.includes('پنج سیخ جوجه کباب سینه'))) && (
        <p className={styles.discrepancy}>
          در عنوان منو «۱۰ سیخ ران» و در توضیح غذا «۵ سیخ سینه» آمده است. مبنای این تخمین، ۱۰ سیخ ران در عنوان منو است.
        </p>
      )}

      <p>
        <strong>ارزش غذایی تخمینی</strong>
        {scaledQuantityText ? ` · ${scaledQuantityText}` : ''}
      </p>

      <div className={styles.portionBar} role="group" aria-label="تنظیم سهم مصرفی">
        <span className={styles.portionLabel}>میزان مصرف:</span>
        {PORTION_OPTIONS.map(opt => (
          <button
            key={opt.value}
            type="button"
            className={`${styles.chip} ${multiplier === opt.value ? styles.chipActive : ''}`}
            aria-pressed={multiplier === opt.value}
            onClick={() => setMultiplier(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <dl className={styles.metrics}>
        {metrics.map(
          ([label, value, unit, hero]) =>
            present(value) && (
              <div key={label} className={hero ? styles.metricHero : undefined}>
                <dt>{label}</dt>
                <dd>{measure(value, unit)}</dd>
              </div>
            ),
        )}
      </dl>

      {macroKcalTotal > 0 && (
        <div className={styles.macroBarWrap} aria-label="سهم کالری از درشت‌مغذی‌ها">
          <div className={styles.macroBar} aria-hidden="true">
            {proteinPct > 0 && <span className={styles.macroProtein} style={{ width: `${proteinPct}%` }} />}
            {carbsPct > 0 && <span className={styles.macroCarbs} style={{ width: `${carbsPct}%` }} />}
            {fatPct > 0 && <span className={styles.macroFat} style={{ width: `${fatPct}%` }} />}
          </div>
          <div className={styles.macroLegend}>
            <span>
              <span className={`${styles.dot} ${styles.macroProtein}`} />
              پروتئین {digits(proteinPct)}٪
            </span>
            <span>
              <span className={`${styles.dot} ${styles.macroCarbs}`} />
              کربوهیدرات {digits(carbsPct)}٪
            </span>
            <span>
              <span className={`${styles.dot} ${styles.macroFat}`} />
              چربی {digits(fatPct)}٪
            </span>
          </div>
        </div>
      )}

      {!example && variations.length > 1 && onSelectVariation && (
        <div className={styles.variationsBox}>
          <p className={styles.variationsTitle}>گزینه‌های دیگر همین غذا در منو:</p>
          <div className={styles.variationList}>
            {variations.map(variation => {
              const isCurrent = activeVariationId === variation.id
              return (
                <button
                  key={variation.id}
                  type="button"
                  disabled={loadingVariation || isCurrent}
                  className={`${styles.chip} ${isCurrent ? styles.chipActive : ''}`}
                  aria-pressed={isCurrent}
                  onClick={() => onSelectVariation(variation.id)}
                >
                  {variation.title}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {onAddToBasket && scaledCalories != null && (
        <div className={styles.cardActions}>
          <button type="button" className={styles.secondaryBtn} onClick={handleAdd}>
            {addedFeedback ? '✓ به سبد سفارش اضافه شد' : '+ افزودن به سبد این سفارش'}
          </button>
        </div>
      )}

      <details open={!example}>
        <summary>جزئیات ارزش غذایی تخمینی</summary>
        {Boolean(foods?.length) && (
          <>
            <h3>اجزای غذا</h3>
            <ul>
              {foods?.map((item, i) => (
                <li key={i}>
                  {item.name}
                  {present(item.calories) && ' · ' + measure(item.calories, 'کیلوکالری', multiplier)}
                </li>
              ))}
            </ul>
          </>
        )}
        {Boolean(facts?.length) && (
          <>
            <h3>مواد مغذی</h3>
            <ul>
              {facts?.map((fact, i) => {
                const row = (
                  <>
                    {fact.name} · {measure(fact.value, factUnits.get(fact.name!), multiplier)}
                  </>
                )
                return <li key={i}>{fact.bold ? <strong>{row}</strong> : row}</li>
              })}
            </ul>
          </>
        )}
        {summary?.health_score && (
          <p>
            امتیاز سلامت: <bdi dir="ltr">{digits(summary.health_score)}</bdi>
          </p>
        )}
        <a href={link} rel="noreferrer" target="_blank">
          مشاهده غذا در اسنپ‌فود ↗
        </a>
      </details>

      {present(result.coins_charged) && <p>سکه مصرف‌شده: {digits(result.coins_charged)}</p>}
    </section>
  )
}
