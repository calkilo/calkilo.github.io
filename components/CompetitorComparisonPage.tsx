import Link from 'next/link'
import { SITE_URL } from '../lib/seo'
import StaticPageLayout from './StaticPageLayout'

export interface CompetitorRow {
  criterion: string
  calkilo: string
  competitor: string
}

interface CompetitorComparisonPageProps {
  lang: 'en' | 'fa'
  path: string
  competitorName: string
  title: string
  description: string
  heading: string
  intro: string
  rows: ReadonlyArray<CompetitorRow>
  chooseCalkilo: ReadonlyArray<string>
  chooseCompetitor: ReadonlyArray<string>
  verdict: string
}

export default function CompetitorComparisonPage({
  lang,
  path,
  competitorName,
  title,
  description,
  heading,
  intro,
  rows,
  chooseCalkilo,
  chooseCompetitor,
  verdict,
}: CompetitorComparisonPageProps) {
  const isFa = lang === 'fa'
  const fullPath = isFa ? `/fa${path}` : path
  const fullUrl = `${SITE_URL}${fullPath}`

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      url: fullUrl,
      inLanguage: lang,
      author: { '@type': 'Organization', name: 'Calkilo', url: SITE_URL },
      publisher: { '@type': 'Organization', name: 'Calkilo', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isFa ? 'خانه' : 'Home', item: `${SITE_URL}${isFa ? '/fa/' : '/'}` },
        { '@type': 'ListItem', position: 2, name: heading, item: fullUrl },
      ],
    },
  ]

  return (
    <StaticPageLayout
      title={title}
      description={description}
      path={path}
      heading={heading}
      intro={intro}
      kicker={isFa ? 'مقایسه کالری‌شمارها' : 'App Workflow Comparison'}
      lang={lang}
      hasLocalizedVersions={false}
      jsonLd={jsonLd}
    >
      <section className="lp-static-card">
        <h2>{isFa ? `مقایسه امکانات و تجربه کاربری: کالکیلو در برابر ${competitorName}` : `Side-by-Side Workflow Comparison: Calkilo vs ${competitorName}`}</h2>
        <div className="food-comparison-scroll" style={{ marginTop: '16px' }}>
          <table className="food-comparison">
            <thead>
              <tr>
                <th scope="col">{isFa ? 'معیار مقایسه' : 'Category'}</th>
                <th scope="col">{isFa ? 'کالکیلو (Calkilo)' : 'Calkilo'}</th>
                <th scope="col">{competitorName}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.criterion}>
                  <th scope="row">{row.criterion}</th>
                  <td>{row.calkilo}</td>
                  <td>{row.competitor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="lp-static-card">
        <div style={{ display: 'grid', gap: '18px', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <article style={{ padding: '18px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
            <h2 style={{ marginTop: 0 }}>{isFa ? 'چه زمانی کالکیلو انتخاب بهتری است؟' : 'When Calkilo fits better'}</h2>
            <ul>
              {chooseCalkilo.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
          <article style={{ padding: '18px', borderRadius: '14px', background: '#f8fafc', border: '1px solid #dbe4ec' }}>
            <h2 style={{ marginTop: 0 }}>{isFa ? `چه زمانی ${competitorName} انتخاب بهتری است؟` : `When ${competitorName} fits better`}</h2>
            <ul>
              {chooseCompetitor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="lp-static-card">
        <h2>{isFa ? 'جمع‌بندی صادقانه و شروع سریع' : 'Bottom Line & Try Free Tools First'}</h2>
        <p>{verdict}</p>
        <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
          {isFa
            ? 'توجه: امکانات و تعرفه‌های هر اپلیکیشن ممکن است در نسخه‌های جدید تغییر کند؛ پیش از خرید اشتراک، شرایط روز را در صفحه فروشگاه همان اپلیکیشن بررسی کنید.'
            : 'Note: App features and subscription pricing can change over time; verify current store plans directly inside each app before subscribing.'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '14px' }}>
          <Link href={isFa ? '/fa/quiz/' : '/quiz/'} className="lp-btn lp-btn--solid">
            {isFa ? 'دریافت برنامه ۶۰ ثانیه‌ای رایگان در کالکیلو ←' : 'Get Your Free 60-Second Plan in Calkilo →'}
          </Link>
          <Link href={isFa ? '/fa/tools/' : '/tools/'} className="lp-btn">
            {isFa ? 'مشاهده ابزارهای رایگان وب' : 'Explore Free Web Calculators'}
          </Link>
        </div>
      </section>
    </StaticPageLayout>
  )
}
