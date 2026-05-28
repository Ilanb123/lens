import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const { email, source } = await req.json();

    if (!email || typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const supabase = getSupabaseClient();

    const { error } = await supabase
      .from("waitlist")
      .insert({ email: cleanEmail, source: source ?? "unknown" });

    if (error) {
      // Unique constraint violation — already on the list, treat as success
      if (error.code === "23505") {
        console.log(`[waitlist] duplicate: ${cleanEmail}`);
        return NextResponse.json({ success: true });
      }
      console.error("[waitlist] insert error:", error);
      return NextResponse.json({ error: "Failed to save. Please try again." }, { status: 500 });
    }

    console.log(`[waitlist] added: ${cleanEmail} — source: ${source ?? "unknown"}`);
    return NextResponse.json({ success: true });
  } catch (err) {
    // Supabase not configured yet — fail gracefully in dev
    if (err instanceof Error && err.message.includes("Supabase not configured")) {
      console.warn("[waitlist] Supabase not configured — skipping persistence");
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
