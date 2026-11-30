# Especificação do produto e backlog

## Produto

`tieij-cash` (de "th-cash", pronunciado em português) é um aplicativo de finanças pessoais para registro de despesas e receitas, planejamento de orçamentos por categoria e acompanhamento por quinzena. Os dados pertencem ao usuário e ficam no Google Sheets; o aplicativo é apenas uma interface.

## Personas e fluxos

### Persona única — "o usuário"

Una pessoa, sem cadastro, que quer anotar gastos rapidamente no celular e saber quanto ainda pode gastar até o fim da quinzena. O modelo já reserva `usuarioId` (string, ex.: `usr_taylor`, igual a `Usuarios.id`) em `Categorias`, `Lancamentos`, `Orcamentos` e `Config` para preparar multi-usuário no futuro; nesta versão há apenas o usuário único de demonstração, sem isolamento por conta.

Fluxos principais:

1. **Entrar**: abrir o app, informar e-mail e senha, tocar em "Entrar". O Apps Script valida o hash na aba `Usuarios` e devolve um JWT (24 h); a sessão local só é criada depois que o JWT é salvo e `autenticar` retorna `valido: true`. Credencial padrão, no mock e no seed real: `taylor@email.com` / `demo123` (no mock não há JWT). Em planilha já existente, rode `redefinirSeed()` no Apps Script para normalizar e-mail e hash.
2. **Configurar**: informar a URL do Web App no `.env` (deploy), definir `JWT_SECRET` em Script Properties, rodar `setupSpreadsheet()` e verificar o `bootstrap` no Início. Não há token manual. Ao trocar `VITE_USE_MOCKS`, reinicie o servidor, rode `npm run build` e limpe os dados antigos (o app já limpa caches/sessão/JWT ao detectar a troca). Ver `docs/GOOGLE_SHEETS_SETUP.md`.
3. **Registrar despesa**: `+` → Nova despesa → valor, nome, categoria, orçamento opcional, data, quinzena → "Salvar Despesa".
4. **Registrar receita**: `+` → Nova receita → "Salvar Receita".
5. **Planejar**: Planejar → "Novo orçamento" → nome, limite, categoria, ícone, quinzena → "Salvar Orçamento". Abrir o orçamento mostra as compras vinculadas; a vinculação acontece ao criar uma despesa com orçamento.
6. **Acompanhar**: Início mostra saldo do mês e últimos lançamentos; Extrato filtra por tipo e quinzena.
7. **Personalizar**: Ajustes → Aparência, Categorias, Ícones, Perfil.

## Escopo atual

- Scaffold Vite + React 19 + TypeScript strict + Tailwind 4 + PWA.
- Zod compartilhado entre formulários, cliente e respostas do servidor.
- Web App do Apps Script com `setupSpreadsheet()`, `doGet`, `doPost` e actions `autenticar`, `bootstrap`, `list`, `upsert`, `remove`, `alterarSenha`.
- Login emite JWT HS256 (24 h) assinado com `JWT_SECRET` em Script Properties; o cliente guarda o JWT apenas em localStorage e o envia como `Bearer <jwt>` no campo `authorization` do corpo, sem header customizado. Não há token manual.
- Leitura com TanStack Query persistida por modo (`tieij-cash:query-cache:mock` / `:real`); escrita somente online.
- Rotas listadas em `src/app/router.tsx`.
- Campo `usuarioId` (string) no seed, nos schemas, nos mocks, nos upserts e nas respostas de `bootstrap`/`list`; filtro opcional no Apps Script.
- Testes unitários de dinheiro, datas/quinzena, schemas e consistência do `usuarioId`.

## Backlog

### Alta prioridade

- Edição e exclusão de lançamentos a partir do extrato com confirmação e desfazer.
- Filtros por categoria e por intervalo de datas no extrato.
- Gráfico simples de gastos por categoria no Início.
- Sincronização explícita com indicador de "última atualização" e pull-to-refresh.

### Média prioridade

- Tema escuro real (tokens já preparados), com preferência salva em `Config`.
- Categorias com cor além do ícone.
- Orçamentos recorrentes por mês/quinzena.
- Exportação CSV/JSON dos lançamentos diretamente no navegador.
- Metas de poupança.

### Baixa prioridade / considerações

- Múltiplos usuários de fato: cadastro, sessão com identidade no servidor e isolamento real por `usuarioId` (a coluna e o filtro opcional já existem; o JWT identifica `sub`, mas qualquer JWT válido autoriza as actions).
- Login com PIN local para proteger o dispositivo.
- Notificações de limite de orçamento.
- Substituir o proxy do Apps Script por outro servidor com CORS completo, se o Google alterar o comportamento de redirecionamento.

## Fora de escopo

- Supabase, Firebase ou qualquer backend próprio.
- Credenciais no bundle.
- Escrita offline.
- Cadastro de usuário ou recuperação de senha.
