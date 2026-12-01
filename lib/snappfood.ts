export const exampleUrl =
  'https://snappfood.ir/restaurant/menu/رستوران_عمارت_لاله-r-0q6ogy/product/جوجه_مخصوص__ران_-pp:2557805/?from_list=1&GAParams=&product_id=36999942'

const SNAPPFOOD_HOST_PREFIX_RE = /^https?:\/\/(?:(?:www|m)\.)?snappfood\.ir\//i
const SNAPPFOOD_PRODUCT_PATH_RE =
  /^\/(?:restaurant|caffe|bakery|confectionery|icecream|juice|protein|supermarket|fruit|nut|dairy|attari|other)\/menu\/[^/]+-r-[a-zA-Z0-9]+\/product\/[^/]+-(?:pp:[0-9]+|p?pv:[0-9]+)(?:\/(?:party|eco|meal-for-one))?\/?$/
const SNAPPFOOD_PRODUCT_DETAILS_PATH_RE =
  /^\/product-details\/[a-zA-Z0-9_-]+\/(?:(?:[^/]+-)?(?:pp:[0-9]+|p?pv:[0-9]+)|[0-9]+)\/?$/

export function extractSnappfoodUrl(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  const match = trimmed.match(/https?:\/\/(?:(?:www|m)\.)?snappfood\.ir\/[^\s<>"]+/i)
  return match ? match[0].replace(/[.,،؛)\]]+$/u, '') : trimmed
}

export function validateProductUrl(input: string) {
  const raw = input.trim()
  const invalid = 'لینک کامل یک غذا را از منوی رستوران، کافه یا فودپارتی در اسنپ‌فود وارد کنید.'
  // Check the original authority too: URL normalizes empty credentials and default ports.
  if (!SNAPPFOOD_HOST_PREFIX_RE.test(raw) || /[\s\\]|%(?![\da-f]{2})/i.test(raw)) return invalid
  try {
    const url = new URL(raw)
    const path = decodeURIComponent(url.pathname)
    const isMenuProduct = SNAPPFOOD_PRODUCT_PATH_RE.test(path)
    const isProductDetails = SNAPPFOOD_PRODUCT_DETAILS_PATH_RE.test(path)
    if (!isMenuProduct && !isProductDetails) return invalid
    if (isProductDetails) {
      const codes = url.searchParams.getAll('code').length
        ? url.searchParams.getAll('code')
        : url.searchParams.getAll('vendorCode')
      if (codes.length !== 1 || !/^[a-zA-Z0-9]+$/.test(codes[0])) return invalid
    }
    const ids = url.searchParams.getAll('product_id')
    if (ids.length > 1 || (ids.length && !/^\d+$/.test(ids[0]))) {
      return 'شناسه گزینهٔ غذا در لینک نامعتبر است. لینک غذا را دوباره کپی کنید.'
    }
  } catch {
    return invalid
  }
}

export function withProductVariation(rawUrl: string, variationId: string): string {
  const cleaned = rawUrl.trim()
  if (!cleaned || !/^\d+$/.test(variationId)) return cleaned
  try {
    const url = new URL(cleaned)
    url.searchParams.set('product_id', variationId)
    return decodeURIComponent(url.origin + url.pathname) + url.search
  } catch {
    return cleaned
  }
}

export function parseMacroNumber(value: unknown): number | null {
  if (value == null || value === '') return null
  const firstPart = String(value).split('/')[0].trim()
  if (!/^[-+]?\d+(?:\.\d+)?$/.test(firstPart)) return null
  const parsed = Number(firstPart)
  return Number.isFinite(parsed) ? parsed : null
}

export function scaleNumeric(value: number, multiplier: number): number {
  const scaled = value * multiplier
  return Math.round(scaled * 10) / 10
}

export function analysisError(status: number) {
  switch (status) {
    case 400:
    case 404:
      return 'غذا یا گزینهٔ انتخاب‌شده پیدا نشد. لینک کامل محصول را از منوی اسنپ‌فود دوباره کپی کنید.'
    case 401:
    case 403:
      return 'دسترسی به سرویس تحلیل در حال حاضر ممکن نشد. کمی بعد دوباره تلاش کنید.'
    case 402:
      return 'سکه‌های حسابتان برای این تحلیل کافی نیست.'
    case 429:
      return 'به سقف درخواست‌های رایگان این ساعت رسیدید. کمی بعد دوباره تلاش کنید یا برای تحلیل نامحدود اپ کالکیلو را نصب کنید.'
    case 504:
      return 'زمان پاسخ سرویس تحلیل به پایان رسید. دوباره تلاش کنید.'
    default:
      return 'دریافت نتیجه از سرویس تحلیل ممکن نشد. کمی بعد دوباره تلاش کنید.'
  }
}
