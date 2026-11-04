import { useState } from 'react'
import { parseFoodWeight } from '../lib/food-calculator'
export { normalizePersianInput } from '../lib/food-calculator'

export default function FoodPortionCalculator({ caloriesPer100g }: { caloriesPer100g: number }) {
  const [grams, setGrams] = useState('100')
  const weight = parseFoodWeight(grams)
  const valid = weight !== null
  return <section className="food-portion" aria-labelledby="portion-title">
    <div><h2 id="portion-title">کالری وعده شما</h2><p>وزن غذای آماده را وارد کنید؛ نتیجه بر اساس نمونه همین صفحه است.</p></div>
    <label htmlFor="portion-grams">وزن وعده (گرم)
      <input id="portion-grams" type="text" inputMode="decimal" value={grams} onChange={event => setGrams(event.target.value)} aria-invalid={!valid} aria-describedby="portion-result" autoComplete="off" />
    </label>
    <output id="portion-result" htmlFor="portion-grams" aria-live="polite">{valid ? <><strong>{new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(weight * caloriesPer100g / 100)}</strong> کیلوکالری تخمینی</> : 'وزنی بیشتر از صفر و حداکثر ۵۰۰۰ گرم وارد کنید.'}</output>
  </section>
}
