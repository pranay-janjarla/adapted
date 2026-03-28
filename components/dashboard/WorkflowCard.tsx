"use client";

import { useRouter } from "next/navigation";
import { Clock, TrendingUp, ArrowRight } from "lucide-react";
import { WorkflowDefinition } from "@/lib/workflows/types";
import { cn } from "@/lib/utils";

interface WorkflowCardProps {
  workflow: WorkflowDefinition;
}

export function WorkflowCard({ workflow }: WorkflowCardProps) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(`/workflows/${workflow.id}/setup`)}
      className="group relative bg-white rounded-xl border border-border p-5 cursor-pointer hover:shadow-md hover:border-primary/30 transition-all duration-200"
    >
      {/* Top row: icon + time saved */}
      <div className="flex items-start justify-between mb-3">
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center text-xl",
            workflow.color,
            "bg-opacity-15"
          )}
          style={{ backgroundColor: undefined }}
        >
          <span>{workflow.icon}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full">
          <TrendingUp className="w-3 h-3" />
          <span>Save {workflow.savesTime}</span>
        </div>
      </div>

      {/* Name + description */}
      <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-primary transition-colors">
        {workflow.name}
      </h3>
      <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
        {workflow.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{workflow.estimatedTime}</span>
        </div>
        <div className="flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
          <span>Set up</span>
          <ArrowRight className="w-3 h-3" />
        </div>
      </div>

      {/* Tags */}
      <div className="flex gap-1.5 mt-3 flex-wrap">
        {workflow.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
