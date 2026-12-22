# Design — Apropriação WA-AKG → SuperCRM

**Data:** 2026-12-22
**Estado:** aguarda aprovação do utilizador

## Intenção e porquê

Apropriação completa do gateway WhatsApp WA-AKG para o produto próprio da Milvendas — **SuperCRM**:
interface em português por padrão com possibilidade de inglês, identidade de marca SuperCRM e cores
Milvendas, com suporte a light/dark mode. O objectivo é uma aplicação que pareça e fale como produto
Milvendas, não como fork de um projecto open-source.

## Objectivos

1. **i18n total** PT (default) / EN, com switcher visível e persistência.
2. **Rename para SuperCRM** em todo o output visível ao utilizador.
3. **Cores Milvendas** (paleta oficial `MilVendasSite`) aplicadas aos tokens de tema, em light e dark.

## Não-objectivos (anti-goals)

- Não traduzir: documentação de API Swagger, logs de servidor, comentários de código, payloads de
  webhook (contrato externo).
- Não mudar tipografia (Geist mantém-se; DM Sans é opcional futura).
- Não renomear: nomes de tabelas/BD (`wa_akg`), variáveis de ambiente, IDs de sessão, paths internos,
  `REPO_NAME` do verificador de updates (mantém funcionalidade original; pode ser desligado depois).
- Não alterar funcionalidade além dos casos explicitamente aprovados abaixo (heartbeat, bot em PT).

## Restrições

- Next.js 16 App Router com servidor custom (`src/server/index.ts`), Tailwind v4, tokens shadcn em `src/app/globals.css` (`:root` + `.dark`).
- Modo escuro actualmente dormente: existe bloco `.dark` no CSS mas não há toggle nem ThemeProvider.
- Disco da máquina a 98% — evitar dependências pesadas.
- Verificação obrigatória no navegador (agent-browser) no fim.

## Abordagens consideradas

### A1 — i18n

| Abordagem | Prós | Contras |
|---|---|---|
| **`next-intl` (escolhida)** | Padrão da comunidade Next.js, tipado, cookie + middleware de detecção, lazy-load por rota | Migração mecânica de ~todos os ficheiros UI para `t()` |
| Contexto React próprio | Sem dependência | Reinventa `next-intl`: sem tipagem, sem detecção, mais código nosso |
| Só zonas principais | Metade do trabalho | Interface mista PT/EN — inaceitável para produto próprio |

**Decisão: `next-intl`, âmbito total.** Âmbito total confirmado pelo utilizador; biblioteca é chamada
nossa (recomendação aceite tacitamente na resposta ao âmbito).

### A2 — Light/Dark mode

| Abordagem | Prós | Contras |
|---|---|---|
| **`next-themes` (escolhida)** | Padrão shadcn, resolve FOUC com SSR/cookie, ~1 dependência pequena | +1 dependência |
| Provider manual | Sem dependência | ~50 linhas de lógica de FOUC/cookie/localStorage para manter |

**Decisão: `next-themes`**, toggle no header ao lado do switcher de idioma. Default: **dark**
(paleta oficial da Milvendas é escura).

### A3 — Cores

| Abordagem | Prós | Contras |
|---|---|---|
| **Remapear tokens shadcn (escolhido)** | Componentes usam tokens semânticos (`bg-primary`, `text-muted-foreground`…); trocar os valores muda a app toda | Estilos hardcoded pontuais no landing page precisam de correção manual |
| Reescrever componentes | — | Centenas de alterações, frágil |

**Decisão: remapear `:root` e `.dark` em `globals.css` + corrigir hardcoded no landing (`src/app/page.tsx`, `layout.tsx`).**

## Decisões de detalhe

### Paleta Milvendas (oficial — `MilVendasSite`)

**Dark (default):**

| Token | Valor |
|---|---|
| `--background` | `#0a0a0b` |
| `--card` / `--popover` | `#111114` (hover `#1a1a1d`) |
| `--primary` (accent) | `#f5a623` — foreground escuro `#1a1200` |
| `--secondary` / `--muted` | `#16161b` |
| `--border` / `--input` | `#ffffff14` |
| `--foreground` | `#ffffff` |
| `--muted-foreground` | `#ffffff80` |
| `--ring` | `#f5a623` |

**Light (derivado, mesma marca):** fundo `#ffffff`, card `#ffffff`, primary `#f5a623` (foreground
escuro), foreground `#0f0f12`, muted-foreground `#555555`, border `#e5e5e5`. `--destructive`
mantém-se vermelho actual.

Mapear também: `--sidebar-*`, `--chart-1..5` (âmbar como série principal + neutros), `--accent`
(hover) âmbar claro. Corrigir gradientes/glass hardcoded do landing e `layout.tsx` para usar tokens.

### Decisões do utilizador (ronda builder-check)

1. **Heartbeat: remover.** Apagar o `setInterval` + POST em `src/server/index.ts` que envia
   `appUrl`/`appName`/info de sistema para `https://api-wa-akg.aikeigroup.net/api/ping` (contradiz a
   afirmação "No Centralized Telemetry" da página de privacidade).
2. **Erros das server actions:** entram no i18n (aparecem em toasts da UI).
   **Bot WhatsApp:** mensagens hardcoded passam a português por omissão (sem plumbing de locale).
3. **/terms e /privacy:** reescrever para SuperCRM/Milvendas com conteúdo próprio (inclui corrigir a
   afirmação de privacidade após remover o heartbeat).
4. **Logo:** favicon/ícone passa a ser monograma "S" em âmbar `#f5a623`, gerado em `src/app/icon.tsx`
   (sem ficheiro externo); glifo do landing actualiza para "S".
5. **Timezone default:** `Asia/Jakarta` → `Africa/Luanda` (schema + fallbacks em `src/app/api/scheduler/**`).
6. **Rename multi-camada (chamada do builder):** `APP_NAME` no `.env` **não** alimenta a UI — o nome
   visível vem de `prisma.systemConfig.appName` com fallbacks hardcoded. O plano muda: `.env`,
   `@default("WA-AKG")` no schema, fallbacks de código (~10 ficheiros), defaults da página Settings e
   cria/actualiza a linha `SystemConfig` na BD local (`appName = 'SuperCRM'`, `timezone = 'Africa/Luanda'`).
   Se existir instância de produção noutro sítio, essa linha terá de ser actualizada manualmente.

### Rename SuperCRM

- `.env`: `APP_NAME="SuperCRM"` (já suportado pelo código).
- Substituir "WA-AKG" hardcoded **visível**: `src/app/page.tsx` (títulos, header, footer, ©),
  `src/app/layout.tsx` (metadata), `src/app/swagger/page.tsx`, `mobile-nav.tsx` (default),
  `src/lib/swagger.ts` (título/descrição), `command-handler.ts`/`chat.service.ts` (defaults de
  sticker pack `WA-AKG Bot` → `SuperCRM Bot`), `webhook.ts` (User-Agent → `SuperCRM-Webhook/1.0`).
- Remover/linkar para Milvendas os links GitHub do upstream no landing/footer (chamada nossa:
  remover o link externo ao repo original).
- Manter: `REPO_NAME`, comentários, logs internos, nomes de pacote de BD.

### i18n (next-intl)

- `middleware.ts` (raiz, já existe ficheiro `middleware.ts` — verificar conteúdo): detecção
  `cookie NEXT_LOCALE` → default **`pt`**; aceitar `pt` e `en`.
- `src/i18n/` ou `messages/pt.json` + `messages/en.json` — dicionários por secção
  (`common`, `nav`, `auth`, `landing`, `dashboard`, `chat`, `settings`, `errors`…).
- Provider `NextIntlClientProvider` no layout; `getTranslations`/`useTranslations` em todos os
  componentes UI.
- **Switcher PT | EN** no header (junto ao toggle de tema), persistido em cookie, muda idioma sem
  reload de página inteira (router.refresh()).
- Estratégia de migração por secção: layout/nav → landing → auth → dashboard → chat → settings →
  restantes. Chave em falta → fallback para `pt` (nunca string vazia).
- Swagger e docs ficam em inglês (artefactos de developer — decisão nossa).

### Tema (next-themes)

- `NextThemesProvider` em `src/components/providers.tsx` (já existe), `attribute="class"`,
  `defaultTheme="dark"`, `enableSystem=false`.
- Toggle (Sol/Lua) no header.
- Verificar que `.dark` em `globals.css` é aplicado pela classe (já usa `@custom-variant dark`).

## O que fica para o builder (plano)

1. Instalar `next-intl` + `next-themes`; configurar middleware, provider e dicionários iniciais.
2. Remover o heartbeat em `src/server/index.ts` (decisão do utilizador).
3. Remapear tokens de cor em `globals.css` (dark + light) e corrigir hardcoded no landing/layout.
4. Favicon/landing: monograma "S" âmbar em `icon.tsx` + glifo do header/landing.
5. Toggle de tema + switcher de idioma no header.
6. Rename SuperCRM em todas as camadas (`.env`, schema, fallbacks, Settings, BD local) + timezone `Africa/Luanda`.
7. Reescrever /terms e /privacy para SuperCRM/Milvendas (PT; corrigir afirmação de privacidade).
8. Migração de strings secção a secção (UI + erros de server actions), bot WhatsApp em PT por omissão,
   com verificação no navegador a cada secção.
9. Verificação final: PT default, troca EN, tema dark/light, sem erros de consola/a11y crítica.

## Riscos

- **Volume:** ~84 ficheiros `.tsx` — a migração de strings é o maior bloco; fazer por secção com
  verificação intermédia para não acumular erros.
- `next-intl` vs Next 16: confirmar compatibilidade na instalação (última versão suporta App Router).
- Landing tem cores/gradientes hardcoded — escapam ao remapeamento de tokens se não forem corrigidos.
- Disco a 98%: `npm install` de 2 dependências pequenas é aceitável; limpar se preciso.
