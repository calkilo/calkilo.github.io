import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from "next"
import ResourcePage from "../../components/ResourcePage"
import { getResourcePage, getResourceAlternateLanguages, getResourceLocalizedLanguages, type ResourcePageDefinition } from "../../lib/resource-pages"
import { normalizeSiteLanguage, type SiteLanguage } from "../../lib/site-language"

interface Props {
  lang: SiteLanguage
  page: ResourcePageDefinition
  alternateLanguages: Array<{ lang: SiteLanguage; path: string }>
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: getResourceLocalizedLanguages("photo-calorie-calculator").map(lang => ({ params: { lang } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const lang = normalizeSiteLanguage(params?.lang)
  return { props: { lang, page: getResourcePage("photo-calorie-calculator", lang), alternateLanguages: getResourceAlternateLanguages("photo-calorie-calculator") } }
}

export default function Page(props: InferGetStaticPropsType<typeof getStaticProps>) {
  return <ResourcePage {...props} pageKey="photo-calorie-calculator" />
}
