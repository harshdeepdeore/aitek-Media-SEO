import ServiceLanding from "@/components/service-landing/ServiceLanding";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("performance-marketing");

export default function PerformanceMarketingPage() {
  return <ServiceLanding slug="performance-marketing" />;
}
