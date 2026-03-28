import { getAnthropicClient } from "./client";
import { WorkflowDefinition, SetupStep, FormField } from "../workflows/types";

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  formStep?: SetupStep;
  thinking?: string;
  fieldValue?: string | string[];
}

export interface SetupTurn {
  thinking: string;
  message: string;
  formStep: SetupStep | null;
  isComplete: boolean;
  summary?: string;
}

function buildSystemPrompt(workflow: WorkflowDefinition): string {
  return `You are a friendly, expert PM assistant helping a Product Manager set up a workflow automation called "${workflow.name}".

Your job is to guide them through a conversational setup process. For each turn, you will:
1. Acknowledge their previous answer warmly and briefly (1 sentence max)
2. Provide any relevant insight or recommendation based on their answer
3. Ask the next question naturally

The workflow you're setting up: ${workflow.description}
${workflow.longDescription}

IMPORTANT: You must respond ONLY with valid JSON in this exact format:
{
  "thinking": "<your internal reasoning about what the user said and what to ask next — 1-2 sentences>",
  "message": "<your friendly message to the user — acknowledge + transition to next question>",
  "formStep": {
    "id": "<step id>",
    "title": "<step title>",
    "formField": {
      "type": "<field type>",
      "question": "<the question>",
      "field": "<field name>",
      "options": ["option1", "option2"],
      "hint": "<optional hint>",
      "placeholder": "<optional placeholder>"
    }
  },
  "isComplete": false,
  "summary": null
}

When ALL steps are complete, set isComplete to true, set formStep to null, and provide a summary string that confirms what automation will be built.

Keep your messages conversational and specific to what the user told you. Never be generic.`;
}

export async function conductSetupTurn(
  workflow: WorkflowDefinition,
  conversationHistory: ConversationMessage[],
  currentStepIndex: number,
  userAnswer?: string
): Promise<SetupTurn> {
  const client = getAnthropicClient();
  const steps = workflow.setupSteps;

  // Build the messages array for Claude
  const messages: Array<{ role: "user" | "assistant"; content: string }> = [];

  if (conversationHistory.length === 0) {
    // First turn — start the conversation
    messages.push({
      role: "user",
      content: `Please start the setup for "${workflow.name}". This is the first step. Here are all the setup steps I need to walk through:\n\n${JSON.stringify(steps, null, 2)}\n\nStart with step index 0. Be welcoming and explain briefly what we're setting up.`,
    });
  } else {
    // Reconstruct conversation history for Claude
    for (const msg of conversationHistory) {
      if (msg.role === "user" && msg.fieldValue !== undefined) {
        messages.push({
          role: "user",
          content: `User answered "${msg.formStep?.formField.field}": ${JSON.stringify(msg.fieldValue)}`,
        });
      } else if (msg.role === "assistant") {
        messages.push({
          role: "assistant",
          content: msg.content,
        });
      }
    }

    // Add the current user answer
    if (userAnswer !== undefined) {
      const currentStep = steps[currentStepIndex - 1];
      messages.push({
        role: "user",
        content: `User answered "${currentStep?.formField.field}": ${userAnswer}. Now move to step index ${currentStepIndex}${currentStepIndex >= steps.length ? " — this was the last step, so set isComplete to true and provide a summary." : "."}`,
      });
    }
  }

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: buildSystemPrompt(workflow),
    messages,
  });

  const rawText =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Parse the JSON response
  let parsed: SetupTurn;
  try {
    // Extract JSON from the response (in case there's extra text)
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");
    const obj = JSON.parse(jsonMatch[0]);
    parsed = {
      thinking: obj.thinking || "",
      message: obj.message || "",
      formStep: obj.formStep || null,
      isComplete: obj.isComplete || false,
      summary: obj.summary || undefined,
    };
  } catch {
    // Fallback: serve the next step directly
    const nextStep = steps[currentStepIndex];
    parsed = {
      thinking:
        "Moving to the next setup question based on the workflow definition.",
      message: userAnswer
        ? `Got it! Let's continue.`
        : `Let's set up your ${workflow.name} workflow. I'll ask you a few questions.`,
      formStep: nextStep || null,
      isComplete: !nextStep,
      summary: !nextStep
        ? `Your ${workflow.name} automation is ready to launch.`
        : undefined,
    };
  }

  return parsed;
}
