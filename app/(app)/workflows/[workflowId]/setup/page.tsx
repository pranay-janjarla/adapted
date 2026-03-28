import { notFound } from "next/navigation";
import { getWorkflow } from "@/lib/workflows/registry";
import { SetupWizard } from "@/components/setup/SetupWizard";

interface Props {
  params: Promise<{ workflowId: string }>;
}

export default async function WorkflowSetupPage({ params }: Props) {
  const { workflowId } = await params;
  const workflow = getWorkflow(workflowId);

  if (!workflow) {
    notFound();
  }

  return (
    <div className="h-full bg-gray-50">
      <SetupWizard workflow={workflow} />
    </div>
  );
}
