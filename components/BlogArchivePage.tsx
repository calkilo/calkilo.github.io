import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { type BlogListStatus, fetchBlogPosts, normalizeBlogLanguage, type BlogPost } from '../lib/blog'
import { getBlogCopy } from '../lib/blog-copy'
import { SITE_URL } from '../lib/seo'
import BlogCard from './BlogCard'
import StaticPageLayout from './StaticPageLayout'

const EMPTY_BLOG_POSTS: BlogPost[] = []

interface BlogArchivePageProps {
  initialPosts?: BlogPost[]
  initialStatus?: BlogListStatus
  lang?: string
}

export default function BlogArchivePage({ initialPosts = EMPTY_BLOG_POSTS, initialStatus, lang }: BlogArchivePageProps) {
  const language = normalizeBlogLanguage(lang)
  const copy = getBlogCopy(language)
  const hasInitialSnapshot = Boolean(initialStatus)
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts)
  const [status, setStatus] = useState<BlogListStatus>(hasInitialSnapshot ? initialStatus ?? 'loading' : 'loading')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const hasUsableSnapshot = initialPosts.length > 0 && initialStatus === 'ready'

    setPosts(initialPosts)
    setStatus(hasInitialSnapshot ? initialStatus ?? 'loading' : 'loading')

    if (!hasUsableSnapshot) {
      setStatus('loading')
    }

    if (hasUsableSnapshot && reloadKey === 0) {
      return
    }

    fetchBlogPosts(language, { signal: controller.signal })
      .then((nextPosts) => {
        setPosts(nextPosts)
        setStatus(nextPosts.length > 0 ? 'ready' : 'empty')
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }

        if (hasUsableSnapshot) {
          setPosts(initialPosts)
          setStatus('ready')
          return
        }

        setPosts([])
        setStatus('error')
      })

    return () => controller.abort()
  }, [hasInitialSnapshot, initialPosts, initialStatus, language, reloadKey])

  const pageJsonLd = useMemo(() => {
    const archiveUrl = `${SITE_URL}${language === 'en' ? '/blog/' : `/${language}/blog/`}`

    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': `${archiveUrl}#blog`,
        name: copy.archiveSeoTitle,
        description: copy.archiveSeoDescription,
        url: archiveUrl,
        inLanguage: language,
        isPartOf: {
          '@type': 'WebSite',
          name: 'Calkilo',
          url: SITE_URL,
        },
        blogPost: posts.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt || undefined,
          url: `${SITE_URL}${language === 'en' ? '' : `/${language}`}/blog/${post.slug}/`,
          datePublished: post.published_at || post.created_at || undefined,
          dateModified: post.updated_at || post.published_at || undefined,
          image: post.image_url || undefined,
          inLanguage: language,
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Calkilo',
            item: `${SITE_URL}${language === 'en' ? '/' : `/${language}/`}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: copy.archiveHeading,
            item: archiveUrl,
          },
        ],
      },
    ]
  }, [copy.archiveHeading, copy.archiveSeoDescription, copy.archiveSeoTitle, language, posts])

  return (
    <StaticPageLayout
      title={copy.archiveSeoTitle}
      description={copy.archiveSeoDescription}
      path="/blog"
      heading={copy.archiveHeading}
      intro={copy.archiveIntro}
      activeNav="blog"
      lang={language}
      jsonLd={pageJsonLd}
    >
      {language === 'fa' ? (
        <article className="lp-blog-card">
          <div className="lp-blog-card-body">
            <h2><Link href="/fa/blog/iranian-snack-calories/">کالری میان‌وعده‌های ایرانی و عصرانه‌های زمستانی</Link></h2>
            <p>کالری چای، خرما، آجیل و کیک خانگی را با اندازه هر سهم حساب کنید.</p>
          </div>
        </article>
      ) : null}
      {status === 'loading' ? (
        <section className="lp-blog-archive-state" aria-label={copy.loading}>
          <div className="lp-blog-grid lp-blog-grid--archive">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <article className="lp-blog-card lp-blog-skeleton" key={item}>
                <div className="lp-blog-card-media" />
                <div className="lp-blog-card-body">
                  <span />
                  <strong />
                  <p />
                  <small />
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {status === 'error' ? (
        <section className="lp-blog-state" role="alert">
          <h2>{copy.errorTitle}</h2>
          <p>{copy.errorText}</p>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
            {copy.retry}
          </button>
        </section>
      ) : null}

      {status === 'empty' && language !== 'fa' ? (
        <section className="lp-blog-state" role="status">
          <h2>{copy.emptyTitle}</h2>
          <p>{copy.emptyText}</p>
        </section>
      ) : null}

      {status === 'ready' ? (
        <section className="lp-blog-grid lp-blog-grid--archive" aria-label={copy.archiveHeading}>
          {posts.map((post, index) => (
            <BlogCard key={post.id} language={language} post={post} priority={index < 2} />
          ))}
        </section>
      ) : null}
    </StaticPageLayout>
  )
}
