import Link from 'next/link'
import StaticPageLayout from '../../../components/StaticPageLayout'
import { APP_STORE_URL, CAFE_BAZAAR_URL, MYKET_URL } from '../../../lib/app-links'

const heading = 'کالری میان‌وعده‌های ایرانی و عصرانه‌های زمستانی'
const path = '/blog/iranian-snack-calories/'
const description = 'چای و خرما، آجیل، کشمش، بیسکویت و کیک خانگی چند کالری دارند؟ با وزن هر سهم، کالری عصرانه را تخمین بزنید و در کالکیلو ثبت کنید.'
const snacks = [
  ['چای سیاه ساده', 'یک استکان ۱۵۰ میلی‌لیتری', '۱ تا ۲'],
  ['خرمای دگلت نور بدون هسته', '۲ عدد کوچک، مجموعاً ۱۴ گرم', '۴۰'],
  ['بادام خشک‌بو‌داده بدون نمک', '۱۵ گرم', '۹۰'],
  ['کشمش بی‌دانه', '۲۰ گرم', '۶۰'],
  ['مغز گردو', '۱۵ گرم', '۹۸'],
  ['دانه انار', '۱۰۰ گرم', '۸۳'],
  ['قند', 'یک حبه ۳ گرمی', '۱۲'],
]
const stores = [['بازار', CAFE_BAZAAR_URL], ['مایکت', MYKET_URL], ['اپ‌استور', APP_STORE_URL]]

export default function IranianSnacks() {
  return (
    <StaticPageLayout lang="fa" activeNav="blog" path={path} heading={heading}
      title={heading + ' | جدول کالری هر سهم و روش ثبت'} description={description}
      intro="یک استکان چای ساده با دو خرمای کوچک حدود ۴۲ کیلوکالری دارد. اگر کنار آن ۱۵ گرم بادام هم بخورید، مجموع عصرانه به حدود ۱۳۲ کیلوکالری می‌رسد."
      hasLocalizedVersions={false} ogType="article" kicker="راهنمای ثبت غذا"
      jsonLd={{ '@context': 'https://schema.org', '@type': 'Article', headline: heading,
        description, inLanguage: 'fa', mainEntityOfPage: 'https://calkilo.com/fa' + path,
        author: { '@type': 'Organization', name: 'Calkilo' } }}>
      <article dir="rtl" style={{ lineHeight: 2, maxWidth: 760, margin: 'auto' }}>
        <h2>جدول کالری یک سهم عصرانه</h2>
        <p>وزن‌ها برای بخش خوراکی‌اند. خرما را بدون هسته و گردو را بدون پوست وزن کنید. برای آجیل مخلوط، سهم هر مغز را جداگانه حساب کنید.</p>
        <table style={{ width: '100%', textAlign: 'right', borderCollapse: 'collapse' }}>
          <thead><tr><th>خوراکی</th><th>اندازه سهم</th><th>کیلوکالری تقریبی</th></tr></thead>
          <tbody>{snacks.map(([name, portion, kcal]) => (
            <tr key={name} style={{ borderTop: '1px solid #8885' }}>
              <th scope="row">{name}</th><td>{portion}</td><td>{kcal}</td>
            </tr>
          ))}</tbody>
        </table>
        <p>برآوردها از <a href="https://www.nal.usda.gov/sites/default/files/page-files/Total%20Kcal.pdf">جدول انرژی مواد غذایی وزارت کشاورزی آمریکا</a> گرد شده‌اند. وزن خرمای درشت یا مقدار شکر چای می‌تواند نتیجه را تغییر دهد.</p>
        <h2>کالری بیسکویت و کیک خانگی را چطور حساب کنیم؟</h2>
        <p>اگر روی بسته برای ۳۰ گرم بیسکویت ۱۳۵ کیلوکالری نوشته شده و شما ۲۰ گرم خورده‌اید، سهم شما دو سوم مقدار روی بسته، یعنی ۹۰ کیلوکالری است.</p>
        <p>برای کیک خانگی، کالری همه مواد را جمع کنید و بر وزن کیک پس از پخت تقسیم کنید. مثلاً اگر کیک ۶۰۰ گرمی در مجموع ۲۱۰۰ کیلوکالری داشته باشد، یک برش ۴۰ گرمی از آن حدود ۱۴۰ کیلوکالری دارد.</p>
        <h2>ثبت عصرانه با عکس یا متن</h2>
        <p>از بشقاب عکس بگیرید یا بنویسید «یک استکان چای بدون قند، دو خرمای کوچک و ۱۵ گرم بادام». مقدار پیشنهادی را پیش از ذخیره بررسی کنید. اگر این ترکیب را زیاد می‌خورید، آن را به محبوب‌ها اضافه کنید.</p>
        <p><Link href="/fa/calorie-calculator/">محاسبه کالری روزانه</Link> · <Link href="/fa/">آشنایی با کالکیلو</Link></p>
        <nav aria-label="دانلود کالکیلو">{stores.map(([name, url]) => (
          <a style={{ display: 'inline-block', marginInlineEnd: 20 }} key={name}
            href={url + '?utm_source=blog&utm_medium=seo&utm_campaign=fa_snacks'}>دانلود از {name}</a>
        ))}</nav>
      </article>
    </StaticPageLayout>
  )
}
