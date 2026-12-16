# PLANO.md — GitHub Wrapped (Next.js 16 + Supabase)

Plano de implementação feito a partir do enunciado (`docs/atividade-github-wrapped.md`), com uma etapa para cada um dos 10 recursos do Next.js. Cada etapa termina com: rodar (`npm run dev`), testar, `npm run lint`, `npm run build` e um commit.

Versão instalada: Next.js 16.5.1, React 19.3, com `cacheComponents: true` vindo do `create-next-app`. A documentação usada é a que vem no próprio pacote, em `node_modules/next/dist/docs/`, como o `AGENTS.md` orienta.

## Decisões gerais

- **Banco:** Supabase (Postgres), acessado só no servidor com `@supabase/supabase-js` e a chave secreta (`lib/supabase.ts`, com `import 'server-only'`).
- **Variáveis de ambiente:** `SUPABASE_URL`, `SUPABASE_SECRET_KEY` e `GITHUB_TOKEN`. Nenhuma tem o prefixo `NEXT_PUBLIC_`.
- **Telas da retrospectiva** (slug na URL): `numeros`, `linguagens`, `destaque`, `ritmo` e `resumo`.
- **Player:** avança sozinho a cada 7 segundos (o enunciado deixa o valor como [N]; a constante fica em `lib/telas.ts`).
- **Ritmo:** os horários dos eventos vêm em UTC; o app converte para o horário de Brasília (`America/Sao_Paulo`) e informa isso na tela, junto com o aviso de que a API só cobre os últimos 30 dias (até 300 eventos).
- **Métricas:** calculadas uma vez em `gerarWrapped` (ou no botão Atualizar) e guardadas no campo `data` (jsonb). As telas só leem do banco.

## Etapa 0 — Projeto e banco

- `npx create-next-app@latest --yes` (TypeScript, Tailwind, App Router, Cache Components).
- `supabase/schema.sql`: o script de partida do enunciado, mais a view `wrapped_reacoes` para o ranking de mais reagidos.
- `.env.example` com as três variáveis.

**Pronto quando:** o projeto roda e o schema executa sem erro no SQL Editor do Supabase.

## Etapa 1 — Busca de dados (recurso 7)

- `lib/github.ts`: `buscarPerfil`, `buscarRepos` e `buscarEventos`, com o token no cabeçalho `Authorization: Bearer`, só no servidor. 404 vira `null`; 403/429 de limite vira `ErroGitHub`.
- `lib/metrics.ts`: `calcularMetricas` (números, top 5 linguagens, repositório destaque, ritmo).
- `lib/supabase.ts`: cliente do servidor, sem cookies.
- `lib/wrapped.ts`: leitura do Wrapped, das reações e do ranking no banco.

**Pronto quando:** as funções compilam e nenhuma é importada por Client Component.

**Aprendizado:** com `import 'server-only'`, o build falha se um arquivo de `lib/` com segredo for importado por um Client Component. O token e a chave do banco ficam presos ao servidor por construção, não só por disciplina.

## Etapa 2 — Roteamento (recurso 1)

- Rotas estáticas `/` e `/ranking`; dinâmicas `/[usuario]` e `/[usuario]/[tela]`.
- Route groups: `(site)` e `(stories)`.
- Intercepting route: `[usuario]/@modal/(.)compartilhar` abre “Compartilhar” como modal; `[usuario]/compartilhar` é a página completa (acesso direto ou recarregar).
- `@modal/default.tsx` e `@modal/[...rota]/page.tsx` devolvem `null`, para o modal fechar quando a navegação sai de `compartilhar`.

**Pronto quando:** todas as URLs abrem; clicar em “Compartilhar” abre o modal e recarregar a página abre a versão completa.

**Aprendizado:** o route group organiza pastas sem mudar a URL. A intercepting route mostra outra rota “por cima” da atual na navegação pelo app, mas a mesma URL aberta direto cai na página normal.

## Etapa 3 — Layouts (recurso 2)

- `app/layout.tsx`: `metadata` (com `template` de título) e `next/font` (Geist).
- Player em `app/(site)/[usuario]/(stories)/layout.tsx`.

**Mudança em relação à estrutura sugerida:** o enunciado sugere o player em `[tela]/layout.tsx`. Pela documentação do Next 16 (`template.md`), um segmento é remontado quando o seu próprio parâmetro dinâmico muda, e o layout de `[tela]` pertence a esse segmento. Para a barra de progresso não remontar entre as telas, o player ficou um nível acima, no layout do route group `(stories)`, que não muda quando só `[tela]` muda.

**Pronto quando:** ao passar de uma tela para outra, a barra continua do mesmo componente (sem piscar nem reiniciar as outras partes).

**Aprendizado:** o layout persiste entre as páginas filhas, mas o lugar dele na árvore importa: se estiver no segmento que muda, ele é recriado.

## Etapa 4 — Server Components (recurso 6)

- Capa, telas, Home e Ranking são Server Components assíncronos que leem os dados em `lib/`.
- `'use client'` só em: `components/Player.tsx`, `components/Reacoes.tsx` e `components/FormGerar.tsx` (mais os `error.tsx`, que o Next.js exige que sejam Client Components).

**Pronto quando:** `grep -r "use client"` mostra só esses arquivos.

**Aprendizado:** por padrão tudo é Server Component; o `'use client'` marca uma fronteira, e o que fica abaixo dela vai para o navegador.

## Etapa 5 — Server Actions (recurso 9)

- `lib/actions.ts`:
  - `gerarWrapped`: valida o usuário, busca no GitHub, calcula, grava (upsert por usuário e ano), chama `updateTag` e redireciona para a capa.
  - `atualizarWrapped`: a mesma busca, ignorando o cache do GitHub, regrava e chama `updateTag`.
  - `reagir`: valida o tipo de reação, grava e chama `updateTag`.
- `FormGerar` e `Reacoes` usam `useActionState` e mostram o estado pendente.

**Pronto quando:** gerar redireciona para a capa; reagir atualiza a contagem no resumo na hora.

**Aprendizado:** a Server Action é uma função do servidor chamada por um formulário. `useActionState` entrega o retorno dela e o `isPending`, e `updateTag` faz a próxima leitura buscar o dado novo. No teste do build de produção, o erro de limite lançado dentro de uma função com `'use cache'` chegou à action como um `Error` comum, sem a mensagem original; por isso o formulário mostra uma mensagem única para falha ou limite da API.

## Etapa 6 — Cache (recurso 8)

- `'use cache'` + `cacheLife('hours')` + `cacheTag('github-' + usuario)` nas chamadas ao GitHub.
- `'use cache'` + `cacheLife('hours')` + `cacheTag('wrapped-' + usuario)` na leitura do Wrapped.
- `'use cache'` + `cacheLife('minutes')` + `cacheTag('ranking')` no ranking.

**Pronto quando:** recarregar uma tela não faz nova consulta ao banco; reagir e atualizar mostram o dado novo.

**Aprendizado:** com Cache Components nada é cacheado por padrão; quem decide é o `'use cache'`. O `cacheLife` diz por quanto tempo, e o `cacheTag` dá um nome para invalidar depois.

## Etapa 7 — Navegação (recurso 3)

- `<Link>` em “Começar”, nos botões Anterior/Próxima e no ranking.
- `useRouter` no player: avanço automático e setas ← e →.
- Clique na área do story: terço esquerdo volta, o resto avança.

**Pronto quando:** as telas avançam sozinhas, pelas setas e pelo clique.

**Aprendizado:** `<Link>` faz pré-carregamento e navegação sem recarregar a página; o `useRouter` serve para navegar por código.

## Etapa 8 — Loading e Streaming (recurso 4)

- `(stories)/[tela]/loading.tsx` (esqueleto dentro do player) e `[usuario]/loading.tsx` para a capa.
- Ranking com dois `<Suspense>` independentes (mais vistos e mais reagidos); a Home tem o seu para a lista dos mais vistos.

**Pronto quando:** cada lista aparece quando fica pronta, sem uma esperar a outra.

**Aprendizado:** `loading.tsx` é um `<Suspense>` automático em volta da página; os `<Suspense>` manuais deixam partes da mesma página chegarem em momentos diferentes.

## Etapa 9 — Tratamento de erros (recurso 5)

- `notFound()` quando o GitHub responde 404 (capa) ou quando não há Wrapped salvo (telas e compartilhar), com `[usuario]/not-found.tsx` próprio.
- `error.tsx` com “Tentar de novo” (`retry()`) na capa e nas telas, para falha da API ou limite de requisições.

**Pronto quando:** `/usuario-que-nao-existe-xyz` mostra a página própria de não encontrado; um erro de API mostra o botão de tentar de novo.

**Aprendizado:** em produção, a mensagem de erro de um Server Component não chega ao navegador (só um `digest`). Por isso a tela de erro explica as causas possíveis em vez de mostrar `error.message`.

## Etapa 10 — API Routes (recurso 10)

- `GET /api/wrapped/[usuario]`: JSON salvo, 404 se não existir.
- `POST /api/wrapped/[usuario]/view`: chama a função `increment_views` do banco; o player chama esta rota ao abrir o Wrapped.

**Pronto quando:** `curl` devolve o JSON e o contador de visualizações sobe.

**Aprendizado:** o Route Handler usa as APIs `Request`/`Response` da Web. `updateTag` não funciona ali (só em Server Actions).

## Etapa 11 — Entrega

- README com: como rodar, variáveis de ambiente e a tabela requisito → arquivo(s).
- Deploy na Vercel com as variáveis de ambiente configuradas.
- Vídeo no YouTube com a avaliação do Next.js (gravado por mim).
