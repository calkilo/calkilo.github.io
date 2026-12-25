export type CalculatorSex = 'male' | 'female'
export type ActivityLevelKey = 'sedentary' | 'light' | 'moderate' | 'very' | 'extra'
export type MacroGoalKey = 'lose' | 'maintain' | 'gain'
export type MacroDietKey = 'balanced' | 'high_protein' | 'low_carb' | 'keto' | 'endurance'
export type ProteinGoalKey = 'sedentary' | 'general' | 'fat_loss' | 'muscle_gain' | 'endurance' | 'older_adult'

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevelKey, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extra: 1.9,
}

export const MACRO_GOAL_ADJUSTMENTS: Record<MacroGoalKey, number> = {
  lose: -0.18,
  maintain: 0,
  gain: 0.12,
}

export const MACRO_SPLITS: Record<MacroDietKey, { proteinPct: number; carbsPct: number; fatPct: number }> = {
  balanced: { proteinPct: 25, carbsPct: 45, fatPct: 30 },
  high_protein: { proteinPct: 35, carbsPct: 40, fatPct: 25 },
  low_carb: { proteinPct: 30, carbsPct: 25, fatPct: 45 },
  keto: { proteinPct: 20, carbsPct: 5, fatPct: 75 },
  endurance: { proteinPct: 20, carbsPct: 55, fatPct: 25 },
}

export interface MacroInput {
  sex: CalculatorSex
  age: number
  heightCm: number
  weightKg: number
  activity: ActivityLevelKey
  goal: MacroGoalKey
  diet: MacroDietKey
}

export interface MacroResult {
  bmr: number
  tdee: number
  targetCalories: number
  proteinGrams: number
  carbsGrams: number
  fatGrams: number
  proteinCalories: number
  carbsCalories: number
  fatCalories: number
  proteinPct: number
  carbsPct: number
  fatPct: number
}

export function calculateMacros(input: MacroInput): MacroResult {
  const baseBmr = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age
  const bmr = Math.round(input.sex === 'male' ? baseBmr + 5 : baseBmr - 161)
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[input.activity])
  const rawTarget = Math.round(tdee * (1 + MACRO_GOAL_ADJUSTMENTS[input.goal]))
  const floor = input.sex === 'male' ? 1500 : 1200
  const targetCalories = Math.max(floor, rawTarget)

  const split = MACRO_SPLITS[input.diet]
  const proteinCalories = Math.round((targetCalories * split.proteinPct) / 100)
  const carbsCalories = Math.round((targetCalories * split.carbsPct) / 100)
  const fatCalories = Math.max(0, targetCalories - proteinCalories - carbsCalories)

  return {
    bmr,
    tdee,
    targetCalories,
    proteinGrams: Math.round(proteinCalories / 4),
    carbsGrams: Math.round(carbsCalories / 4),
    fatGrams: Math.round(fatCalories / 9),
    proteinCalories,
    carbsCalories,
    fatCalories,
    proteinPct: split.proteinPct,
    carbsPct: split.carbsPct,
    fatPct: split.fatPct,
  }
}

export const PROTEIN_RANGES_G_PER_KG: Record<ProteinGoalKey, { min: number; max: number; recommended: number }> = {
  sedentary: { min: 0.8, max: 1.0, recommended: 0.9 },
  general: { min: 1.0, max: 1.3, recommended: 1.2 },
  fat_loss: { min: 1.6, max: 2.2, recommended: 1.8 },
  muscle_gain: { min: 1.6, max: 2.2, recommended: 2.0 },
  endurance: { min: 1.2, max: 1.6, recommended: 1.4 },
  older_adult: { min: 1.2, max: 1.5, recommended: 1.3 },
}

export interface ProteinResult {
  minGrams: number
  maxGrams: number
  recommendedGrams: number
  perMeal3: number
  perMeal4: number
  caloriesFromProtein: number
}

export function calculateDailyProtein(weightKg: number, goal: ProteinGoalKey): ProteinResult {
  const range = PROTEIN_RANGES_G_PER_KG[goal]
  const minGrams = Math.round(weightKg * range.min)
  const maxGrams = Math.round(weightKg * range.max)
  const recommendedGrams = Math.round(weightKg * range.recommended)
  return {
    minGrams,
    maxGrams,
    recommendedGrams,
    perMeal3: Math.round(recommendedGrams / 3),
    perMeal4: Math.round(recommendedGrams / 4),
    caloriesFromProtein: recommendedGrams * 4,
  }
}

export interface ActivityMetItem {
  id: string
  met: number
  labelEn: string
  labelFa: string
  categoryEn: string
  categoryFa: string
}

export const ACTIVITY_MET_CATALOG: ReadonlyArray<ActivityMetItem> = [
  { id: 'walking_casual', met: 3.0, labelEn: 'Walking (casual, 4 km/h)', labelFa: 'پیاده‌روی معمولی (۴ کیلومتر/ساعت)', categoryEn: 'Walking', categoryFa: 'پیاده‌روی' },
  { id: 'walking_brisk', met: 4.3, labelEn: 'Brisk walking (5.5–6 km/h)', labelFa: 'پیاده‌روی تند (۵٫۵ تا ۶ کیلومتر/ساعت)', categoryEn: 'Walking', categoryFa: 'پیاده‌روی' },
  { id: 'jogging', met: 7.0, labelEn: 'Jogging (7–8 km/h)', labelFa: 'دویدن آهسته (جاگینگ)', categoryEn: 'Running', categoryFa: 'دویدن' },
  { id: 'running_moderate', met: 9.8, labelEn: 'Running (9.5–10 km/h)', labelFa: 'دویدن متوسط (۱۰ کیلومتر/ساعت)', categoryEn: 'Running', categoryFa: 'دویدن' },
  { id: 'cycling_moderate', met: 6.8, labelEn: 'Cycling (moderate outdoor)', labelFa: 'دوچرخه‌سواری متوسط', categoryEn: 'Cardio', categoryFa: 'هوازی' },
  { id: 'stationary_bike', met: 7.0, labelEn: 'Stationary bike (moderate)', labelFa: 'دوچرخه ثابت متوسط', categoryEn: 'Gym', categoryFa: 'باشگاه' },
  { id: 'swimming', met: 6.0, labelEn: 'Swimming (freestyle, moderate)', labelFa: 'شنا (کرال متوسط)', categoryEn: 'Cardio', categoryFa: 'هوازی' },
  { id: 'weight_training', met: 5.0, labelEn: 'Strength / weight training', labelFa: 'بدنسازی و تمرین با وزنه', categoryEn: 'Gym', categoryFa: 'باشگاه' },
  { id: 'hiit', met: 8.5, labelEn: 'HIIT / circuit training', labelFa: 'تمرین اینتروال پرتنش (HIIT)', categoryEn: 'Gym', categoryFa: 'باشگاه' },
  { id: 'jump_rope', met: 11.0, labelEn: 'Jump rope (moderate)', labelFa: 'طناب‌زدن متوسط', categoryEn: 'Cardio', categoryFa: 'هوازی' },
  { id: 'football', met: 7.0, labelEn: 'Football / soccer (casual)', labelFa: 'فوتبال و فوتسال', categoryEn: 'Sports', categoryFa: 'ورزش' },
  { id: 'hiking', met: 6.0, labelEn: 'Hiking / trail walking', labelFa: 'کوه‌پیمایی و طبیعت‌گردی', categoryEn: 'Outdoor', categoryFa: 'فضای باز' },
  { id: 'elliptical', met: 5.5, labelEn: 'Elliptical trainer', labelFa: 'الپتیکال', categoryEn: 'Gym', categoryFa: 'باشگاه' },
  { id: 'pilates', met: 3.0, labelEn: 'Pilates', labelFa: 'پیلاتس', categoryEn: 'Mobility', categoryFa: 'انعطاف' },
  { id: 'yoga', met: 2.5, labelEn: 'Yoga (Hatha / gentle)', labelFa: 'یوگا', categoryEn: 'Mobility', categoryFa: 'انعطاف' },
  { id: 'housework', met: 3.3, labelEn: 'Active housework / cleaning', labelFa: 'کارهای فعال منزل و نظافت', categoryEn: 'Daily', categoryFa: 'روزمره' },
]

export function calculateCaloriesBurned(weightKg: number, durationMinutes: number, met: number): number {
  if (!Number.isFinite(weightKg) || !Number.isFinite(durationMinutes) || !Number.isFinite(met)) return 0
  if (weightKg <= 0 || durationMinutes <= 0 || met <= 0) return 0
  return Math.round(met * weightKg * (durationMinutes / 60))
}

export type QuizObstacleKey = 'snacking' | 'eating_out' | 'manual_logging' | 'portions'

export interface QuizInput {
  goal: MacroGoalKey
  sex: CalculatorSex
  age: number
  heightCm: number
  currentWeightKg: number
  targetWeightKg: number
  activity: ActivityLevelKey
  obstacle: QuizObstacleKey
  diet: MacroDietKey
}

export interface WeightTrajectoryPoint {
  week: number
  weightKg: number
}

export interface QuizPlanResult {
  macros: MacroResult
  estimatedWeeks: number
  weeklyRateKg: number
  goalDateIso: string
  trajectory: WeightTrajectoryPoint[]
}

export function buildQuizPlan(input: QuizInput, baseDate = new Date()): QuizPlanResult {
  const macros = calculateMacros({
    sex: input.sex,
    age: input.age,
    heightCm: input.heightCm,
    weightKg: input.currentWeightKg,
    activity: input.activity,
    goal: input.goal,
    diet: input.diet,
  })

  const diffKg = input.targetWeightKg - input.currentWeightKg
  const dailyDeltaKcal = macros.targetCalories - macros.tdee

  let estimatedWeeks = 8
  let weeklyRateKg = 0

  if (input.goal === 'maintain' || Math.abs(diffKg) < 0.5) {
    estimatedWeeks = 8
    weeklyRateKg = 0
  } else {
    const rawWeeklyKg = (dailyDeltaKcal * 7) / 7700
    const safeWeeklyMagnitude = input.goal === 'lose'
      ? Math.min(0.85, Math.max(0.25, Math.abs(rawWeeklyKg)))
      : Math.min(0.45, Math.max(0.15, Math.abs(rawWeeklyKg)))
    weeklyRateKg = input.goal === 'lose' ? -safeWeeklyMagnitude : safeWeeklyMagnitude
    const neededKg = input.goal === 'lose'
      ? Math.max(1, input.currentWeightKg - input.targetWeightKg)
      : Math.max(1, input.targetWeightKg - input.currentWeightKg)
    estimatedWeeks = Math.min(52, Math.max(3, Math.ceil(neededKg / safeWeeklyMagnitude)))
  }

  const goalDate = new Date(baseDate.getTime() + estimatedWeeks * 7 * 24 * 60 * 60 * 1000)
  const steps = 6
  const trajectory: WeightTrajectoryPoint[] = []

  for (let i = 0; i <= steps; i += 1) {
    const progress = i / steps
    const week = Math.round(estimatedWeeks * progress)
    const weight = input.goal === 'maintain'
      ? input.currentWeightKg
      : Math.round((input.currentWeightKg + (input.targetWeightKg - input.currentWeightKg) * progress) * 10) / 10
    trajectory.push({ week, weightKg: weight })
  }

  return {
    macros,
    estimatedWeeks,
    weeklyRateKg: Math.round(weeklyRateKg * 100) / 100,
    goalDateIso: goalDate.toISOString().slice(0, 10),
    trajectory,
  }
}
