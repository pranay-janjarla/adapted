"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { WorkflowDefinition, SetupStep } from "@/lib/workflows/types";
import { AIMessage } from "./AIMessage";
import { UserMessage } from "./UserMessage";
import { SetupProgress } from "./SetupProgress";
import { SetupSummary } from "./SetupSummary";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConversationEntry {
  type: "ai" | "user";
  message?: string;
  thinking?: string;
  formStep?: SetupStep | null;
  value?: string | string[];
  isSummary?: boolean;
  summary?: string;
}

interface SetupWizardProps {
  workflow: WorkflowDefinition;
}

export function SetupWizard({ workflow }: SetupWizardProps) {
  const router = useRouter();
  const [conversation, setConversation] = useState<ConversationEntry[]>([]);
  const [config, setConfig] = useState<Record<string, string | string[]>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<string>("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, []);

  const sendToAI = useCallback(
    async (answer?: string | string[]) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/setup/${workflow.id}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId,
            currentStep,
            answer: answer !== undefined ? JSON.stringify(answer) : undefined,
          }),
        });

        if (!res.ok) throw new Error("Failed to get AI response");
        const data = await res.json();

        // Save conversation ID
        if (data.conversationId && !conversationId) {
          setConversationId(data.conversationId);
        }

        setConversation((prev) => [
          ...prev,
          {
            type: "ai",
            message: data.message,
            thinking: data.thinking,
            formStep: data.formStep || null,
          },
        ]);

        if (data.isComplete) {
          setIsComplete(true);
          setCompletionSummary(data.summary || "");
        } else {
          setCurrentStep((s) => s + 1);
        }
      } catch (err) {
        setConversation((prev) => [
          ...prev,
          {
            type: "ai",
            message:
              "Sorry, I had trouble connecting. Please refresh and try again.",
          },
        ]);
      } finally {
        setLoading(false);
        scrollToBottom();
      }
    },
    [workflow.id, conversationId, currentStep, scrollToBottom]
  );

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      sendToAI();
    }
  }, [sendToAI]);

  const handleAnswer = useCallback(
    async (stepField: string, value: string | string[]) => {
      // Add user message
      setConversation((prev) => [
        ...prev,
        { type: "user", value },
      ]);

      // Update config
      setConfig((prev) => ({ ...prev, [stepField]: value }));

      scrollToBottom();
      await sendToAI(value);
    },
    [sendToAI, scrollToBottom]
  );

  const handleLaunch = async () => {
    const automationName = `${workflow.name} — ${new Date().toLocaleDateString(
      "en-US",
      { month: "short", day: "numeric" }
    )}`;

    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workflowId: workflow.id,
        name: automationName,
        config,
      }),
    });

    if (!res.ok) throw new Error("Failed to create automation");
    const { id } = await res.json();

    // Trigger run
    await fetch(`/api/automations/${id}/run`, { method: "POST" });

    router.push("/dashboard");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-white">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3 flex-1">
            <span className="text-2xl">{workflow.icon}</span>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {workflow.name}
              </h1>
              <p className="text-xs text-muted-foreground">
                {workflow.description}
              </p>
            </div>
          </div>
          <div className="w-48 shrink-0">
            <SetupProgress
              currentStep={Math.min(currentStep, workflow.setupSteps.length)}
              totalSteps={workflow.setupSteps.length}
              workflowName={workflow.name}
            />
          </div>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex-1 overflow-auto px-6 py-6 space-y-5 max-w-2xl mx-auto w-full">
        {conversation.map((entry, i) => {
          const isLatest = i === conversation.length - 1;

          if (entry.type === "ai") {
            const currentFormStep = !isComplete && isLatest ? entry.formStep : null;
            return (
              <AIMessage
                key={i}
                message={entry.message || ""}
                thinking={entry.thinking}
                formStep={currentFormStep}
                onSubmit={
                  currentFormStep && isLatest
                    ? (v) => handleAnswer(currentFormStep.formField.field, v)
                    : undefined
                }
                isLatest={isLatest}
              />
            );
          }

          return <UserMessage key={i} value={entry.value || ""} />;
        })}

        {/* Loading indicator */}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Loader2 className="w-4 h-4 text-primary animate-spin" />
            </div>
            <div className="bg-white border border-border rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Thinking</span>
                <span className="flex gap-0.5">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Summary / Launch */}
        {isComplete && !loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 shrink-0" />
            <div className="flex-1">
              <SetupSummary
                workflow={workflow}
                config={config}
                summary={completionSummary}
                onLaunch={handleLaunch}
              />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
