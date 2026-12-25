import Link from 'next/link'
import { useMemo, useState } from 'react'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface FastingCalculatorPageProps {
  lang: 'en' | 'fa'
}

type FastingPlanKey = '12_12' | '14_10' | '16_8' | '18_6' | '20_4'

const PLANS: ReadonlyArray<{
  key: FastingPlanKey
  fastHours: number
  eatHours: number
  labelEn: string
  labelFa: string
  levelEn: string
  levelFa: string
}> = [
  { key: '12_12', fastHours: 12, eatHours: 12, labelEn: '12:12 (Gentle Start)', labelFa: '۱۲:۱۲ (شروع ملایم)', levelEn: 'Beginner', levelFa: 'مبتدی' },
  { key: '14_10', fastHours: 14, eatHours: 10, labelEn: '14:10 (Flexible Daily)', labelFa: '۱۴:۱۰ (منعطف روزانه)', levelEn: 'Beginner–Intermediate', levelFa: 'مبتدی تا متوسط' },
  { key: '16_8', fastHours: 16, eatHours: 8, labelEn: '16:8 (Most Popular)', labelFa: '۱۶:۸ (محبوب‌ترین روش)', levelEn: 'Standard', levelFa: 'استاندارد و محبوب' },
  { key: '18_6', fastHours: 18, eatHours: 6, labelEn: '18:6 (Extended Window)', labelFa: '۱۸:۶ (پنجره کوتاه‌تر)', levelEn: 'Experienced', levelFa: 'پیشرفته' },
  { key: '20_4', fastHours: 20, eatHours: 4, labelEn: '20:4 (Warrior Style)', labelFa: '۲۰:۴ (فشرده)', levelEn: 'Advanced', levelFa: 'حرفه‌ای' },
]

function formatHour(hour24: number, isFa: boolean): string {
  const normalized = ((hour24 % 24) + 24) % 24
  const hh = String(normalized).padStart(2, '0')
  const str = `${hh}:00`
  return isFa ? str.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]) : str
}

export default function FastingCalculatorPage({ lang }: FastingCalculatorPageProps) {
  const isFa = lang === 'fa'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US'), [isFa])
  const [planKey, setPlanKey] = useState<FastingPlanKey>('16_8')
  const [lastMealHour, setLastMealHour] = useState(20)

  const plan = PLANS.find((p) => p.key === planKey) ?? PLANS[2]
  const firstMealHour = (lastMealHour + plan.fastHours) % 24

  const phases = [
    {
      hoursEn: '0–4 hours',
      hoursFa: 'ساعت ۰ تا ۴',
      titleEn: 'Digestion & Nutrient Absorption',
      titleFa: 'هضم و جذب وعده آخر',
      descEn: 'Your body digests your last meal and blood glucose rises briefly before normalizing.',
      descFa: 'بدن مشغول هضم آخرین وعده غذایی است و قند خون پس از بالا رفتن آرام آرام به تعادل می‌رسد.',
      time: formatHour(lastMealHour + 2, isFa),
    },
    {
      hoursEn: '4–12 hours',
      hoursFa: 'ساعت ۴ تا ۱۲',
      titleEn: 'Blood Sugar & Insulin Drop',
      titleFa: 'افت تدریجی قند خون و انسولین',
      descEn: 'Digestion finishes, insulin declines, and the body draws on stored liver glycogen for steady energy.',
      descFa: 'فرایند هضم کامل می‌شود، سطح انسولین پایین می‌آید و بدن از ذخایر گلیکوژن کبد استفاده می‌کند.',
      time: formatHour(lastMealHour + 8, isFa),
    },
    {
      hoursEn: '12–16 hours',
      hoursFa: 'ساعت ۱۲ تا ۱۶',
      titleEn: 'Metabolic Shift Toward Fat Use',
      titleFa: 'افزایش سهم چربی‌سوزی',
      descEn: 'As glycogen stores decline, fat oxidation contributes a larger share of resting energy.',
      descFa: 'با کاهش ذخایر گلیکوژن، بدن سهم بیشتری از انرژی استراحت خود را از اسیدهای چرب تأمین می‌کند.',
      time: formatHour(lastMealHour + 14, isFa),
    },
    {
      hoursEn: `${plan.fastHours} hours`,
      hoursFa: `ساعت ${fmt.format(plan.fastHours)}`,
      titleEn: 'Eating Window Opens (Break Your Fast)',
      titleFa: 'شروع پنجره غذا خوردن (پایان فست)',
      descEn: 'Break your fast with protein + fiber first to keep energy steady and avoid overeating.',
      descFa: 'فست را با وعده‌ای سرشار از پروتئین و فیبر بشکنید تا قند خون ناگهانی بالا نرود و سیری پایدار بماند.',
      time: formatHour(firstMealHour, isFa),
    },
  ]

  const fullUrl = `${SITE_URL}${isFa ? '/fa/fasting-calculator/' : '/fasting-calculator/'}`
  const title = isFa
    ? 'محاسبه‌گر آنلاین ساعت فستینگ (۱۶:۸، ۱۴:۱۰، ۱۸:۶) و زمان‌بندی وعده | کالکیلو'
    : 'Free Intermittent Fasting Calculator (16:8, 14:10, 18:6 Schedule) | Calkilo'
  const description = isFa
    ? 'ساعت شروع و پایان پنجره غذا خوردن در رژیم فستینگ متناوب (۱۶:۸، ۱۴:۱۰، ۱۸:۶) را آنلاین محاسبه کنید و مراحل ۲۴ ساعته بدن در طول فست را ببینید.'
    : 'Plan your intermittent fasting schedule (16:8, 14:10, 18:6, 20:4) based on your last meal time and see your exact eating window and fasting timeline.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: isFa ? 'محاسبه‌گر فستینگ متناوب کالکیلو' : 'Calkilo Intermittent Fasting Schedule Calculator',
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
        { '@type': 'ListItem', position: 3, name: isFa ? 'محاسبه‌گر فستینگ' : 'Intermittent Fasting Calculator', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/fasting-calculator/"
      heading={isFa ? 'محاسبه‌گر آنلاین ساعت فستینگ متناوب (۱۶:۸ و ۱۴:۱۰)' : 'Intermittent Fasting Schedule Calculator'}
      intro={description}
      kicker={isFa ? 'ابزار رایگان فستینگ' : 'Free Fasting Tool'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={[
        { lang: 'en', path: '/fasting-calculator/' },
        { lang: 'fa', path: '/fa/fasting-calculator/' },
      ]}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>{isFa ? 'الگوی فستینگ و ساعت آخرین وعده را انتخاب کنید' : 'Choose your fasting plan and last meal time'}</h2>
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '16px' }}>
          <label>
            <span>{isFa ? 'الگوی فستینگ' : 'Fasting protocol'}</span>
            <select value={planKey} onChange={(e) => setPlanKey(e.target.value as FastingPlanKey)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              {PLANS.map((item) => (
                <option key={item.key} value={item.key}>{isFa ? item.labelFa : item.labelEn}</option>
              ))}
            </select>
          </label>
          <label>
            <span>{isFa ? 'ساعت پایان آخرین وعده (شروع فست)' : 'Last meal finishes at (fast starts)'}</span>
            <select value={lastMealHour} onChange={(e) => setLastMealHour(Number(e.target.value))} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }}>
              {[17, 18, 19, 20, 21, 22, 23].map((hour) => (
                <option key={hour} value={hour}>{formatHour(hour, isFa)}</option>
              ))}
            </select>
          </label>
        </div>

        <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: '18px' }}>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>{isFa ? 'پنجره غذا خوردن شما' : 'Your Eating Window'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.55rem', fontWeight: 800 }}>
              {formatHour(firstMealHour, isFa)} – {formatHour(lastMealHour, isFa)}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{isFa ? `${fmt.format(plan.eatHours)} ساعت مجاز` : `${plan.eatHours} hours`}</p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#eef7ff', border: '1px solid #cce2f8' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>{isFa ? 'پنجره فستینگ (ناشتا)' : 'Your Fasting Window'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.55rem', fontWeight: 800 }}>
              {formatHour(lastMealHour, isFa)} – {formatHour(firstMealHour, isFa)}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{isFa ? `${fmt.format(plan.fastHours)} ساعت فست` : `${plan.fastHours} hours fasting`}</p>
          </article>
          <article style={{ padding: '16px', borderRadius: '14px', background: '#fff8ec', border: '1px solid #f7dfb5' }}>
            <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>{isFa ? 'سطح پیشنهادی' : 'Experience Level'}</p>
            <p style={{ margin: '6px 0 0', fontSize: '1.3rem', fontWeight: 800 }}>{isFa ? plan.levelFa : plan.levelEn}</p>
          </article>
        </div>

        <div aria-hidden="true" style={{ display: 'flex', height: '16px', borderRadius: '999px', overflow: 'hidden', marginTop: '18px' }}>
          <div style={{ width: `${(plan.fastHours / 24) * 100}%`, background: '#2563eb' }} title="Fasting window" />
          <div style={{ width: `${(plan.eatHours / 24) * 100}%`, background: '#00c944' }} title="Eating window" />
        </div>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? 'مراحل تقریبی بدن در پنجره فستینگ شما' : 'Typical Timeline During Your Fasting Window'}</h2>
        <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '14px' }}>
          {phases.map((phase) => (
            <article key={phase.hoursEn} style={{ padding: '16px', borderRadius: '14px', border: '1px solid #dbe6de', background: '#fbfdfb' }}>
              <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: '#008c30' }}>
                {isFa ? `${phase.hoursFa} · حوالی ${phase.time}` : `${phase.hoursEn} · ~${phase.time}`}
              </p>
              <h3 style={{ margin: '6px 0' }}>{isFa ? phase.titleFa : phase.titleEn}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.85, lineHeight: 1.6 }}>{isFa ? phase.descFa : phase.descEn}</p>
            </article>
          ))}
        </div>
        <p style={{ marginTop: '14px', fontSize: '0.9rem', opacity: 0.85 }}>
          {isFa
            ? 'نکته: فستینگ متناوب تنها زمانی به کاهش وزن منجر می‌شود که مجموع کالری دریافتی شما در پنجره غذا خوردن متناسب با هدفتان باشد. افراد باردار، شیرده، زیر ۱۸ سال، دارای سابقه اختلال خوردن یا دیابت وابسته به دارو نباید بدون مشورت پزشک فستینگ بگیرند.'
            : 'Important: Intermittent fasting works for fat loss only when total calorie and protein intake during your eating window match your goal. Fasting is not advised without medical guidance during pregnancy, breastfeeding, diabetes medication use, or history of eating disorders.'}
        </p>
        <div className="fa-guide-links" style={{ marginTop: '14px' }}>
          <Link href={isFa ? '/fa/quiz/' : '/quiz/'}>{isFa ? 'دریافت برنامه ۶۰ ثانیه‌ای کالری و ماکرو ←' : 'Take the 60-Second Personalized Plan Quiz →'}</Link>
          <Link href={isFa ? '/fa/protein-calculator/' : '/protein-calculator/'}>{isFa ? 'محاسبه پروتئین لازم در پنجره غذا خوردن ←' : 'Calculate Daily Protein Target →'}</Link>
          <Link href={isFa ? '/fa/food-swap/' : '/food-swap/'}>{isFa ? 'ابزار جایگزین غذایی ←' : 'Food Swap & Calories-Left Finder →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
