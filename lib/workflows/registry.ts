import { WorkflowDefinition } from "./types";
import { userResearchWorkflow } from "./definitions/user-research";
import { stakeholderWorkflow } from "./definitions/stakeholder";
import { requirementsWorkflow } from "./definitions/requirements";
import { coordinationWorkflow } from "./definitions/coordination";
import { competitiveWorkflow } from "./definitions/competitive";
import { metricsWorkflow } from "./definitions/metrics";

export const WORKFLOWS: WorkflowDefinition[] = [
  userResearchWorkflow,
  stakeholderWorkflow,
  requirementsWorkflow,
  coordinationWorkflow,
  competitiveWorkflow,
  metricsWorkflow,
];

export const WORKFLOW_MAP = Object.fromEntries(
  WORKFLOWS.map((w) => [w.id, w])
) as Record<string, WorkflowDefinition>;

export function getWorkflow(id: string): WorkflowDefinition | undefined {
  return WORKFLOW_MAP[id];
}
