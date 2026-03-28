import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServerClient } from "@/lib/supabase/server";
import { runWorkflow } from "@/lib/ai/workflow-runner";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const supabase = createServerClient();

  // Fetch the automation
  const { data: automation, error } = await supabase
    .from("automations")
    .select("*")
    .eq("id", id)
    .eq("clerk_user_id", userId)
    .single();

  if (error || !automation) {
    return NextResponse.json({ error: "Automation not found" }, { status: 404 });
  }

  if (automation.status === "running") {
    return NextResponse.json({ error: "Already running" }, { status: 409 });
  }

  // Run the workflow asynchronously (fire-and-forget)
  // In production, this should be a background job/queue
  runWorkflow(id, automation.workflow_id, automation.config).catch((err) => {
    console.error(`Workflow run failed for automation ${id}:`, err);
  });

  return NextResponse.json({ id, status: "running" });
}
