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
  paths: getResourceLocalizedLanguages("ai-calorie-tracker").map(lang => ({ params: { lang } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const lang = normalizeSiteLanguage(params?.lang)
  return { props: { lang, page: getResourcePage("ai-calorie-tracker", lang), alternateLanguages: getResourceAlternateLanguages("ai-calorie-tracker") } }
}

export default function Page(props: InferGetStaticPropsType<typeof getStaticProps>) {
  return <ResourcePage {...props} pageKey="ai-calorie-tracker" />
}
