import type { GetStaticPaths, GetStaticProps } from 'next'
import EnglishFoodDetailPage from '../../components/EnglishFoodDetailPage'
import { ENGLISH_FOODS, getEnglishFoodBySlug, type EnglishFoodEntry } from '../../lib/english-foods'

interface Props {
  food: EnglishFoodEntry
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: ENGLISH_FOODS.map((food) => ({ params: { slug: food.slug } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  const food = getEnglishFoodBySlug(slug)
  if (!food) return { notFound: true }
  return { props: { food } }
}

export default function EnglishFoodPage({ food }: Props) {
  return <EnglishFoodDetailPage food={food} />
}
