import { createClient } from "@/lib/supabase/server";
import HomeClient from "./home-client";

type SiteMedia = { id: string; title: string; section: string; public_url: string };

export default async function HomePage() {
  let media: SiteMedia[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_media")
      .select("id,title,section,public_url")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    media = (data || []) as SiteMedia[];
  } catch {
    // O cartão continua disponível mesmo se o serviço de mídia estiver indisponível.
  }
  return <HomeClient initialMedia={media} />;
}
