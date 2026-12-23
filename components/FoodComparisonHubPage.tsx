import Link from 'next/link'
import { FOOD_COMPARISONS } from '../lib/food-comparisons'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

interface FoodComparisonHubPageProps {
  lang: 'en' | 'fa'
}

export default function FoodComparisonHubPage({ lang }: FoodComparisonHubPageProps) {
  const isFa = lang === 'fa'
  const fullUrl = `${SITE_URL}${isFa ? '/fa/compare/' : '/compare/'}`
  const title = isFa
    ? 'مقایسه کالری و ارزش غذایی غذاها روبه‌رو | کالکیلو'
    : 'Food vs. Food Calorie & Nutrition Comparisons | Calkilo'
  const description = isFa
    ? 'مقایسه دقیق کالری، پروتئین، کربوهیدرات، چربی و فیبر غذاهای پرجست‌وجو مثل برنج سفید و قهوه‌ای، سینه و ران مرغ، جوجه و کوبیده، و قورمه سبزی و قیمه.'
    : 'Compare calories, protein, carbs, fat, and fiber side by side for everyday foods using verified USDA FoodData Central and culinary reference values.'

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
        itemListElement: FOOD_COMPARISONS.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: isFa ? `${item.foodA.nameFa} در برابر ${item.foodB.nameFa}` : `${item.foodA.nameEn} vs ${item.foodB.nameEn}`,
          url: `${SITE_URL}${isFa ? '/fa' : ''}/compare/${item.slug}/`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isFa ? 'خانه' : 'Home', item: `${SITE_URL}${isFa ? '/fa/' : '/'}` },
        { '@type': 'ListItem', position: 2, name: isFa ? 'مقایسه غذاها' : 'Food Comparisons', item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path="/compare/"
      heading={isFa ? 'مقایسه کالری و ارزش غذایی غذاها' : 'Side-by-Side Food Calorie Comparisons'}
      intro={description}
      kicker={isFa ? 'مقایسه هوشمند غذاها' : 'Food Comparisons'}
      lang={lang}
      hasLocalizedVersions={false}
      alternateLanguagePaths={[
        { lang: 'en', path: '/compare/' },
        { lang: 'fa', path: '/fa/compare/' },
      ]}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))' }}>
          {FOOD_COMPARISONS.map((item) => (
            <article key={item.slug} style={{ padding: '18px', borderRadius: '16px', border: '1px solid #dbe6de', background: '#fbfdfb', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                <Link href={`${isFa ? '/fa' : ''}/compare/${item.slug}/`}>
                  {isFa ? `${item.foodA.nameFa} در برابر ${item.foodB.nameFa}` : `${item.foodA.nameEn} vs ${item.foodB.nameEn}`}
                </Link>
              </h2>
              <p style={{ margin: 0, fontSize: '0.94rem', opacity: 0.85, lineHeight: 1.6 }}>
                {isFa ? item.summaryFa : item.summaryEn}
              </p>
              <Link href={`${isFa ? '/fa' : ''}/compare/${item.slug}/`} style={{ marginTop: 'auto', fontWeight: 700 }}>
                {isFa ? 'مشاهده جدول مقایسه ←' : 'See full comparison →'}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </StaticPageLayout>
  )
}
