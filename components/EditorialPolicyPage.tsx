import Link from 'next/link'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface EditorialPolicyPageProps {
  lang: 'en' | 'fa'
}

const ALTERNATE_LANGUAGES = [
  { lang: 'en', path: '/editorial-policy/' },
  { lang: 'fa', path: '/fa/editorial-policy/' },
] as const

export default function EditorialPolicyPage({ lang }: EditorialPolicyPageProps) {
  const isFa = lang === 'fa'
  const fullUrl = `${SITE_URL}${isFa ? '/fa/editorial-policy/' : '/editorial-policy/'}`
  const title = isFa
    ? 'سیاست تحریریه، منابع داده تغذیه و روش محاسبه | کالکیلو'
    : 'Editorial Policy, Nutrition Data Sources & Methodology | Calkilo'
  const description = isFa
    ? 'آشنایی با منابع داده تغذیه‌ای کالکیلو (USDA FoodData Central)، روش تخمین غذاهای ایرانی، فرمول‌های محاسبه‌گرها و محدودیت‌های تخمین عکس غذا.'
    : 'Learn how Calkilo sources nutrition data from USDA FoodData Central, labels culinary recipe estimates, calculates BMR/TDEE/MET formulas, and discloses AI estimate limits.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: title,
      description,
      url: fullUrl,
      inLanguage: lang,
      isPartOf: { '@type': 'WebSite', name: 'Calkilo', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isFa ? 'خانه' : 'Home', item: `${SITE_URL}${isFa ? '/fa/' : '/'}` },
        { '@type': 'ListItem', position: 2, name: isFa ? 'سیاست تحریریه و منابع' : 'Editorial Policy', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/editorial-policy/"
      heading={isFa ? 'سیاست تحریریه، منابع داده و شفافیت محاسبات' : 'Editorial Policy & Nutrition Data Methodology'}
      intro={description}
      kicker={isFa ? 'شفافیت و استاندارد محتوا' : 'Trust & Methodology'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={ALTERNATE_LANGUAGES}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>{isFa ? '۱. منابع رسمی داده‌های غذایی' : '1. Authoritative Nutrition Data Sources'}</h2>
        <p>
          {isFa
            ? 'مقادیر مرجع مواد غذایی پایه در بانک کالری و صفحات مقایسه کالکیلو مستقیماً از پایگاه داده رسمی USDA FoodData Central (مجموعه SR Legacy آوریل ۲۰۱۸) همراه با شناسه دقیق FDC ID استخراج شده‌اند. مقادیر ناموجود در منبع هرگز به صفر تبدیل نمی‌شوند و صراحتاً به‌عنوان «ثبت نشده» نمایش داده می‌شوند.'
            : 'Baseline nutrient tables across Calkilo’s English Food Calorie Database and Food Comparisons are sourced directly from USDA FoodData Central (SR Legacy, April 2018) with explicit FDC ID citations. Missing source nutrients are never fabricated or converted to zero.'}
        </p>
        <ul>
          <li><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">USDA FoodData Central</a></li>
          <li><a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noreferrer">World Health Organization (WHO) — Healthy Diet</a></li>
          <li><a href="https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values" target="_blank" rel="noreferrer">European Food Safety Authority (EFSA) — Dietary Reference Values</a></li>
        </ul>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? '۲. تفاوت داده مرجع آزمایشگاهی و تخمین آشپزی' : '2. Reference Samples vs. Culinary & AI Estimates'}</h2>
        <p>
          {isFa
            ? 'غذاهای ترکیبی و سنتی (مانند قورمه سبزی، قیمه یا کباب کوبیده) و همچنین تخمین‌های مبتنی بر عکس یا لینک رستوران، به‌عنوان «تخمین» برچسب‌گذاری می‌شوند و اندازه‌گیری آزمایشگاهی نیستند. میزان روغن پخت، نوع گوشت، سس و وزن واقعی سهم می‌تواند کالری نهایی را به‌شکل محسوسی تغییر دهد؛ بنابراین کاربران همیشه پیش از ثبت می‌توانند وزن و اجزا را ویرایش کنند.'
            : 'Mixed dishes, restaurant menu analyses (Uber Eats / SnappFood), and food-photo scans are explicitly labeled as estimates—not laboratory assays. Cooking oils, sauces, hidden ingredients, and portion weight materially affect calories, which is why Calkilo encourages reviewing and editing estimates before logging.'}
        </p>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? '۳. فرمول‌های شفاف در محاسبه‌گرهای آنلاین' : '3. Standard Equations Used in Web Calculators'}</h2>
        <ul>
          <li>
            {isFa
              ? 'کالری روزانه (BMR و TDEE) و ماکروها: معادله Mifflin-St Jeor همراه با ضرایب استاندارد فعالیت (۱٫۲ تا ۱٫۹) و حداقل ایمن کالری.'
              : 'Daily Calories (BMR/TDEE) & Macros: Mifflin-St Jeor resting energy equation with standard activity multipliers (1.2–1.9) and safe adult calorie floors.'}
          </li>
          <li>
            {isFa
              ? 'کالری‌سوزی ورزش: فرمول استاندارد MET (کیلوکالری = MET × وزن به کیلوگرم × مدت به ساعت) بر پایه Compendium of Physical Activities.'
              : 'Calories Burned: Standard MET equation (kcal = MET × weight in kg × hours) based on the Compendium of Physical Activities.'}
          </li>
          <li>
            {isFa
              ? 'پروتئین روزانه و BMI: بازه‌های علمی رایج برای بزرگسالان سالم، همراه با ذکر محدودیت‌های BMI برای ورزشکاران و گروه‌های خاص.'
              : 'Protein & Adult BMI: Widely used adult screening ranges (0.8–2.2 g/kg protein depending on goal; WHO/CDC adult BMI categories) with explicit limitations.'}
          </li>
        </ul>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? '۴. سلب مسئولیت پزشکی و گزارش اصلاح' : '4. Non-Medical Scope & Corrections'}</h2>
        <p>
          {isFa
            ? 'محتوای وب‌سایت و اپلیکیشن کالکیلو صرفاً برای آموزش عمومی بزرگسالان است و جایگزین تشخیص، درمان یا رژیم درمانی پزشک یا متخصص تغذیه نیست. در صورت مشاهده خطای عددی یا ابهام در منبع هر صفحه، لطفاً از طریق صفحه پشتیبانی به ما اطلاع دهید تا بررسی و اصلاح شود.'
            : 'All Calkilo web pages, calculators, and articles provide general nutrition education for adults and do not constitute medical advice, diagnosis, or therapeutic diet planning. If you spot a citation error or nutrition discrepancy, please report it via our contact page for prompt review.'}
        </p>
        <div className="fa-guide-links">
          <Link href={isFa ? '/fa/contact/' : '/contact/'}>{isFa ? 'گزارش خطا و تماس با پشتیبانی ←' : 'Report a correction / Contact support →'}</Link>
          <Link href={isFa ? '/fa/calories/sources/' : '/calories/'}>{isFa ? 'منابع بانک کالری فارسی ←' : 'Browse English USDA Food Database →'}</Link>
          <Link href={isFa ? '/fa/tools/' : '/tools/'}>{isFa ? 'ابزارهای رایگان کالکیلو ←' : 'Explore Free Nutrition Calculators →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
