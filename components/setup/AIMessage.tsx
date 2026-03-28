"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Brain, Zap } from "lucide-react";
import { SetupStep } from "@/lib/workflows/types";
import { FormStep } from "./FormStep";
import { cn } from "@/lib/utils";

interface AIMessageProps {
  message: string;
  thinking?: string;
  formStep?: SetupStep | null;
  onSubmit?: (value: string | string[]) => void;
  isLatest?: boolean;
}

export function AIMessage({
  message,
  thinking,
  formStep,
  onSubmit,
  isLatest = false,
}: AIMessageProps) {
  const [thinkingOpen, setThinkingOpen] = useState(false);

  return (
    <div className="flex gap-3">
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
        <Zap className="w-4 h-4 text-primary" />
      </div>

      <div className="flex-1 max-w-[85%]">
        {/* Thinking disclosure */}
        {thinking && (
          <button
            onClick={() => setThinkingOpen(!thinkingOpen)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-gray-700 mb-2 transition-colors"
          >
            <Brain className="w-3 h-3" />
            <span>Why I&apos;m asking this</span>
            {thinkingOpen ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </button>
        )}

        {thinkingOpen && thinking && (
          <div className="mb-3 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-100 text-xs text-amber-800 leading-relaxed">
            <div className="flex items-start gap-1.5">
              <Brain className="w-3 h-3 mt-0.5 shrink-0 text-amber-600" />
              <span>{thinking}</span>
            </div>
          </div>
        )}

        {/* Message bubble */}
        <div className="bg-white border border-border rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
          <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
            {message}
          </p>

          {/* Embedded form */}
          {formStep && onSubmit && (
            <div className={cn("mt-4 pt-4 border-t border-border/60")}>
              <FormStep
                step={formStep}
                onSubmit={onSubmit}
                disabled={!isLatest}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
