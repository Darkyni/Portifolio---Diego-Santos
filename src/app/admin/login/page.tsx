import { signIn } from "./actions";
import Link from "next/link";
export const metadata = { title: "Acesso administrativo | Diego Santos" };
export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string; setup?: string }> }) {
  const params = await searchParams;
  return <main className="admin-shell"><section className="admin-login">
    <Link href="/" className="admin-back">← Voltar ao cartão público</Link>
    <div className="admin-brand"><span>DS</span><div>DIEGO SANTOS<small>PAINEL ADMINISTRATIVO</small></div></div>
    <p className="admin-kicker">ÁREA RESTRITA</p><h1>Acesse seu painel.</h1>
    <p className="admin-muted">Entre com a conta administrativa autorizada. Não existe cadastro público.</p>
    {params.setup && <div className="admin-alert">O painel ainda precisa ser conectado ao projeto Supabase nas configurações de hospedagem.</div>}
    {params.error && <div className="admin-alert">Não foi possível autenticar. Confira os dados e se sua conta recebeu a função administrativa.</div>}
    <form action={signIn} className="admin-form">
      <label htmlFor="email">E-mail</label><input id="email" name="email" type="email" autoComplete="username" required maxLength={254}/>
      <label htmlFor="password">Senha</label><input id="password" name="password" type="password" autoComplete="current-password" required maxLength={256}/>
      <button type="submit">Entrar no painel →</button>
    </form>
    <p className="admin-security">Acesso protegido por autenticação e permissões no banco de dados.</p>
  </section></main>;
}
