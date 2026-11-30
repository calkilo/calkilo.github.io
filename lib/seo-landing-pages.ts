// Each retained destination serves a different task. Retired guide routes are
// managed in data/seo-redirects.json; their useful sections live in resource-pages.
export const CALORIE_RELATED_LINKS_FA = [
  { href: '/fa/', label: 'کالری شمار آنلاین', description: 'محاسبه کالری غذا و جمع وعده‌ها در مرورگر.' },
  { href: '/fa/calorie-calculator/', label: 'محاسبه کالری روزانه (TDEE)', description: 'محاسبه نیاز انرژی روزانه، BMR و هدف وزنی.' },
  { href: '/fa/bmi-calculator/', label: 'محاسبه آنلاین BMI', description: 'محاسبه شاخص توده بدنی و محدوده وزن سالم.' },
  { href: '/fa/calories/', label: 'بانک کالری غذاها', description: 'جدول ارزش غذایی و وزن وعده.' },
  { href: '/fa/photo-calorie-calculator/', label: 'محاسبه کالری غذا با عکس', description: 'راهنمای گرفتن عکس، بررسی تخمین و ثبت غذا در اپ.' },
  { href: '/fa/ai-calorie-tracker/', label: 'ثبت روزانه غذا', description: 'ثبت وعده‌ها و مرور ماکروها در اپ.' },
] as const
