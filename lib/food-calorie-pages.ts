import persianFoodEstimates from '../data/persian-food-estimates.json'

export interface FoodCaloriePageData {
  slug: string
  nameFa: string
  category?: string
  estimate?: { caloriesPer100g: number; preparation: string; sourceUrl: string; sourceLabel: string }
  nutrition?: {
    caloriesPer100g: number
    servingGrams: number
    servingCalories: number
    protein: number
    fat: number
    carbs: number
    preparation: string
    sourceLabel: string
    sourceUrl: string
    mirrorUrl?: string
    basisNote: string
  }
  intro: string
  notes: string[]
  tips: string[]
}

export const FOOD_CALORIE_PAGES: FoodCaloriePageData[] = [
  {
    slug: 'pizza',
    nameFa: 'پیتزا',
    nutrition: {
      caloriesPer100g: 266,
      servingGrams: 100,
      servingCalories: 266,
      protein: 11.4,
      fat: 9.7,
      carbs: 33.3,
      preparation: 'پیتزای پنیر با خمیر معمولی، پخته و آماده مصرف؛ نمونه پیتزای زنجیره‌ای ۱۴ اینچی. بدون گوشت و تاپینگ اضافه.',
      sourceLabel: 'USDA SR Legacy، شناسه 173292',
      sourceUrl: 'https://fdc.nal.usda.gov/food-details/173292/nutrients',
      mirrorUrl: 'https://tools.myfooddata.com/nutrition-facts/173292/100g',
      basisNote: 'تمام اعداد برای ۱۰۰ گرم از همان پیتزای مرجع هستند؛ اندازه یک برش در رستوران‌های مختلف یکسان نیست.'
    },
    intro:
      'کالری پیتزا به نوع خمیر، مقدار پنیر، گوشت، سس و اندازه برش بستگی دارد. پیتزای پنیر ساده معمولاً کالری کمتری از پیتزای گوشت، پپرونی یا پیتزای پر از پنیر اضافه دارد.',
    notes: [
      'اگر پیتزا خمیر ضخیم، پنیر اضافه یا سس چرب داشته باشد، کالری هر برش می‌تواند به شکل محسوسی بالاتر برود.',
      'برای تخمین دقیق‌تر، بهتر است از کل بشقاب یا تعداد برش‌هایی که می‌خورید عکس بگیرید تا اندازه وعده واضح‌تر باشد.',
    ],
    tips: [
      'برش‌های کوچک‌تر یا خمیر نازک‌تر معمولاً کالری کمتری دارند.',
      'پنیر، پپرونی، سوسیس و روغن روی پیتزا بیشترین اثر را روی کالری دارند.',
      'اگر کنار پیتزا نوشابه یا سس مصرف می‌کنید، آن را جداگانه در نظر بگیرید.',
    ],
  },
  {
    slug: 'hamburger',
    nameFa: 'همبرگر',
    nutrition: {
      caloriesPer100g: 306,
      servingGrams: 90,
      servingCalories: 275,
      protein: 12,
      fat: 12,
      carbs: 31,
      preparation: 'ساندویچ همبرگر ساده با یک پَتی پخته و نان؛ نمونه مرجع ۹۰ گرمی، بدون پنیر و مخلفات اضافه. این وزن، وزن گوشت تنها نیست.',
      sourceLabel: 'Health Canada، جدول ۲۰۰۸؛ Hamburger, single patty, plain',
      sourceUrl: 'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/nutrient-value-some-common-foods-2008.html',
      basisNote: 'مقادیر وعده عین جدول برای ۹۰ گرم‌اند. مقدار ۱۰۰ گرم فقط با تبدیل وزن همین ردیف محاسبه و گرد شده است؛ به برگر ۲۵۰ گرمی با دستور متفاوت تعمیم داده نمی‌شود.'
    },
    intro:
      'کالری همبرگر با توجه به وزن گوشت، نوع نان، پنیر، سس و مخلفات تغییر می‌کند. یک همبرگر ساده با گوشت کم‌چرب کالری متفاوتی نسبت به چیزبرگر یا برگر رستورانی با سس زیاد دارد.',
    notes: [
      'سس مایونز، پنیر، نان بزرگ و گوشت پرچرب می‌توانند کالری ساندویچ را خیلی بالا ببرند.',
      'اگر سیب‌زمینی یا نوشیدنی همراه برگر دارید، آن‌ها بخشی از کالری وعده هستند و باید جداگانه محاسبه شوند.',
    ],
    tips: [
      'برای کاهش کالری، سس را کمتر کنید یا جداگانه سفارش دهید.',
      'وزن گوشت اصلی‌ترین عامل در پروتئین و کالری برگر است.',
      'چیزبرگر معمولاً از همبرگر ساده کالری و چربی بیشتری دارد.',
    ],
  },
  {
    slug: 'kebab',
    nameFa: 'کباب',
    category: 'کباب و پروتئین',
    estimate: { caloriesPer100g: 268, preparation: 'نمونه کباب کوبیده؛ بدون نان و برنج. این عدد برای همه انواع کباب نیست.', sourceUrl: 'https://mealscook.net/blog/calories-in-persian-food/', sourceLabel: 'Meals Cook؛ تخمین آشپزی برای کوبیده' },
    intro:
      'کالری کباب به نوع گوشت، درصد چربی، روش پخت و همراه‌هایی مثل برنج، نان، کره و گوجه بستگی دارد. کباب کوبیده معمولاً چربی بیشتری از جوجه کباب ساده دارد.',
    notes: [
      'اگر کباب با برنج کره‌ای خورده شود، کالری وعده می‌تواند چند برابر کالری خود کباب باشد.',
      'برای تخمین دقیق‌تر، عکس باید کل بشقاب شامل برنج، نان، کره، گوجه و کنارغذا را نشان دهد.',
    ],
    tips: [
      'جوجه کباب بدون پوست معمولاً چربی کمتری از کوبیده دارد.',
      'برنج و کره کنار کباب را جداگانه در نظر بگیرید.',
      'اندازه سیخ و درصد چربی گوشت روی کالری اثر زیادی دارد.',
    ],
  },
  {
    slug: 'rice',
    nameFa: 'برنج',
    nutrition: {
      caloriesPer100g: 130,
      servingGrams: 158,
      servingCalories: 205,
      protein: 4.3,
      fat: 0.44,
      carbs: 44.5,
      preparation: 'برنج سفید دانه‌بلند غنی‌شده، پخته؛ یک پیمانه مرجع. روغن، کره، ته‌دیگ و خورشت در این ردیف نیستند.',
      sourceLabel: 'USDA SR Legacy، شناسه 168878',
      sourceUrl: 'https://fdc.nal.usda.gov/food-details/168878/nutrients',
      mirrorUrl: 'https://tools.myfooddata.com/nutrition-facts/168878/wt1',
      basisNote: 'وزن پیمانه منبع ۱۵۸ گرم است. مقادیر وعده و ۱۰۰ گرم از همان ردیف‌اند؛ کالری به عدد صحیح گرد شده است.'
    },
    intro:
      'کالری برنج پخته به نوع برنج، مقدار روغن یا کره، حجم پیمانه و روش پخت بستگی دارد. برنج ساده آبکش یا کته بدون روغن کالری کمتری از برنج کره‌ای یا ته‌دیگ دارد.',
    notes: [
      'برنج خام و پخته وزن و کالری متفاوتی در هر 100 گرم دارند؛ این صفحه بر اساس برنج سفید پخته نوشته شده است.',
      'اگر برنج همراه خورشت، کباب یا روغن اضافه مصرف شود، کالری کل وعده باید با همه اجزا محاسبه شود.',
    ],
    tips: [
      'اندازه پیمانه یا قاشق را ثابت نگه دارید تا تخمین روزانه قابل مقایسه شود.',
      'کره، روغن و ته‌دیگ کالری وعده برنج را بالا می‌برند.',
      'برای رژیم لاغری، مقدار برنج کنار پروتئین و سبزیجات بهتر کنترل می‌شود.',
    ],
  },
  {
    slug: 'falafel',
    nameFa: 'فلافل',
    nutrition: {
      caloriesPer100g: 333,
      servingGrams: 100,
      servingCalories: 333,
      protein: 13.3,
      fat: 17.8,
      carbs: 31.8,
      preparation: 'فلافل خانگی آماده مصرف طبق ردیف مرجع؛ بدون نان، سس یا مخلفات ساندویچ. مقدار روغن جذب‌شده در دستورهای دیگر متفاوت است.',
      sourceLabel: 'USDA SR Legacy، شناسه 172455',
      sourceUrl: 'https://fdc.nal.usda.gov/food-details/172455/nutrients',
      mirrorUrl: 'https://datanutri.com/foods/172455/falafel-home-prepared',
      basisNote: 'همه اعداد برای ۱۰۰ گرم فلافل مرجع هستند. تعداد قطعه ثابت نیست؛ فلافل‌ها را وزن کنید.'
    },
    intro:
      'کالری فلافل به اندازه هر عدد، مقدار روغن جذب‌شده در سرخ کردن و مواد داخل ساندویچ بستگی دارد. فلافل تنها با ساندویچ فلافل همراه نان، سس و مخلفات کالری یکسانی ندارد.',
    notes: [
      'فلافل سرخ‌شده معمولاً چربی و کالری بیشتری از نسخه پخته یا کم‌روغن دارد.',
      'نان، ترشی، سیب‌زمینی، سس و مخلفات ساندویچ باید در کالری کل وعده حساب شوند.',
    ],
    tips: [
      'اندازه فلافل‌ها می‌تواند کالری هر عدد را تغییر دهد.',
      'سس‌های چرب کالری ساندویچ فلافل را بالا می‌برند.',
      'برای تخمین دقیق‌تر، از کل ساندویچ یا بشقاب فلافل عکس بگیرید.',
    ],
  },
  ...persianFoodEstimates.map((food): FoodCaloriePageData => ({
    slug: food.slug, nameFa: food.nameFa, category: food.category,
    estimate: { caloriesPer100g: food.caloriesPer100g, preparation: food.preparation, sourceLabel: 'Meals Cook؛ جدول تخمینی غذاهای ایرانی', sourceUrl: 'https://mealscook.net/blog/calories-in-persian-food/' },
    intro: `کالری ${food.nameFa} با مقدار روغن، ترکیب مواد و وزن غذای آماده تغییر می‌کند. عدد این صفحه یک تخمین منتشرشده در منبع آشپزی است؛ اندازه‌گیری آزمایشگاهی یا مقدار دقیق غذای شما نیست.`,
    notes: [food.preparation, 'مبنای محاسبه ۱۰۰ گرم غذای آماده مصرف است. وزن مواد خام را جایگزین وزن غذای پخته نکنید.'],
    tips: ['وعده خود را پس از پخت وزن کنید.', 'نان، نوشیدنی، سس و کنارغذاهایی را که در توضیح نمونه نیستند جدا حساب کنید.', 'روغن و مقدار آب باقی‌مانده پس از پخت، کالری در هر ۱۰۰ گرم را تغییر می‌دهند.'],
  })),
]

export function getFoodCaloriePage(slug: string): FoodCaloriePageData | undefined {
  return FOOD_CALORIE_PAGES.find((food) => food.slug === slug)
}

// Example weights only: these are not standardized servings or new nutrition data.
export const FOOD_SERVING_GUIDES: Record<string, {
  heading: string
  portions: { label: string; grams: number }[]
  note: string
  related: string[]
}> = {
  falafel: {
    heading: 'هر عدد فلافل چند کالری دارد؟',
    portions: [{ label: 'یک عدد با وزن فرضی ۲۰ گرم', grams: 20 }, { label: 'یک عدد با وزن فرضی ۳۰ گرم', grams: 30 }, { label: '۴ عدد ۲۵ گرمی، بدون نان و سس', grams: 100 }],
    note: 'وزن و روغن جذب‌شده در هر قطعه متفاوت است. برای ساندویچ فلافل، نان و سس را جدا حساب کنید.',
    related: ['hamburger', 'kotlet', 'kuku-sibzamini'],
  },
  pizza: {
    heading: 'هر برش پیتزا چند کالری دارد؟',
    portions: [{ label: 'یک برش با وزن فرضی ۸۰ گرم', grams: 80 }, { label: 'یک برش با وزن فرضی ۱۲۰ گرم', grams: 120 }, { label: 'دو برش ۱۰۰ گرمی', grams: 200 }],
    note: 'این محاسبه برای پیتزای پنیر مرجع است. وزن برش، خمیر، پنیر و تاپینگ اضافه را با غذای خود تطبیق دهید.',
    related: ['hamburger', 'falafel'],
  },
  'adas-polo': {
    heading: 'کالری عدس پلو در وزن‌های مختلف',
    portions: [{ label: 'وعده فرضی ۱۵۰ گرمی', grams: 150 }, { label: 'وعده فرضی ۲۰۰ گرمی', grams: 200 }, { label: 'وعده فرضی ۲۵۰ گرمی', grams: 250 }],
    note: 'مقدار کشمش، گوشت و روغن در دستورهای عدس پلو یکسان نیست. وزن را پس از پخت اندازه بگیرید؛ قاشق یا کفگیر بدون وزن مشخص، واحد ثابتی نیست.',
    related: ['rice', 'loobia-polo', 'dampokhtak', 'tahdig-rice'],
  },
  'ghormeh-sabzi': {
    heading: 'کالری قورمه سبزی (قرمه سبزی) بدون برنج',
    portions: [{ label: 'خورشت با وزن فرضی ۱۵۰ گرم', grams: 150 }, { label: 'خورشت با وزن فرضی ۲۰۰ گرم', grams: 200 }, { label: 'خورشت با وزن فرضی ۲۵۰ گرم', grams: 250 }],
    note: 'این تخمین فقط برای خورشت است. برنج، ته‌دیگ و نوشیدنی را جدا حساب کنید. نسبت گوشت و لوبیا، روغن سبزی و آب خورشت، مقدار هر ۱۰۰ گرم را تغییر می‌دهد.',
    related: ['rice', 'gheymeh', 'fesenjan', 'tahdig-rice'],
  },
  fesenjan: {
    heading: 'کالری فسنجان (فسنجون) بدون برنج',
    portions: [{ label: 'خورشت با وزن فرضی ۱۵۰ گرم', grams: 150 }, { label: 'خورشت با وزن فرضی ۲۰۰ گرم', grams: 200 }, { label: 'خورشت با وزن فرضی ۲۵۰ گرم', grams: 250 }],
    note: 'گردو، نوع و مقدار گوشت، رب انار و شکر افزوده در دستورهای فسنجان متفاوت‌اند. وزن خورشت آماده را وارد کنید و برنج را جدا به جمع وعده اضافه کنید.',
    related: ['rice', 'ghormeh-sabzi', 'gheymeh', 'tahdig-potato'],
  },
  'kabab-tabei': {
    heading: 'کالری کباب تابه‌ای در وزن‌های مختلف',
    portions: [{ label: 'وعده فرضی ۱۵۰ گرمی', grams: 150 }, { label: 'وعده فرضی ۲۰۰ گرمی', grams: 200 }, { label: 'وعده فرضی ۲۵۰ گرمی', grams: 250 }],
    note: 'تخمین شامل نمونه گوشت، پیاز و گوجه است و برنج را شامل نمی‌شود. چربی گوشت، روغن تابه و آب باقی‌مانده بر مقدار هر ۱۰۰ گرم اثر دارند؛ وزن گوشت خام را وارد نکنید.',
    related: ['rice', 'koobideh', 'kabab-barg', 'joojeh-kebab'],
  },
}
