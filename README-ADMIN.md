# Painel administrativo — Diego Santos

## Serviços gratuitos usados
- Supabase Auth: login por e-mail e senha.
- Supabase Postgres: catálogo das imagens.
- Supabase Storage: arquivos de imagem.
- Vercel Hobby ou hospedagem Next.js compatível: aplicação web.

Os limites do plano gratuito podem mudar. No momento, o Supabase Free inclui 1 GB de armazenamento de arquivos, limites de tráfego e pode pausar projetos inativos. Consulte https://supabase.com/pricing.

## Configuração inicial

1. Crie um projeto em https://supabase.com/dashboard.
2. No SQL Editor, execute todo o conteúdo de supabase/schema.sql.
3. Em Authentication > Settings, desative os novos cadastros (Disable signups). O painel não tem rota de cadastro; mantenha a criação de usuários restrita ao Dashboard.
4. Em Authentication > Users, crie manualmente seu usuário administrador com seu e-mail e uma senha forte.
4. Depois de criar o usuário, volte ao SQL Editor e execute o comando abaixo, substituindo pelo e-mail exato usado no cadastro:
   UPDATE auth.users
   SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   WHERE lower(email) = lower('SEU_EMAIL_AQUI');
   Confira se exatamente uma linha foi atualizada. Esse campo é protegido pelo Supabase e não pode ser alterado pelo próprio usuário. A função é validada no middleware e nas políticas RLS do banco e do Storage.
5. Encerre qualquer sessão que tenha aberto antes da alteração e entre novamente para receber o novo token administrativo.
5. Copie a Project URL e a chave publishable/anon do projeto.
6. Na hospedagem, configure:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
7. Faça novo deploy.
8. Acesse /admin/login.

## Segurança
- Sem rota de cadastro público.
- Sessão Auth em cookies SSR com atualização via middleware Next.js 15.
- Verificação da função administrativa no servidor e no middleware.
- RLS habilitado na tabela; somente JWT com app_metadata.role=admin pode alterar registros.
- Políticas do Storage impedem upload, substituição e exclusão por usuários comuns.
- Bucket público apenas para leitura das imagens. Não armazene documentos pessoais ou arquivos privados nesse bucket.
- Upload limita formato a JPG/PNG/WEBP e 8 MB por arquivo.
- A chave service_role nunca é necessária no frontend e não deve ser adicionada a variáveis NEXT_PUBLIC_.

## Operação
Entre em /admin, escolha o destino da imagem, selecione um arquivo e publique. Para retirar do site sem apagar, use o botão de ocultar. Para apagar permanentemente, use excluir.

## Limites e observações
O administrador precisa ser provisionado manualmente no Supabase. O commit do código não cria um projeto Supabase, não gera credenciais e não configura a conta por você. O cartão público só passa a mostrar imagens da biblioteca depois que o SQL e as variáveis forem configurados. Projetos gratuitos podem pausar após inatividade e têm cotas de armazenamento/tráfego; mantenha cópias locais das fotos originais.
