import { useRouter } from 'next/router'
import { type CSSProperties, type ReactNode } from 'react'
import { getBlogCopy } from '../lib/blog-copy'
import { RESOURCE_LINKS } from '../lib/resource-links'
import { translateStaticPageText } from '../lib/static-page-translations'
import {
  buildAlternateLanguagePaths,
  isRtlLanguage,
  LANGUAGE_DISPLAY_FONT_FAMILIES,
  LANGUAGE_FONT_FAMILIES,
  normalizeSiteLanguage,
  switchLanguagePath,
  toLocalizedPath,
} from '../lib/site-language'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'
import SeoHead from './SeoHead'
import StickyAppCtaBar from './StickyAppCtaBar'

type StaticNavItem = 'privacy' | 'contact' | 'terms' | 'deletion' | 'blog' | 'foods' | 'snappfood' | 'none'
type JsonLdSchema = Record<string, unknown>

interface StaticPageLayoutProps {
  title: string
  description: string
  path: string
  heading: string
  intro: string
  kicker?: string
  activeNav?: StaticNavItem
  lang?: string
  keywords?: ReadonlyArray<string>
  noindex?: boolean
  ogType?: 'website' | 'article'
  imagePath?: string
  imageAlt?: string
  jsonLd?: JsonLdSchema | ReadonlyArray<JsonLdSchema>
  hasLocalizedVersions?: boolean
  alternateLanguagePaths?: ReadonlyArray<{ lang: string; path: string }>
  articlePublishedTime?: string
  articleModifiedTime?: string
  articleSection?: string
  articleTags?: ReadonlyArray<string>
  children: ReactNode
}

export default function StaticPageLayout({
  title,
  description,
  path,
  heading,
  intro,
  kicker,
  activeNav,
  lang,
  keywords,
  noindex,
  ogType,
  imagePath,
  imageAlt,
  jsonLd,
  hasLocalizedVersions = true,
  alternateLanguagePaths,
  articlePublishedTime,
  articleModifiedTime,
  articleSection,
  articleTags,
  children,
}: StaticPageLayoutProps) {
  const router = useRouter()
  const language = normalizeSiteLanguage(lang)
  const languageFontFamily = LANGUAGE_FONT_FAMILIES[language]
  const languageDisplayFontFamily = LANGUAGE_DISPLAY_FONT_FAMILIES[language]
  const blogCopy = getBlogCopy(language)
  const t = (text: string) => translateStaticPageText(language, text)
  const localizedPath = toLocalizedPath(path, language)
  const featuresHref = language === 'en' ? '/features/' : toLocalizedPath('/#features', language)
  const pricingHref = language === 'en' ? '/pricing/' : toLocalizedPath('/#pricing', language)
  const blogHref = toLocalizedPath('/blog', language)
  const footerSections = [
    {
      title: t('Feature'),
      links: [
        { label: t('Features'), href: featuresHref },
        { label: t('Choose Plan'), href: pricingHref },
        { label: blogCopy.navLabel, href: blogHref },
        ...(language === 'fa'
          ? [
              { label: 'برنامه ۶۰ ثانیه‌ای رایگان', href: '/fa/quiz/' },
              { label: 'ابزارهای تغذیه', href: '/fa/tools/' },
              { label: 'کالری غذاها', href: '/fa/calories/' },
              { label: 'مقایسه غذاها', href: '/fa/compare/' },
              { label: 'محاسبه کالری اسنپ‌فود', href: '/fa/snappfood-nutrition-calculator/' },
              { label: 'محاسبه کالری روزانه', href: '/fa/calorie-calculator/' },
              { label: 'محاسبه ماکروها', href: '/fa/macro-calculator/' },
              { label: 'محاسبه ساعت فستینگ', href: '/fa/fasting-calculator/' },
              { label: 'جایگزین غذایی', href: '/fa/food-swap/' },
              { label: 'کالکیلو یا کرفس؟', href: '/fa/calkilo-vs-karafs/' },
              { label: 'کالکیلو یا مانکن؟', href: '/fa/calkilo-vs-mankan/' },
            ]
          : [
              { label: '60-Second Plan Quiz', href: '/quiz/' },
              { label: 'Free Tools Hub', href: '/tools/' },
              { label: 'Food Calorie Database', href: '/calories/' },
              { label: 'Calorie Calculator', href: RESOURCE_LINKS[0].href },
              { label: 'Macro Calculator', href: '/macro-calculator/' },
              { label: 'Fasting Calculator', href: '/fasting-calculator/' },
              { label: 'Food Swap Finder', href: '/food-swap/' },
              { label: 'Calkilo vs Cal AI', href: '/calkilo-vs-cal-ai/' },
            ]),
      ],
    },
    {
      title: t('Support'),
      links: [
        { label: t('Privacy Policy'), href: toLocalizedPath('/privacy-policy', language) },
        { label: t('Terms of Service'), href: toLocalizedPath('/terms-of-service', language) },
        { label: t('Delete Account & Data'), href: toLocalizedPath('/account-deletion', language) },
        { label: t('Terms & Conditions'), href: toLocalizedPath('/terms-and-conditions', language) },
        { label: t('FAQ'), href: language === 'fa' ? '/fa/#faq' : '/faq/' },
        { label: language === 'fa' ? 'سیاست تحریریه و منابع' : 'Editorial Policy', href: language === 'fa' ? '/fa/editorial-policy/' : '/editorial-policy/' },
      ],
    },
    {
      title: t('Get in Touch'),
      links: [
        { label: t('Contact'), href: toLocalizedPath('/contact', language) },
        { label: t('AI Calorie Tracker'), href: language === 'fa' ? '/fa/ai-calorie-tracker/' : RESOURCE_LINKS[1].href },
        { label: t('Photo Calorie Calculator'), href: language === 'fa' ? '/fa/photo-calorie-calculator/' : RESOURCE_LINKS[2].href },
        { label: t('Macro Tracker'), href: language === 'fa' ? '/fa/macro-tracker/' : RESOURCE_LINKS[3].href },
      ],
    },
  ] as const
  const headerItems = language === 'fa'
    ? [
        {
          key: 'home',
          href: '/fa/',
          label: 'خانه',
        },
        {
          key: 'calculator',
          href: '/fa/calorie-calculator/',
          label: 'کالری روزانه',
        },
        {
          key: 'foods',
          href: '/fa/calories/',
          label: 'کالری غذاها',
          isActive: activeNav === 'foods' ? true : undefined,
        },
        {
          key: 'snappfood',
          href: '/fa/snappfood-nutrition-calculator/',
          label: 'کالری اسنپ‌فود',
          isActive: activeNav === 'snappfood' ? true : undefined,
        },
        {
          key: 'blog',
          href: blogHref,
          label: blogCopy.navLabel,
          isActive: activeNav === 'blog' ? true : undefined,
        },
        {
          key: 'contact',
          href: toLocalizedPath('/contact', language),
          label: t('Contact'),
          isActive: activeNav === 'contact' ? true : undefined,
        },
      ] as const
    : [
        {
          key: 'home',
          href: toLocalizedPath('/', language),
          label: t('Home'),
        },
        {
          key: 'features',
          href: featuresHref,
          label: t('Features'),
        },
        {
          key: 'pricing',
          href: pricingHref,
          label: t('Choose Plan'),
        },
        {
          key: 'blog',
          href: blogHref,
          label: blogCopy.navLabel,
          isActive: activeNav === 'blog' ? true : undefined,
        },
        {
          key: 'contact',
          href: toLocalizedPath('/contact', language),
          label: t('Contact'),
          isActive: activeNav === 'contact' ? true : undefined,
        },
      ] as const

  const handleLanguageChange = (nextLanguage: Parameters<typeof switchLanguagePath>[1]) => {
    if (nextLanguage === language) {
      return
    }

    const explicitAlternate = alternateLanguagePaths?.find((alternate) => alternate.lang === nextLanguage)

    void router.push(explicitAlternate?.path || (
      hasLocalizedVersions
        ? switchLanguagePath(router.asPath || localizedPath, nextLanguage)
        : toLocalizedPath('/', nextLanguage)
    ))
  }

  return (
    <div
      className="lp-page lp-page--light lp-static-page"
      dir={isRtlLanguage(language) ? 'rtl' : 'ltr'}
      lang={language}
      style={
        {
          '--lp-language-font': languageFontFamily,
          '--lp-display-font': languageDisplayFontFamily,
        } as CSSProperties
      }
    >
      <SeoHead
        title={title}
        description={description}
        path={localizedPath}
        keywords={keywords}
        noindex={noindex}
        ogType={ogType}
        imagePath={imagePath}
        imageAlt={imageAlt}
        jsonLd={jsonLd}
        language={language}
        alternateLanguages={
          alternateLanguagePaths || (hasLocalizedVersions ? buildAlternateLanguagePaths(path) : undefined)
        }
        articlePublishedTime={articlePublishedTime}
        articleModifiedTime={articleModifiedTime}
        articleSection={articleSection}
        articleTags={articleTags}
      />

      <SiteHeader
        ctaHref={toLocalizedPath('/#download', language)}
        ctaLabel={t('Try for free')}
        homeAriaLabel={language === 'fa' ? 'صفحه اصلی کالکیلو' : 'CalKilo home'}
        homeHref={toLocalizedPath('/', language)}
        language={language}
        languageLabel={t('Language')}
        navAriaLabel={language === 'fa' ? 'ناوبری اصلی' : 'Main navigation'}
        navItems={headerItems}
        onLanguageChange={handleLanguageChange}
      />

      <main className="lp-static-main">
        <section className="lp-section lp-static-hero">
          <div className="lp-container">
            <div className="lp-static-hero-inner">
              <p className="lp-kicker">{kicker ?? (language === 'fa' ? 'کالکیلو' : 'Calkilo')}</p>
              <h1>{heading}</h1>
              <p>{intro}</p>
            </div>
          </div>
        </section>

        <section className="lp-section lp-static-content">
          <div className="lp-container lp-static-content-wrap">{children}</div>
        </section>
      </main>

      <SiteFooter
        copyright={`© ${new Date().getFullYear()} Calkilo. ${t('All rights reserved.')}`}
        description={t('Simplifying nutrition tracking with editable AI-assisted calorie estimates.')}
        homeAriaLabel={language === 'fa' ? 'صفحه اصلی کالکیلو' : 'CalKilo home'}
        homeHref={toLocalizedPath('/', language)}
        sections={footerSections}
        socialLinksLabel={language === 'fa' ? 'شبکه‌های اجتماعی' : 'Social links'}
      />
      <StickyAppCtaBar language={language} />
    </div>
  )
}
