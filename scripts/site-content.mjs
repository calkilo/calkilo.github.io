import { readFileSync } from 'node:fs'
import { ENGLISH_FOOD_SLUGS } from '../lib/english-foods-data.mjs'
import { FOOD_COMPARISON_SLUGS } from '../lib/food-comparisons-data.mjs'
const persianFoodEstimates = JSON.parse(readFileSync(new URL('../data/persian-food-estimates.json', import.meta.url), 'utf8'))
const seoRedirects = JSON.parse(readFileSync(new URL('../data/seo-redirects.json', import.meta.url), 'utf8'))
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://calkilo.com').replace(/\/+$/u, '')

export const SITE_LANGUAGES = ['en', 'nl', 'ru', 'zh', 'ar', 'fa', 'it']

const localizedCorePaths = [
  '/',
  '/contact/',
  '/account-deletion/',
  '/privacy-policy/',
  '/terms-of-service/',
  '/terms-and-conditions/',
]

function localize(path, language) {
  if (language === 'en') return path
  return path === '/' ? `/${language}/` : `/${language}${path}`
}

const englishProductPages = [
  '/features/',
  '/pricing/',
  '/quiz/',
  '/tools/',
  '/ai-calorie-tracker/',
  '/calorie-calculator/',
  '/macro-calculator/',
  '/protein-calculator/',
  '/calories-burned-calculator/',
  '/fasting-calculator/',
  '/food-swap/',
  '/plate-demo/',
  '/bmi-calculator/',
  '/calories/',
  ...ENGLISH_FOOD_SLUGS.map((slug) => `/calories/${slug}/`),
  '/compare/',
  ...FOOD_COMPARISON_SLUGS.map((slug) => `/compare/${slug}/`),
  '/editorial-policy/',
  '/photo-calorie-calculator/',
  '/macro-tracker/',
  '/faq/',
  '/about/',
  '/best-calorie-counter-for-persian-food/',
  '/ai-meal-planner-for-weight-loss/',
  '/calkilo-vs-myfitnesspal/',
  '/calkilo-vs-cal-ai/',
  '/uber-eats-nutrition-calculator/',
]

const persianPages = [
  '/fa/quiz/',
  '/fa/tools/',
  '/fa/calorie-calculator/',
  '/fa/macro-calculator/',
  '/fa/protein-calculator/',
  '/fa/calories-burned-calculator/',
  '/fa/fasting-calculator/',
  '/fa/food-swap/',
  '/fa/plate-demo/',
  '/fa/bmi-calculator/',
  '/fa/compare/',
  ...FOOD_COMPARISON_SLUGS.map((slug) => `/fa/compare/${slug}/`),
  '/fa/editorial-policy/',
  '/fa/calkilo-vs-karafs/',
  '/fa/calkilo-vs-mankan/',
  '/fa/snappfood-nutrition-calculator/',
  '/fa/calories/',
  '/fa/calories/sources/',
  ...persianFoodEstimates.map(food => `/fa/calories/${food.slug}/`),
  '/fa/ai-calorie-tracker/',
  '/fa/photo-calorie-calculator/',
  '/fa/calorie-counter-with-photo/',
  '/fa/free-photo-calorie-calculator/',
  '/fa/ai-calorie-calculator/',
  '/fa/food-calorie-scanner/',
  '/fa/calories/pizza/',
  '/fa/calories/hamburger/',
  '/fa/calories/kebab/',
  '/fa/calories/rice/',
  '/fa/calories/falafel/',
  '/fa/examples/pizza-scan/',
  '/fa/examples/kebab-scan/',
  '/fa/examples/burger-scan/',
  '/fa/macro-tracker/',
]

const italianPages = [
  '/it/ai-calorie-tracker/',
  '/it/photo-calorie-calculator/',
  '/it/calcolo-calorie-con-foto-gratis/',
  '/it/intelligenza-artificiale-calorie/',
]

export const STATIC_INDEXABLE_PATHS = Array.from(new Set([
  ...SITE_LANGUAGES.flatMap((language) => localizedCorePaths.map((path) => localize(path, language))),
  ...englishProductPages,
  ...persianPages,
  ...italianPages,
])).filter(path => !seoRedirects[path])

export const STATIC_ALTERNATE_CLUSTERS = [
  ...localizedCorePaths.map((basePath) =>
    SITE_LANGUAGES.map((lang) => ({ lang, path: localize(basePath, lang) })),
  ),
  [
    { lang: 'en', path: '/ai-calorie-tracker/' },
    { lang: 'fa', path: '/fa/ai-calorie-tracker/' },
    { lang: 'it', path: '/it/ai-calorie-tracker/' },
  ],
  [
    { lang: 'en', path: '/photo-calorie-calculator/' },
    { lang: 'fa', path: '/fa/photo-calorie-calculator/' },
    { lang: 'it', path: '/it/photo-calorie-calculator/' },
  ],
  [
    { lang: 'en', path: '/macro-tracker/' },
    { lang: 'fa', path: '/fa/macro-tracker/' },
  ],
  [
    { lang: 'en', path: '/calorie-calculator/' },
    { lang: 'fa', path: '/fa/calorie-calculator/' },
  ],
  [
    { lang: 'en', path: '/bmi-calculator/' },
    { lang: 'fa', path: '/fa/bmi-calculator/' },
  ],
  [
    { lang: 'en', path: '/tools/' },
    { lang: 'fa', path: '/fa/tools/' },
  ],
  [
    { lang: 'en', path: '/quiz/' },
    { lang: 'fa', path: '/fa/quiz/' },
  ],
  [
    { lang: 'en', path: '/fasting-calculator/' },
    { lang: 'fa', path: '/fa/fasting-calculator/' },
  ],
  [
    { lang: 'en', path: '/food-swap/' },
    { lang: 'fa', path: '/fa/food-swap/' },
  ],
  [
    { lang: 'en', path: '/plate-demo/' },
    { lang: 'fa', path: '/fa/plate-demo/' },
  ],
  [
    { lang: 'en', path: '/macro-calculator/' },
    { lang: 'fa', path: '/fa/macro-calculator/' },
  ],
  [
    { lang: 'en', path: '/protein-calculator/' },
    { lang: 'fa', path: '/fa/protein-calculator/' },
  ],
  [
    { lang: 'en', path: '/calories-burned-calculator/' },
    { lang: 'fa', path: '/fa/calories-burned-calculator/' },
  ],
  [
    { lang: 'en', path: '/compare/' },
    { lang: 'fa', path: '/fa/compare/' },
  ],
  [
    { lang: 'en', path: '/editorial-policy/' },
    { lang: 'fa', path: '/fa/editorial-policy/' },
  ],
  ...FOOD_COMPARISON_SLUGS.map((slug) => [
    { lang: 'en', path: `/compare/${slug}/` },
    { lang: 'fa', path: `/fa/compare/${slug}/` },
  ]),
]

export const LLMS_SECTIONS = [
  {
    title: 'Official product pages',
    links: [
      ['Home', '/', 'Overview of the Calkilo nutrition app and its photo-first food logging workflow.'],
      ['About Calkilo', '/about/', 'Product purpose, audience, workflow, and important limitations.'],
      ['Features', '/features/', 'Photo calorie estimates, macro tracking, meal planning, and integrations.'],
      ['Pricing', '/pricing/', 'Current monthly and yearly premium plans.'],
      ['FAQ', '/faq/', 'Subscriptions, privacy, device sync, AI food logging, and support.'],
      ['Blog', '/blog/', 'Localized nutrition and product education articles.'],
    ],
  },
  {
    title: 'Calculators and tools',
    links: [
      ['60-second personalized plan quiz', '/quiz/', 'Answer 6 quick questions to get your calorie target, macros, goal-date projection chart, and 1-day sample menu.'],
      ['Free nutrition tools hub', '/tools/', 'All free Calkilo calorie, macro, protein, fasting, food swap, activity, and comparison tools.'],
      ['Intermittent fasting calculator', '/fasting-calculator/', 'Plan 16:8, 14:10, 18:6, and 20:4 eating windows and see typical fasting phases.'],
      ['Food swap & calories-left finder', '/food-swap/', 'Find equal-calorie food swaps and exact gram portions for your remaining daily calories.'],
      ['Hidden calorie & plate simulator', '/plate-demo/', 'Interactive demo showing how hidden cooking oil, sauces, and portion multipliers affect plate calories.'],
      ['Daily calorie calculator', '/calorie-calculator/', 'Estimate daily calories, TDEE, and a weight-goal timeline.'],
      ['Macro calculator', '/macro-calculator/', 'Calculate daily protein, carbs, and fat grams for fat loss, maintenance, or gain.'],
      ['Daily protein calculator', '/protein-calculator/', 'Estimate daily protein intake and per-meal distribution by body weight and goal.'],
      ['Calories burned calculator', '/calories-burned-calculator/', 'Estimate calories burned across 16 workouts and activities via MET values.'],
      ['BMI calculator', '/bmi-calculator/', 'Calculate adult BMI and understand the limits of the measurement.'],
      ['Food calorie database', '/calories/', 'Verified USDA FoodData Central calories and macros for 50 everyday foods with gram/serving calculators.'],
      ['Food nutrition comparisons', '/compare/', 'Side-by-side USDA and culinary food calorie & macro comparisons.'],
      ['Editorial & nutrition policy', '/editorial-policy/', 'How Calkilo sources USDA nutrition tables, labels recipe estimates, and discloses AI limits.'],
      ['Photo calorie calculator', '/photo-calorie-calculator/', 'How to estimate meal calories and macros from a food photo.'],
      ['Uber Eats nutrition calculator', '/uber-eats-nutrition-calculator/', 'Estimate nutrition from an Uber Eats menu-item URL.'],
    ],
  },
  {
    title: 'Product guides',
    links: [
      ['AI calorie tracker', '/ai-calorie-tracker/', 'Calkilo AI-assisted food logging and nutrition tracking.'],
      ['Macro tracker', '/macro-tracker/', 'Track protein, carbohydrates, fat, and calories together.'],
      ['AI meal planner for weight loss', '/ai-meal-planner-for-weight-loss/', 'Connect targets, meal logging, and practical planning.'],
      ['Calorie counter for Persian food', '/best-calorie-counter-for-persian-food/', 'Tracking Iranian mixed dishes and portions.'],
      ['Calkilo vs MyFitnessPal', '/calkilo-vs-myfitnesspal/', 'A workflow-focused comparison with explicit estimate limitations.'],
      ['Calkilo vs Cal AI', '/calkilo-vs-cal-ai/', 'Compare AI photo calorie tracking, free web tools, Uber Eats/SnappFood calculators, and pricing.'],
    ],
  },
  {
    title: 'Persian resources',
    links: [
      ['Persian homepage', '/fa/', 'Persian-language product overview and free browser food-weight calorie counter.'],
      ['Persian daily calorie calculator', '/fa/calorie-calculator/', 'Free Persian BMR, TDEE, and daily calorie goal calculator.'],
      ['Persian BMI calculator', '/fa/bmi-calculator/', 'Free Persian adult BMI and healthy weight range calculator.'],
      ['Persian SnappFood calculator', '/fa/snappfood-nutrition-calculator/', 'Estimate meal calories and macros from SnappFood menu item URLs.'],
      ['Food calorie database', '/fa/calories/', 'Persian recipes and curated Persian-localized USDA nutrition tables with portion calculations.'],
      ['Food data sources', '/fa/calories/sources/', 'Data provenance, historical reference version, units, missing values and portion calculation methodology.'],
      ['Persian photo calorie calculator', '/fa/photo-calorie-calculator/', 'Persian guide to photo calorie estimation.'],
      ['Persian daily tracker', '/fa/ai-calorie-tracker/', 'Review daily calorie and macro records in the app.'],
      ['Kebab calorie example', '/fa/calories/kebab/', 'Example nutrition ranges and portion factors for kebab.'],
      ['Rice calorie example', '/fa/calories/rice/', 'Example nutrition ranges and portion factors for rice.'],
    ],
  },
  {
    title: 'Support and policies',
    links: [
      ['Contact support', '/contact/', 'Product, billing, and privacy support.'],
      ['Account deletion', '/account-deletion/', 'How to request account and data deletion.'],
      ['Privacy policy', '/privacy-policy/', 'How Calkilo processes personal and AI-feature data.'],
      ['Terms of service', '/terms-of-service/', 'Terms governing use of Calkilo.'],
    ],
  },
]

export function absoluteUrl(path) {
  return `${SITE_URL}${path}`
}
