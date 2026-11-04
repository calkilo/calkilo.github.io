import assert from 'node:assert/strict'
import test from 'node:test'
import { matchesCalculatorFood, parseFoodWeight } from '../lib/food-calculator.ts'

test('accepts Persian/Arabic decimal weights and rejects invalid meal entries', () => {
  assert.equal(parseFoodWeight(' ۱۲۵٫۵ '), 125.5)
  assert.equal(parseFoodWeight('٢٠٠'), 200)
  assert.equal(parseFoodWeight('.5'), 0.5)
  assert.equal(parseFoodWeight('۵۰۰۰'), 5000)
  for (const input of ['', ' ', '۰', '-10', '5000.1', 'Infinity', 'NaN', '0x10', '1e3', '۱۲ گرم', '۱٫۲٫۳']) {
    assert.equal(parseFoodWeight(input), null, input)
  }
})

test('food lookup supports observed query spellings, Persian joining, and Arabic characters', () => {
  assert(matchesCalculatorFood({ slug: 'ghormeh-sabzi', nameFa: 'قورمه سبزی' }, 'قرمه سبزی'))
  assert(matchesCalculatorFood({ slug: 'fesenjan', nameFa: 'فسنجان' }, 'فسنجون'))
  assert(matchesCalculatorFood({ slug: 'adas-polo', nameFa: 'عدس پلو' }, 'عدس‌پلو'))
  assert(matchesCalculatorFood({ slug: 'kabab-tabei', nameFa: 'کباب تابه‌ای' }, 'كباب تابه اي'))
  assert(!matchesCalculatorFood({ slug: 'rice', nameFa: 'برنج' }, 'فسنجون'))
  assert(!matchesCalculatorFood({ slug: 'rice', nameFa: 'برنج' }, 'غذای ناموجود'))
})
