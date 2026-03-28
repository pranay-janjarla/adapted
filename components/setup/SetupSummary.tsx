"use client";

import { useState } from "react";
import { Rocket, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkflowDefinition } from "@/lib/workflows/types";

interface SetupSummaryProps {
  workflow: WorkflowDefinition;
  config: Record<string, string | string[]>;
  summary?: string;
  onLaunch: () => Promise<void>;
}

export function SetupSummary({
  workflow,
  config,
  summary,
  onLaunch,
}: SetupSummaryProps) {
  const [launching, setLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);

  const handleLaunch = async () => {
    setLaunching(true);
    try {
      await onLaunch();
      setLaunched(true);
    } finally {
      setLaunching(false);
    }
  };

  const configEntries = Object.entries(config).filter(([, v]) => v);

  return (
    <div className="bg-white border border-border rounded-2xl rounded-tl-sm p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{workflow.icon}</span>
        <div>
          <h3 className="font-semibold text-gray-900">{workflow.name}</h3>
          <p className="text-xs text-muted-foreground">Ready to launch</p>
        </div>
      </div>

      {summary && (
        <p className="text-sm text-gray-700 leading-relaxed mb-4 p-3 bg-gray-50 rounded-lg">
          {summary}
        </p>
      )}

      {configEntries.length > 0 && (
        <div className="space-y-2 mb-4">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Your configuration
          </p>
          {configEntries.slice(0, 4).map(([key, value]) => (
            <div key={key} className="flex gap-2 text-xs">
              <span className="text-muted-foreground capitalize shrink-0">
                {key.replace(/_/g, " ")}:
              </span>
              <span className="text-gray-700 font-medium truncate">
                {Array.isArray(value) ? value.join(", ") : value}
              </span>
            </div>
          ))}
          {configEntries.length > 4 && (
            <p className="text-xs text-muted-foreground">
              +{configEntries.length - 4} more settings
            </p>
          )}
        </div>
      )}

      <Button
        onClick={handleLaunch}
        disabled={launching || launched}
        className="w-full"
        size="lg"
      >
        {launched ? (
          <>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Launched! Check your automations
          </>
        ) : launching ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Launching automation...
          </>
        ) : (
          <>
            <Rocket className="w-4 h-4 mr-2" />
            Launch automation
          </>
        )}
      </Button>
    </div>
  );
}
