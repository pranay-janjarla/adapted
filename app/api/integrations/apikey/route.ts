import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { provider, apiKey } = await request.json();
  if (!provider || !apiKey) {
    return NextResponse.json(
      { error: "provider and apiKey are required" },
      { status: 400 }
    );
  }

  const supabase = createServerClient();

  // Upsert integration record
  const { data, error } = await supabase
    .from("integrations")
    .upsert(
      {
        clerk_user_id: userId,
        provider,
        api_key: apiKey, // In production: encrypt this
        updated_at: new Date().toISOString(),
      },
      { onConflict: "clerk_user_id,provider" }
    )
    .select("id, provider, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 200 });
}

export async function DELETE(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { provider } = await request.json();
  if (!provider) {
    return NextResponse.json({ error: "provider is required" }, { status: 400 });
  }

  const supabase = createServerClient();
  const { error } = await supabase
    .from("integrations")
    .delete()
    .eq("clerk_user_id", userId)
    .eq("provider", provider);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
