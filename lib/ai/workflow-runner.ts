import { getAnthropicClient } from "./client";
import { createServerClient } from "../supabase/server";
import { getWorkflow } from "../workflows/registry";
import { WorkflowStepResult, WorkflowResult, AutomationConfig } from "../workflows/types";

export interface RunnerCallbacks {
  onStepUpdate: (steps: WorkflowStepResult[]) => void;
  onComplete: (result: WorkflowResult) => void;
  onError: (error: string) => void;
}

async function isStopRequested(automationId: string): Promise<boolean> {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("automations")
    .select("stop_requested")
    .eq("id", automationId)
    .single();
  return data?.stop_requested === true;
}

async function updateAutomationResult(
  automationId: string,
  steps: WorkflowStepResult[],
  status?: string
) {
  const supabase = createServerClient();
  const updateData: Record<string, unknown> = {
    result: { steps },
  };
  if (status) {
    updateData.status = status;
    if (status === "completed" || status === "failed" || status === "stopped") {
      updateData.completed_at = new Date().toISOString();
    }
  }
  await supabase.from("automations").update(updateData).eq("id", automationId);
}

function buildRunnerSystemPrompt(workflowName: string, config: AutomationConfig): string {
  return `You are an expert PM assistant executing a "${workflowName}" workflow automation.

The user's configuration:
${JSON.stringify(config, null, 2)}

You will execute this workflow step by step. For each step, respond with JSON:
{
  "stepName": "<name of what you're doing>",
  "thinking": "<your reasoning — what you're analyzing and why, 2-3 sentences>",
  "output": "<the actual result of this step — insights, content, analysis, etc.>",
  "nextStep": "<brief description of what comes next, or null if this is the last step>"
}

Be thorough, specific, and actionable. Use the user's actual config values in your output.
Ground your analysis in PM best practices.`;
}

export async function runWorkflow(
  automationId: string,
  workflowId: string,
  config: AutomationConfig,
  callbacks?: RunnerCallbacks
): Promise<void> {
  const supabase = createServerClient();
  const workflow = getWorkflow(workflowId);

  if (!workflow) {
    await supabase
      .from("automations")
      .update({ status: "failed", error: `Unknown workflow: ${workflowId}` })
      .eq("id", automationId);
    return;
  }

  const client = getAnthropicClient();

  // Define execution steps based on workflow type
  const executionPlan = getExecutionPlan(workflowId, config);

  const steps: WorkflowStepResult[] = executionPlan.map((name) => ({
    name,
    thinking: "",
    status: "pending" as const,
    output: undefined,
  }));

  // Mark automation as running
  await supabase
    .from("automations")
    .update({ status: "running", started_at: new Date().toISOString() })
    .eq("id", automationId);

  for (let i = 0; i < steps.length; i++) {
    // Check if user requested stop before each step
    const shouldStop = await isStopRequested(automationId);
    if (shouldStop) {
      steps[i].status = "failed";
      await updateAutomationResult(automationId, steps, "stopped");
      callbacks?.onStepUpdate(steps);
      return;
    }

    // Mark step as running
    steps[i].status = "running";
    steps[i].startedAt = new Date().toISOString();
    await updateAutomationResult(automationId, steps);
    callbacks?.onStepUpdate([...steps]);

    try {
      const prompt = buildStepPrompt(workflowId, i, steps[i].name, config, steps.slice(0, i));

      const response = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 2048,
        system: buildRunnerSystemPrompt(workflow.name, config),
        messages: [{ role: "user", content: prompt }],
      });

      const rawText =
        response.content[0].type === "text" ? response.content[0].text : "";

      let stepResult: { thinking: string; output: string } = {
        thinking: "Processing...",
        output: rawText,
      };

      try {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const obj = JSON.parse(jsonMatch[0]);
          stepResult = {
            thinking: obj.thinking || "",
            output: obj.output || rawText,
          };
        }
      } catch {
        // Keep raw text as output
      }

      steps[i].thinking = stepResult.thinking;
      steps[i].output = stepResult.output;
      steps[i].status = "completed";
      steps[i].completedAt = new Date().toISOString();
      await updateAutomationResult(automationId, steps);
      callbacks?.onStepUpdate([...steps]);
    } catch (err) {
      steps[i].status = "failed";
      steps[i].thinking = "An error occurred during this step.";
      steps[i].output = err instanceof Error ? err.message : "Unknown error";
      await updateAutomationResult(automationId, steps, "failed");
      callbacks?.onError(steps[i].output || "Unknown error");
      return;
    }
  }

  // Build final output from completed steps
  const completedOutputs = steps
    .filter((s) => s.status === "completed")
    .map((s) => `## ${s.name}\n\n${s.output}`)
    .join("\n\n---\n\n");

  const result: WorkflowResult = {
    steps,
    finalOutput: {
      type: "report",
      title: `${workflow.name} — Results`,
      content: completedOutputs,
    },
  };

  await supabase
    .from("automations")
    .update({
      status: "completed",
      result,
      completed_at: new Date().toISOString(),
    })
    .eq("id", automationId);

  callbacks?.onComplete(result);
}

function getExecutionPlan(workflowId: string, config: AutomationConfig): string[] {
  const plans: Record<string, string[]> = {
    "user-research": [
      "Parse and structure raw feedback",
      "Identify recurring themes and patterns",
      "Quantify theme frequency and severity",
      "Cross-reference themes across feedback sources",
      "Generate prioritized insights",
      "Write actionable recommendations",
    ],
    stakeholder: [
      "Parse and understand master roadmap",
      "Identify key themes and strategic narrative",
      "Generate engineering-focused version",
      "Generate executive-focused version",
      "Generate sales-focused version",
      "Format and finalize all versions",
    ],
    requirements: [
      "Analyze feature request and context",
      "Define user stories and personas",
      "Write acceptance criteria",
      "Identify edge cases and constraints",
      "Draft open questions for engineering",
      "Compile and format PRD",
    ],
    coordination: [
      "Map project dependencies and owners",
      "Identify current blockers and risks",
      "Summarize status across teams",
      "Flag overdue handoffs",
      "Draft action items and owners",
      "Compose coordination digest",
    ],
    competitive: [
      "Research competitor product updates",
      "Analyze pricing and packaging changes",
      "Synthesize feature gap analysis",
      "Identify strategic moves and signals",
      "Rate competitive threat level",
      "Write competitive briefing",
    ],
    metrics: [
      "Define success metrics framework",
      "Analyze pre-launch baseline",
      "Measure post-launch impact",
      "Identify leading vs lagging indicators",
      "Compare against goals and benchmarks",
      "Write executive summary report",
    ],
  };

  return plans[workflowId] || ["Analyzing", "Processing", "Generating output"];
}

function buildStepPrompt(
  workflowId: string,
  stepIndex: number,
  stepName: string,
  config: AutomationConfig,
  completedSteps: WorkflowStepResult[]
): string {
  const previousContext = completedSteps.length > 0
    ? `\nPrevious steps completed:\n${completedSteps.map((s) => `- ${s.name}: ${s.output?.slice(0, 200)}...`).join("\n")}`
    : "";

  return `Execute step ${stepIndex + 1}: "${stepName}"

User configuration:
${JSON.stringify(config, null, 2)}
${previousContext}

Complete this step thoroughly. Return JSON with thinking and output fields.`;
}
