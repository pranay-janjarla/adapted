import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServerClient } from "@/lib/supabase/server";
import { getWorkflow } from "@/lib/workflows/registry";
import { conductSetupTurn, ConversationMessage } from "@/lib/ai/setup-conductor";

interface ChatRequestBody {
  conversationId?: string;
  currentStep: number;
  answer?: string;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ workflowId: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workflowId } = await params;
  const workflow = getWorkflow(workflowId);
  if (!workflow) {
    return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
  }

  const body: ChatRequestBody = await request.json();
  const { conversationId, currentStep, answer } = body;

  const supabase = createServerClient();

  // Load or create conversation record
  let conversationRecord;
  if (conversationId) {
    const { data } = await supabase
      .from("setup_conversations")
      .select("*")
      .eq("id", conversationId)
      .eq("clerk_user_id", userId)
      .single();
    conversationRecord = data;
  }

  if (!conversationRecord) {
    const { data } = await supabase
      .from("setup_conversations")
      .insert({
        clerk_user_id: userId,
        workflow_id: workflowId,
        messages: [],
        current_step: 0,
      })
      .select()
      .single();
    conversationRecord = data;
  }

  const messages: ConversationMessage[] = conversationRecord?.messages || [];

  // Run the setup turn
  const turn = await conductSetupTurn(
    workflow,
    messages,
    currentStep,
    answer
  );

  // Persist updated conversation
  const updatedMessages: ConversationMessage[] = [
    ...messages,
    {
      role: "assistant",
      content: turn.message,
      thinking: turn.thinking,
      formStep: turn.formStep || undefined,
    },
    ...(answer
      ? [
          {
            role: "user" as const,
            content: answer,
            fieldValue: answer,
          },
        ]
      : []),
  ];

  if (conversationRecord?.id) {
    await supabase
      .from("setup_conversations")
      .update({
        messages: updatedMessages,
        current_step: currentStep + 1,
        is_complete: turn.isComplete,
        updated_at: new Date().toISOString(),
      })
      .eq("id", conversationRecord.id);
  }

  return NextResponse.json({
    conversationId: conversationRecord?.id,
    thinking: turn.thinking,
    message: turn.message,
    formStep: turn.formStep,
    isComplete: turn.isComplete,
    summary: turn.summary,
  });
}
