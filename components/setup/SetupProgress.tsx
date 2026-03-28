import { Progress } from "@/components/ui/progress";

interface SetupProgressProps {
  currentStep: number;
  totalSteps: number;
  workflowName: string;
}

export function SetupProgress({
  currentStep,
  totalSteps,
  workflowName,
}: SetupProgressProps) {
  const pct = totalSteps > 0 ? Math.round((currentStep / totalSteps) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Setting up {workflowName}</span>
        <span>
          {currentStep} / {totalSteps} steps
        </span>
      </div>
      <Progress value={pct} className="h-1.5" />
    </div>
  );
}
