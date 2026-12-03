import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import BrandLogo from './BrandLogo'
import {
  LANGUAGE_FONT_FAMILIES,
  LANGUAGE_LABELS,
  LANGUAGE_SHORT_LABELS,
  type SiteLanguage,
  SUPPORTED_LANGUAGES,
} from '../lib/site-language'

interface SiteHeaderNavItem {
  key: string
  href: string
  label: string
  isActive?: boolean
  onClick?: () => void
}

interface SiteHeaderProps {
  ctaHref: string
  ctaLabel: string
  homeAriaLabel: string
  homeHref: string
  isScrolled?: boolean
  language: SiteLanguage
  languageLabel: string
  navAriaLabel: string
  navItems: ReadonlyArray<SiteHeaderNavItem>
  onLanguageChange: (language: SiteLanguage) => void
}

function normalizeRoutePath(href: string): string {
  const withoutQuery = href.split(/[?#]/u)[0] || '/'
  if (withoutQuery === '/') return '/'
  return withoutQuery.endsWith('/') ? withoutQuery : `${withoutQuery}/`
}

export default function SiteHeader({
  ctaHref,
  ctaLabel,
  homeAriaLabel,
  homeHref,
  isScrolled,
  language,
  languageLabel,
  navAriaLabel,
  navItems,
  onLanguageChange,
}: SiteHeaderProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [internalScrolled, setInternalScrolled] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const closeMenu = () => { setMenuOpen(false); menuButton.current?.focus() }
  const effectiveScrolled = isScrolled ?? internalScrolled

  useEffect(() => {
    if (typeof isScrolled === 'boolean') return
    const handleScroll = () => setInternalScrolled(window.scrollY > 14)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isScrolled])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && menuOpen) { setMenuOpen(false); menuButton.current?.focus() }
    }
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer) }
  }, [menuOpen])

  const currentPath = normalizeRoutePath(router.asPath || '/')
  const hasExplicitActive = navItems.some(item => item.isActive)

  const baseItems = language === 'fa'
    ? [
        ...navItems,
        ...(!navItems.some(item => item.key === 'foods')
          ? [{ key: 'foods', href: '/fa/calories/', label: 'کالری غذاها' }]
          : []),
        ...(!navItems.some(item => item.key === 'snappfood')
          ? [{ key: 'snappfood', href: '/fa/snappfood-nutrition-calculator/', label: 'کالری اسنپ‌فود' }]
          : []),
      ]
    : navItems

  const navigationItems = baseItems.map((item) => {
    if (typeof item.isActive === 'boolean') return item
    if (hasExplicitActive) return item
    if (item.href.includes('#')) return item
    const itemPath = normalizeRoutePath(item.href)
    const isHome = itemPath === '/' || itemPath === `/${language}/`
    const matches = isHome
      ? currentPath === itemPath
      : currentPath === itemPath || currentPath.startsWith(itemPath)
    return { ...item, isActive: matches }
  })

  return (
    <header ref={header} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node)) setMenuOpen(false)
    }} className={`lp-topbar${effectiveScrolled ? ' is-scrolled' : ''}`}>
      <div className="lp-container lp-topbar-inner">
        <Link prefetch={false} className="lp-logo" href={homeHref} aria-label={homeAriaLabel}>
          <BrandLogo />
        </Link>

        <nav className="lp-nav" aria-label={navAriaLabel}>
          {navigationItems.map((item) => (
            <Link prefetch={false}
              key={item.key}
              href={item.href}
              className={item.isActive ? 'is-active' : undefined}
              aria-current={item.isActive ? 'page' : undefined}
              onClick={item.onClick}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="lp-topbar-actions">
          <button ref={menuButton} className="lp-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M2.5 4.25H13.5M2.5 8H13.5M2.5 11.75H13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
            <span>{language === 'fa' ? (menuOpen ? 'بستن' : 'منو') : (menuOpen ? 'Close' : 'Menu')}</span>
          </button>
          <Link prefetch={false} className="lp-btn lp-btn--solid" href={ctaHref}>
            {language === 'fa' ? 'دانلود کالکیلو' : ctaLabel}
          </Link>
          <label className="lp-lang" aria-label={languageLabel}>
            <span className="sr-only">{languageLabel}</span>
            <span
              aria-hidden="true"
              className="lp-lang-display"
              style={{ fontFamily: LANGUAGE_FONT_FAMILIES[language] }}
            >
              {LANGUAGE_SHORT_LABELS[language]}
            </span>
            <select
              title={LANGUAGE_LABELS[language]}
              value={language}
              onChange={(event) => onLanguageChange(event.target.value as SiteLanguage)}
            >
              {SUPPORTED_LANGUAGES.map((option) => (
                <option
                  key={option}
                  value={option}
                  style={{ fontFamily: LANGUAGE_FONT_FAMILIES[option] }}
                >
                  {LANGUAGE_LABELS[option]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <nav id="mobile-navigation" className="lp-mobile-nav" hidden={!menuOpen} aria-label={language === 'fa' ? 'ناوبری موبایل' : navAriaLabel}>
        {navigationItems.map(item => (
          <Link
            prefetch={false}
            key={item.key}
            href={item.href}
            className={item.isActive ? 'is-active' : undefined}
            aria-current={item.isActive ? 'page' : undefined}
            onClick={closeMenu}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
