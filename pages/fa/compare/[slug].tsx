import type { GetStaticPaths, GetStaticProps } from 'next'
import FoodComparisonPage from '../../../components/FoodComparisonPage'
import { FOOD_COMPARISONS, getFoodComparisonBySlug, type FoodComparisonEntry } from '../../../lib/food-comparisons'

interface Props {
  comparison: FoodComparisonEntry
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: FOOD_COMPARISONS.map((item) => ({ params: { slug: item.slug } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  const comparison = getFoodComparisonBySlug(slug)
  if (!comparison) return { notFound: true }
  return { props: { comparison } }
}

export default function PersianFoodComparisonDetail({ comparison }: Props) {
  return <FoodComparisonPage comparison={comparison} lang="fa" />
}
