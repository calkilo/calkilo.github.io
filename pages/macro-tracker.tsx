import type { InferGetStaticPropsType } from "next"
import ResourcePage from "../components/ResourcePage"
import { getResourcePage, getResourceAlternateLanguages } from "../lib/resource-pages"

export function getStaticProps() {
  return { props: { page: getResourcePage("macro-tracker"), alternateLanguages: getResourceAlternateLanguages("macro-tracker") } }
}

export default function Page(props: InferGetStaticPropsType<typeof getStaticProps>) {
  return <ResourcePage {...props} pageKey="macro-tracker" />
}
