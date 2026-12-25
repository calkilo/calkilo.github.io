import { GUIDE_LINKS } from './resource-links'

export interface SitePageLink {
  href: string
  label: string
  description: string
}

export const CORE_SITE_LINKS: ReadonlyArray<SitePageLink> = [
  {
    href: '/features/',
    label: 'Features',
    description: 'See photo calorie tracking, macro goals, AI meal plans, and health app integrations.',
  },
  {
    href: '/pricing/',
    label: 'Pricing',
    description: 'Compare monthly and yearly premium plans and what each subscription unlocks.',
  },
  {
    href: '/faq/',
    label: 'FAQ',
    description: 'Answers about subscriptions, privacy, device sync, and AI food logging.',
  },
  {
    href: '/contact/',
    label: 'Contact',
    description: 'Reach Calkilo support for product, billing, and privacy requests.',
  },
] as const

export const ABOUT_PAGE_LINK: SitePageLink = {
  href: '/about/',
  label: 'About Calkilo',
  description: 'What Calkilo is, who it is for, and how its AI nutrition workflow is designed.',
}

export const ENGLISH_POPULAR_PAGE_LINKS: ReadonlyArray<SitePageLink> = [
  ...CORE_SITE_LINKS,
  ABOUT_PAGE_LINK,
  {
    href: '/quiz/',
    label: '60-Second Personalized Plan Quiz',
    description: 'Answer 6 quick questions to get your calorie target, macros, goal-date chart, and 1-day sample menu.',
  },
  {
    href: '/tools/',
    label: 'Free Nutrition Tools',
    description: 'Use free web calculators for daily calories, macros, protein, fasting, food swaps, BMI, and Uber Eats.',
  },
  {
    href: '/fasting-calculator/',
    label: 'Intermittent Fasting Calculator',
    description: 'Calculate 16:8, 14:10, and 18:6 fasting windows and daily eating schedules.',
  },
  {
    href: '/food-swap/',
    label: 'Food Swap & Calories-Left Finder',
    description: 'Find equal-calorie food swaps and high-protein portions that fit your remaining daily calories.',
  },
  {
    href: '/calkilo-vs-cal-ai/',
    label: 'Calkilo vs Cal AI',
    description: 'Compare AI photo calorie logging, free web calculators, Uber Eats analysis, and pricing.',
  },
  {
    href: '/macro-calculator/',
    label: 'Macro Calculator',
    description: 'Calculate daily protein, carbs, and fat targets in grams for fat loss, maintenance, or gain.',
  },
  {
    href: '/protein-calculator/',
    label: 'Protein Calculator',
    description: 'Find your daily protein range and per-meal distribution based on body weight and goal.',
  },
  {
    href: '/calories-burned-calculator/',
    label: 'Calories Burned Calculator',
    description: 'Estimate calories burned during walking, running, cycling, swimming, HIIT, and weight training.',
  },
  {
    href: '/calories/',
    label: 'Food Calorie Database',
    description: 'Look up verified USDA calories and macros for 50 everyday foods with serving converters.',
  },
  {
    href: '/compare/',
    label: 'Food Comparisons',
    description: 'Compare calories, protein, carbs, fat, and fiber side by side for everyday foods.',
  },
  {
    href: '/editorial-policy/',
    label: 'Editorial & Data Policy',
    description: 'How Calkilo sources USDA nutrition data, labels culinary estimates, and discloses AI limits.',
  },
  ...GUIDE_LINKS,
]
