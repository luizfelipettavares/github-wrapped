# GitHub Wrapped

Retrospectiva da atividade pública de um usuário do GitHub, em telas no estilo *stories*. Cada Wrapped gerado é salvo no banco e ganha um link público para compartilhar.

Atividade prática de Programação para Internet II (IFPI, ADS, 2026.2, Prof. Rogério Silva). O enunciado está em [`docs/atividade-github-wrapped.md`](docs/atividade-github-wrapped.md) e o plano de desenvolvimento em [`PLANO.md`](PLANO.md).

- **App publicado:** _cole aqui a URL da Vercel_
- **Vídeo:** _cole aqui o link do YouTube_

## Stack

| Camada | Tecnologia |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Cache Components) + TypeScript |
| Banco de dados | Supabase (Postgres), acessado só no servidor com `@supabase/supabase-js` |
| Dados externos | API REST do GitHub |
| Estilo | Tailwind CSS 4 |
| Hospedagem | Vercel (plano Hobby) |

## Como rodar localmente

Pré-requisitos: Node.js 20.9 ou mais novo e um projeto no Supabase (plano gratuito).

1. Crie as tabelas: no Supabase, abra **SQL Editor**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Copie `.env.example` para `.env.local` e preencha as variáveis (tabela abaixo).
4. Rode:
   ```bash
   npm run dev
   ```
   e abra <http://localhost:3000>.

Outros comandos: `npm run build` (build de produção), `npm start` (roda o build) e `npm run lint`.

## Variáveis de ambiente

| Variável | Obrigatória | Onde conseguir |
| --- | --- | --- |
| `SUPABASE_URL` | sim | Supabase → Project Settings → API → Project URL |
| `SUPABASE_SECRET_KEY` | sim | Supabase → Project Settings → API Keys → Secret key (`sb_secret_...`) |
| `GITHUB_TOKEN` | não | GitHub → Settings → Developer settings → Personal access tokens (sem escopos). Sem token o limite é 60 requisições/hora; com token, 5.000/hora |

Nenhuma delas usa o prefixo `NEXT_PUBLIC_`: só são lidas no servidor (`lib/github.ts` e `lib/supabase.ts`, ambos com `import 'server-only'`). Na Vercel, cadastre as mesmas variáveis em **Settings → Environment Variables**.

## Requisito → arquivo(s)

| # | Recurso | Onde foi atendido |
| --- | --- | --- |
| 1 | Sistema de Roteamento | Estáticas: `app/(site)/page.tsx` (`/`) e `app/(site)/ranking/page.tsx` (`/ranking`). Dinâmicas: `app/(site)/[usuario]/page.tsx` (`/[usuario]`) e `app/(site)/[usuario]/(stories)/[tela]/page.tsx` (`/[usuario]/[tela]`). Route groups: `app/(site)/` e `app/(site)/[usuario]/(stories)/`. Intercepting route (modal): `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx`, com a página completa em `app/(site)/[usuario]/compartilhar/page.tsx`, o slot em `app/(site)/[usuario]/layout.tsx` e `@modal/default.tsx` e `@modal/[...rota]/page.tsx` para fechar o modal |
| 2 | Sistema de Layouts | Layout raiz com `metadata` e `next/font`: `app/layout.tsx`. Layout do player que persiste entre as telas: `app/(site)/[usuario]/(stories)/layout.tsx` + `components/Player.tsx` |
| 3 | Sistema de Navegação | `<Link>`: `components/Player.tsx` (Anterior/Próxima), `app/(site)/[usuario]/page.tsx` (Começar), `components/ListaRanking.tsx`. `useRouter` para o avanço automático, o clique e as setas do teclado: `components/Player.tsx` |
| 4 | Loading e Streaming | `app/(site)/[usuario]/(stories)/[tela]/loading.tsx` (telas) e `app/(site)/[usuario]/loading.tsx` (capa). Dois `<Suspense>` independentes: `app/(site)/ranking/page.tsx` (mais vistos e mais reagidos); mais um na Home, `app/(site)/page.tsx` |
| 5 | Tratamento de Erros | `notFound()` em `app/(site)/[usuario]/page.tsx` (GitHub respondeu 404), `app/(site)/[usuario]/(stories)/[tela]/page.tsx` e `components/Compartilhar.tsx`, com `app/(site)/[usuario]/not-found.tsx`. `error.tsx` com “Tentar de novo”: `app/(site)/[usuario]/error.tsx` e `app/(site)/[usuario]/(stories)/[tela]/error.tsx` |
| 6 | Server Components | Todas as páginas e `components/Telas.tsx`, `components/ListaRanking.tsx` e `components/Compartilhar.tsx`. `'use client'` só em `components/Player.tsx`, `components/Reacoes.tsx` e `components/FormGerar.tsx` (além dos dois `error.tsx`, que o Next.js exige que sejam Client Components) |
| 7 | Busca de Dados | `lib/github.ts` (API do GitHub, token no cabeçalho `Authorization`), `lib/supabase.ts` (cliente do servidor), `lib/wrapped.ts` (leituras e escritas no banco), `lib/metrics.ts` (cálculo das métricas) |
| 8 | Sistema de Cache | `'use cache'` + `cacheLife` + `cacheTag`: `lib/github.ts` (`buscarPerfil`, `buscarRepos`, `buscarEventos`, tag `github-<usuario>`), `lib/wrapped.ts` (`buscarWrapped`, tag `wrapped-<usuario>`; `rankingMaisVistos` e `rankingMaisReagidos`, tag `ranking`) |
| 9 | Server Actions | `lib/actions.ts`: `gerarWrapped` (valida, salva e redireciona), `reagir` (valida e salva) e `atualizarWrapped` (botão Atualizar), todas chamando `updateTag`. `useActionState` com estado pendente: `components/FormGerar.tsx` e `components/Reacoes.tsx` |
| 10 | API Routes | `GET /api/wrapped/[usuario]`: `app/api/wrapped/[usuario]/route.ts`. `POST /api/wrapped/[usuario]/view`: `app/api/wrapped/[usuario]/view/route.ts` (chamado pelo player ao abrir o Wrapped) |

## Funcionalidades

| Funcionalidade | Onde |
| --- | --- |
| Home com campo, botão “Gerar Wrapped” e lista dos mais vistos | `app/(site)/page.tsx`, `components/FormGerar.tsx` |
| Capa (avatar, nome, ano, “Começar”) | `app/(site)/[usuario]/page.tsx` |
| Telas: `numeros`, `linguagens`, `destaque`, `ritmo`, `resumo` | `components/Telas.tsx` |
| Player (barra de progresso, avanço a cada 7 s, clique e setas) | `components/Player.tsx`; o tempo fica em `SEGUNDOS_POR_TELA`, em `lib/telas.ts` |
| Reações (fogo, palmas, uau), com contagem no resumo | `components/Reacoes.tsx`, `lib/actions.ts` |
| Atualizar (busca de novo no GitHub, regrava e atualiza o cache) | botão na capa, `atualizarWrapped` em `lib/actions.ts` |
| Ranking (mais vistos e mais reagidos) | `app/(site)/ranking/page.tsx` |

As métricas são calculadas uma vez, ao gerar ou atualizar, e guardadas no campo `data` (jsonb) da tabela `wrapped`. As telas só leem do banco.

## Mudanças em relação à estrutura sugerida

- **Player no route group `(stories)` em vez de `[tela]/layout.tsx`.** Um layout dentro de `[tela]` pertence ao segmento que muda a cada tela e é remontado quando `[tela]` muda (documentação do Next 16, `template.md`). No layout de `app/(site)/[usuario]/(stories)/`, ele fica acima de `[tela]` e não remonta, então a barra de progresso continua a mesma entre as telas.
- **`@modal/[...rota]/page.tsx`.** Devolve `null` para o modal fechar quando a navegação sai de `/compartilhar` para outra tela do mesmo usuário.
- **`error.tsx` e `loading.tsx` também na capa** (`app/(site)/[usuario]/`), porque a capa consulta o GitHub quando o usuário ainda não tem Wrapped salvo.
- **`lib/wrapped.ts` e `lib/telas.ts`** foram acrescentados: o primeiro concentra as consultas ao banco e o segundo, a lista de telas e as validações.
- **View `wrapped_reacoes`** no `supabase/schema.sql`, para o ranking de mais reagidos.
- **Ritmo no horário de Brasília.** A API devolve os horários em UTC; o app converte para `America/Sao_Paulo` e avisa isso na tela.

## Deploy na Vercel

1. Suba o repositório para o GitHub (público).
2. Na Vercel: **Add New → Project**, importe o repositório (o preset Next.js é detectado sozinho).
3. Em **Environment Variables**, cadastre `SUPABASE_URL`, `SUPABASE_SECRET_KEY` e `GITHUB_TOKEN`.
4. **Deploy.** O build já consulta o banco (Home e Ranking são pré-renderizadas), então as tabelas precisam existir antes.
