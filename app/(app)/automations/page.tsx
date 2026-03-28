"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { WORKFLOW_MAP } from "@/lib/workflows/registry";
import { Zap, CheckCircle2, XCircle, Loader2, Square } from "lucide-react";

interface Automation {
  id: string;
  workflow_id: string;
  name: string;
  status: "pending" | "running" | "completed" | "failed" | "stopped";
  created_at: string;
  completed_at?: string;
}

const statusConfig = {
  pending: { label: "Pending", variant: "secondary" as const, icon: Loader2 },
  running: { label: "Running", variant: "running" as const, icon: Loader2 },
  completed: { label: "Completed", variant: "success" as const, icon: CheckCircle2 },
  failed: { label: "Failed", variant: "destructive" as const, icon: XCircle },
  stopped: { label: "Stopped", variant: "stopped" as const, icon: Square },
};

export default function AutomationsPage() {
  const router = useRouter();
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/automations")
      .then((r) => r.json())
      .then((data) => {
        setAutomations(Array.isArray(data) ? data : []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Automations</h1>
        <p className="text-sm text-muted-foreground mt-1">
          All your workflow runs — past and present
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">Loading...</div>
      ) : automations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Zap className="w-10 h-10 text-gray-300 mb-3" />
          <h3 className="font-medium text-gray-700">No automations yet</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Head to the dashboard to set up your first workflow
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-w-3xl">
          {automations.map((automation) => {
            const workflow = WORKFLOW_MAP[automation.workflow_id];
            const status = statusConfig[automation.status] || statusConfig.pending;
            const StatusIcon = status.icon;
            const isRunning = automation.status === "running" || automation.status === "pending";

            return (
              <div
                key={automation.id}
                onClick={() => router.push(`/automations/${automation.id}`)}
                className="bg-white rounded-xl border border-border p-4 cursor-pointer hover:border-primary/30 hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-4">
                  <span className="text-xl">{workflow?.icon || "⚡"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-900 truncate">
                        {automation.name}
                      </span>
                      <Badge variant={status.variant} className="flex items-center gap-1 shrink-0">
                        <StatusIcon className={`w-3 h-3 ${isRunning ? "animate-spin" : ""}`} />
                        {status.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {workflow?.name || automation.workflow_id} •{" "}
                      {new Date(automation.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
