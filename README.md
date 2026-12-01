# Cartão Digital Imobiliário — Diego Santos

Site profissional mobile-first para apresentação do corretor, vitrine do empreendimento e captação de contatos pelo WhatsApp.

## Tecnologias
- Next.js 15 / React 19 / TypeScript
- CSS responsivo próprio
- Lucide Icons

## Executar localmente
```bash
npm install
npm run dev
```

## Personalização obrigatória antes de publicar
Edite `src/data/site.ts`:
- Informe WhatsApp no formato internacional, somente números (ex.: 5581999999999).
- Informe URLs completas do Instagram e Facebook.
- Revise preço, parcelas e condições do empreendimento.

Substitua o endereço de exemplo em `src/app/layout.tsx` pelo domínio definitivo para gerar metadados e compartilhamento corretos.

## Fotografias reais
A página contém espaços reservados para foto profissional e fotos reais do empreendimento. Não foram usadas imagens de casas genéricas como se fossem o imóvel anunciado. Adicione os arquivos reais e atualize a página antes de divulgar.

## Publicação na Vercel
Importe este repositório na Vercel, mantenha o framework Next.js e use os comandos padrão. A cada push na branch principal, a Vercel poderá gerar uma nova implantação.

## Limitações desta primeira entrega
Os dados editáveis ficam centralizados em `src/data/site.ts`. Um painel administrativo seguro, com persistência online e autenticação, requer backend e credenciais (por exemplo, Supabase). Não foi criado um falso painel local que aparentasse salvar alterações para todos os visitantes.
