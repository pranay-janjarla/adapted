"use client";

import { useRouter } from "next/navigation";
import { Square, Loader2, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WORKFLOW_MAP } from "@/lib/workflows/registry";
import { cn } from "@/lib/utils";

interface Automation {
  id: string;
  workflow_id: string;
  name: string;
  status: "pending" | "running" | "completed" | "failed" | "stopped";
  created_at: string;
  completed_at?: string;
}

interface AutomationCardProps {
  automation: Automation;
  onStop: (id: string) => void;
}

const statusConfig = {
  pending: {
    label: "Pending",
    variant: "secondary" as const,
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
  },
  running: {
    label: "Running",
    variant: "running" as const,
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
  },
  completed: {
    label: "Completed",
    variant: "success" as const,
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  failed: {
    label: "Failed",
    variant: "destructive" as const,
    icon: <XCircle className="w-3 h-3" />,
  },
  stopped: {
    label: "Stopped",
    variant: "stopped" as const,
    icon: <Square className="w-3 h-3" />,
  },
};

export function AutomationCard({ automation, onStop }: AutomationCardProps) {
  const router = useRouter();
  const workflow = WORKFLOW_MAP[automation.workflow_id];
  const status = statusConfig[automation.status] || statusConfig.pending;
  const isActive = automation.status === "running" || automation.status === "pending";

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div
      className={cn(
        "group bg-white rounded-xl border p-4 transition-all",
        isActive ? "border-blue-200 shadow-sm" : "border-border hover:border-gray-300",
        !isActive && "cursor-pointer"
      )}
      onClick={!isActive ? () => router.push(`/automations/${automation.id}`) : undefined}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="text-xl shrink-0 mt-0.5">
          {workflow?.icon || "⚡"}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm text-gray-900 truncate">
              {automation.name}
            </span>
            <Badge variant={status.variant} className="flex items-center gap-1 shrink-0">
              {status.icon}
              {status.label}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {workflow?.name || automation.workflow_id}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {timeAgo(automation.created_at)}
          </p>
        </div>

        {/* Action */}
        <div className="shrink-0">
          {isActive ? (
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-7 px-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
              onClick={(e) => {
                e.stopPropagation();
                onStop(automation.id);
              }}
            >
              <Square className="w-3 h-3 mr-1" />
              Stop
            </Button>
          ) : (
            <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </div>
      </div>

      {/* Running pulse indicator */}
      {isActive && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-400 rounded-full animate-pulse" style={{ width: "60%" }} />
          </div>
          <span className="text-xs text-blue-600 font-medium">In progress</span>
        </div>
      )}
    </div>
  );
}
