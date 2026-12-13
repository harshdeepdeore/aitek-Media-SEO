import ServiceLanding from "@/components/service-landing/ServiceLanding";
import { serviceMetadata } from "@/lib/service-pages";

export const metadata = serviceMetadata("web-development");

export default function WebDevelopmentPage() {
  return <ServiceLanding slug="web-development" />;
}
