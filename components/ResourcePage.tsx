import { getLocalizedResourceLinks } from "../lib/resource-links"
import { assetUrl } from "../lib/assets"
import StoreLogo from './StoreLogo'
import Link from 'next/link'
import PersianSample from './PersianSample'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { type CSSProperties } from 'react'
import { APP_STORE_URL, getAndroidStoreLinks, getStoreSameAs } from '../lib/app-links'
import { SITE_URL } from '../lib/seo'
import {
  DEFAULT_LANGUAGE,
  isRtlLanguage,
  LANGUAGE_DISPLAY_FONT_FAMILIES,
  LANGUAGE_FONT_FAMILIES,
  normalizeSiteLanguage,
  type SiteLanguage,
  toLocalizedPath,
} from '../lib/site-language'
import {
  type ResourcePageDefinition,
  type ResourcePageKey,
} from '../lib/resource-pages'
import { CORE_SITE_LINKS } from '../lib/site-pages'
import { translateStaticPageText } from '../lib/static-page-translations'
import SeoHead from './SeoHead'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import PhotoScanDemoWidget from './PhotoScanDemoWidget'
import StickyAppCtaBar from './StickyAppCtaBar'

interface ResourcePageProps {
  page: ResourcePageDefinition
  pageKey?: ResourcePageKey
  lang?: string
  alternateLanguages?: Array<{ lang: SiteLanguage; path: string }>
}

const PRODUCT_PROOF_COPY = {
  en: {
    kicker: 'From food photo to daily record',
    title: 'See what the estimate includes before you save it',
    body: 'A clear photo starts the analysis. Calkilo returns an editable estimate so you can review the portion, account for sauces or hidden ingredients, and keep a more useful nutrition record.',
    steps: ['Photograph the complete meal', 'Review calories, protein, carbs and fat', 'Correct the estimate and save it'],
    result: 'Example nutrition result',
    note: 'Illustrative result—actual values depend on the food, recipe and portion.',
  },
  fa: {
    kicker: 'از عکس غذا تا ثبت روزانه',
    title: 'قبل از ذخیره، جزئیات تخمین را ببینید',
    body: 'یک عکس واضح، نقطه شروع تحلیل است. کالکیلو یک تخمین قابل ویرایش می‌سازد تا اندازه وعده، سس و مواد پنهان را بررسی کنید و رکورد تغذیه‌ای مفیدتری داشته باشید.',
    steps: ['از کل وعده عکس بگیرید', 'کالری، پروتئین، کربوهیدرات و چربی را بررسی کنید', 'تخمین را اصلاح و وعده را ذخیره کنید'],
    result: 'نمونه نتیجه تغذیه‌ای',
    note: 'این نتیجه نمونه است؛ مقدار واقعی به غذا، دستور پخت و اندازه وعده بستگی دارد.',
  },
  it: {
    kicker: 'Dalla foto al diario alimentare',
    title: 'Controlla cosa include la stima prima di salvarla',
    body: 'Una foto chiara avvia l’analisi. Calkilo restituisce una stima modificabile per verificare la porzione, considerare salse o ingredienti nascosti e salvare un dato più utile.',
    steps: ['Fotografa l’intero pasto', 'Controlla calorie, proteine, carboidrati e grassi', 'Correggi la stima e salva il pasto'],
    result: 'Esempio di risultato nutrizionale',
    note: 'Risultato illustrativo: i valori reali dipendono da alimento, ricetta e porzione.',
  },
} as const

export default function ResourcePage({ page, pageKey, lang, alternateLanguages }: ResourcePageProps) {
  const router = useRouter()
  const language = page.language ?? normalizeSiteLanguage(lang) ?? DEFAULT_LANGUAGE
  const languageDisplayFontFamily = LANGUAGE_DISPLAY_FONT_FAMILIES[language]
  const t = (text: string) => translateStaticPageText(language, text)
  const featuresHref = language === 'en' ? '/features/' : toLocalizedPath('/#features', language)
  const pricingHref = language === 'en' ? '/pricing/' : toLocalizedPath('/#pricing', language)
  const localizedResourceLinks = getLocalizedResourceLinks(language)
  const androidStoreLinks = getAndroidStoreLinks(language)
  const storeSameAs = getStoreSameAs(language)
  const isItalianTracker = language === 'it' && pageKey === 'ai-calorie-tracker'
  const isItalianGuide = language === 'it' && (isItalianTracker || pageKey === 'photo-calorie-calculator')
  const proofCopy = isItalianTracker ? {
    kicker: 'Dal singolo pasto al riepilogo giornaliero',
    title: 'Rivedi i pasti prima di confrontare i totali',
    body: 'Nel diario, ogni pasto contribuisce al totale della giornata. Controlla la porzione di ciascuna voce, includi spuntini e bevande e rivedi calorie e macronutrienti insieme.',
    steps: ['Registra colazione, pranzo, cena e spuntini', 'Controlla porzioni e ingredienti di ogni pasto', 'Consulta il riepilogo di calorie e macronutrienti'],
    result: 'Esempio di un pasto nel diario',
    note: 'Valori illustrativi di un solo pasto, non un totale giornaliero né un obiettivo personale. Non sono il risultato di un’analisi reale.',
  } : PRODUCT_PROOF_COPY[language as keyof typeof PRODUCT_PROOF_COPY] ?? PRODUCT_PROOF_COPY.en
  const nutrientLabels = language === 'it'
    ? ['Calorie', 'Proteine', 'Carboidrati', 'Grassi']
    : ['Calories', 'Protein', 'Carbs', 'Fat']

  const localizedCorePages = CORE_SITE_LINKS.map((link) => {
    if (link.href === '/features/') {
      return {
        ...link,
        href: featuresHref,
        label: t(link.label),
        description: t(link.description),
      }
    }

    if (link.href === '/pricing/') {
      return {
        ...link,
        href: pricingHref,
        label: t(link.label),
        description: t(link.description),
      }
    }

    if (link.href === '/contact/') {
      return {
        ...link,
        href: toLocalizedPath('/contact', language),
        label: t(link.label),
        description: t(link.description),
      }
    }

    return {
      ...link,
      label: t(link.label),
      description: t(link.description),
    }
  })
  const relatedPagesByHref = new Map(
    [...localizedCorePages, ...localizedResourceLinks]
      .filter((resource) => resource.href !== page.path)
      .map((resource) => [resource.href, resource]),
  )
  const relatedPages = Array.from(relatedPagesByHref.values())
  const footerSections = [
    {
      title: t('Product'),
      links: [
        { label: t('Features'), href: featuresHref },
        { label: t('Pricing'), href: pricingHref },
        { label: localizedResourceLinks[0]?.label ?? 'AI Calorie Tracker', href: localizedResourceLinks[0]?.href ?? '/ai-calorie-tracker/' },
        { label: t('Contact'), href: toLocalizedPath('/contact', language) },
      ],
    },
    {
      title: t('Guides'),
      links: localizedResourceLinks.map((resource) => ({
        label: resource.label,
        href: resource.href,
      })),
    },
    {
      title: t('Support'),
      links: [
        { label: t('Privacy Policy'), href: toLocalizedPath('/privacy-policy', language) },
        { label: t('Terms of Service'), href: toLocalizedPath('/terms-of-service', language) },
        { label: t('Account Deletion'), href: toLocalizedPath('/account-deletion', language) },
        { label: t('Contact'), href: toLocalizedPath('/contact', language) },
      ],
    },
  ] as const
  const navItems = language === 'fa'
    ? [
        { key: 'home', href: '/fa/', label: 'خانه' },
        { key: 'calculator', href: '/fa/calorie-calculator/', label: 'کالری روزانه' },
        { key: 'foods', href: '/fa/calories/', label: 'کالری غذاها' },
        { key: 'snappfood', href: '/fa/snappfood-nutrition-calculator/', label: 'کالری اسنپ‌فود' },
        { key: 'blog', href: '/fa/blog/', label: 'وبلاگ' },
        { key: 'contact', href: '/fa/contact/', label: 'تماس' },
      ]
    : [
        { key: 'home', href: toLocalizedPath('/', language), label: t('Home') },
        { key: 'features', href: featuresHref, label: t('Features') },
        { key: 'pricing', href: pricingHref, label: t('Choose Plan') },
        { key: 'blog', href: toLocalizedPath('/blog', language), label: t('Blog') },
        { key: 'contact', href: toLocalizedPath('/contact', language), label: t('Contact') },
      ]
  const pageJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Calkilo',
      url: SITE_URL,
      logo: `${SITE_URL}/assets/logo.png`,
      sameAs: storeSameAs,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      description: page.description,
      url: `${SITE_URL}${page.path}`,
      inLanguage: language,
      isPartOf: {
        '@id': `${SITE_URL}/#website`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#app`,
      name: 'Calkilo',
      applicationCategory: 'HealthApplication',
      operatingSystem: 'iOS, Android',
      description: page.description,
      url: SITE_URL,
      sameAs: storeSameAs,
      featureList: page.highlights.map((highlight) => highlight.title),
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: t('Home'),
          item: `${SITE_URL}${toLocalizedPath('/', language)}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.heading,
          item: `${SITE_URL}${page.path}`,
        },
      ],
    },
  ] as const

  const handleLanguageChange = (nextLanguage: SiteLanguage) => {
    const nextPath = alternateLanguages?.find(alternate => alternate.lang === nextLanguage)?.path

    void router.push(nextPath ?? toLocalizedPath('/', nextLanguage))
  }

  return (
    <div
      className="lp-page lp-page--light lp-static-page"
      dir={isRtlLanguage(language) ? 'rtl' : 'ltr'}
      lang={language}
      style={
        {
          '--lp-language-font': LANGUAGE_FONT_FAMILIES[language],
          '--lp-display-font': languageDisplayFontFamily,
        } as CSSProperties
      }
    >
      <SeoHead
        title={page.title}
        description={page.description}
        path={page.path}
        keywords={page.keywords}
        imagePath="/assets/hero-main.png"
        imageAlt={page.heading}
        jsonLd={pageJsonLd}
        language={language}
        alternateLanguages={alternateLanguages}
      />

      <SiteHeader
        ctaHref={toLocalizedPath('/#download', language)}
        ctaLabel={isItalianGuide ? 'Scarica Calkilo' : t('Try for free')}
        homeAriaLabel="Calkilo home"
        homeHref={toLocalizedPath('/', language)}
        language={language}
        languageLabel={t('Language')}
        navAriaLabel="Main navigation"
        navItems={navItems}
        onLanguageChange={handleLanguageChange}
      />

      <main className="lp-static-main">
        <section className="lp-section lp-static-hero">
          <div className="lp-container">
            <div className="lp-static-hero-inner">
              <p className="lp-kicker">{t('Calkilo Guide')}</p>
              <h1>{page.heading}</h1>
              <p>{page.intro}</p>
              {language === 'fa' && <p>تحلیل عکس داخل اپ انجام می‌شود. دانلود رایگان؛ دارای خرید درون‌برنامه‌ای.</p>}
              {language === 'fa' && <p><Link prefetch={false} href="/fa/calories/">جدول کالری غذاهای ایرانی و بانک کامل غذا{'\u00A0'}←</Link></p>}
              {isItalianGuide && <>
                <p>Download gratuito su iPhone e Android; acquisti in-app. L’analisi delle foto avviene nell’app e richiede internet. Verifica scansioni disponibili, crediti e abbonamenti prima dell’uso.</p>
                <p><Link prefetch={false} href={isItalianTracker ? '/it/photo-calorie-calculator/' : '/it/ai-calorie-tracker/'}>
                  {isItalianTracker ? 'Vuoi stimare un singolo pasto? Leggi la guida alle calorie da foto.' : 'Vuoi seguire tutta la giornata? Scopri il diario alimentare e le macro.'}
                </Link></p>
              </>}
              <div className="lp-resource-actions">
                {androidStoreLinks.map((store, index) => (
                  <a
                    key={store.href}
                    className={index === 0 ? 'lp-btn lp-btn--solid' : 'lp-btn lp-resource-btn-secondary'}
                    href={store.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <StoreLogo href={store.href} />{store.label}
                  </a>
                ))}
                <a
                  className="lp-btn lp-resource-btn-secondary"
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  App Store
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-static-content">
          <div className="lp-container lp-static-content-wrap">
            {pageKey === 'photo-calorie-calculator' && (language === 'en' || language === 'fa' || language === 'it') ? (
              <PhotoScanDemoWidget lang={language} />
            ) : null}
            {language === 'fa' && <PersianSample />}
            {page.path === '/fa/photo-calorie-calculator/' && <section className="lp-static-card">
              <h2>مثال‌های آموزشی برای بررسی تخمین</h2>
              <p>این مثال‌ها نمایشی‌اند و نتیجه آزمایش دقت یا خروجی واقعی اپ نیستند.</p>
              <ul>
                <li><Link prefetch={false} href="/fa/examples/kebab-scan/">کباب و برنج: بررسی برنج و چربی غذا</Link></li>
                <li><Link prefetch={false} href="/fa/examples/pizza-scan/">پیتزا: بررسی اندازه برش و پنیر</Link></li>
                <li><Link prefetch={false} href="/fa/examples/burger-scan/">برگر: بررسی نان، سس و مخلفات</Link></li>
              </ul>
            </section>}
            <section className="lp-resource-card-grid">
              {page.highlights.map((highlight) => (
                <article key={highlight.title} className="lp-static-card">
                  <h2>{highlight.title}</h2>
                  <p>{highlight.body}</p>
                </article>
              ))}
            </section>

            {language !== 'fa' && <section className="lp-static-card lp-resource-proof">
              <div className="lp-resource-proof-copy">
                <p className="lp-kicker">{proofCopy.kicker}</p>
                <h2>{proofCopy.title}</h2>
                <p>{proofCopy.body}</p>
                <ol className="lp-resource-proof-steps">
                  {proofCopy.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
              <div className="lp-resource-proof-visual">
                <Image
                  src={assetUrl("/assets/hero-main.webp")}
                  loading="lazy"
                  sizes="(max-width: 760px) calc(100vw - 48px), 520px"
                  alt={language === 'it' ? 'Illustrazione di Calkilo per il controllo di pasti e calorie' : 'Example of a clear food photo for calorie estimation'}
                  width={760}
                  height={480}
                />
                <div className="lp-resource-proof-result">
                  <strong>{proofCopy.result}</strong>
                  <dl>
                    <div><dt>{nutrientLabels[0]}</dt><dd>640 kcal</dd></div>
                    <div><dt>{nutrientLabels[1]}</dt><dd>32 g</dd></div>
                    <div><dt>{nutrientLabels[2]}</dt><dd>68 g</dd></div>
                    <div><dt>{nutrientLabels[3]}</dt><dd>26 g</dd></div>
                  </dl>
                  <small>{proofCopy.note}</small>
                </div>
              </div>
            </section>}

            {page.sections.map((section) => (
              <section key={section.title} className="lp-static-card">
                <h2>{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets ? (
                  <ul className="lp-policy-list">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}

            <section className="lp-static-card">
              <h2>{t('Questions people ask')}</h2>
              <div className="lp-resource-faq-grid">
                {page.faqs.map((faq) => (
                  <article key={faq.question}>
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="lp-static-card">
              <h2>{t('Related pages')}</h2>
              <div className="lp-resource-related-grid">
                {relatedPages.map((resource) => (
                  <article key={resource.href} className="lp-resource-related-card">
                    <h3>
                      <Link prefetch={false} href={resource.href}>{resource.label}</Link>
                    </h3>
                    <p>{resource.description}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>

      <SiteFooter
        copyright={`© ${new Date().getFullYear()} Calkilo. ${t('All rights reserved.')}`}
        description={t('Simplifying nutrition tracking with editable AI-assisted calorie estimates.')}
        homeAriaLabel="Calkilo home"
        homeHref={toLocalizedPath('/', language)}
        sections={footerSections}
        socialLinksLabel="Social links"
      />
      <StickyAppCtaBar language={language} />
    </div>
  )
}
