"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResultsViewer } from "@/components/automations/ResultsViewer";
import { WORKFLOW_MAP } from "@/lib/workflows/registry";
import { WorkflowStepResult } from "@/lib/workflows/types";

interface Automation {
  id: string;
  workflow_id: string;
  name: string;
  status: "pending" | "running" | "completed" | "failed" | "stopped";
  config: Record<string, string | string[]>;
  result?: {
    steps: WorkflowStepResult[];
    finalOutput?: {
      title: string;
      content: string;
    };
  };
  created_at: string;
  completed_at?: string;
  error?: string;
}

const statusConfig = {
  pending: { label: "Pending", variant: "secondary" as const },
  running: { label: "Running", variant: "running" as const },
  completed: { label: "Completed", variant: "success" as const },
  failed: { label: "Failed", variant: "destructive" as const },
  stopped: { label: "Stopped", variant: "stopped" as const },
};

export default function AutomationDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [automation, setAutomation] = useState<Automation | null>(null);
  const [loading, setLoading] = useState(true);
  const [stopping, setStopping] = useState(false);

  const fetchAutomation = useCallback(async () => {
    try {
      const res = await fetch(`/api/automations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setAutomation(data);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAutomation();
  }, [fetchAutomation]);

  // Poll while running
  useEffect(() => {
    if (!automation) return;
    if (automation.status !== "running" && automation.status !== "pending") return;
    const interval = setInterval(fetchAutomation, 3000);
    return () => clearInterval(interval);
  }, [automation, fetchAutomation]);

  const handleStop = async () => {
    setStopping(true);
    try {
      await fetch(`/api/automations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stop_requested: true }),
      });
      setAutomation((prev) => prev ? { ...prev, status: "stopped" } : prev);
    } finally {
      setStopping(false);
    }
  };

  const workflow = automation ? WORKFLOW_MAP[automation.workflow_id] : null;
  const status = automation ? (statusConfig[automation.status] || statusConfig.pending) : null;
  const isActive = automation?.status === "running" || automation?.status === "pending";

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!automation) {
    return <div className="p-8 text-muted-foreground">Automation not found</div>;
  }

  return (
    <div className="p-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="shrink-0 mt-0.5"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-2xl">{workflow?.icon || "⚡"}</span>
            <h1 className="text-xl font-bold text-gray-900">{automation.name}</h1>
            {status && (
              <Badge variant={status.variant}>
                {isActive && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                {status.label}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {workflow?.name} •{" "}
            {new Date(automation.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        {isActive && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleStop}
            disabled={stopping}
            className="shrink-0 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
          >
            {stopping ? (
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <Square className="w-3 h-3 mr-1" />
            )}
            Stop workflow
          </Button>
        )}
      </div>

      {/* Error */}
      {automation.error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {automation.error}
        </div>
      )}

      {/* Stopped banner */}
      {automation.status === "stopped" && (
        <div className="mb-4 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600">
          This automation was stopped. Partial results are shown below.
        </div>
      )}

      {/* Results */}
      {automation.result?.steps && automation.result.steps.length > 0 ? (
        <ResultsViewer
          steps={automation.result.steps}
          finalOutput={automation.result.finalOutput}
        />
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          {isActive ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-sm">Automation is starting up...</p>
            </div>
          ) : (
            <p className="text-sm">No results available</p>
          )}
        </div>
      )}
    </div>
  );
}
