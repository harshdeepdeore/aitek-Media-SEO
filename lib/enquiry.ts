import { SERVICE_PRICING } from "@/lib/service-pricing";

// Builds the enquiry subject from known ids only, so text from the address bar is never shown.
export function enquirySubject(serviceId: string | null, packageId: string | null): string | null {
  if (!serviceId || !Object.hasOwn(SERVICE_PRICING, serviceId)) return null;
  const service = SERVICE_PRICING[serviceId];
  const plan = service.packages.find((item) => item.id === packageId);
  return plan ? `${service.name}: ${plan.name} (${plan.price} ${plan.unit})` : service.name;
}
