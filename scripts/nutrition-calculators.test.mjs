import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ACTIVITY_MET_CATALOG,
  buildQuizPlan,
  calculateCaloriesBurned,
  calculateDailyProtein,
  calculateMacros,
} from '../lib/nutrition-calculators.ts'
import { FOOD_COMPARISONS } from '../lib/food-comparisons-data.mjs'
import { ENGLISH_FOODS } from '../lib/english-foods-data.mjs'

test('calculateMacros computes Mifflin-St Jeor TDEE and macro gram targets accurately', () => {
  const result = calculateMacros({
    sex: 'male',
    age: 30,
    heightCm: 180,
    weightKg: 80,
    activity: 'moderate',
    goal: 'maintain',
    diet: 'high_protein',
  })

  assert.equal(result.bmr, 1780)
  assert.equal(result.tdee, 2759)
  assert.equal(result.targetCalories, 2759)
  assert.equal(result.proteinPct + result.carbsPct + result.fatPct, 100)
  assert(result.proteinGrams > 200)
  assert(result.carbsGrams > 250)
  assert(result.fatGrams > 70)
})

test('calculateMacros enforces safe minimum calorie floor', () => {
  const result = calculateMacros({
    sex: 'female',
    age: 60,
    heightCm: 150,
    weightKg: 45,
    activity: 'sedentary',
    goal: 'lose',
    diet: 'balanced',
  })

  assert(result.targetCalories >= 1200)
})

test('calculateDailyProtein returns consistent range and meal splits', () => {
  const res = calculateDailyProtein(75, 'fat_loss')
  assert.equal(res.minGrams, 120)
  assert.equal(res.maxGrams, 165)
  assert.equal(res.recommendedGrams, 135)
  assert.equal(res.perMeal3, 45)
  assert.equal(res.perMeal4, 34)
})

test('calculateCaloriesBurned computes MET formula and guards invalid inputs', () => {
  assert.equal(calculateCaloriesBurned(70, 60, 4.3), 301)
  assert.equal(calculateCaloriesBurned(70, 30, 10), 350)
  assert.equal(calculateCaloriesBurned(0, 30, 5), 0)
  assert.equal(calculateCaloriesBurned(70, -10, 5), 0)
  assert(ACTIVITY_MET_CATALOG.length >= 15)
})

test('FOOD_COMPARISONS slugs are unique and nutrition data is valid', () => {
  const slugs = new Set(FOOD_COMPARISONS.map((item) => item.slug))
  assert.equal(slugs.size, FOOD_COMPARISONS.length)
  assert(FOOD_COMPARISONS.length >= 20)
  for (const item of FOOD_COMPARISONS) {
    assert(item.foodA.calories > 0 && item.foodB.calories > 0)
    assert(item.summaryEn.length > 30 && item.summaryFa.length > 30)
  }
})

test('ENGLISH_FOODS has 50 unique verified USDA records', () => {
  const slugs = new Set(ENGLISH_FOODS.map((item) => item.slug))
  assert.equal(ENGLISH_FOODS.length, 50)
  assert.equal(slugs.size, 50)
  for (const food of ENGLISH_FOODS) {
    assert(/^\d+$/.test(food.id), `Invalid USDA ID for ${food.slug}`)
    assert(food.calories > 0 && food.servingGrams > 0)
  }
})

test('buildQuizPlan outputs safe weight trajectory and realistic goal date', () => {
  const plan = buildQuizPlan(
    {
      goal: 'lose',
      sex: 'female',
      age: 30,
      heightCm: 168,
      currentWeightKg: 75,
      targetWeightKg: 66,
      activity: 'moderate',
      obstacle: 'manual_logging',
      diet: 'high_protein',
    },
    new Date('2026-12-25T12:00:00Z'),
  )
  assert(plan.estimatedWeeks >= 8 && plan.estimatedWeeks <= 40)
  assert(plan.weeklyRateKg < 0)
  assert.equal(plan.trajectory.length, 7)
  assert.equal(plan.trajectory[0].weightKg, 75)
  assert.equal(plan.trajectory[plan.trajectory.length - 1].weightKg, 66)
  assert(plan.macros.targetCalories >= 1200)
})
