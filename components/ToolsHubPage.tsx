import Link from 'next/link'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface ToolsHubPageProps {
  lang: 'en' | 'fa'
}

const ALTERNATE_LANGUAGES = [
  { lang: 'en', path: '/tools/' },
  { lang: 'fa', path: '/fa/tools/' },
] as const

export default function ToolsHubPage({ lang }: ToolsHubPageProps) {
  const isFa = lang === 'fa'
  const fullUrl = `${SITE_URL}${isFa ? '/fa/tools/' : '/tools/'}`

  const tools = isFa
    ? [
        {
          href: '/fa/quiz/',
          title: 'تست ۶۰ ثانیه‌ای برنامه کاهش وزن و ماکرو',
          desc: 'در ۶ سوال کوتاه، کالری روزانه، پروتئین، تاریخ رسیدن به وزن هدف و نمونه برنامه غذایی ایرانی خود را رایگان بگیرید.',
        },
        {
          href: '/fa/calorie-calculator/',
          title: 'محاسبه کالری روزانه (BMR و TDEE)',
          desc: 'تخمین کالری مورد نیاز روزانه برای کاهش وزن، تثبیت یا افزایش وزن بر اساس قد، وزن، سن و فعالیت.',
        },
        {
          href: '/fa/macro-calculator/',
          title: 'محاسبه‌گر آنلاین ماکروها',
          desc: 'محاسبه دقیق گرم پروتئین، کربوهیدرات و چربی روزانه برای رژیم متعادل، پرپروتئین، کم‌کربوهیدرات یا کتو.',
        },
        {
          href: '/fa/protein-calculator/',
          title: 'محاسبه پروتئین مورد نیاز روزانه',
          desc: 'تعیین محدوده پروتئین روزانه و سهم هر وعده بر اساس وزن و هدف ورزشی.',
        },
        {
          href: '/fa/calories-burned-calculator/',
          title: 'محاسبه‌گر کالری‌سوزی ورزش و پیاده‌روی',
          desc: 'تخمین کالری سوزانده‌شده در ۱۶ فعالیت ورزشی رایج با فرمول استاندارد MET.',
        },
        {
          href: '/fa/bmi-calculator/',
          title: 'محاسبه آنلاین BMI و وزن سالم',
          desc: 'محاسبه شاخص توده بدنی بزرگسالان و بازه وزن نرمال متناسب با قد.',
        },
        {
          href: '/fa/fasting-calculator/',
          title: 'محاسبه‌گر ساعت فستینگ (۱۶:۸ و ۱۴:۱۰)',
          desc: 'ساعت شروع و پایان پنجره غذا خوردن و مراحل ۲۴ ساعته بدن در فستینگ متناوب را ببینید.',
        },
        {
          href: '/fa/food-swap/',
          title: 'ابزار جایگزین غذایی و کالری باقی‌مانده',
          desc: 'کالری باقی‌مانده امروز یا غذای مورد نظرتان را وارد کنید تا جایگزین‌های پرپروتئین و کم‌کالری را دقیق ببینید.',
        },
        {
          href: '/fa/plate-demo/',
          title: 'شبیه‌ساز کالری پنهان روغن و بشقاب',
          desc: 'اثر واقعی اضافه کردن روغن پخت، سس و تغییر حجم بشقاب روی کالری قورمه سبزی، جوجه و پیتزا را زنده ببینید.',
        },
        {
          href: '/fa/snappfood-nutrition-calculator/',
          title: 'محاسبه کالری غذای اسنپ‌فود',
          desc: 'لینک غذای اسنپ‌فود را وارد کنید تا کالری و درشت‌مغذی‌های سفارش‌تان تخمین زده شود.',
        },
        {
          href: '/fa/calories/',
          title: 'بانک کالری غذاهای ایرانی و USDA',
          desc: 'جست‌وجو و محاسبه وزن وعده برای غذاهای ایرانی و مواد غذایی پایه با جدول ارزش غذایی.',
        },
        {
          href: '/fa/compare/',
          title: 'مقایسه کالری غذاها (روبه‌رو)',
          desc: 'مقایسه دو به دوی غذاهای پرجست‌وجو مثل سنگک و بربری، جوجه و کوبیده، برنج و نان.',
        },
      ]
    : [
        {
          href: '/quiz/',
          title: '60-Second Personalized Calorie & Goal-Date Quiz',
          desc: 'Answer 6 quick questions to get your daily calories, protein/carbs/fat macros, visual weight-loss chart, and sample menu.',
        },
        {
          href: '/calorie-calculator/',
          title: 'Daily Calorie & TDEE Calculator',
          desc: 'Estimate daily calories for weight loss, maintenance, or weight gain with a realistic goal timeline.',
        },
        {
          href: '/macro-calculator/',
          title: 'Daily Macro Calculator',
          desc: 'Get exact protein, carbohydrate, and fat targets in grams for fat loss, maintenance, or lean muscle gain.',
        },
        {
          href: '/protein-calculator/',
          title: 'Daily Protein Intake Calculator',
          desc: 'Calculate your optimal daily protein range and per-meal distribution based on body weight and training goal.',
        },
        {
          href: '/calories-burned-calculator/',
          title: 'Calories Burned Calculator',
          desc: 'Estimate calories burned during walking, running, strength training, cycling, swimming, and more via MET values.',
        },
        {
          href: '/bmi-calculator/',
          title: 'Adult BMI & Healthy Weight Calculator',
          desc: 'Compute adult Body Mass Index and see its healthy screening range and limitations.',
        },
        {
          href: '/fasting-calculator/',
          title: 'Intermittent Fasting Schedule Calculator',
          desc: 'Plan 16:8, 14:10, 18:6, or 20:4 eating windows and see typical fasting phases across 24 hours.',
        },
        {
          href: '/food-swap/',
          title: 'Food Swap & "Calories Left" Finder',
          desc: 'Enter your remaining calories or a food to swap and see exact gram portions of high-protein and high-volume foods.',
        },
        {
          href: '/plate-demo/',
          title: 'Hidden Calorie & Plate Simulator',
          desc: 'Adjust cooking oil, sauces, and portion size on realistic meals to see how hidden calories add up instantly.',
        },
        {
          href: '/uber-eats-nutrition-calculator/',
          title: 'Uber Eats Nutrition Facts Calculator',
          desc: 'Paste an Uber Eats share link or menu item URL to estimate meal calories and macros.',
        },
        {
          href: '/calories/',
          title: 'Food Calorie Database (50 USDA Foods)',
          desc: 'Search verified USDA calories, protein, carbs, fat, and fiber with interactive gram, ounce, and serving converters.',
        },
        {
          href: '/compare/',
          title: 'Food vs. Food Calorie Comparisons',
          desc: 'Side-by-side USDA nutrition comparisons for everyday foods like white vs. brown rice and chicken breast vs. thigh.',
        },
        {
          href: '/photo-calorie-calculator/',
          title: 'AI Photo Calorie Calculator Guide',
          desc: 'See how Calkilo estimates meal calories and macros from real food photos with editable portions.',
        },
      ]

  const title = isFa
    ? 'ابزارهای رایگان محاسبه کالری، ماکرو، پروتئین و ورزش | کالکیلو'
    : 'Free Online Nutrition, Calorie, Macro & Fitness Calculators | Calkilo'
  const description = isFa
    ? 'مجموعه کامل ابزارهای رایگان کالکیلو: محاسبه کالری روزانه (TDEE)، ماکرو، پروتئین، کالری‌سوزی ورزش، BMI، کالری اسنپ‌فود و مقایسه غذاها.'
    : 'Explore Calkilo’s free web calculators for daily calories (TDEE), macros, protein intake, calories burned, BMI, Uber Eats meals, and food nutrition comparisons.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: fullUrl,
      inLanguage: lang,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: tools.map((tool, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: tool.title,
          url: `${SITE_URL}${tool.href}`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isFa ? 'خانه' : 'Home', item: `${SITE_URL}${isFa ? '/fa/' : '/'}` },
        { '@type': 'ListItem', position: 2, name: isFa ? 'ابزارهای تغذیه' : 'Nutrition Tools', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/tools/"
      heading={isFa ? 'ابزارهای رایگان تغذیه و کالری‌شماری' : 'Free Nutrition & Calorie Calculators'}
      intro={description}
      kicker={isFa ? 'مرکز ابزارهای آنلاین' : 'Calkilo Free Tools'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={ALTERNATE_LANGUAGES}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          {tools.map((tool) => (
            <article key={tool.href} style={{ padding: '20px', borderRadius: '16px', border: '1px solid #dbe6de', background: '#fbfdfb', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                <Link href={tool.href}>{tool.title}</Link>
              </h2>
              <p style={{ margin: 0, opacity: 0.85, lineHeight: 1.65 }}>{tool.desc}</p>
              <Link href={tool.href} style={{ marginTop: 'auto', fontWeight: 700 }}>
                {isFa ? 'باز کردن ابزار ←' : 'Open tool →'}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </StaticPageLayout>
  )
}
