import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { RunningAutomations } from "@/components/dashboard/RunningAutomations";
import { SuggestedWorkflows } from "@/components/dashboard/SuggestedWorkflows";
import { Separator } from "@/components/ui/separator";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-8 py-6 border-b border-border bg-white">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your AI-powered PM workflow hub
        </p>
      </div>

      {/* Two-panel layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Running Automations (~45%) */}
        <div className="w-[45%] min-w-[320px] p-6 overflow-auto border-r border-border">
          <RunningAutomations />
        </div>

        <Separator orientation="vertical" className="shrink-0" />

        {/* Right: Suggested Workflows (~55%) */}
        <div className="flex-1 p-6 overflow-auto">
          <SuggestedWorkflows />
        </div>
      </div>
    </div>
  );
}
