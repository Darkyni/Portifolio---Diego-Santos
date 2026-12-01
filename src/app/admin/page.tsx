import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./login/actions";
import AdminMediaManager from "./ui/AdminMediaManager";
export const dynamic = "force-dynamic";
export const metadata = { title: "Painel administrativo | Diego Santos" };
export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata?.role !== "admin") redirect("/admin/login");
  const { data: media } = await supabase.from("site_media").select("*").order("created_at", { ascending: false });
  return <main className="admin-dashboard">
    <header className="admin-top"><a href="/" className="admin-brand"><span>DS</span><div>DIEGO SANTOS<small>GESTÃO DO CARTÃO DIGITAL</small></div></a>
      <div className="admin-user"><span>{user.email}</span><form action={signOut}><button type="submit">Sair</button></form></div>
    </header>
    <section className="admin-content"><p className="admin-kicker">CENTRAL DE CONTEÚDO</p><h1>Seu cartão, suas imagens.</h1>
      <p className="admin-muted">Envie, organize, publique ou remova fotografias. As alterações aparecem no cartão público após salvar.</p>
      <AdminMediaManager initialMedia={media || []}/>
    </section>
  </main>;
}
