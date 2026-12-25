import Link from 'next/link'
import { SITE_URL } from '../lib/seo'
import PhotoScanDemoWidget from './PhotoScanDemoWidget'
import StaticPageLayout from './StaticPageLayout'

interface PlateDemoPageProps {
  lang: 'en' | 'fa'
}

export default function PlateDemoPage({ lang }: PlateDemoPageProps) {
  const isFa = lang === 'fa'
  const fullUrl = `${SITE_URL}${isFa ? '/fa/plate-demo/' : '/plate-demo/'}`
  const title = isFa
    ? 'شبیه‌ساز کالری پنهان روغن، سس و اندازه بشقاب | دمو تعاملی کالکیلو'
    : 'Hidden Calorie Simulator: Oil, Sauce & Portion Size Calculator | Calkilo'
  const description = isFa
    ? 'ببینید اضافه کردن ۱ تا ۳ قاشق روغن پخت، سس یا تغییر حجم بشقاب چگونه کالری قورمه سبزی، جوجه کباب، مرغ گریل و پیتزا را تا دو برابر تغییر می‌دهد.'
    : 'See how 1–3 tablespoons of hidden cooking oil, creamy sauces, or larger restaurant portions can double meal calories in this interactive plate simulator.'

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: isFa ? 'شبیه‌ساز کالری پنهان بشقاب کالکیلو' : 'Calkilo Hidden Calorie & Plate Portion Simulator',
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
        { '@type': 'ListItem', position: 3, name: isFa ? 'شبیه‌ساز کالری پنهان' : 'Hidden Calorie Simulator', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/plate-demo/"
      heading={isFa ? 'شبیه‌ساز تعاملی کالری پنهان روغن، سس و حجم بشقاب' : 'Hidden Calorie & Plate Portion Simulator'}
      intro={description}
      kicker={isFa ? 'ابزار آموزشی رایگان' : 'Interactive Nutrition Demo'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={[
        { lang: 'en', path: '/plate-demo/' },
        { lang: 'fa', path: '/fa/plate-demo/' },
      ]}
      jsonLd={jsonLd}
    >
      <PhotoScanDemoWidget lang={lang} />
      <section className="lp-static-card">
        <h2>{isFa ? 'چرا بیشتر افراد کالری واقعی غذا را ۳۰ تا ۵۰ درصد کمتر حدس می‌زنند؟' : 'Why most meal estimates miss hidden calories by 30–50%'}</h2>
        <p>
          {isFa
            ? 'یک قاشق غذاخوری روغن مایع یا کره حدود ۱۲۰ کیلوکالری دارد، اما در عکس بشقاب معمولاً دیده نمی‌شود. به همین دلیل در اپلیکیشن کالکیلو پس از اسکن عکس غذا، امکان ویرایش سریع روغن، سس و وزن سهم فراهم شده تا ثبت روزانه شما واقعی بماند.'
            : 'Just one tablespoon of cooking oil adds ~120 kcal without visually changing the size of a dish. That is why Calkilo pairs fast AI food-photo scanning with quick 2-second edits for cooking oils, sauces, and portions before you save.'}
        </p>
        <div className="fa-guide-links">
          <Link href={isFa ? '/fa/photo-calorie-calculator/' : '/photo-calorie-calculator/'}>{isFa ? 'راهنمای کامل کالری شمار با عکس ←' : 'How Calkilo Photo Calorie Estimation Works →'}</Link>
          <Link href={isFa ? '/fa/snappfood-nutrition-calculator/' : '/uber-eats-nutrition-calculator/'}>{isFa ? 'محاسبه کالری غذای اسنپ‌فود ←' : 'Uber Eats Nutrition Facts Calculator →'}</Link>
          <Link href={isFa ? '/fa/food-swap/' : '/food-swap/'}>{isFa ? 'جایگزین‌های کم‌کالری و پرپروتئین ←' : 'Find Lower-Calorie Food Swaps →'}</Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
