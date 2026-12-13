import ServiceLanding from "@/components/service-landing/ServiceLanding";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("seo-ai-search");

export default function SeoAiSearchPage() {
  return <ServiceLanding slug="seo-ai-search" />;
}
