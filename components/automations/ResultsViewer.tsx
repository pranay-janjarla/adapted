"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, XCircle, ChevronDown, ChevronRight, Brain, Square } from "lucide-react";
import { WorkflowStepResult } from "@/lib/workflows/types";
import { cn } from "@/lib/utils";

interface ResultsViewerProps {
  steps: WorkflowStepResult[];
  finalOutput?: {
    title: string;
    content: string;
  };
}

function StepCard({ step, index }: { step: WorkflowStepResult; index: number }) {
  const [thinkingOpen, setThinkingOpen] = useState(false);
  const [outputOpen, setOutputOpen] = useState(step.status === "completed");

  const statusIcon = {
    pending: <div className="w-4 h-4 rounded-full border-2 border-gray-300" />,
    running: <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />,
    completed: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
    failed: <XCircle className="w-4 h-4 text-red-500" />,
  }[step.status];

  const statusColor = {
    pending: "border-gray-200 bg-white",
    running: "border-blue-200 bg-blue-50/30",
    completed: "border-emerald-200 bg-white",
    failed: "border-red-200 bg-red-50/30",
  }[step.status];

  return (
    <div className={cn("rounded-xl border p-4 transition-all", statusColor)}>
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5 flex flex-col items-center gap-1">
          <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-500">
            {index + 1}
          </div>
          {statusIcon}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-gray-900 mb-1">{step.name}</h4>

          {/* Thinking */}
          {step.thinking && (
            <button
              onClick={() => setThinkingOpen(!thinkingOpen)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-gray-700 mb-2 transition-colors"
            >
              <Brain className="w-3 h-3" />
              <span>AI reasoning</span>
              {thinkingOpen ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronRight className="w-3 h-3" />
              )}
            </button>
          )}

          {thinkingOpen && step.thinking && (
            <div className="mb-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-100 text-xs text-amber-800 leading-relaxed">
              <div className="flex items-start gap-1.5">
                <Brain className="w-3 h-3 mt-0.5 shrink-0 text-amber-600" />
                <span>{step.thinking}</span>
              </div>
            </div>
          )}

          {/* Output */}
          {step.output && (
            <>
              <button
                onClick={() => setOutputOpen(!outputOpen)}
                className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                <span>Output</span>
                {outputOpen ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
              {outputOpen && (
                <div className="mt-2 text-xs text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap leading-relaxed max-h-48 overflow-auto">
                  {step.output}
                </div>
              )}
            </>
          )}

          {step.status === "running" && (
            <p className="text-xs text-blue-600 font-medium animate-pulse">
              Processing...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ResultsViewer({ steps, finalOutput }: ResultsViewerProps) {
  const [finalOpen, setFinalOpen] = useState(true);

  if (steps.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        No results yet
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Step timeline */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Square className="w-3.5 h-3.5" />
          Execution Steps
        </h3>
        <div className="space-y-3">
          {steps.map((step, i) => (
            <StepCard key={i} step={step} index={i} />
          ))}
        </div>
      </div>

      {/* Final output */}
      {finalOutput && (
        <div className="mt-6 pt-6 border-t border-border">
          <button
            onClick={() => setFinalOpen(!finalOpen)}
            className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-3 hover:text-primary transition-colors"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            {finalOutput.title}
            {finalOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
          {finalOpen && (
            <div className="bg-white border border-border rounded-xl p-5">
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">
                {finalOutput.content}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
