import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { applyBlogEditorial } from '../lib/blog-editorial.mjs'
import { FOOD_COMPARISONS } from '../lib/food-comparisons-data.mjs'
import { SITE_URL } from './site-content.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifestPath = join(root, 'data', 'blog-manifest.json')
const outDir = join(root, 'outputs', 'growth-kit')
const enOutDir = join(outDir, 'medium-devto-en')
const faOutDir = join(outDir, 'virgool-fa')

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
await mkdir(enOutDir, { recursive: true })
await mkdir(faOutDir, { recursive: true })

const enPosts = (manifest.languages?.en?.posts || []).slice(0, 10)
const faPosts = (manifest.languages?.fa?.posts || []).slice(0, 10).map((post) => applyBlogEditorial(post, 'fa'))

for (const post of enPosts) {
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}/`
  const tags = (post.tags || []).slice(0, 4).map((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '')).filter(Boolean)
  const content = [
    '---',
    `title: "${String(post.title).replace(/"/g, '\\"')}"`,
    `description: "${String(post.excerpt || '').replace(/"/g, '\\"')}"`,
    `canonical_url: ${canonicalUrl}`,
    `tags: ${tags.join(', ') || 'nutrition, fitness, health, calories'}`,
    'published: false',
    '---',
    '',
    `> Originally published on [Calkilo](${canonicalUrl}).`,
    '',
    post.content || post.excerpt || '',
    '',
    '---',
    '',
    '### Free Nutrition Calculators & Interactive Funnels',
    `- [60-Second Personalized Calorie & Goal-Date Quiz](${SITE_URL}/quiz/)`,
    `- [Free Nutrition Tools Hub](${SITE_URL}/tools/)`,
    `- [English USDA Food Calorie Database (50 Foods)](${SITE_URL}/calories/)`,
    `- [Daily Calorie & TDEE Calculator](${SITE_URL}/calorie-calculator/)`,
    `- [Macro Calculator (Protein, Carbs, Fat)](${SITE_URL}/macro-calculator/)`,
    `- [Intermittent Fasting Schedule Calculator (16:8)](${SITE_URL}/fasting-calculator/)`,
    `- [Food Swap & Calories-Left Finder](${SITE_URL}/food-swap/)`,
    `- [Hidden Calorie & Plate Portion Simulator](${SITE_URL}/plate-demo/)`,
    `- [Food vs. Food Calorie Comparisons](${SITE_URL}/compare/)`,
    `- [Uber Eats Nutrition Facts Calculator](${SITE_URL}/uber-eats-nutrition-calculator/)`,
    '',
  ].join('\n')

  await writeFile(join(enOutDir, `${post.slug}.md`), content, 'utf8')
}

for (const post of faPosts) {
  const canonicalUrl = `${SITE_URL}/fa/blog/${post.slug}/`
  const content = [
    `# ${post.title}`,
    '',
    `> نسخه اصلی این راهنما در [بلاگ کالکیلو](${canonicalUrl}) منتشر شده است.`,
    '',
    post.content || post.excerpt || '',
    '',
    '---',
    '',
    '### ابزارهای رایگان تغذیه و کالری‌شماری کالکیلو',
    `- [تست ۶۰ ثانیه‌ای برنامه کاهش وزن و کالری](${SITE_URL}/fa/quiz/)`,
    `- [مرکز ابزارهای رایگان کالکیلو](${SITE_URL}/fa/tools/)`,
    `- [محاسبه کالری مورد نیاز روزانه (TDEE)](${SITE_URL}/fa/calorie-calculator/)`,
    `- [محاسبه آنلاین ماکروها (پروتئین، کربوهیدرات، چربی)](${SITE_URL}/fa/macro-calculator/)`,
    `- [محاسبه‌گر ساعت فستینگ (۱۶:۸ و ۱۴:۱۰)](${SITE_URL}/fa/fasting-calculator/)`,
    `- [ابزار جایگزین غذایی و کالری باقی‌مانده](${SITE_URL}/fa/food-swap/)`,
    `- [شبیه‌ساز کالری پنهان روغن و بشقاب](${SITE_URL}/fa/plate-demo/)`,
    `- [محاسبه کالری غذای اسنپ‌فود](${SITE_URL}/fa/snappfood-nutrition-calculator/)`,
    `- [بانک کالری غذاهای ایرانی](${SITE_URL}/fa/calories/)`,
    `- [مقایسه روبه‌روی کالری غذاها](${SITE_URL}/fa/compare/)`,
    '',
  ].join('\n')

  await writeFile(join(faOutDir, `${post.slug}.md`), content, 'utf8')
}

const directoryKit = [
  '# Calkilo Free Backlink, Directory & PR Submission Kit',
  '',
  'Generated automatically from verified Calkilo product facts. Submit one profile per platform with consistent brand details.',
  '',
  '## Standard Brand Profile (English)',
  '- **Name:** Calkilo',
  '- **Tagline (<=60 chars):** AI food-photo calorie tracker & free nutrition calculators',
  `- **Website:** ${SITE_URL}/`,
  `- **Free Tools Hub:** ${SITE_URL}/tools/`,
  `- **Uber Eats Tool (great standalone launch!):** ${SITE_URL}/uber-eats-nutrition-calculator/`,
  `- **RSS Feed (for Medium / Flipboard / Feedly / Zapier):** ${SITE_URL}/rss.xml`,
  '- **iOS App:** https://apps.apple.com/us/app/calkilo-ai-calorie-counter/id6755718411',
  '- **Android App:** https://play.google.com/store/apps/details?id=com.calkilo.mobile',
  '- **Short Description:** Calkilo is an AI calorie counter and nutrition assistant that estimates meal calories and macros from real food photos with editable portions, plus a free web suite of TDEE, macro, protein, activity, food comparison, and delivery-menu nutrition calculators.',
  '- **Pricing:** Free web tools; Free mobile app download with optional monthly ($4.99) or yearly ($14.99) premium access.',
  '',
  '## High-Value Free Directories to Submit',
  '1. **Product Hunt** (`producthunt.com`) — Launch the app AND do a separate launch for the free Uber Eats Nutrition Calculator.',
  '2. **AlternativeTo** (`alternativeto.net`) — Add Calkilo as an alternative to MyFitnessPal, Lose It!, Cronometer, Yazio, and Cal AI.',
  '3. **SaaSHub** (`saashub.com`) — Submit under Calorie Counter & Nutrition Tracking.',
  '4. **There’s An AI For That** (`theresanaiforthat.com`) & **Futurepedia** (`futurepedia.io`) — Submit under AI Health / Nutrition.',
  '5. **Crunchbase** (`crunchbase.com`) — Free company profile linking to `https://calkilo.com/`.',
  '6. **G2 / Capterra / Trustpilot** — Claim free product profile and invite real app users to leave reviews.',
  '7. **Medium (`medium.com/p/import`)** — Import articles from `outputs/growth-kit/medium-devto-en/` using Import Story so `rel="canonical"` points to `calkilo.com`.',
  '8. **Dev.to & Hashnode** — Publish technical articles using the `canonical_url` frontmatter already included in `outputs/growth-kit/medium-devto-en/`.',
  '9. **Virgool (`virgool.io`)** — Publish Persian articles from `outputs/growth-kit/virgool-fa/` linking to `/fa/tools/`, `/fa/snappfood-nutrition-calculator/`, and `/fa/calories/`.',
  '10. **Free Digital PR:** Answer nutrition/AI journalist requests on **Featured.com**, **Qwoted**, and **SourceBottle**.',
  '',
  '## Persian Brand Profile (برای ویرگول، لینکدین، آپارات و رسانه‌های فارسی)',
  '- **نام:** کالکیلو (Calkilo)',
  `- **وب‌سایت:** ${SITE_URL}/fa/`,
  `- **ابزارهای رایگان:** ${SITE_URL}/fa/tools/`,
  `- **محاسبه کالری اسنپ‌فود:** ${SITE_URL}/fa/snappfood-nutrition-calculator/`,
  `- **فید RSS فارسی:** ${SITE_URL}/fa/rss.xml`,
  '- **توضیح کوتاه:** کالکیلو یک اپلیکیشن هوشمند کالری‌شماری با عکس و مجموعه ابزارهای رایگان آنلاین برای محاسبه کالری روزانه (TDEE)، ماکرو، پروتئین، کالری‌سوزی ورزش، مقایسه غذاها و تخمین کالری سفارش‌های اسنپ‌فود است.',
  '',
].join('\n')

const socialSnippets = [
  '# Weekly Social, Telegram, Pinterest & Short-Video Growth Pack',
  '',
  '## Food Comparison Posts (Ready for Telegram / Instagram Carousel / Pinterest / X)',
  ...FOOD_COMPARISONS.map((c) => [
    `### ${c.foodA.nameEn} vs ${c.foodB.nameEn} | ${c.foodA.nameFa} در برابر ${c.foodB.nameFa}`,
    `- **EN Post:** ${c.summaryEn} Full interactive gram calculator: ${SITE_URL}/compare/${c.slug}/`,
    `- **FA Post:** ${c.summaryFa} محاسبه‌گر تعاملی گرم به گرم: ${SITE_URL}/fa/compare/${c.slug}/`,
    '',
  ].join('\n')),
].join('\n')

await Promise.all([
  writeFile(join(outDir, 'directory-submission-kit.md'), directoryKit, 'utf8'),
  writeFile(join(outDir, 'social-snippets.md'), socialSnippets, 'utf8'),
])

console.log(`Generated growth syndication kit: ${enPosts.length} EN articles, ${faPosts.length} FA articles, directory kit, and ${FOOD_COMPARISONS.length} comparison social packs in outputs/growth-kit/.`)
