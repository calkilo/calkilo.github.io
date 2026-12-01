export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.calkilo.com').replace(/\/+$/u, '')
const ANALYZE_ENDPOINT = `${API_BASE_URL}/food-page-analyze/`
export const PUBLIC_SNAPPFOOD_ANALYZE_ENDPOINT = `${API_BASE_URL}/public/snappfood-analyze/`
const ACCESS_TOKEN_STORAGE_KEYS = [
  'access_token',
  'accessToken',
  'jwt_access_token',
  'jwtAccessToken',
  'calkilo_access_token',
  'calkiloAccessToken',
  'CALKILO_ACCESS_TOKEN',
  'auth_token',
  'authToken',
  'jwt',
  'token',
] as const

const TOKEN_OBJECT_FIELDS = [
  'access_token',
  'accessToken',
  'access',
  'jwt_access_token',
  'jwtAccessToken',
  'jwt',
  'token',
] as const

export interface MealType {
  key?: string
  string?: string
}

interface MacroSummary {
  calories?: number | string | null
  health_score?: string | null
  protein?: string | null
  carbs?: string | null
  fat?: string | null
  [key: string]: unknown
}

interface FoodListItem {
  id?: string
  name?: string
  calories?: number | string | null
  [key: string]: unknown
}

interface NutritionFact {
  name?: string
  value?: string | number | boolean | null
  bold?: boolean
  [key: string]: unknown
}

export interface SnappfoodVariation {
  id: string
  title: string
  description?: string
}

export interface SourcePage {
  url?: string
  title?: string
  description?: string
  image_url?: string
  used_image_url?: string
  source_type?: string
  restaurant_name?: string
  price?: string | number | null
  item_uuid?: string
  item_uuids?: string[]
  options?: unknown
  customizations?: unknown
  available_variations?: SnappfoodVariation[]
  selected_variation_id?: string | null
  [key: string]: unknown
}

export interface FoodPageAnalysisResponse {
  status?: string
  cached?: boolean
  meal_type?: MealType | null
  quantity?: number | string | null
  unit?: string | null
  name?: string | null
  summary?: MacroSummary | null
  food_list?: FoodListItem[] | null
  nutrition_facts?: NutritionFact[] | null
  source_page?: SourcePage | null
  meal?: unknown
  coins_charged?: number | string | null
  coin_balance?: number | string | null
  message?: unknown
  details?: unknown
  [key: string]: unknown
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function looksLikeJwt(value: string) {
  return /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)
}

function cleanTokenCandidate(value: string) {
  const trimmed = value.trim()
  return trimmed.replace(/^Bearer\s+/i, '').trim()
}

function findTokenInParsedValue(value: unknown, depth = 0): string | undefined {
  if (depth > 4) {
    return undefined
  }

  if (typeof value === 'string') {
    const candidate = cleanTokenCandidate(value)
    return looksLikeJwt(candidate) ? candidate : undefined
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const candidate = findTokenInParsedValue(item, depth + 1)
      if (candidate) {
        return candidate
      }
    }
    return undefined
  }

  if (!isRecord(value)) {
    return undefined
  }

  for (const field of TOKEN_OBJECT_FIELDS) {
    const fieldValue = value[field]
    if (typeof fieldValue === 'string') {
      const candidate = cleanTokenCandidate(fieldValue)
      if (looksLikeJwt(candidate)) {
        return candidate
      }
    }
  }

  for (const [fieldName, fieldValue] of Object.entries(value)) {
    if (/refresh|id_token|idToken/i.test(fieldName)) {
      continue
    }

    const candidate = findTokenInParsedValue(fieldValue, depth + 1)
    if (candidate) {
      return candidate
    }
  }

  return undefined
}

function extractAccessToken(rawValue: string | null | undefined): string | undefined {
  if (!rawValue) {
    return undefined
  }

  const directCandidate = cleanTokenCandidate(rawValue)
  if (looksLikeJwt(directCandidate)) {
    return directCandidate
  }

  try {
    return findTokenInParsedValue(JSON.parse(rawValue))
  } catch {
    return undefined
  }
}

function findTokenInStorage(storage: Storage) {
  for (const key of ACCESS_TOKEN_STORAGE_KEYS) {
    const token = extractAccessToken(storage.getItem(key))
    if (token) {
      return token
    }
  }

  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index)
    if (!key || !/(calkilo|auth|token|jwt)/i.test(key)) {
      continue
    }

    const token = extractAccessToken(storage.getItem(key))
    if (token) {
      return token
    }
  }

  return undefined
}

function readCookieToken() {
  if (typeof document === 'undefined') {
    return undefined
  }

  const cookies = document.cookie.split(';')

  for (const cookie of cookies) {
    const [name, ...valueParts] = cookie.trim().split('=')
    if (!name || !ACCESS_TOKEN_STORAGE_KEYS.includes(name as (typeof ACCESS_TOKEN_STORAGE_KEYS)[number])) {
      continue
    }

    const token = extractAccessToken(decodeURIComponent(valueParts.join('=')))
    if (token) {
      return token
    }
  }

  return undefined
}

export function readAccessTokenFromBrowser() {
  if (typeof window === 'undefined') {
    return undefined
  }

  const storageSources = [window.localStorage, window.sessionStorage]

  for (const storage of storageSources) {
    try {
      const token = findTokenInStorage(storage)
      if (token) {
        return token
      }
    } catch {
      // Storage may be unavailable in strict privacy modes.
    }
  }

  return readCookieToken()
}

async function readResponsePayload(response: Response): Promise<unknown> {
  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

export function isSuccessPayload(payload: unknown): payload is FoodPageAnalysisResponse {
  return isRecord(payload)
}


export function getAnalysisAuth(requireAuth: boolean) {
  const accessToken = readAccessTokenFromBrowser()
  return { accessToken, requiresSignIn: requireAuth && !accessToken }
}

export async function requestFoodPageAnalysis(url: string, accessToken: string | undefined, saveMeal: boolean, signal?: AbortSignal) {
  const response = await fetch(ANALYZE_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify({ url: url.trim(), save_meal: saveMeal }),
    signal,
  })
  return { response, payload: await readResponsePayload(response) }
}

export async function requestPublicSnappfoodAnalysis(
  url: string,
  options: {
    language?: 'fa' | 'en'
    productId?: string
    signal?: AbortSignal
  } = {},
) {
  const body: Record<string, string> = {
    url: url.trim(),
    language: options.language ?? 'fa',
  }
  if (options.productId) {
    body.product_id = options.productId
  }
  const response = await fetch(PUBLIC_SNAPPFOOD_ANALYZE_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: options.signal,
  })
  return { response, payload: await readResponsePayload(response) }
}
