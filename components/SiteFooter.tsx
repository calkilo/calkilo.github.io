import { SUPPORTED_LANGUAGES, LANGUAGE_LABELS, toLocalizedPath } from '../lib/site-language'
import Link from 'next/link'
import { type ReactNode } from 'react'
import BrandLogo from './BrandLogo'

interface SiteFooterLink {
  href: string
  label: string
}

interface SiteFooterSocialLink {
  href: string
  label: string
  shortLabel: string
}

interface SiteFooterSection {
  title: string
  links: ReadonlyArray<SiteFooterLink>
}

interface SiteFooterProps {
  copyright: string
  description: string
  featuredContent?: ReactNode
  homeAriaLabel: string
  homeHref: string
  id?: string
  sections: ReadonlyArray<SiteFooterSection>
  socialLinks?: ReadonlyArray<SiteFooterSocialLink>
  socialLinksLabel: string
}

export default function SiteFooter({
  copyright,
  description,
  featuredContent,
  homeAriaLabel,
  homeHref,
  id,
  sections,
  socialLinks,
  socialLinksLabel,
}: SiteFooterProps) {
  return (
    <footer className="lp-footer" id={id}>
      <div className="lp-container lp-footer-grid">
        <section>
          <Link prefetch={false} className="lp-logo" href={homeHref} aria-label={homeAriaLabel}>
            <BrandLogo />
          </Link>
          <p>{description}</p>
          {featuredContent ? <div className="lp-footer-featured">{featuredContent}</div> : null}
          {socialLinks && socialLinks.length > 0 ? (
            <div className="lp-socials" aria-label={socialLinksLabel}>
              {socialLinks.map((link) => (
                <a key={link.label} href={link.href} aria-label={link.label} target="_blank" rel="noreferrer">
                  {link.shortLabel}
                </a>
              ))}
            </div>
          ) : null}
        </section>

        {sections.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            <ul>
              {section.links.map((link) => (
                <li key={link.label}>
                  <Link prefetch={false} href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <nav className="lp-container lp-footer-languages" aria-label="Language / زبان">
        {SUPPORTED_LANGUAGES.map(language => <Link key={language} href={toLocalizedPath('/', language)} hrefLang={language} lang={language} prefetch={false}>{LANGUAGE_LABELS[language]}</Link>)}
        {homeHref.startsWith('/fa') ? (
          <Link href="/fa/bmi-calculator/" lang="fa" prefetch={false}>محاسبه BMI</Link>
        ) : (
          <Link href="/bmi-calculator/" lang="en" prefetch={false}>BMI Calculator</Link>
        )}
      </nav>
      <p className="lp-copyright">{copyright}</p>
    </footer>
  )
}
