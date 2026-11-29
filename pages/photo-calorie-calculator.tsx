import type { InferGetStaticPropsType } from "next"
import ResourcePage from "../components/ResourcePage"
import { getResourcePage, getResourceAlternateLanguages } from "../lib/resource-pages"

export function getStaticProps() {
  return { props: { page: getResourcePage("photo-calorie-calculator"), alternateLanguages: getResourceAlternateLanguages("photo-calorie-calculator") } }
}

export default function Page(props: InferGetStaticPropsType<typeof getStaticProps>) {
  return <ResourcePage {...props} pageKey="photo-calorie-calculator" />
}
