import ServiceLanding from "@/components/service-landing/ServiceLanding";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("ai-marketing-automation");

export default function AiMarketingAutomationPage() {
  return <ServiceLanding slug="ai-marketing-automation" />;
}
