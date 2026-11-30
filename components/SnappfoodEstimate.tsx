import Image from 'next/image'
import type { FoodPageAnalysisResponse } from '../lib/food-page-analysis'
import { validateProductUrl } from '../lib/snappfood'
import styles from '../styles/snappfood.module.css'

const digits = (value: unknown) => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
const present = (value: unknown) => value != null && value !== ''
function measure(value: unknown, unit = '') {
  return /^[-+]?\d+(?:\.\d+)?$/.test(String(value).trim()) ? [digits(value), unit].filter(Boolean).join(' ') : String(value)
}
const factUnits = new Map([['پروتئین','گرم'], ['کربوهیدرات','گرم'], ['چربی','گرم'], ['فیبر','گرم'], ['سدیم','میلی‌گرم']])

export default function SnappfoodEstimate({ result, url, example = false }: {
  result: FoodPageAnalysisResponse; url: string; example?: boolean
}) {
  const source = result.source_page
  const summary = result.summary
  const title = source?.title || result.name
  const link = source?.url && !validateProductUrl(source.url) ? source.url : url
  const image = [source?.image_url, source?.used_image_url].find(src => typeof src === 'string' && /^https:\/\/(?:[\w-]+\.)*snappfood\.ir\//i.test(src))
  const metrics = [
    ['انرژی', summary?.calories, 'کیلوکالری'],
    ...(['protein','carbs','fat'] as const).map((key,i) =>
      [['پروتئین','کربوهیدرات','چربی'][i], String(summary?.[key] ?? '').split('/')[0].trim(), 'گرم']),
  ] as const
  const foods = result.food_list?.filter(item => item?.name)
  const facts = result.nutrition_facts?.filter(fact => fact?.name && present(fact.value))
  return <section className={styles.card} aria-label={example ? 'نمونه تحلیل' : 'نتیجه تحلیل شما'}>
    <p className="lp-kicker">{example ? 'نمونه تحلیل' : 'نتیجه تحلیل شما'}</p>
    {image && <Image unoptimized className={styles.photo} src={image} alt={title || 'تصویر غذا'} width="88" height="88" loading="lazy" />}
    <h2>{title || 'ارزش غذایی'}</h2>
    {source?.restaurant_name && <p>{source.restaurant_name}</p>}
    {source?.description && <p>{source.description}</p>}
    {(example || (title === 'جوجه مخصوص ۱۰ سیخ (ران)' && source?.description?.includes('پنج سیخ جوجه کباب سینه'))) && <p>در عنوان منو «۱۰ سیخ ران» و در توضیح غذا «۵ سیخ سینه» آمده است. مبنای این تخمین، ۱۰ سیخ ران در عنوان منو است.</p>}
    <p><strong>ارزش غذایی تخمینی</strong>{present(result.quantity) || result.unit ? ' · ' : ''}{present(result.quantity) && digits(result.quantity)} {result.unit}</p>
    <dl className={styles.metrics}>{metrics.map(([label,value,unit]) => present(value) &&
      <div key={label}><dt>{label}</dt><dd>{measure(value, unit)}</dd></div>)}</dl>
    <details open={!example}><summary>جزئیات ارزش غذایی تخمینی</summary>
      {Boolean(foods?.length) && <><h3>اجزای غذا</h3><ul>{foods?.map((item,i) =>
        <li key={i}>{item.name}{present(item.calories) && ' · ' + measure(item.calories, 'کیلوکالری')}</li>)}</ul></>}
      {Boolean(facts?.length) && <><h3>مواد مغذی</h3><ul>{facts?.map((fact,i) => {
        const row = <>{fact.name} · {measure(fact.value, factUnits.get(fact.name!))}</>
        return <li key={i}>{fact.bold ? <strong>{row}</strong> : row}</li>
      })}</ul></>}
      {summary?.health_score && <p>امتیاز سلامت: <bdi dir="ltr">{digits(summary.health_score)}</bdi></p>}
      <a href={link} rel="noreferrer" target="_blank">مشاهده غذا در اسنپ‌فود ↗</a>
    </details>
    {present(result.coins_charged) && <p>سکه مصرف‌شده: {digits(result.coins_charged)}</p>}
  </section>
}
