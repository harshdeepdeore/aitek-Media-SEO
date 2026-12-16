import { data } from "@/lib/data";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth/guard";

export async function getDashboardData() {
  if (!(await isAdmin())) redirect("/admin/login");

  try {
    const store = data();

    // 1. Fetch Data in Parallel for Speed
    const [leads, campaigns, totalLeadsCount, pipelineData] = await Promise.all([
      store.leads.recent(5),
      store.campaigns.active(3),
      store.leads.count(),
      store.leads.countByStatus(),
    ]);

    const newLeadsValue = totalLeadsCount.toString(); 

    return {
      kpiCards: [
        {
          label: "New Leads",
          value: newLeadsValue,
          change: "+18.4%",
          trend: "up",
          note: "All time total",
        },
        {
          label: "Qualified Opportunities",
          value: "68",
          change: "+9.2%",
          trend: "up",
          note: "Pipeline velocity",
        },
        {
          label: "Campaign ROI",
          value: "3.9x",
          change: "+0.6x",
          trend: "up",
          note: "Median across campaigns",
        },
        {
          label: "Client Retention",
          value: "96%",
          change: "+2.1%",
          trend: "up",
          note: "Last 90 days",
        },
      ],
      recentLeads: leads,
      pipeline: pipelineData,
      campaigns,
    };
  } catch (error) {
    console.warn("Could not fetch dashboard data:", error);
    return {
      kpiCards: [
        { label: "New Leads", value: "0", change: "+0%", trend: "up", note: "All time total" },
        { label: "Qualified Opportunities", value: "0", change: "+0%", trend: "up", note: "Pipeline velocity" },
        { label: "Campaign ROI", value: "0x", change: "+0x", trend: "up", note: "Median across campaigns" },
        { label: "Client Retention", value: "100%", change: "+0%", trend: "up", note: "Last 90 days" },
      ],
      recentLeads: [],
      pipeline: [],
      campaigns: [],
    };
  }
}