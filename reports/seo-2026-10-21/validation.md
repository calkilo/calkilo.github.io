# اعتبارسنجی

تاریخ: ۲۱ اکتبر ۲۰۲۶ (Asia/Tehran). build محلی با `CALKILO_OFFLINE_BUILD=1` از snapshot کامل manifest انجام شد.

| بررسی | نتیجه |
|---|---|
| `npm run lint` | موفق |
| `npm test` | موفق: ۴ تست Node و ۲ تست Python redirect |
| `CALKILO_OFFLINE_BUILD=1 npm run build` | موفق؛ ۸٬۴۱۵ صفحه SSG/استاتیک |
| Build آنلاین مطابق workflow | موفق؛ ۸٬۴۹۹ صفحه SSG/استاتیک، ۳۵ صفحه canonical بلاگ و ۳۵۹ قاعدهٔ redirect؛ پنج موضوع یکتا در هر زبان |
| `npm run seo:audit` | موفق؛ ۸٬۱۰۸ URL canonical، شش ادغام قبلی |
| `npm run seo:food-audit` | موفق؛ ۷٬۷۹۳ غذا، ۷٬۹۶۹ صفحه، عمق حداکثر ۳ |
| `npm run seo:route-map` | موفق؛ ۸٬۱۰۸ مسیر |
| HTML inventory | ۸٬۱۰۸ URL؛ metadata، canonical، schema و hreflang بدون خطا؛ title/description یکتا؛ لینک داخلی شکسته/صفحه orphan صفر؛ عمق کل حداکثر ۵ |
| local crawl | ۸٬۱۰۸ پاسخ ۲۰۰ در preview server محلی |
| مرورگر | ۵۶ حالت؛ خطای JS، H1 چندگانه، عرض افقی و status ناموفق صفر؛ بدون JS متن/جدول موجود |
| قیف محاسبه‌گر | `calculator_complete` یک‌بار، بدون اطلاعات حساس؛ وزن نامعتبر غیرفعال؛ canonical/lang در client navigation صحیح |
| Lighthouse | سه اجرای موبایل برای هر یک از ۷ قالب؛ نمره عملکرد ۰٫۹۳ تا ۰٫۹۹، CLS صفر، TBT میانه ۱ تا ۶۲ ms؛ LCP میانه در جدول زیر |
| بررسی مستقیم سایت زنده | ناقص: direct HTTP timeout؛ ۸٬۱۰۵ URL زنده تأییدنشده؛ عدم اثبات خرابی |
| Search Console، GA4، CrUX/RUM، CDN/WAF و لاگ‌های crawler | دسترسی حساب/داده فراهم نبود |
| انتشار، sitemap submission، IndexNow، DNS/CDN/WAF | اجرا نشد |

شرایط Lighthouse: Chrome آزمایشگاهی، پیش‌نمایش محلی با gzip، runهای متوالی، Analytics مسدود و شبیه‌سازی پیش‌فرض موبایل. این معیارها field CWV نیستند؛ LCP/TBT به‌تنهایی INP واقعی را تعیین نمی‌کنند. تصاویر خارجی در QA مرورگر از شبکه مسدود شدند.

| مسیر نمونه | عملکرد | LCP میانه | CLS | TBT میانه |
|---|---:|---:|---:|---:|
| `/` | ۰٫۹۷ | ۲٬۶۵۲ ms | ۰ | ۶۲ ms |
| `/fa/` | ۰٫۹۳ | ۳٬۱۶۹ ms | ۰ | ۵۰ ms |
| `/fa/photo-calorie-calculator/` | ۰٫۹۵ | ۲٬۸۸۹ ms | ۰ | ۴ ms |
| صفحه نمونه غذا فارسی | ۰٫۹۶ | ۲٬۷۱۵ ms | ۰ | ۳۲ ms |
| مقاله نمونه فارسی | ۰٫۹۶ | ۲٬۷۲۱ ms | ۰ | ۱۳ ms |
| `/calorie-calculator/` | ۰٫۹۹ | ۲٬۰۲۵ ms | ۰ | ۱ ms |
| `/bmi-calculator/` | ۰٫۹۹ | ۱٬۹۶۹ ms | ۰ | ۱۲ ms |

بیشترین LCP در این مجموعه مربوط به صفحه خانه فارسی بود؛ شش مسیر از هفت مسیر از آستانه آزمایشگاهی ۲٫۵ ثانیه عبور کردند. این عددها برای اولویت‌بندی آزمایش‌های بعدی‌اند و جایگزین داده میدانی نیستند.
