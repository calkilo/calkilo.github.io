import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { APP_STORE_URL, CAFE_BAZAAR_URL, GOOGLE_PLAY_URL, MYKET_URL } from '../lib/app-links'
import { normalizePersianInput } from '../lib/food-calculator'
import { type ActivityLevelKey, type CalculatorSex, type MacroDietKey, type MacroGoalKey } from '../lib/nutrition-calculators'
import { buildQuizPlan, type QuizObstacleKey } from '../lib/quiz-plan'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface QuizFunnelPageProps {
  lang: 'en' | 'fa'
}

const ALTERNATE_LANGUAGES = [
  { lang: 'en', path: '/quiz/' },
  { lang: 'fa', path: '/fa/quiz/' },
] as const

const TOTAL_STEPS = 6

function parseNum(raw: string, fallback: number, min: number, max: number): number {
  const n = Number(normalizePersianInput(raw).trim())
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

export default function QuizFunnelPage({ lang }: QuizFunnelPageProps) {
  const isFa = lang === 'fa'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', { maximumFractionDigits: 1 }), [isFa])

  const [step, setStep] = useState(1)
  const [goal, setGoal] = useState<MacroGoalKey>('lose')
  const [sex, setSex] = useState<CalculatorSex>('female')
  const [age, setAge] = useState('30')
  const [height, setHeight] = useState('168')
  const [currentWeight, setCurrentWeight] = useState('75')
  const [targetWeight, setTargetWeight] = useState('66')
  const [activity, setActivity] = useState<ActivityLevelKey>('moderate')
  const [obstacle, setObstacle] = useState<QuizObstacleKey>('manual_logging')
  const [diet, setDiet] = useState<MacroDietKey>('high_protein')
  const [showResults, setShowResults] = useState(false)
  const [copied, setCopied] = useState(false)
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop'>('desktop')

  useEffect(() => {
    if (typeof navigator === 'undefined') return
    const ua = navigator.userAgent.toLowerCase()
    if (/iphone|ipad|ipod/.test(ua)) setPlatform('ios')
    else if (/android/.test(ua)) setPlatform('android')
    else setPlatform('desktop')
  }, [])

  const parsedCurrent = parseNum(currentWeight, 75, 35, 250)
  const parsedTarget = goal === 'maintain'
    ? parsedCurrent
    : parseNum(targetWeight, goal === 'lose' ? Math.max(45, parsedCurrent - 8) : parsedCurrent + 5, 35, 250)

  const plan = useMemo(
    () =>
      buildQuizPlan({
        goal,
        sex,
        age: parseNum(age, 30, 18, 90),
        heightCm: parseNum(height, 168, 120, 235),
        currentWeightKg: parsedCurrent,
        targetWeightKg: parsedTarget,
        activity,
        obstacle,
        diet,
      }),
    [goal, sex, age, height, parsedCurrent, parsedTarget, activity, obstacle, diet],
  )

  const formattedGoalDate = useMemo(() => {
    try {
      const date = new Date(`${plan.goalDateIso}T12:00:00Z`)
      return new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(date)
    } catch {
      return plan.goalDateIso
    }
  }, [isFa, plan.goalDateIso])

  const obstacleTip = useMemo(() => {
    const tips: Record<QuizObstacleKey, { en: string; fa: string }> = {
      manual_logging: {
        en: 'Since manual database searching slows you down, start by snapping quick meal photos in Calkilo and editing only oils or portion sizes.',
        fa: 'چون جست‌وجوی دستی غذاها وقت‌گیر است، در کالکیلو فقط از بشقاب عکس بگیرید و در ۲ ثانیه روغن یا مقدار سهم را اصلاح کنید.',
      },
      eating_out: {
        en: 'Before ordering delivery, paste the Uber Eats link into Calkilo’s analyzer to spot hidden 1,000+ kcal restaurant portions.',
        fa: 'پیش از سفارش بیرون‌بر، لینک غذای اسنپ‌فود را در محاسبه‌گر کالکیلو بگذارید تا غافلگیر کالری پنهان رستوران نشوید.',
      },
      snacking: {
        en: 'Aim for at least 30 g of protein at breakfast and lunch so evening cravings drop naturally without strict restriction.',
        fa: 'در صبحانه و ناهار حداقل ۲۵ تا ۳۰ گرم پروتئین مصرف کنید تا هوس ریزه‌خواری شبانه به‌طور طبیعی کاهش پیدا کند.',
      },
      portions: {
        en: 'Focus on measuring calorie-dense items (cooking oil, rice, bread, nuts) for just 7 days—your visual portion eye calibrates fast.',
        fa: 'فقط ۷ روز روی مقدار مواد پرکالری مثل روغن، برنج، نان و مغزها دقت کنید؛ بعد از یک هفته تخمین چشمی شما بسیار دقیق می‌شود.',
      },
    }
    return isFa ? tips[obstacle].fa : tips[obstacle].en
  }, [isFa, obstacle])

  const sampleMeals = useMemo(() => {
    const total = plan.macros.targetCalories
    const breakfast = Math.round(total * 0.25)
    const lunch = Math.round(total * 0.35)
    const snack = Math.round(total * 0.15)
    const dinner = Math.max(250, total - breakfast - lunch - snack)
    return isFa
      ? [
          { meal: 'صبحانه', kcal: breakfast, idea: '۲ عدد تخم‌مرغ آبپز یا املت کم‌روغن + ۱ کف دست نان سنگک + خیار و گوجه‌فرنگی' },
          { meal: 'ناهار', kcal: lunch, idea: '۱۵۰ گرم سینه مرغ یا جوجه کباب + ۸ تا ۱۰ قاشق برنج + سالاد شیرازی بدون سس پرچرب' },
          { meal: 'میان‌وعده', kcal: snack, idea: 'ماست یونانی یا کم‌چرب + ۱ عدد سیب یا ۱۰ عدد بادام خام' },
          { meal: 'شام', kcal: dinner, idea: 'خوراک عدس یا خورشت کم‌روغن (یا سالاد پروتئینی) + ماست و خیار' },
        ]
      : [
          { meal: 'Breakfast', kcal: breakfast, idea: 'Nonfat Greek yogurt bowl with berries & oats, or 2 eggs + whole-wheat toast' },
          { meal: 'Lunch', kcal: lunch, idea: 'Grilled chicken breast or salmon bowl with rice/quinoa and roasted vegetables' },
          { meal: 'Snack', kcal: snack, idea: 'Apple or banana paired with raw almonds or low-fat cottage cheese' },
          { meal: 'Dinner', kcal: dinner, idea: 'Lean protein stir-fry or lentil stew with measured olive oil and crisp side salad' },
        ]
  }, [isFa, plan.macros.targetCalories])

  const svgPoints = useMemo(() => {
    const weights = plan.trajectory.map((p) => p.weightKg)
    const minW = Math.min(...weights) - 1
    const maxW = Math.max(...weights) + 1
    const span = Math.max(1, maxW - minW)
    return plan.trajectory.map((p, index) => {
      const x = 36 + (index / Math.max(1, plan.trajectory.length - 1)) * 428
      const y = 135 - ((p.weightKg - minW) / span) * 100
      return { ...p, x: Math.round(x), y: Math.round(y) }
    })
  }, [plan.trajectory])

  const polylinePoints = svgPoints.map((p) => `${p.x},${p.y}`).join(' ')

  const primaryStoreCta = useMemo(() => {
    if (platform === 'ios') {
      return { href: APP_STORE_URL, label: isFa ? 'دانلود رایگان از App Store' : 'Download Free on App Store' }
    }
    if (platform === 'android') {
      return isFa
        ? { href: CAFE_BAZAAR_URL, label: 'دانلود رایگان از کافه‌بازار' }
        : { href: GOOGLE_PLAY_URL, label: 'Download Free on Google Play' }
    }
    return isFa
      ? { href: '/fa/#download', label: 'دریافت اپ کالکیلو (آیفون و اندروید)' }
      : { href: '/#download', label: 'Get Calkilo Free (iOS & Android)' }
  }, [isFa, platform])

  const copyPlanSummary = async () => {
    const text = isFa
      ? `برنامه شخصی من در کالکیلو: ${fmt.format(plan.macros.targetCalories)} کالری روزانه | پروتئین: ${fmt.format(plan.macros.proteinGrams)}g | کربوهیدرات: ${fmt.format(plan.macros.carbsGrams)}g | چربی: ${fmt.format(plan.macros.fatGrams)}g | تاریخ هدف تخمینی: ${formattedGoalDate} (${SITE_URL}/fa/quiz/)`
      : `My Calkilo 60-Second Plan: ${fmt.format(plan.macros.targetCalories)} kcal/day | Protein: ${fmt.format(plan.macros.proteinGrams)}g | Carbs: ${fmt.format(plan.macros.carbsGrams)}g | Fat: ${fmt.format(plan.macros.fatGrams)}g | Estimated goal date: ${formattedGoalDate} (${SITE_URL}/quiz/)`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  const fullUrl = `${SITE_URL}${isFa ? '/fa/quiz/' : '/quiz/'}`
  const title = isFa
    ? 'تست ۶۰ ثانیه‌ای برنامه کالری، ماکرو و تاریخ رسیدن به وزن هدف | کالکیلو'
    : 'Free 60-Second Weight Loss, Calorie & Macro Plan Quiz | Calkilo'
  const description = isFa
    ? 'در ۶۰ ثانیه به ۶ سوال ساده پاسخ دهید و برنامه شخصی کالری روزانه، ماکروها، نمودار کاهش وزن و نمونه وعده ایرانی خود را رایگان دریافت کنید.'
    : 'Answer 6 quick questions to get your personalized daily calorie target, protein/carbs/fat macros, visual weight-loss timeline chart, and sample 1-day meal plan.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: isFa ? 'آزمون ۶۰ ثانیه‌ای برنامه کاهش وزن و کالری کالکیلو' : 'Calkilo 60-Second Personalized Nutrition Plan Quiz',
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
        { '@type': 'ListItem', position: 2, name: isFa ? 'برنامه ۶۰ ثانیه‌ای' : '60-Second Plan Quiz', item: fullUrl },
      ],
    },
  ]

  const selectGoal = (nextGoal: MacroGoalKey) => {
    setGoal(nextGoal)
    if (nextGoal === 'lose' && parsedTarget >= parsedCurrent) {
      setTargetWeight(String(Math.max(45, Math.round(parsedCurrent - 7))))
    } else if (nextGoal === 'gain' && parsedTarget <= parsedCurrent) {
      setTargetWeight(String(Math.round(parsedCurrent + 5)))
    }
    setStep(2)
  }

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/quiz/"
      heading={isFa ? 'برنامه شخصی کالری و وزن هدف در ۶۰ ثانیه' : 'Get Your Personalized Calorie & Goal-Date Plan in 60 Seconds'}
      intro={description}
      kicker={isFa ? 'آزمون رایگان و شخصی‌سازی‌شده' : 'Free 60-Second Plan'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={ALTERNATE_LANGUAGES}
      jsonLd={jsonLd}
    >
      {!showResults ? (
        <section className="lp-static-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <strong>{isFa ? `مرحله ${fmt.format(step)} از ${fmt.format(TOTAL_STEPS)}` : `Step ${step} of ${TOTAL_STEPS}`}</strong>
            <span style={{ fontSize: '0.9rem', opacity: 0.75 }}>{fmt.format(Math.round((step / TOTAL_STEPS) * 100))}%</span>
          </div>
          <div aria-hidden="true" style={{ height: '8px', borderRadius: '999px', background: '#e4efe7', overflow: 'hidden', marginBottom: '22px' }}>
            <div style={{ width: `${(step / TOTAL_STEPS) * 100}%`, height: '100%', background: '#00d448', transition: 'width 200ms ease' }} />
          </div>

          {step === 1 ? (
            <div>
              <h2>{isFa ? '۱. مهم‌ترین هدف شما چیست؟' : '1. What is your primary goal?'}</h2>
              <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', marginTop: '14px' }}>
                {[
                  { key: 'lose' as const, en: 'Lose Weight & Fat', fa: 'کاهش وزن و چربی‌سوزی' },
                  { key: 'maintain' as const, en: 'Maintain Weight & Eat Cleaner', fa: 'تثبیت وزن و تغذیه سالم‌تر' },
                  { key: 'gain' as const, en: 'Build Muscle & Lean Weight', fa: 'افزایش وزن و عضله‌سازی' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => selectGoal(opt.key)}
                    className={goal === opt.key ? 'lp-btn lp-btn--solid' : 'lp-btn'}
                    style={{ padding: '16px', justifyContent: 'center' }}
                  >
                    {isFa ? opt.fa : opt.en}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div>
              <h2>{isFa ? '۲. جنسیت و سن خود را وارد کنید' : '2. Tell us your sex and age'}</h2>
              <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', marginTop: '14px' }}>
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
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div>
              <h2>{isFa ? '۳. قد، وزن فعلی و وزن هدف شما چقدر است؟' : '3. Enter your height, current weight, and target weight'}</h2>
              <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', marginTop: '14px' }}>
                <label>
                  <span>{isFa ? 'قد (سانتی‌متر)' : 'Height (cm)'}</span>
                  <input type="text" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
                </label>
                <label>
                  <span>{isFa ? 'وزن فعلی (کیلوگرم)' : 'Current weight (kg)'}</span>
                  <input type="text" inputMode="decimal" value={currentWeight} onChange={(e) => setCurrentWeight(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
                </label>
                {goal !== 'maintain' ? (
                  <label>
                    <span>{isFa ? 'وزن هدف (کیلوگرم)' : 'Target weight (kg)'}</span>
                    <input type="text" inputMode="decimal" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #d4dfd7', marginTop: '6px' }} />
                  </label>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div>
              <h2>{isFa ? '۴. میزان فعالیت هفتگی شما چقدر است؟' : '4. How active is your typical week?'}</h2>
              <div style={{ display: 'grid', gap: '10px', marginTop: '14px' }}>
                {[
                  { key: 'sedentary' as const, en: 'Sedentary — mostly sitting / desk work', fa: 'کم‌تحرک — عمدتاً پشت میز و کار نشسته' },
                  { key: 'light' as const, en: 'Lightly active — 1–3 light workouts/week', fa: 'سبک — ۱ تا ۳ روز پیاده‌روی یا ورزش سبک' },
                  { key: 'moderate' as const, en: 'Moderately active — 3–5 workouts/week', fa: 'متوسط — ۳ تا ۵ روز ورزش در هفته' },
                  { key: 'very' as const, en: 'Very active — 6–7 intense sessions/week', fa: 'پرفعالیت — ۶ تا ۷ روز تمرین جدی' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => { setActivity(opt.key); setStep(5) }}
                    className={activity === opt.key ? 'lp-btn lp-btn--solid' : 'lp-btn'}
                    style={{ padding: '14px 16px', justifyContent: 'flex-start' }}
                  >
                    {isFa ? opt.fa : opt.en}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 5 ? (
            <div>
              <h2>{isFa ? '۵. بزرگ‌ترین چالش شما در رژیم چیست؟' : '5. What is your biggest hurdle with calorie tracking?'}</h2>
              <div style={{ display: 'grid', gap: '10px', marginTop: '14px' }}>
                {[
                  { key: 'manual_logging' as const, en: 'Searching food databases manually takes too long', fa: 'جست‌وجو و وزن‌کردن دستی غذاها خسته‌کننده است' },
                  { key: 'eating_out' as const, en: 'Ordering delivery / eating out at restaurants', fa: 'سفارش غذا از اسنپ‌فود و رستوران رفتن' },
                  { key: 'snacking' as const, en: 'Evening cravings & unplanned snacking', fa: 'ریزه‌خواری شبانه و هوس شیرینی' },
                  { key: 'portions' as const, en: 'Guessing hidden oils and home-cooked portions', fa: 'تخمین روغن پنهان و حجم غذاهای خانگی' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => { setObstacle(opt.key); setStep(6) }}
                    className={obstacle === opt.key ? 'lp-btn lp-btn--solid' : 'lp-btn'}
                    style={{ padding: '14px 16px', justifyContent: 'flex-start' }}
                  >
                    {isFa ? opt.fa : opt.en}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {step === 6 ? (
            <div>
              <h2>{isFa ? '۶. کدام سبک تغذیه را ترجیح می‌دهید؟' : '6. Which macro style fits your lifestyle best?'}</h2>
              <div style={{ display: 'grid', gap: '10px', marginTop: '14px' }}>
                {[
                  { key: 'high_protein' as const, en: 'High Protein (35% P / 40% C / 25% F) — best for fat loss & satiety', fa: 'پروتئین بالا (۳۵٪ پروتئین) — عالی برای سیری و حفظ عضله' },
                  { key: 'balanced' as const, en: 'Balanced Everyday (25% P / 45% C / 30% F) — flexible family meals', fa: 'متعادل و سفره خانواده (۲۵٪ پروتئین / ۴۵٪ کربوهیدرات)' },
                  { key: 'low_carb' as const, en: 'Low Carb (30% P / 25% C / 45% F)', fa: 'کم‌کربوهیدرات (۳۰٪ پروتئین / ۲۵٪ کربوهیدرات)' },
                  { key: 'keto' as const, en: 'Ketogenic (20% P / 5% C / 75% F)', fa: 'کتوژنیک (۵٪ کربوهیدرات / ۷۵٪ چربی)' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => { setDiet(opt.key); setShowResults(true) }}
                    className={diet === opt.key ? 'lp-btn lp-btn--solid' : 'lp-btn'}
                    style={{ padding: '14px 16px', justifyContent: 'flex-start' }}
                  >
                    {isFa ? opt.fa : opt.en}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '22px' }}>
            {step > 1 ? (
              <button type="button" className="lp-btn" onClick={() => setStep(step - 1)}>
                {isFa ? 'مرحله قبل' : '← Back'}
              </button>
            ) : <span />}
            {step < TOTAL_STEPS ? (
              <button type="button" className="lp-btn lp-btn--solid" onClick={() => setStep(step + 1)}>
                {isFa ? 'مرحله بعد ←' : 'Next →'}
              </button>
            ) : (
              <button type="button" className="lp-btn lp-btn--solid" onClick={() => setShowResults(true)}>
                {isFa ? 'مشاهده برنامه شخصی من ←' : 'Reveal My Personalized Plan →'}
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          <section className="lp-static-card" aria-live="polite">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <h2 style={{ margin: 0 }}>{isFa ? 'برنامه شخصی کالری و وزن هدف شما آماده است' : 'Your Personalized Calkilo Nutrition Plan'}</h2>
              <button type="button" className="lp-btn" onClick={() => { setShowResults(false); setStep(1) }}>
                {isFa ? 'ویرایش پاسخ‌ها' : 'Edit answers'}
              </button>
            </div>

            <div style={{ display: 'grid', gap: '14px', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', marginTop: '18px' }}>
              <article style={{ padding: '16px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
                <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>{isFa ? 'کالری هدف روزانه' : 'Daily Calorie Target'}</p>
                <p style={{ margin: '6px 0 0', fontSize: '1.8rem', fontWeight: 800 }}>{fmt.format(plan.macros.targetCalories)} <small>{isFa ? 'کالری' : 'kcal'}</small></p>
              </article>
              <article style={{ padding: '16px', borderRadius: '14px', background: '#eef7ff', border: '1px solid #cce2f8' }}>
                <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>{isFa ? 'پروتئین روزانه' : 'Daily Protein'}</p>
                <p style={{ margin: '6px 0 0', fontSize: '1.8rem', fontWeight: 800 }}>{fmt.format(plan.macros.proteinGrams)} <small>{isFa ? 'گرم' : 'g'}</small></p>
              </article>
              <article style={{ padding: '16px', borderRadius: '14px', background: '#fff8ec', border: '1px solid #f7dfb5' }}>
                <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>{isFa ? 'کربوهیدرات / چربی' : 'Carbs / Fat'}</p>
                <p style={{ margin: '6px 0 0', fontSize: '1.45rem', fontWeight: 800 }}>{fmt.format(plan.macros.carbsGrams)}g / {fmt.format(plan.macros.fatGrams)}g</p>
              </article>
              <article style={{ padding: '16px', borderRadius: '14px', background: '#f7f3ff', border: '1px solid #dfd3fa' }}>
                <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.8 }}>{isFa ? 'تاریخ تخمینی هدف' : 'Estimated Goal Date'}</p>
                <p style={{ margin: '6px 0 0', fontSize: '1.2rem', fontWeight: 800 }}>{formattedGoalDate}</p>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', opacity: 0.75 }}>{isFa ? `حدود ${fmt.format(plan.estimatedWeeks)} هفته` : `~${plan.estimatedWeeks} weeks`}</p>
              </article>
            </div>

            <div style={{ marginTop: '20px', padding: '16px', borderRadius: '16px', background: '#f9fcf9', border: '1px solid #d9eadf' }}>
              <h3 style={{ marginTop: 0 }}>{isFa ? `نمودار تخمینی مسیر وزن (${fmt.format(parsedCurrent)} ← ${fmt.format(parsedTarget)} کیلوگرم)` : `Projected Weight Timeline (${parsedCurrent} kg → ${parsedTarget} kg)`}</h3>
              <svg viewBox="0 0 500 175" width="100%" height="175" role="img" aria-label={isFa ? 'نمودار تخمینی مسیر وزن' : 'Projected weight timeline chart'}>
                <line x1="36" y1="140" x2="464" y2="140" stroke="#d4dfd7" strokeWidth="1.5" />
                <polyline fill="none" stroke="#00b840" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" points={polylinePoints} />
                {svgPoints.map((pt, idx) => (
                  <g key={pt.week}>
                    <circle cx={pt.x} cy={pt.y} r={idx === 0 || idx === svgPoints.length - 1 ? 6 : 4} fill={idx === svgPoints.length - 1 ? '#00a138' : '#2563eb'} />
                    {idx === 0 || idx === svgPoints.length - 1 ? (
                      <text x={pt.x} y={Math.max(18, pt.y - 12)} textAnchor="middle" fontSize="12" fontWeight="700" fill="#102218">
                        {pt.weightKg} kg
                      </text>
                    ) : null}
                    <text x={pt.x} y="160" textAnchor="middle" fontSize="11" fill="#4f6356">
                      W{pt.week}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <p style={{ marginTop: '16px', padding: '14px', borderRadius: '12px', background: '#f3f8ff', border: '1px solid #d4e5fb' }}>
              <strong>{isFa ? 'راهکار اختصاصی برای چالش شما:' : 'Personal tip for your biggest hurdle:'}</strong> {obstacleTip}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '18px' }}>
              {primaryStoreCta.href.startsWith('http') ? (
                <a href={primaryStoreCta.href} target="_blank" rel="noreferrer" className="lp-btn lp-btn--solid">
                  {primaryStoreCta.label}
                </a>
              ) : (
                <Link href={primaryStoreCta.href} className="lp-btn lp-btn--solid">
                  {primaryStoreCta.label}
                </Link>
              )}
              {isFa && platform === 'android' ? (
                <a href={MYKET_URL} target="_blank" rel="noreferrer" className="lp-btn">
                  دانلود از مایکت
                </a>
              ) : null}
              <button type="button" className="lp-btn" onClick={copyPlanSummary}>
                {copied ? (isFa ? 'برنامه کپی شد ✓' : 'Plan summary copied ✓') : (isFa ? 'کپی برنامه من' : 'Copy my plan')}
              </button>
            </div>
          </section>

          <section className="lp-static-card">
            <h2>{isFa ? 'نمونه برنامه غذایی یک روزه متناسب با کالری شما' : 'Sample 1-Day Meal Structure for Your Calorie Target'}</h2>
            <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '14px' }}>
              {sampleMeals.map((item) => (
                <article key={item.meal} style={{ padding: '16px', borderRadius: '14px', border: '1px solid #dbe6de', background: '#fbfdfb' }}>
                  <h3 style={{ margin: '0 0 6px' }}>{item.meal} · ~{fmt.format(item.kcal)} {isFa ? 'کالری' : 'kcal'}</h3>
                  <p style={{ margin: 0, fontSize: '0.92rem', opacity: 0.85, lineHeight: 1.6 }}>{item.idea}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="lp-static-card">
        <h2>{isFa ? 'چطور کالکیلو اجرای این برنامه را ساده می‌کند؟' : 'How Calkilo turns this plan into a daily habit'}</h2>
        <p>
          {isFa
            ? 'به‌جای جست‌وجوی دستی تک‌تک غذاها، در اپلیکیشن کالکیلو از وعده خود عکس بگیرید، تخمین کالری و پروتئین را در چند ثانیه بررسی و اصلاح کنید و پیشرفت روزانه‌تان را کنار هم ببینید. دانلود رایگان است و برخی امکانات پیشرفته دارای خرید درون‌برنامه‌ای هستند. این برنامه یک تخمین آموزشی برای بزرگسالان است و جایگزین توصیه پزشکی نیست.'
            : 'Instead of manually typing every ingredient, snap a photo of your plate in Calkilo, adjust portions or hidden oils in seconds, and track your daily calorie and protein targets effortlessly. Free download with optional in-app purchases. Educational estimate for adults—not medical advice.'}
        </p>
        <div className="fa-guide-links">
          <Link href={isFa ? '/fa/fasting-calculator/' : '/fasting-calculator/'}>{isFa ? 'محاسبه ساعت فستینگ (۱۶:۸) ←' : 'Intermittent Fasting Schedule Calculator →'}</Link>
          <Link href={isFa ? '/fa/food-swap/' : '/food-swap/'}>{isFa ? 'ابزار جایگزین غذایی و کالری باقی‌مانده ←' : 'Food Swap & Calories-Left Finder →'}</Link>
          <Link href={isFa ? '/fa/tools/' : '/tools/'}>{isFa ? 'همه ابزارهای رایگان کالکیلو ←' : 'Explore All Free Nutrition Tools →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
