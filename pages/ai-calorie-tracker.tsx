import type { InferGetStaticPropsType } from "next"
import ResourcePage from "../components/ResourcePage"
import { getResourcePage, getResourceAlternateLanguages } from "../lib/resource-pages"

export function getStaticProps() {
  return { props: { page: getResourcePage("ai-calorie-tracker"), alternateLanguages: getResourceAlternateLanguages("ai-calorie-tracker") } }
}

export default function Page(props: InferGetStaticPropsType<typeof getStaticProps>) {
  return <ResourcePage {...props} pageKey="ai-calorie-tracker" />
}
