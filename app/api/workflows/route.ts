import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { WORKFLOWS } from "@/lib/workflows/registry";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(WORKFLOWS);
}
