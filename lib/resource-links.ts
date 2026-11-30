import type { SiteLanguage } from "./site-language"
import type { ResourceLink } from "./resource-pages"

export const GUIDE_LINKS: ReadonlyArray<ResourceLink> = [
  {
    href: '/calorie-calculator/',
    label: 'Calorie Calculator',
    description: 'Calculate daily calories, TDEE, and a weight goal timeline from your body and activity details.',
  },
  {
    href: '/ai-calorie-tracker/',
    label: 'AI Calorie Tracker',
    description: 'How Calkilo helps people track calories faster with AI.',
  },
  {
    href: '/photo-calorie-calculator/',
    label: 'Photo Calorie Calculator',
    description: 'A plain-language guide to estimating meal calories from food photos.',
  },
  {
    href: '/macro-tracker/',
    label: 'Macro Tracker',
    description: 'How to track calories, protein, carbs, and fats in one app.',
  },
  {
    href: '/best-calorie-counter-for-persian-food/',
    label: 'Calorie Counter for Persian Food',
    description: 'What to look for when tracking Iranian meals, mixed dishes, calories, and macros.',
  },
  {
    href: '/ai-meal-planner-for-weight-loss/',
    label: 'AI Meal Planner for Weight Loss',
    description: 'How to connect calorie targets, food logging, and practical meal planning.',
  },
  {
    href: '/calkilo-vs-myfitnesspal/',
    label: 'Calkilo vs MyFitnessPal',
    description: 'Compare photo logging, macro tracking, meal planning, language fit, and workflow.',
  },
  {
    href: '/uber-eats-nutrition-calculator/',
    label: 'Uber Eats Nutrition Calculator',
    description: 'Estimate calories and macros from the information available on an Uber Eats menu-item page.',
  },
]

export const RESOURCE_LINKS: ReadonlyArray<ResourceLink> = [
  ...GUIDE_LINKS,
  {
    href: '/faq/',
    label: 'FAQ',
    description: 'Answers about subscriptions, privacy, device sync, and AI food logging.',
  },
]

const LOCALIZED_RESOURCE_LINKS: Partial<Record<SiteLanguage, ReadonlyArray<ResourceLink>>> = {
  fa: [
    {
      href: '/fa/calorie-calculator/',
      label: 'محاسبه کالری روزانه (TDEE)',
      description: 'محاسبه آنلاین کالری مورد نیاز روزانه، BMR و کسری کالری برای کاهش یا تثبیت وزن.',
    },
    {
      href: '/fa/bmi-calculator/',
      label: 'محاسبه آنلاین BMI',
      description: 'محاسبه شاخص توده بدنی بزرگسالان و محدوده وزن سالم بر اساس قد.',
    },
    {
      href: '/fa/photo-calorie-calculator/',
      label: 'محاسبه کالری غذا با عکس',
      description: 'صفحه اصلی محاسبه کالری غذا از روی عکس با هوش مصنوعی کالکیلو.',
    },
    {
      href: '/fa/ai-calorie-tracker/',
      label: 'کالری شمار هوش مصنوعی',
      description: 'چطور کالکیلو ثبت غذا، کالری و ماکروها را با هوش مصنوعی سریع‌تر می‌کند.',
    },
    {
      href: '/fa/macro-tracker/',
      label: 'پیگیری ماکرو',
      description: 'پیگیری کالری، پروتئین، کربوهیدرات و چربی در کنار ثبت غذا از روی عکس.',
    },
    {
      href: '/fa/snappfood-nutrition-calculator/',
      label: 'محاسبه کالری غذای اسنپ‌فود',
      description: 'تخمین کالری و درشت‌مغذی‌های غذای رستورانی با لینک منوی اسنپ‌فود.',
    },
  ],
  it: [
    {
      href: '/it/photo-calorie-calculator/',
      label: 'Calcolo calorie da foto con AI',
      description: 'Guida principale con esempi di pasta, pizza e piatti misti, calorie e macro.',
    },
    {
      href: '/it/ai-calorie-tracker/',
      label: 'Diario alimentare AI: calorie e macro',
      description: 'Registra i pasti nel diario e monitora calorie, proteine, carboidrati e grassi.',
    },
    {
      href: '/it/',
      label: 'Calkilo in italiano',
      description: 'Scopri funzioni, piani e download di Calkilo nella pagina italiana.',
    },
    {
      href: '/faq/',
      label: 'FAQ',
      description: 'Risposte in inglese su abbonamenti, privacy, sincronizzazione e registrazione dei pasti con AI.',
    },
  ],
}

export function getLocalizedResourceLinks(language: SiteLanguage): ReadonlyArray<ResourceLink> {
  return LOCALIZED_RESOURCE_LINKS[language] ?? RESOURCE_LINKS
}
