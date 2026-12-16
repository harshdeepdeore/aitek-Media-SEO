"use server";

import { data } from "@/lib/data";
import { logActivity } from "@/lib/data/audit";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth/guard";

export async function createCampaign(formData: FormData) {
  if (!(await isAdmin())) return { success: false };

  try {
    const id = await data().campaigns.create({
      name: formData.get("name"),
      metric: formData.get("metric"), // e.g. "CTR 4.5%"
      lift: formData.get("lift"),     // e.g. "+12%"
      budget: formData.get("budget"), // e.g. "$5,000"
      active: true,
    });

    await logActivity("create", "campaigns", id);
    revalidatePath("/admin");
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}