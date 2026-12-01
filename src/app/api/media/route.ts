import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_media").select("id,title,section,public_url,sort_order").eq("published", true).order("sort_order", { ascending: true }).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ media: [], error: "media_unavailable" }, { status: 503, headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
  return NextResponse.json({ media: data || [] }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
}
