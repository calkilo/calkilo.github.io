# دستور کار داده، انتشار و ارزیابی

## داده Search Console مورد نیاز

دسترسی تازه در این بررسی موجود نبود؛ علت افت نامشخص است. در property دامنه `sc-domain:calkilo.com`، Search results → Web، آخرین روز **کامل و نهایی‌شده** را D بگیرید. اگر ۲۰ اکتبر کامل باشد:

- ۲۸ روز اخیر: 2026-09-23 تا 2026-10-20؛ مقایسه: 2026-08-26 تا 2026-09-22.
- روند ۹۰ روز: 2026-07-23 تا 2026-10-20؛ روزانه. در صورت دسترسی همان دوره سال قبل با توجه به روز هفته/فصل.
- اگر روزهای آخر preliminary هستند، D و تمام پنجره‌ها را هم‌زمان عقب ببرید و آخرین روز واقعی را در گزارش ثبت کنید.

در UI، Performance → Date → Compare → Custom، این پنجره‌ها را وارد و Pages، Queries، Countries، Devices را Export کنید. برای query×page: روی هر صفحه مهم فیلتر Exact URL بگذارید، Queries را export کنید؛ برای queryهای پرترافیک برعکس عمل کنید. فقط دو جدول جداگانه Pages/Queries برای اثبات ارتباط کافی نیستند.

مطابق [مرجع رسمی Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)، تاریخ‌های GSC بر مبنای Pacific Time هستند؛ با روز تهران یا timezone GA4 یکسان فرض نشوند. برای استخراج کامل‌تر از API Search Analytics (OAuth با scope فقط‌خواندنی `https://www.googleapis.com/auth/webmasters.readonly`)، بدنه زیر را برای هر روز و startRowهای ۰، ۲۵۰۰۰، ... تا پاسخ خالی ارسال کنید. محدودیت و حذف queryهای ناشناس باقی می‌ماند؛ جمع سطرها الزاماً برابر totals نیست.

```json
{
  "startDate": "2026-10-20",
  "endDate": "2026-10-20",
  "type": "web",
  "dataState": "final",
  "dimensions": ["query", "page"],
  "rowLimit": 25000,
  "startRow": 0
}
```

Endpoint: `POST https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Acalkilo.com/searchAnalytics/query`. برای country/device گزارش جدا با dimensions `query,page,country` و `query,page,device` تهیه کنید؛ در صورت حجم مناسب ترکیب هر چهار بُعد. CSV نهایی: date, query, page, country, device, clicks, impressions, ctr, position. کلیک/نمایش را جمع، CTR را clicks/impressions و جایگاه را با وزن impression محاسبه کنید؛ میانگین CTR سطرها صحیح نیست.

برند را با الگوی اولیه `calkilo|cal kilo|cal-kilo|کالکیلو|کال کیلو|کال‌کیلو` جدا و queryهای مرزی را دستی بازبینی کنید. زبان query و زبان مسیر دو ستون جدا باشند؛ فارسی/غیرفارسی را صرفاً از کشور نتیجه نگیرید. Iran/سایر کشورها و mobile/desktop را جدا تحلیل کنید.

صفحات ادغام‌شده: mapping موجود `data/seo-redirects.json` را مبنا بگیرید و عملکرد مجموع old+destination را با همان مجموع دوره قبلی مقایسه کنید. تاریخ deploy از workflow موفق، release ID و deployment.txt ثبت شود؛ commit timestamp معادل زمان انتشار نیست.

همراه داده Performance این موارد را export/ثبت کنید: Page Indexing با علت و URL نمونه، URL Inspection مقصد و URL قدیمی شامل user/Google-selected canonical و last crawl، Crawl Stats به تفکیک پاسخ/host، Manual Actions و Security Issues. تصویر «No issues» نیز باید تاریخ داشته باشد. site: برای شمارش ایندکس استفاده نشود.

تفسیر: افت impression با جایگاه/پوشش پایدار می‌تواند با تقاضا سازگار باشد اما قطعی نیست؛ افت position در query ثابت شاهد رتبه است؛ CTR در position مشابه نیازمند بررسی SERP/snippet است؛ افت indexation به coverage و inspection نیاز دارد؛ جابه‌جایی URL به query×page و مجموع گروه نیاز دارد. هیچ‌کدام به‌تنهایی جریمه یا cannibalization را اثبات نمی‌کند.

## GA4 و قیف

Explorations → Free form/Funnel: Session source/medium، Landing page، Language، Country، Device category، Event name؛ برای eventهای سفارشی calculator، page_type، cta_location و store را در صورت نیاز به‌عنوان custom dimension ثبت کنید. ثبت dimension گذشته را backfill نمی‌کند.

قیف: landing مرتبط غیر برند → calculator_complete یا تعامل محتوایی → store_click → نصب **فقط با attribution معتبر فروشگاه/اپ**. SEO query به session کاربر در GA4 اتصال فردبه‌فرد قابل اتکا ندارد. queryهای ناشناس و عدم رضایت/مسدودکننده را پوشش کامل فرض نکنید. store_click را نصب ننامید. referralهای ChatGPT/Perplexity/Bing جهت‌دارند و شمارش کامل citation نیستند.

DebugView در محیط مجاز: یک ناوبری SPA = یک page_view، یک کلیک فروشگاه = یک store_click، دو افزودن محاسبه‌گر فارسی = یک completion در همان mount؛ محاسبه نامعتبر event ندهد. خروج سریع را با latency شبکه بررسی کنید؛ ناوبری را برای analytics متوقف نکنید. در Enhanced Measurement رفتار history-based page changes را با page_view دستی تطبیق دهید تا دوباره‌شماری نشود. در وضعیت consent denied هیچ انتقال برخلاف سیاست رضایت انجام نشود؛ تنظیم حساب/CMP باید توسط مالک بررسی شود.

## بررسی پیش از انتشار

دستورها از ریشه پروژه؛ هیچ دستور انتشار در این کار اجرا نشد:

```sh
npm run lint
npm test
CALKILO_OFFLINE_BUILD=1 npm run build
npm run seo:audit
npm run seo:food-audit
npm run seo:route-map
python3 scripts/seo-html-inventory.py
node scripts/preview-seo.mjs
```

در ترمینال دوم:

```sh
python3 scripts/crawl-seo.py --base http://127.0.0.1:8081 --output reports/seo-2026-10-21/local-crawl.json
CALKILO_QA_RUNTIME=/absolute/path/to/node_modules node scripts/seo-browser-check.cjs
CALKILO_LIGHTHOUSE_RUNTIME=/absolute/path/to/node_modules node scripts/seo-lighthouse.mjs
```

QA runtime باید playwright/Chrome و Lighthouse/chrome-launcher داشته باشد. خروجی Lighthouse به پوشه این بررسی می‌رود؛ برای دوره بعد مسیر خروجی را تغییر دهید تا baseline بازنویسی نشود. ابزار crawl concurrency=4، timeout=8s و یک retry دارد؛ قطع اضطراری پس از شکست شبکه سه probe، باقی URLها را unverified ثبت می‌کند. sitemap inventory این ابزار محلی است؛ برای مقایسه زنده، فایل‌های زنده را جدا دریافت و مجموعه URLها را مقایسه کنید. دانلود sitemapها نیز در این محیط محدود بود.

برای build با refresh واقعی API از `npm run build` استفاده کنید. overlay محدود `data/blog-editorial-fa.json` به hash متن خام بسته شده است. اگر API تغییر کرده باشد، خطای `Editorial source changed` عمدی است: متن جدید را بازبینی، اصلاح محتوایی را تطبیق و hash را برای متن **خوانده‌شده** تازه کنید؛ صرف تعویض hash برای عبور از خطا نکنید. raw manifest مرجع sync می‌ماند. overlay برای پنج مقاله است، نه راه ترجمه انبوه. تغییر API باید جداگانه در سیستم مدیریت محتوا انجام شود؛ دسترسی نوشتن API در این کار نبود.

## انتشار فقط با مجوز جداگانه

workflow فعلی `.github/workflows/` روی push به main/master یا workflow_dispatch اجرا می‌شود؛ **push نیز می‌تواند انتشار خودکار و IndexNow را فعال کند**. مسیر فعلی، artifact خروجی `out/`، SSH به DEPLOY_HOST با کاربر calkilo-web، پوشه incoming، سپس `deploy/activate-release.sh` است. اطلاعات میزبان/کلید را از تنظیمات مجاز workflow بگیرید، حدس نزنید. فعال‌سازی health check و rollback خودکار دارد و پنج release اخیر به‌علاوه نسخه قبلی را نگه می‌دارد.

مالک ابتدا read-only تطبیق دهد: `readlink /var/www/calkilo-landing/current`، `cat /var/www/calkilo-landing/current/deployment.txt`، `sudo nginx -T`، و map `/etc/nginx/snippets/calkilo-redirects.conf`. خروجی nginx -T ممکن است اطلاعات عملیاتی داشته باشد؛ عمومی منتشر نشود. سپس بعد از مجوز انتشار، فرمان‌های همان workflow اجرا شوند:

```sh
# RELEASE_ID فقط حروف/عدد/خط تیره؛ اتصال production از تنظیم امن workflow.
ssh production "mkdir -p /var/www/calkilo-landing/incoming/$RELEASE_ID"
rsync -az --delete --chmod=D755,F644 out/ "production:/var/www/calkilo-landing/incoming/$RELEASE_ID/"
ssh production "bash -s -- $RELEASE_ID" < deploy/activate-release.sh
```

مرحله Notify IndexNow در workflow موجود خودکار است؛ اگر مجوز فقط انتشار و نه IndexNow است، قبل از dispatch آن مرحله باید در تغییر جداگانه غیرفعال شود. ثبت sitemap در Search Console نیز اقدام مجزا و نیازمند مجوز است. deploy script پیکربندی پایه nginx.conf را نصب نمی‌کند؛ تغییر سرور/DNS در این کار لازم یا انجام‌شده فرض نشود.

پس از deploy از شبکه در دسترس:

```sh
curl -IL --max-time 30 'http://www.calkilo.com/fa/?utm_source=qa'
curl -IL --max-time 30 'https://calkilo.com/fa/index.html?utm_source=qa'
curl -IL --max-time 30 'https://calkilo.com/fa?utm_source=qa'
curl -i --max-time 30 'https://calkilo.com/seo-missing-20261021/'
curl -i --max-time 30 'https://calkilo.com/robots.txt'
curl -i --max-time 30 'https://calkilo.com/llms.txt'
curl -i --max-time 30 'https://calkilo.com/sitemap.xml'
python3 scripts/crawl-seo.py --output reports/seo-2026-10-21/live-after-deploy.json
```

مقصد ریدایرکت باید HTTPS apex، query حفظ‌شده و canonical بدون query باشد؛ مسیر ناموجود باید status واقعی 404 داشته باشد. شش مسیر قدیمی را از mapping به همین روش بررسی کنید. فایل‌های discovery باید Content-Type متناسب متن/XML بدهند. `curl -A` اثبات دسترسی bot واقعی نیست؛ از IP رسمی و [روش reverse+forward DNS گوگل](https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests) یا Verify Bingbot برای لاگ استفاده کنید.

بازگشت انتشار با مجوز: نسخه سالم موجود را انتخاب، current را با symlink موقت به‌صورت atomic عوض، helper ریدایرکت را اجرا و health check را تکرار کنید. همان مسیر rollback در `activate-release.sh` الگوست؛ script را برای release ID موجود دوباره اجرا نکنید چون انتظار incoming جدید دارد. assetهای hashed نسخه قبلی تا پایان دوره rollback حفظ شوند.

## برنامه ۲۸ و ۵۶ روز

روز انتشار D0 را از release واقعی ثبت کنید. baseline، ۲۸ روز کامل قبل از D0 است. روز +۲۸، روزهای D0+1 تا D0+28 را با baseline و روند ۹۰روزه مقایسه کنید؛ روز +۵۶، پنجره D0+29 تا D0+56 را با پنجره اول و baseline مقایسه کنید. چند روز تأخیر داده نهایی GSC را رعایت کنید.

در هر دو موعد: کلیک/نمایش غیر برند و CTR/position در query ثابت، ایران/سایر کشورها، فارسی/دیگر زبان‌ها و mobile/desktop؛ مجموع گروه‌های ادغام‌شده؛ نرخ تکمیل ابزار و store_click با denominator session مرتبط؛ وضعیت canonical/indexation؛ نرخ خطای crawling؛ field p75 LCP≤2.5s، INP≤200ms و CLS≤0.1 فقط اگر داده field کافی باشد. عنوان عکس را جدا با queryهای قبلی دنبال کنید؛ افت CTRِ پایدار را همراه intent و صداقت ادعا بررسی کنید، نه با بازگرداندن ادعای رایگان تأییدنشده.

Lighthouse صرفاً آزمایشگاهی است و TBT برابر INP نیست. نتیجه را نسبت به baseline هم‌شرایط، نسخه مرورگر و محیط ثبت کنید؛ score تنها KPI نیست.

## شواهد محصول و برنامه محتوایی محدود

قالب هر نمونه واقعی: شناسه نمونه، رضایت/مجوز تصویر، تصویر بدون داده هویتی، نسخه/build اپ، سیستم‌عامل، زمان/زبان، مواد و وزن خام خوراکی، روغن/سس و باقی‌مانده مصرف‌نشده، وزن نهایی غذای پخته، وزن سهم، FDC ID/نسخه یا برچسب منبع، خروجی اولیه، اصلاحات کاربر، خروجی نهایی و محدودیت. فایل خروجی نمونه واقعی در این کار موجود نیست؛ فرم خالی، نتیجه آزمایش نیست.

پروتکل پیشنهادی دقت: نمونه‌های مستقل غذاهای ساده/ترکیبی ایرانی را از پیش مشخص کنید؛ تعداد و قواعد حذف را قبل از اجرا ثبت کنید. انرژی مرجع دستور از مجموع مواد و سهم وزن غذای پخته محاسبه شود. مرجع نیز خطا دارد و آزمایشگاه نیست. خروجی اولیه و پس از اصلاح را جدا مقایسه کنید؛ خطای علامت‌دار، خطای مطلق (kcal)، MAE و توزیع خطا برای کل و هر گروه گزارش شود. خطای نسبی برای انرژی صفر تعریف نمی‌شود؛ غذاهای بسیار کم‌انرژی نسبت ناپایدار دارند. قواعد گزارش/حذف مخرج کوچک را پیش از تحلیل تعیین و تعداد موارد حذف‌شده را گزارش کنید. هیچ عدد دقتی پیش از جمع‌آوری منتشر نشود.

اولویت محتوا، بدون سهمیه تعداد/طول: ثبت برنج و خورشت با روغن پنهان؛ تفاوت وزن خام/پخته در غذای ایرانی؛ اصلاح تخمین عکس با وزن واقعی. تنها پس از وجود نمونه اختصاصی و مجوز، محتوا بسازید؛ صفحه جدا برای مترادف‌های همان نیاز ایجاد نکنید.

برای ارزیابی AI، پرسش‌های ثابت در فایل `reports/seo-2026-10-21/ai-query-set.csv` آمده‌اند. در هر نوبت Google AI/ChatGPT Search/Bing Copilot/Perplexity را جدا ثبت کنید: تاریخ/کشور/زبان، نام موتور و نسخه در دسترس، وضعیت web search، متن دقیق پرسش، پاسخ و URL ارجاع، خطای محصول، session تازه یا سابقه‌دار. نبود پاسخ یا استناد را همان‌طور ثبت کنید؛ یک پرسش نماینده همه کاربران نیست. هیچ نتیجه AI یا citation اندازه‌گیری‌شده در این کار ادعا نشده است.
