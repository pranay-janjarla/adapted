"use client";

import { useEffect, useState, useCallback } from "react";
import { Zap } from "lucide-react";
import { AutomationCard } from "./AutomationCard";

interface Automation {
  id: string;
  workflow_id: string;
  name: string;
  status: "pending" | "running" | "completed" | "failed" | "stopped";
  created_at: string;
  completed_at?: string;
}

export function RunningAutomations() {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAutomations = useCallback(async () => {
    try {
      const res = await fetch("/api/automations");
      if (res.ok) {
        const data = await res.json();
        setAutomations(data);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAutomations();
    // Poll every 5s for running automations
    const interval = setInterval(fetchAutomations, 5000);
    return () => clearInterval(interval);
  }, [fetchAutomations]);

  const handleStop = async (id: string) => {
    try {
      await fetch(`/api/automations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stop_requested: true }),
      });
      // Optimistic update
      setAutomations((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "stopped" as const } : a))
      );
    } catch {
      // silently fail
    }
  };

  const activeAutomations = automations.filter(
    (a) => a.status === "running" || a.status === "pending"
  );
  const recentAutomations = automations
    .filter((a) => a.status !== "running" && a.status !== "pending")
    .slice(0, 5);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">My Automations</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Running and recent automation runs
        </p>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      ) : automations.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
            <Zap className="w-5 h-5 text-gray-400" />
          </div>
          <h3 className="font-medium text-gray-700 mb-1">No automations yet</h3>
          <p className="text-sm text-muted-foreground max-w-[200px]">
            Pick a workflow from the right to get started
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 overflow-auto pr-1">
          {activeAutomations.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                  Active ({activeAutomations.length})
                </span>
              </div>
              <div className="space-y-2">
                {activeAutomations.map((a) => (
                  <AutomationCard key={a.id} automation={a} onStop={handleStop} />
                ))}
              </div>
            </div>
          )}

          {recentAutomations.length > 0 && (
            <div className={activeAutomations.length > 0 ? "mt-2" : ""}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Recent
                </span>
              </div>
              <div className="space-y-2">
                {recentAutomations.map((a) => (
                  <AutomationCard key={a.id} automation={a} onStop={handleStop} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
