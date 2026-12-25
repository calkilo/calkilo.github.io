import Link from 'next/link'
import { useMemo, useState } from 'react'

interface PhotoScanDemoWidgetProps {
  lang: 'en' | 'fa' | 'it'
}

interface DemoPlate {
  id: string
  labelEn: string
  labelFa: string
  labelIt: string
  items: ReadonlyArray<{
    en: string
    fa: string
    it: string
    grams: number
    kcal: number
    protein: number
    carbs: number
    fat: number
  }>
}

const DEMO_PLATES: ReadonlyArray<DemoPlate> = [
  {
    id: 'ghormeh_rice',
    labelEn: 'Ghormeh Sabzi + White Rice',
    labelFa: 'قورمه سبزی + برنج ایرانی',
    labelIt: 'Stufato di erbe + Riso bianco',
    items: [
      { en: 'Cooked White Rice', fa: 'برنج سفید پخته', it: 'Riso bianco cotto', grams: 200, kcal: 260, protein: 5.4, carbs: 56.3, fat: 0.6 },
      { en: 'Ghormeh Sabzi Stew', fa: 'خورشت قورمه سبزی', it: 'Stufato Ghormeh Sabzi', grams: 180, kcal: 324, protein: 14, carbs: 14, fat: 22 },
      { en: 'Shirazi Salad (no oil)', fa: 'سالاد شیرازی بدون روغن', it: 'Insalata Shirazi', grams: 100, kcal: 25, protein: 1, carbs: 5, fat: 0.2 },
    ],
  },
  {
    id: 'chicken_bowl',
    labelEn: 'Chicken & Avocado Bowl',
    labelFa: 'بشقاب مرغ گریل و آووکادو',
    labelIt: 'Bowl di pollo e avocado',
    items: [
      { en: 'Roasted Chicken Breast', fa: 'سینه مرغ گریل‌شده', it: 'Petto di pollo arrosto', grams: 150, kcal: 248, protein: 46.5, carbs: 0, fat: 5.4 },
      { en: 'Cooked Brown Rice', fa: 'برنج قهوه‌ای پخته', it: 'Riso integrale cotto', grams: 150, kcal: 185, protein: 4.1, carbs: 38.4, fat: 1.5 },
      { en: 'Fresh Avocado', fa: 'آووکادو تازه', it: 'Avocado fresco', grams: 75, kcal: 120, protein: 1.5, carbs: 6.4, fat: 11 },
    ],
  },
  {
    id: 'joojeh_rice',
    labelEn: 'Joojeh Kebab + Rice',
    labelFa: 'جوجه کباب + چلو',
    labelIt: 'Spiedino di pollo + Riso',
    items: [
      { en: 'Joojeh Kebab (Saffron Chicken)', fa: 'جوجه کباب زعفرانی', it: 'Joojeh Kebab', grams: 200, kcal: 396, protein: 42, carbs: 3, fat: 23 },
      { en: 'Cooked White Rice', fa: 'چلو ساده', it: 'Riso bianco', grams: 220, kcal: 286, protein: 5.9, carbs: 62, fat: 0.6 },
      { en: 'Grilled Tomato', fa: 'گوجه کبابی', it: 'Pomodoro grigliato', grams: 100, kcal: 22, protein: 1, carbs: 4.5, fat: 0.2 },
    ],
  },
  {
    id: 'pizza_slices',
    labelEn: 'Cheese Pizza (2 Slices)',
    labelFa: 'پیتزا پنیر (۲ اسلایس)',
    labelIt: 'Pizza margherita (2 fette)',
    items: [
      { en: 'Regular-Crust Cheese Pizza', fa: 'پیتزا پنیر کلاسیک', it: 'Pizza classica al formaggio', grams: 214, kcal: 569, protein: 24.4, carbs: 71.3, fat: 20.8 },
    ],
  },
]

export default function PhotoScanDemoWidget({ lang }: PhotoScanDemoWidgetProps) {
  const isFa = lang === 'fa'
  const isIt = lang === 'it'
  const fmt = useMemo(() => new Intl.NumberFormat(isFa ? 'fa-IR' : isIt ? 'it-IT' : 'en-US', { maximumFractionDigits: 1 }), [isFa, isIt])

  const [plateId, setPlateId] = useState(isFa ? 'ghormeh_rice' : 'chicken_bowl')
  const [portionScale, setPortionScale] = useState(1)
  const [oilTbsp, setOilTbsp] = useState(1)
  const [includeDrinkOrSauce, setIncludeDrinkOrSauce] = useState(false)

  const plate = DEMO_PLATES.find((p) => p.id === plateId) ?? DEMO_PLATES[0]
  const baseKcal = Math.round(plate.items.reduce((sum, item) => sum + item.kcal, 0) * portionScale)
  const baseProtein = Math.round(plate.items.reduce((sum, item) => sum + item.protein, 0) * portionScale * 10) / 10
  const baseCarbs = Math.round(plate.items.reduce((sum, item) => sum + item.carbs, 0) * portionScale * 10) / 10
  const baseFat = Math.round(plate.items.reduce((sum, item) => sum + item.fat, 0) * portionScale * 10) / 10

  const oilKcal = Math.round(oilTbsp * 120)
  const oilFat = Math.round(oilTbsp * 13.5 * 10) / 10
  const sauceDrinkKcal = includeDrinkOrSauce ? 140 : 0
  const sauceDrinkCarbs = includeDrinkOrSauce ? 22 : 0
  const sauceDrinkFat = includeDrinkOrSauce ? 5 : 0

  const totalKcal = baseKcal + oilKcal + sauceDrinkKcal
  const hiddenKcal = oilKcal + sauceDrinkKcal
  const totalFat = Math.round((baseFat + oilFat + sauceDrinkFat) * 10) / 10
  const totalCarbs = Math.round((baseCarbs + sauceDrinkCarbs) * 10) / 10

  const heading = isFa
    ? 'دموی تعاملی: اثر ویرایش سهم و روغن پنهان روی کالری بشقاب'
    : isIt
      ? 'Demo interattiva: come porzione e condimenti nascosti cambiano le calorie'
      : 'Interactive Demo: See How Portion Size & Hidden Oils Change Plate Calories'

  const subtitle = isFa
    ? 'یک بشقاب نمونه انتخاب کنید و ببینید چرا ویرایش ۲ ثانیه‌ای روغن و حجم غذا در کالکیلو دقت ثبت روزانه را متحول می‌کند (نتیجه نمایشی است و تحلیل عکس واقعی داخل اپ انجام می‌شود).'
    : isIt
      ? 'Scegli un piatto di esempio e regola porzione, olio o salse per vedere subito l’impatto su calorie e macro (esempio illustrativo; l’analisi fotografica reale avviene nell’app).'
      : 'Pick a sample meal and adjust portion size, hidden cooking oil, or sauces to see why Calkilo’s 2-second correction loop beats blind photo guesses (illustrative demo; live photo analysis runs inside the app).'

  return (
    <section className="lp-static-card" aria-label={heading}>
      <p className="lp-kicker">{isFa ? 'آزمایشگاه تعاملی بشقاب' : isIt ? 'Simulatore interattivo' : 'Interactive Plate Simulator'}</p>
      <h2>{heading}</h2>
      <p>{subtitle}</p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
        {DEMO_PLATES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPlateId(p.id)}
            className={plate.id === p.id ? 'lp-btn lp-btn--solid' : 'lp-btn'}
            aria-pressed={plate.id === p.id}
            style={{ padding: '9px 14px', fontSize: '0.9rem' }}
          >
            {isFa ? p.labelFa : isIt ? p.labelIt : p.labelEn}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: '18px' }}>
        <label>
          <span style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{isFa ? 'ضریب اندازه بشقاب' : isIt ? 'Moltiplicatore porzione' : 'Portion size multiplier'}</span>
            <strong>{fmt.format(portionScale)}×</strong>
          </span>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.25"
            value={portionScale}
            onChange={(e) => setPortionScale(Number(e.target.value))}
            style={{ width: '100%', marginTop: '8px' }}
          />
        </label>

        <label>
          <span style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{isFa ? 'روغن یا کره پنهان پخت (قاشق)' : isIt ? 'Olio o burro nascosto (cucchiai)' : 'Hidden cooking oil / butter (tbsp)'}</span>
            <strong>{fmt.format(oilTbsp)} (+{fmt.format(oilKcal)} {isFa ? 'کالری' : 'kcal'})</strong>
          </span>
          <input
            type="range"
            min="0"
            max="3"
            step="0.5"
            value={oilTbsp}
            onChange={(e) => setOilTbsp(Number(e.target.value))}
            style={{ width: '100%', marginTop: '8px' }}
          />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px 12px', borderRadius: '12px', border: '1px solid #d4dfd7', background: '#fbfdfb' }}>
          <input
            type="checkbox"
            checked={includeDrinkOrSauce}
            onChange={(e) => setIncludeDrinkOrSauce(e.target.checked)}
          />
          <span>
            {isFa ? 'افزودن سس / نوشابه کنار غذا (+۱۴۰ کالری)' : isIt ? 'Aggiungi salsa o bevanda (+140 kcal)' : 'Add creamy sauce or drink (+140 kcal)'}
          </span>
        </label>
      </div>

      <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', marginTop: '18px' }} aria-live="polite">
        <article style={{ padding: '14px', borderRadius: '14px', background: '#f2fbf5', border: '1px solid #ccefd7' }}>
          <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.8 }}>{isFa ? 'مجموع کالری اصلاح‌شده' : isIt ? 'Totale stimato' : 'Adjusted Plate Total'}</p>
          <p style={{ margin: '6px 0 0', fontSize: '1.7rem', fontWeight: 800 }}>{fmt.format(totalKcal)} <small>{isFa ? 'کالری' : 'kcal'}</small></p>
          {hiddenKcal > 0 ? (
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#b91c1c', fontWeight: 600 }}>
              {isFa ? `شامل +${fmt.format(hiddenKcal)} کالری پنهان` : isIt ? `Include +${fmt.format(hiddenKcal)} kcal extra` : `Includes +${fmt.format(hiddenKcal)} hidden kcal`}
            </p>
          ) : null}
        </article>
        <article style={{ padding: '14px', borderRadius: '14px', background: '#eef7ff', border: '1px solid #cce2f8' }}>
          <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.8 }}>{isFa ? 'پروتئین' : isIt ? 'Proteine' : 'Protein'}</p>
          <p style={{ margin: '6px 0 0', fontSize: '1.55rem', fontWeight: 800 }}>{fmt.format(baseProtein)} <small>{isFa ? 'گرم' : 'g'}</small></p>
        </article>
        <article style={{ padding: '14px', borderRadius: '14px', background: '#fff8ec', border: '1px solid #f7dfb5' }}>
          <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.8 }}>{isFa ? 'کربوهیدرات' : isIt ? 'Carboidrati' : 'Carbs'}</p>
          <p style={{ margin: '6px 0 0', fontSize: '1.55rem', fontWeight: 800 }}>{fmt.format(totalCarbs)} <small>{isFa ? 'گرم' : 'g'}</small></p>
        </article>
        <article style={{ padding: '14px', borderRadius: '14px', background: '#fdf2f4', border: '1px solid #f4cfd7' }}>
          <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.8 }}>{isFa ? 'چربی' : isIt ? 'Grassi' : 'Fat'}</p>
          <p style={{ margin: '6px 0 0', fontSize: '1.55rem', fontWeight: 800 }}>{fmt.format(totalFat)} <small>{isFa ? 'گرم' : 'g'}</small></p>
        </article>
      </div>

      <div className="food-comparison-scroll" style={{ marginTop: '16px' }}>
        <table className="food-comparison">
          <thead>
            <tr>
              <th scope="col">{isFa ? 'اجزای شناسایی‌شده بشقاب' : isIt ? 'Componenti del piatto' : 'Detected Plate Item'}</th>
              <th scope="col">{isFa ? 'وزن تقریبی' : isIt ? 'Peso' : 'Est. Weight'}</th>
              <th scope="col">{isFa ? 'کالری' : 'kcal'}</th>
            </tr>
          </thead>
          <tbody>
            {plate.items.map((item) => (
              <tr key={item.en}>
                <th scope="row">{isFa ? item.fa : isIt ? item.it : item.en}</th>
                <td>{fmt.format(Math.round(item.grams * portionScale))} {isFa ? 'گرم' : 'g'}</td>
                <td>{fmt.format(Math.round(item.kcal * portionScale))}</td>
              </tr>
            ))}
            {oilTbsp > 0 ? (
              <tr>
                <th scope="row">{isFa ? 'روغن / کره پخت' : isIt ? 'Olio / burro di cottura' : 'Hidden Cooking Oil / Butter'}</th>
                <td>{fmt.format(oilTbsp)} {isFa ? 'قاشق غذاخوری' : isIt ? 'cucchiai' : 'tbsp'}</td>
                <td>+{fmt.format(oilKcal)}</td>
              </tr>
            ) : null}
            {includeDrinkOrSauce ? (
              <tr>
                <th scope="row">{isFa ? 'سس یا نوشابه همراه' : isIt ? 'Salsa o bevanda' : 'Side Sauce / Sweet Drink'}</th>
                <td>1 {isFa ? 'سهم' : isIt ? 'porzione' : 'serving'}</td>
                <td>+{fmt.format(sauceDrinkKcal)}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '16px' }}>
        <Link href={isFa ? '/fa/quiz/' : '/quiz/'} className="lp-btn lp-btn--solid">
          {isFa ? 'دریافت برنامه ۶۰ ثانیه‌ای کالری و ماکرو ←' : isIt ? 'Calcola il tuo piano calorie gratuito →' : 'Get Your Free 60-Second Calorie Plan →'}
        </Link>
        <Link href={isFa ? '/fa/#download' : '/#download'} className="lp-btn">
          {isFa ? 'دانلود رایگان اپ کالکیلو برای اسکن عکس' : isIt ? 'Scarica Calkilo gratis' : 'Download Calkilo for Real Photo Scans'}
        </Link>
      </div>
    </section>
  )
}
