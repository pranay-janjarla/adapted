import { WORKFLOWS } from "@/lib/workflows/registry";
import { WorkflowCard } from "./WorkflowCard";

export function SuggestedWorkflows() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Suggested Workflows</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Click any workflow to set it up with AI guidance
        </p>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 overflow-auto pr-1">
        {WORKFLOWS.map((workflow) => (
          <WorkflowCard key={workflow.id} workflow={workflow} />
        ))}
      </div>
    </div>
  );
}
