export const exampleUrl = 'https://snappfood.ir/restaurant/menu/رستوران_عمارت_لاله-r-0q6ogy/product/جوجه_مخصوص__ران_-pp:2557805/?from_list=1&GAParams=&product_id=36999942'

export function validateProductUrl(input: string) {
  const raw = input.trim()
  const invalid = 'لینک کامل یک غذا را از منوی رستوران در اسنپ‌فود وارد کنید.'
  // Check the original authority too: URL normalizes empty credentials and default ports.
  if (!/^https?:\/\/(?:www\.)?snappfood\.ir\//i.test(raw) || /[\s\\]|%(?![\da-f]{2})/i.test(raw)) return invalid
  try {
    const url = new URL(raw)
    const path = decodeURIComponent(url.pathname)
    if (!/^\/restaurant\/menu\/[^/]+-r-[a-zA-Z0-9]+\/product\/[^/]+-pp:[0-9]+\/?$/.test(path)) return invalid
    const ids = url.searchParams.getAll('product_id')
    if (ids.length > 1 || (ids.length && !/^\d+$/.test(ids[0]))) return 'شناسه گزینهٔ غذا در لینک نامعتبر است. لینک غذا را دوباره کپی کنید.'
  } catch { return invalid }
}

export function analysisError(status: number) {
  switch (status) {
    case 400: case 404: return 'غذا یا گزینهٔ انتخاب‌شده پیدا نشد. لینک را از منوی رستوران دوباره کپی کنید.'
    case 401: case 403: return 'برای تحلیل به حساب فعال کالکیلو نیاز دارید. اگر قبلاً وارد شده‌اید، دوباره وارد حساب شوید.'
    case 402: return 'سکه‌های حسابتان برای این تحلیل کافی نیست.'
    case 429: return 'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.'
    default: return 'دریافت نتیجه از سرویس تحلیل ممکن نشد. کمی بعد دوباره تلاش کنید.'
  }
}
