# AGENTS.md — tieij-cash

## O que é

`tieij-cash` é um aplicativo de finanças pessoais leve, focado em despesas, receitas e orçamentos organizados por **quinzena**. Não há backend próprio: o Google Sheets é a fonte de dados, acessada por um Web App do Apps Script que atua como proxy server-side.

O nome vem de **"th-cash"**, pronunciado em português como **"tieij-cash"**. Essa explicação deve aparecer na introdução do produto e na tela de entrada.

## Leia antes de implementar

Antes de qualquer mudança, leia, nesta ordem:

1. `docs/PRODUCT_SPEC_AND_BACKLOG.md`
2. `docs/DATA_MODEL.md`
3. `docs/APPS_SCRIPT_API.md`
4. `docs/ARCHITECTURE.md`
5. `docs/GOOGLE_SHEETS_SETUP.md`
6. `docs/MOCK_MODE.md`

Se uma decisão não estiver coberta nestes documentos, tome-a como engenheiro sênior e registre-a aqui ou em `docs/`.

## Stack

- TypeScript strict, React 19, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`).
- PWA com `vite-plugin-pwa` (`generateSW`).
- Zod para contratos, react-hook-form + `@hookform/resolvers` para formulários.
- TanStack Query para leitura/escrita e `@tanstack/react-query-persist-client` para persistência de leitura.
- react-router-dom, lucide-react, date-fns, Vitest.
- npm. Node 24 / npm 11.

## Comandos

```bash
npm install
npm run dev        # servidor local
npm run typecheck  # TypeScript strict
npm test           # Vitest
npm run build      # typecheck + bundle de produção
npm run preview    # serve o build
```

## Arquitetura

```
apps-script/Code.gs   Web App (setup, doGet, doPost)
src/app/              router, providers
src/lib/              schemas, auth (hash), sheets client, hooks, storage, utils
src/features/         auth, dashboard, lancamentos, orcamentos, categorias, ajustes, perfil
src/components/       layout, navegação e UI comum
src/types/            tipos compartilhados
docs/                 especificações e guias
```

## Regras sênior

- **Uma tarefa por vez.** Não misture refatorações com correções ou novas funcionalidades.
- **Pergunte antes de mexer em segurança, autenticação, dados ou UX.** Mesmo com autonomia para decisões técnicas, alterações que mudem o contrato do token, o esquema da planilha, a política de sessão ou fluxos do usuário exigem confirmação prévia.
- Leia os documentos acima antes de implementar.
- Use `import type`, funções puras e nomes em português para domínio, inglês para APIs/bibliotecas.
- Versão do app: `VERSAO_APP` em `src/lib/versao.ts` e `version` em `package.json` devem andar juntos. A versão inicial foi `0.1.0`; Sair/versão em Ajustes elevou para `0.2.0`; o estado vazio do formulário e a variante sem categorias elevaram para `0.3.0`; a correção de cache/refetch após salvar elevou para `0.3.1`; remover a status bar falsa do código elevou para `0.3.2`; seleção/filtro por quinzena no Planejar elevou para `0.4.0`. Incremente a cada mudança: patch para correção, minor para funcionalidade, major para quebra contratual. O rótulo `tieij.cash · vX.Y.Z` aparece no rodapé de Ajustes.
- Os documentos técnicos (`APPS_SCRIPT_API.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `GOOGLE_SHEETS_SETUP.md`, `INTEGRACAO_GOOGLE_SHEETS.md`, `MOCK_MODE.md`) são locais e não versionados; `docs/PRODUCT_SPEC_AND_BACKLOG.md` é versionado.
- **Nunca** coloque token, segredo ou credencial real em `.env`, no código-fonte ou no bundle. A senha do seed é `demo123` (apenas demonstração); nunca a reutilize em produção.
- A aba `Usuarios` tem `id`, `nome`, `email`, `senhaSalt` e `senhaHash`. Seu `id` é o `usuarioId`: `Categorias`, `Lancamentos`, `Orcamentos` e `Config` têm uma coluna `usuarioId` do tipo texto (string), preenchida com `usr_taylor` no seed. Isso prepara multi-usuário no futuro, mas o app continua de usuário único: não há cadastro, troca de conta nem isolamento real por usuário; o JWT autoriza as chamadas. O `bootstrap`/`list` aceitam `usuarioId` opcional como filtro no servidor. Salt e hash nunca são devolvidos pela API (`autenticar`, `bootstrap`, `list`) nem gravados como senha em texto puro na planilha, no `localStorage` ou no bundle. O hash é SHA-256 de `senhaSalt + senha`; no Apps Script o salt vem da Script Property `SENHA_SALT` (gerada por `setupSpreadsheet()`), no mock de uma constante pública. SHA-256 com salt fixo não é KDF: em produção, use Argon2/bcrypt/scrypt em backend próprio.
- Variáveis de ambiente: `VITE_APPS_SCRIPT_URL` e `VITE_USE_MOCKS`, ambas não secretas. O segredo nunca é env var: `JWT_SECRET` fica em Script Properties do Apps Script.
- `VITE_USE_MOCKS=true` ativa o modo demonstração: interface completa com `localStorage`, sem JWT e sem rede. Ver `docs/MOCK_MODE.md`; a chave é `tieij-cash:mocks` e a função de reset é `resetarMocks()`.
- **Não há token manual.** O login envia `email`/`senha`; `autenticar` valida o hash e devolve `{ valido: true, token }` com JWT HS256 assinado por `JWT_SECRET`, expirando em **24 h**. Sem sucesso, devolve somente `{ valido: false }`. O JWT fica **somente no localStorage** (`tieij-cash:token`), é salvo antes da navegação e enviado **somente no campo `authorization` do corpo** nas demais actions, no formato `Bearer <jwt>`. Nenhum header customizado é usado: um header `Authorization` dispara preflight `OPTIONS`, que o Apps Script não responde com CORS. `JWT_SECRET` nunca é devolvido pela API.
- Login: a tela coleta `email` e `senha`, chama a action `autenticar` e cria a sessão (`tieij-cash:sessao`) **somente** depois de salvar o JWT. Troque a senha real com `alterarSenha('novaSenha')` no editor do Apps Script. O seed padrão é `taylor@email.com` / `demo123`; em planilha já existente, rode `redefinirSeed()` uma vez para normalizar e-mail, nome e hash (o `setupSpreadsheet()` não sobrescreve hash preenchido). Sem JWT, o cliente não faz POST e devolve `NAO_AUTORIZADO` / "Faça login novamente.".
- Cache de leitura separado por modo: `tieij-cash:query-cache:mock` e `tieij-cash:query-cache:real`. `prepararModo()` grava `tieij-cash:modo` e, se o modo mudou, limpa caches, JWT, sessão e mocks na inicialização. `limparSessao()` remove token, sessão e caches. Ao trocar `VITE_USE_MOCKS`, reinicie o servidor, rode `npm run build` e limpe a chave legada `tieij-cash:query-cache` uma vez.
- Risco: JWT em `localStorage` é vulnerável a XSS. Para produção real, troque por cookie `HttpOnly`/`Secure` e backend próprio.
- Não use Supabase, Firebase ou outro backend.
- Não use emojis. Não adicione comentários desnecessários.
- Não commite sem solicitação explícita.

## Regras de domínio

- **Dinheiro sempre em centavos** (`number` inteiro). Converta para reais apenas na exibição.
- **Quinzena** é `1` (dias 01–15) ou `2` (dia 16 até o fim do mês).
- **Datas** são strings ISO `yyyy-MM-dd`. Colunas de data na planilha são texto (`@`) para evitar parsing/localização.
- Categorias e orçamentos são opcionais em lançamentos.
- O valor de um orçamento é um limite em centavos; o gasto é a soma dos lançamentos de despesa vinculados ao `orcamentoId`.

## Offline e persistência

- O service worker faz cache dos arquivos do app e de leituras; mutations não são enfileiradas.
- Somente queries de leitura são persistidas (chaves começam com `tieij-cash` / `read`), em `tieij-cash:query-cache:<modo>`.
- Sem conexão, o app mostra aviso e desativa escrita. Não há "escrita offline".
- No modo mock (`VITE_USE_MOCKS=true`) não há avisos de autenticação/offline e a escrita funciona localmente. No modo real, sem JWT aparece "Entre novamente para continuar" (`Avisos.tsx`), com link para `/login` que encerra a sessão local; um `NAO_AUTORIZADO` do servidor descarta o JWT.

## Design

- Fidelidade ao design Pencil (`tiej-cash.pen`): fundo `#F5F4F7`, superfície `#FFFFFF`, tinta `#17131E`, muted `#6E6879`, faint `#9B95A6`, borda `#ECE8F1`. Destaque `#059669`, escuro `#047857`, suave `#D1FAE5`. Gradiente principal `135deg #059669 → #047857`. Sem roxo.
- Fontes: `Plus Jakarta Sans` para títulos (`font-display`) e `Inter` para texto (`font-sans`).
- A status bar de 46px existe **apenas no Pencil** como mock visual (`9:41` + ícones); o app não renderiza status bar falsa — a barra do dispositivo/navegador é nativa.
- Barras inferiores de 88px (176px em Planejar, com CTA fixo "Novo orçamento"); tab bar 350×56 radius 28 com sombra, quatro abas, gap central de 60px e botão `+` de 56px elevado; aba ativa com fundo `#D1FAE5`.
- Cards radius 14–24. Conteúdo de formulário com `gap 16`, padding lateral 20 e inferior 24. Botões principais medem 54px de altura, radius 16, sombra verde, fundo `#059669` e texto PJS 15 bold branco; contêm **apenas texto**, sem ícone.
- Perfil, Aparência, Categorias, Ícones, Categoria e Escolher Ícone não têm barra inferior; o conteúdo usa `gap 16` e padding `[8,20,24,20]`. As telas de ajustes/categorias (exceto Perfil) usam status bar compacta de 12px.
- O CTA verde dessas telas tem sombra exata `#0596694D 0 8px 20px` (classe `sombra-cta-verde`), mede 350×54 e contém apenas texto.
- Exceção explícita que prevalece sobre o `.pen`: o botão do Perfil é `Salvar Perfil`, com um único espaço (o `.pen` traz "Salvar  Perfil", com espaço duplo).
- A tela de detalhe do orçamento não tem ações de "Adicionar" nem "Salvar Compra": as compras são apenas exibidas; a vinculação ocorre ao criar um lançamento com orçamento.
