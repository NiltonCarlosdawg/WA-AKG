# SuperCRM Rebrand (i18n PT/EN + Tema + Cores) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar o fork WA-AKG no produto Milvendas "SuperCRM": UI em português por padrão (com EN), identidade SuperCRM em todas as camadas, paleta Milvendas em light/dark, e remover a telemetria para o autor original.

**Architecture:** `next-intl` (cookie `NEXT_LOCALE`, sem prefixo de locale, default `pt`) composto com o next-auth existente no `middleware.ts`; `next-themes` (`attribute="class"`, default `dark`) no `Providers` existente; cores remapeadas nos tokens shadcn de `globals.css`; rename aplicado em `.env` + defaults Prisma + fallbacks de código + upsert da linha `SystemConfig` (a UI lê da BD, não do `.env`).

**Tech Stack:** Next.js 16.1.1 (App Router, servidor custom `src/server/index.ts`), React 19, Tailwind v4, shadcn/radix, Prisma/MySQL, `next-intl`, `next-themes`.

**Spec:** `docs/superpowers/specs/2026-12-22-supercrm-rebrand-design.md` (as tabelas de tokens e listas de decisão vivem lá — este plano argumenta a partir dela; ler ambos).

## Global Constraints

- Locale default: **`pt`**; aceites: `pt`, `en`; `localePrefix: 'never'` + `localeDetection: false`; cookie `NEXT_LOCALE`.
- Nome visível: **`SuperCRM`**. Excepções que NÃO mudam: `REPO_NAME` em `src/lib/github.ts`, nomes de BD (`wa_akg`), nomes de variáveis de ambiente, comentários de código, `APP_URL` default (`https://wa-akg.app`, configurável por env).
- Ficam em inglês (não traduzir): Swagger/docs (`/swagger`, `/docs`), logs de servidor, comentários, payloads de webhook.
- Timezone default: **`Africa/Luanda`** (substitui `Asia/Jakarta`).
- Paleta: valores exatos na spec (Secção "Paleta Milvendas"); primary âmbar `#f5a623`; dark default `#0a0a0b`.
- Dependências novas: **apenas** `next-intl` e `next-themes`.
- Não existe framework de testes no projecto. Verificação = `node scripts/check-i18n.mjs` (paridade de dicionários) + greps de asserção + verificação no navegador com `bash ~/.config/opencode/skills/agent-browser-verify/scripts/verify.sh <url>` ao fim de cada task com UI, com screenshot para `/tmp/opencode/`. Fechar o browser no fim (`agent-browser close --all`).
- Disco a 98% — não instalar nada além das duas dependências; `npm install` uma única vez na Task 1.
- Ruido conhecido: erro de hydration `bis_skin_checked="1"` vem de extensão do browser — ignorar apenas esse; qualquer outro erro de consola é para corrigir.
- Correr `npm run db:push` sempre que `prisma/schema.prisma` mudar. Servidor dev: porta 3010, MySQL `wa-akg-db` na 3307.

## Padrão de migração i18n (usado pelas Tasks 8–12)

1. Adicionar as chaves às secções novas de `messages/pt.json` **e** `messages/en.json` (mesmas chaves, mesmos parâmetros ICU `{name}`).
2. No ficheiro `.tsx`, `const t = useTranslations('<secção>')` (client) ou `await getTranslations('<secção>')` (server) e substituir cada literal por `t('chave')`. Regra: só strings visíveis ao utilizador; class names, hrefs e props técnicas ficam.
3. Rodar `node scripts/check-i18n.mjs` → PASS (paridade + sem valores vazios).
4. Verificação no navegador (PT default → switch EN → voltar a PT).
5. `git add … && git commit`.

Chave em falta nunca pode dar string vazia: o `pt.json` é a fonte e o check falha se as chaves divergirem.

---

### Task 1: Scaffolding i18n + tema (next-intl, next-themes)

**Files:**
- Modify: `package.json` (deps + script `check:i18n`)
- Modify: `next.config.ts` (wrap com plugin next-intl)
- Modify: `middleware.ts` (compor auth + intl — código exacto abaixo)
- Create: `src/i18n/routing.ts`, `src/i18n/request.ts`
- Create: `messages/pt.json`, `messages/en.json` (secção `common` inicial)
- Create: `scripts/check-i18n.mjs`
- Modify: `src/components/providers.tsx` (ThemeProvider + NextIntlClientProvider)
- Modify: `src/app/layout.tsx` (`getLocale`/`getMessages`, `html lang`)

**Interfaces:**
- Produces: `routing` (`locales: ['pt','en']`, `defaultLocale: 'pt'`, `localePrefix: 'never'`, `localeDetection: false`); `messages/{pt,en}.json` com chave `common.brandName: "SuperCRM"`; `Providers` aceita `messages: Record<string, any>` como prop; script `npm run check:i18n`.

- [ ] **Step 1: Instalar dependências**

Run: `npm install next-intl next-themes`
Expected: instala sem erros (se `next-intl` reclamar de incompatibilidade com Next 16, registar a versão instalada e continuar — é o check de compat que a spec deixa à instalação).

- [ ] **Step 2: Escrever `scripts/check-i18n.mjs` e o secção inicial dos dicionários (failing-first)**

Script: carrega `messages/pt.json` e `messages/en.json`, aprofunda as chaves, falha (exit 1) com lista se: chaves só num dos ficheiros, valores vazios, ou placeholders `{…}` divergentes. Dicionários começam com `{"common": {"brandName": "SuperCRM", "language": "Idioma", "theme": "Tema"}}` / `{"common": {"brandName": "SuperCRM", "language": "Language", "theme": "Theme"}}`.
Run: `node scripts/check-i18n.mjs` → PASS.

- [ ] **Step 3: Criar `src/i18n/routing.ts` e `src/i18n/request.ts`**

`routing.ts`: `defineRouting` da `next-intl/routing` com os valores de Global Constraints.
`request.ts`: `getRequestConfig(async ({requestLocale}) => …)` — se `hasLocale(routing.locales, await requestLocale)` usar esse locale, senão `routing.defaultLocale`; `messages: (await import(\`../../messages/${locale}.json\`)).default`.

- [ ] **Step 4: Wrap do `next.config.ts`**

`const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');` exportar `withNextIntl(nextConfig)`.

- [ ] **Step 5: Compôr o `middleware.ts` (código exacto — auth primeiro, intl depois)**

```ts
import NextAuth from "next-auth";
import createIntlMiddleware from "next-intl/middleware";
import { NextRequest } from "next/server";
import { authConfig } from "./src/auth.config";
import { routing } from "./src/i18n/routing";

const handleI18nRouting = createIntlMiddleware(routing);
const authMiddleware = NextAuth(authConfig).auth;

export default async function middleware(req: NextRequest) {
  const authRes = await authMiddleware(req);
  // Auth redirectou (login/dashboard) — respeitar e parar
  if (authRes.headers.get("location")) return authRes;
  const intlRes = handleI18nRouting(req);
  // Preservar cookies de sessão (refresh de token) produzidos pelo auth
  for (const cookie of authRes.headers.getSetCookie()) intlRes.headers.append("set-cookie", cookie);
  return intlRes;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
```

`authMiddleware(req)` em modo inline (v5) devolve sempre `Response` (`NextResponse.next()` quando autorizado, redirect quando não) — daí o teste do header `location`. Matcher mantém-se igual ao actual.

- [ ] **Step 6: Providers e layout**

`providers.tsx`: envolver com `<ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>` (next-themes) e `<NextIntlClientProvider messages={messages}>` — prop `messages: Record<string, any>` passada pelo layout. Ordem: ThemeProvider por fora.
`layout.tsx`: `RootLayout` passa a `async`; `const locale = await getLocale(); const messages = await getMessages();` (`next-intl/server`); `<html lang={locale}>`; passar `messages` aos `Providers`.

- [ ] **Step 7: Adicionar `"check:i18n": "node scripts/check-i18n.mjs"` aos scripts**

- [ ] **Step 8: Verificar no navegador**

Run: `bash ~/.config/opencode/skills/agent-browser-verify/scripts/verify.sh http://localhost:3010/`
Expected: landing carrega; cookie `NEXT_LOCALE=pt` presente; `html[lang="pt"`]; sem erros de consola (para além do `bis_skin_checked`). Screenshot em `/tmp/opencode/`.

- [ ] **Step 9: Commit** — `git add -A && git commit -m "feat(i18n): next-intl + next-themes scaffolding with pt/en dictionaries"`

---

### Task 2: Switchers — PT|EN e Sol/Lua

**Files:**
- Create: `src/components/locale-switcher.tsx`, `src/components/theme-toggle.tsx`
- Modify: `src/components/dashboard/navbar.tsx` (montar ambos, lado direito)
- Modify: `src/app/page.tsx` (header landing), `src/app/auth/login/page.tsx`, `src/app/auth/register/page.tsx` (montar)

**Interfaces:**
- Produces: `<LocaleSwitcher />` e `<ThemeToggle />` — componentes client sem props, importáveis de qualquer lado; usam `useRouter`/`usePathname` de `next-intl/navigation` (o switcher chama `router.replace(pathname, {locale})` e `router.refresh()`) e `useTheme` de `next-themes` (ícones `Sun`/`Moon` de lucide).

- [ ] **Step 1: Criar `locale-switcher.tsx`** — botões segmentados `PT | EN`, activo = locale actual (`useLocale()`), labels via `t('common.language')`.
- [ ] **Step 2: Criar `theme-toggle.tsx`** — botão único Sun/Moon, `mounted` guard para evitar hydration mismatch.
- [ ] **Step 3: Montar nos 4 sítios** (navbar dashboard + header da landing + login + register).
- [ ] **Step 4: Verificar no navegador** — `verify.sh http://localhost:3010/`: clicar EN → cookie `NEXT_LOCALE=en` e `html[lang="en"]`; clicar tema → classe `dark` removida/adicionada no `<html>`; reload mantém ambas as escolhas; sem erros de consola.
- [ ] **Step 5: Commit** — `feat(ui): locale PT|EN switcher and theme toggle`

---

### Task 3: Paleta Milvendas nos tokens (dark + light)

**Files:**
- Modify: `src/app/globals.css` (`:root`, `.dark`, utilitários `.glass*`, `.text-gradient`)
- Modify: `src/app/layout.tsx` (`viewport.themeColor`)

**Interfaces:**
- Consumes: tabela "Paleta Milvendas" da spec (valores hex exactos lá).
- Produces: tokens `--background/--foreground/--card/--primary/--ring/…` nas duas variantes; `themeColor` dark `#0a0a0b`, light `#ffffff`.

- [ ] **Step 1: Substituir o bloco `:root`** pelos valores hex da spec (light: fundo `#ffffff`, primary `#f5a623` com foreground escuro, muted-foreground `#555555`, border `#e5e5e5`; charts: âmbar + neutros; `--destructive` mantém-se).
- [ ] **Step 2: Substituir o bloco `.dark`** (valores da spec: `#0a0a0b`, card `#111114`, primary `#f5a623`/fg `#1a1200`, border `#ffffff14`, muted-foreground `#ffffff80`, ring âmbar; sidebar e charts coerentes).
- [ ] **Step 3: Corrigir utilitários hardcoded** — `.glass`/`.glass-panel` passam a usar `bg-card/70`, `border-border`; `.text-gradient` `from-primary to-[#ffb547]` (segundo tom âmbar da paleta).
- [ ] **Step 4: `viewport.themeColor`** → `{media: light, color: "#ffffff"}`, `{media: dark, color: "#0a0a0b"}`.
- [ ] **Step 5: Verificar no navegador** — landing + `/dashboard` em dark (default) e light: screenshot de cada um em `/tmp/opencode/`; sem erros; contraste do primary âmbar com `--primary-foreground` escuro visível nos botões.
- [ ] **Step 6: Commit** — `feat(theme): Milvendas palette tokens for light and dark`

---

### Task 4: Rename SuperCRM (todas as camadas)

**Files:**
- Modify: `.env` e `.env.example` (`APP_NAME="SuperCRM"`)
- Modify: `prisma/schema.prisma` (linha `SystemConfig.appName` `@default("WA-AKG")` → `@default("SuperCRM")`)
- Modify (replace `"WA-AKG"` → `"SuperCRM"`): `src/app/layout.tsx:31`, `src/app/dashboard/layout.tsx`, `src/app/dashboard/settings/page.tsx` (defaults nas linhas 17/47/118), `src/app/auth/login/page.tsx`, `src/app/auth/register/page.tsx`, `src/app/dashboard/bot-settings/page.tsx`, `src/app/dashboard/sticker/page.tsx`, `src/app/page.tsx`, `src/app/docs/page.tsx`, `src/app/docs/docs-client.tsx`, `src/app/swagger/page.tsx`, `src/lib/swagger.ts`, `src/components/dashboard/mobile-nav.tsx`, `src/modules/whatsapp/bot/command-handler.ts` (botName → `SuperCRM Bot`), `src/modules/whatsapp/chat.service.ts` (pack `SuperCRM Bot`, author `SuperCRM`), `src/lib/webhook.ts` (User-Agent → `SuperCRM-Webhook/1.0`), `src/lib/logger.ts`, `src/app/api/messages/[sessionId]/[jid]/sticker/route.ts`, `src/app/api/sessions/[sessionId]/bot-config/route.ts`, `src/app/api/settings/system/route.ts`, `src/app/api/system/check-updates/route.ts`
- Modify: `src/server/index.ts` (banner do `logger.banner` passa `"SuperCRM"` como nome)
- Create: `scripts/rebrand-config.ts` (upsert da linha `SystemConfig`)
- Skip: `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` (Task 14), `src/lib/github.ts` (REPO_NAME mantém-se), comentários de código.

**Interfaces:**
- Produces: `scripts/rebrand-config.ts` — upsert `systemConfig` `where: {id: "default"}` com `{appName: "SuperCRM"}` (campos extra `timezone` etc. preenchem os defaults do schema); reutilizável na Task 5.

- [ ] **Step 1: `.env` / `.env.example`** — `APP_NAME="SuperCRM"`.
- [ ] **Step 2: Schema** — `@default("SuperCRM")` + `npm run db:push`.
- [ ] **Step 3: Replace nos ficheiros listados** (grep de controlo: `grep -rn '"WA-AKG"' src` devolve 0 ocorrências fora de privacy/terms/comentários).
- [ ] **Step 4: `scripts/rebrand-config.ts`** — upsert com Prisma; correr `npx tsx scripts/rebrand-config.ts` (idempotente).
- [ ] **Step 5: Verificar no navegador** — título do browser "SuperCRM | …", sidebar/landing/login mostram SuperCRM; favicon mostra "S" (letter vem do `appName.charAt(0)`). Screenshot em `/tmp/opencode/`.
- [ ] **Step 6: Commit** — `feat(brand): rename WA-AKG to SuperCRM across env, schema, code and DB`

---

### Task 5: Timezone default `Africa/Luanda`

**Files:**
- Modify: `prisma/schema.prisma` (`SystemConfig.timezone @default("Asia/Jakarta")` → `"Africa/Luanda"`)
- Modify: fallbacks `grep -rn "Asia/Jakarta" src` (esperado: `src/app/api/scheduler/**` e afins) → `Africa/Luanda`
- Modify: `scripts/rebrand-config.ts` (inclui `timezone: "Africa/Luanda"` no upsert) e re-correr

**Interfaces:**
- Produces: instalação nova agenda em `Africa/Luanda`.

- [ ] **Step 1: Schema + fallbacks** — substituir todas as ocorrências de `Asia/Jakarta` em `prisma/schema.prisma` e `src/`.
- [ ] **Step 2: `npm run db:push` + re-correr `npx tsx scripts/rebrand-config.ts`**
- [ ] **Step 3: Asserção** — `grep -rn "Asia/Jakarta" prisma src` → 0 resultados.
- [ ] **Step 4: Verificar** — página de scheduler/settings mostra o timezone correcto (ou, se não houver UI para isso, confirmar via `npx prisma db query` a ler a linha). Sem UI visível: asserção de grep + query chegam (dizer-o explicitamente).
- [ ] **Step 5: Commit** — `feat(config): default timezone Africa/Luanda`

---

### Task 6: Remover o heartbeat

**Files:**
- Modify: `src/server/index.ts` (bloco `// --- WA-AKG Monitor Heartbeat ---` … `setInterval(sendHeartbeat, 30000)` e o bloco `// --------------------------------`, linhas ~67-104)

**Interfaces:**
- Nada consumido por outros sítios — `sendHeartbeat`, `MONITOR_URL` e `APP_NAME` local só existem neste bloco (`APP_URL`/`APP_NAME` do heartbeat são locais; não confundir com os de cima do ficheiro).

- [ ] **Step 1: Apagar o bloco inteiro** do comentário do heartbeat ao `setInterval`.
- [ ] **Step 2: Asserção** — `grep -rn "aikeigroup\|sendHeartbeat\|MONITOR_URL" src` → 0 resultados.
- [ ] **Step 3: Verificar** — servidor dev reinicia sem erros; logs não mostram ping (correr 60s e confirmar ausência de falhas de fetch). O `grep` do Step 2 é a prova principal.
- [ ] **Step 4: Commit** — `chore(security): remove upstream telemetry heartbeat`

---

### Task 7: Favicon/monograma "S" âmbar

**Files:**
- Modify: `src/app/icon.tsx` (defaults: `letter = "S"`, `color = "#f5a623"`, foreground `#1a1200`? — manter `color: "white"` se legível; preferir texto escuro `#1a1200` sobre âmbar)
- Modify: `src/app/page.tsx` (glifo do logo, linhas ~39-42: substituir o `<Bot/>` por um quadrado `bg-primary` com a letra "S" em `text-primary-foreground`)

**Interfaces:**
- Produces: favicon 32×32 com "S" âmbar; ícone do header da landing coerente.

- [ ] **Step 1: `icon.tsx`** — defaults `letter="S"`, `color="#f5a623"`; manter a leitura do `appName` da BD (que já dá "S" com SuperCRM).
- [ ] **Step 2: Logo da landing** — mesmo monograma inline.
- [ ] **Step 3: Verificar no navegador** — favicon carrega (`/icon`), logo do header mostra "S" âmbar; screenshot.
- [ ] **Step 4: Commit** — `feat(brand): amber S monogram favicon and header mark`

---

### Task 8: i18n — landing + auth + metadata

**Files:**
- Modify: `messages/pt.json`, `messages/en.json` (secções `landing`, `auth`, `meta`)
- Modify: `src/app/page.tsx`, `src/app/layout.tsx` (`APP_DESCRIPTION` e title → `getTranslations('meta')`), `src/app/auth/login/page.tsx`, `src/app/auth/register/page.tsx`

**Interfaces:**
- Consumes: padrão de migração; `LocaleSwitcher`/`ThemeToggle` (Task 2) já montados nestas páginas.
- Produces: secções `landing.*`, `auth.*`, `meta.*` nos dicionários.

- [ ] **Step 1: Extrair strings → chaves** (dicionários primeiro, incluindo parâmetros ICU onde houver).
- [ ] **Step 2: Substituir por `t()`** nos 4 ficheiros.
- [ ] **Step 3: `npm run check:i18n`** → PASS.
- [ ] **Step 4: Verificar no navegador** — landing e login em PT (default) e com switch para EN; sem erros; screenshots dos dois em `/tmp/opencode/`.
- [ ] **Step 5: Commit** — `feat(i18n): translate landing, auth and metadata (pt/en)`

---

### Task 9: i18n — dashboard shell (layout, sidebar, navbar, nav)

**Files:**
- Modify: dicionários (secções `nav`, `dashboard`)
- Modify: `src/app/dashboard/layout.tsx`, `src/components/dashboard/sidebar-nav.tsx`, `sidebar-shell.tsx`, `navbar.tsx`, `mobile-nav.tsx`, `session-selector.tsx`, `realtime-clock.tsx`, `search-filter.tsx`

**Interfaces:**
- Produces: navegação toda traduzida; notificações do navbar (título/mensagem de `/api/notifications` vêm do servidor — traduzir só o fallback/local, ver Step 2).

- [ ] **Step 1: Chaves + `t()`** no shell (padrão de migração).
- [ ] **Step 2: Notificações do navbar** — os títulos vêm da API; deixar a string da API como está (é dado do servidor, anti-goal) e traduzir apenas labels locais ("Notificações", "Marcar como lido", etc.).
- [ ] **Step 3: `npm run check:i18n`** → PASS.
- [ ] **Step 4: Verificar no navegador** — `/dashboard` em PT e EN, desktop e mobile-nav (viewport estreito); switcher persiste a navegação; sem erros; screenshots.
- [ ] **Step 5: Commit** — `feat(i18n): translate dashboard shell (pt/en)`

---

### Task 10: i18n — chat (componentes + página)

**Files:**
- Modify: dicionários (secção `chat`)
- Modify: `src/components/chat/*.tsx` (5 ficheiros) + `src/app/dashboard/chat/page.tsx` (+ subcomponentes sob `dashboard/chat/` se existirem)

**Interfaces:**
- Produces: secção `chat.*`; erros das actions ficam para a Task 12.

- [ ] **Step 1: Chaves + `t()`** (padrão).
- [ ] **Step 2: `npm run check:i18n`** → PASS.
- [ ] **Step 3: Verificar no navegador** — abrir uma conversa, PT e EN, enviar/receber mensagem (a sessão WhatsApp está ligada); sem erros de consola; screenshots.
- [ ] **Step 4: Commit** — `feat(i18n): translate chat UI (pt/en)`

---

### Task 11: i18n — páginas restantes do dashboard

**Files:**
- Modify: dicionários (secções `settings`, `sessions`, `bot`, `scheduler`, `autoreply`, `sticker`, `common`)
- Modify: as 25 páginas de `src/app/dashboard/**` ainda por traduzir — começar por `settings/page.tsx`, `sessions/`, `bot-settings/page.tsx`, `sticker/page.tsx`, `autoreply/`, `scheduler/` (grep de controlo: `grep -rln ">[A-Z][a-z]" src/app/dashboard --include="*.tsx"` para apangar literais restantes; excluir `/api-docs` e `swagger` que ficam em inglês)

**Interfaces:**
- Produces: dashboard 100% traduzido (para além de artefactos developer).

- [ ] **Step 1: Migrar por secção** (settings → sessions → bot/sticker → scheduler/autoreply → resto), dicionários primeiro, `t()` depois.
- [ ] **Step 2: `npm run check:i18n`** → PASS.
- [ ] **Step 3: Verificar no navegador** — visitar as principais páginas em PT e EN; screenshots de settings e scheduler; sem erros.
- [ ] **Step 4: Commit** — `feat(i18n): translate remaining dashboard pages (pt/en)`

---

### Task 12: i18n — erros das server actions (toasts)

**Files:**
- Modify: dicionários (secção `errors`)
- Modify: `src/app/dashboard/chat/actions.ts`, `src/app/dashboard/autoreply/actions.ts` (única `grep -rln 'throw new Error("' src` que devolve acções — confirmar antes)

**Interfaces:**
- Produces: `errors.unauthorized`, `errors.forbidden`, `errors.sessionNotFound`, `errors.sendFailed`, `errors.autoreplyValidation`, … — usados via `getTranslations('errors')` (`next-intl/server`, funciona em server actions) e mostrados tal como estão nos toasts existentes.

- [ ] **Step 1: Chaves `errors.*`** com o texto PT e EN dos actuais literais (`"Unauthorized"`, `"Forbidden"`, `"Session not found"`, `` `Failed to send message: ${…}` `` → `errors.sendFailed` com `{message}`).
- [ ] **Step 2: Substituir `throw new Error("…")`** por `throw new Error(await t('…'))` nas duas actions.
- [ ] **Step 3: `npm run check:i18n`** → PASS.
- [ ] **Step 4: Verificar no navegador** — forçar um erro (ex.: acção sem sessão) e confirmar o toast em PT com switch em EN; se não for fácil forçar, asserção de grep (0 `throw new Error("` com literal em inglês) + dizer explicitamente que o caminho de erro não foi exercitado no browser.
- [ ] **Step 5: Commit** — `feat(i18n): localize server action errors shown in toasts`

---

### Task 13: Bot WhatsApp em português

**Files:**
- Modify: `src/modules/whatsapp/bot/command-handler.ts` (respostas hardcoded, ex.: `/menu`, "❌ Please reply to an image…", "Pong! 🏓"), `src/modules/whatsapp/chat.service.ts` (se houver mensagens outbound hardcoded — grep)
- Grep de controlo: `grep -rn 'reply\|sendMessage.*"' src/modules/whatsapp --include="*.ts" | grep -i "please\|pong\|menu"`

**Interfaces:**
- Produces: mensagens do bot em PT por omissão (sem plumbing de locale — decisão do utilizador, ver spec). Placeholder/comment não mudam.

- [ ] **Step 1: Inventariar** todas as strings outbound em inglês nos dois ficheiros (grep acima + leitura do command-handler).
- [ ] **Step 2: Traduzir para PT** (natural, produto Milvendas; manter emojis e a sintaxe de comandos `/menu` intacta).
- [ ] **Step 3: Asserção** — grep sem literais em inglês de resposta do bot.
- [ ] **Step 4: Verificar** — sem session de teste dedicada, a prova é o grep + compilação limpa; **dizer explicitamente** que o fluxo real de bot não foi exercitado no browser (fora do âmbito do agent-browser).
- [ ] **Step 5: Commit** — `feat(bot): Portuguese default replies`

---

### Task 14: Reescrever /terms e /privacy

**Files:**
- Rewrite: `src/app/terms/page.tsx`, `src/app/privacy/page.tsx`
- Modify: dicionários? — **Não**: páginas legais ficam estáticas em PT (não fazem parte do switcher; decisão: conteúdo fixo, uma língua, PT). Manter a estrutura/layout actual.

**Interfaces:**
- Produces: textos próprios SuperCRM/Milvendas; /privacy **sem** a afirmação falsa (o heartbeat já foi removido — a afirmação "No Centralized Telemetry" passa a ser verdadeira e pode-se manter, mas reescrita para Milvendas); entidade: Milvendas; sem referências a "WA-AKG"/"creators of WA-AKG".

- [ ] **Step 1: Reescrever `/privacy`** — colecta de dados real (sessões WhatsApp, mensagens, BD local), sem telemetry para terceiros (heartbeat removido na Task 6), contactos da Milvendas, direitos do utilizador.
- [ ] **Step 2: Reescrever `/terms`** — uso aceitável do SuperCRM, responsabilidades (WhatsApp/ToS), limitações de garantia, lei aplicável, entidade Milvendas.
- [ ] **Step 3: `grep -rn "WA-AKG\|aikeigroup" src/app/terms src/app/privacy`** → 0.
- [ ] **Step 4: Verificar no navegador** — `/terms` e `/privacy` renderizam, links no footer funcionam, sem erros; screenshots.
- [ ] **Step 5: Commit** — `feat(legal): rewrite terms and privacy for SuperCRM (PT)`

---

### Task 15: Verificação final

**Files:** nenhum novo (excepto correcções que surjam).

- [ ] **Step 1: Suite de asserções**

```bash
npm run check:i18n
grep -rn "WA-AKG" src --include="*.ts" --include="*.tsx"   # 0 fora de comentários
grep -rn "aikeigroup\|sendHeartbeat" src                    # 0
grep -rn "Asia/Jakarta" prisma src                          # 0
npm run lint                                                # sem erros novos
```

- [ ] **Step 2: Passagem completa no navegador** — `verify.sh` em `/`, `/auth/login`, `/dashboard`, `/dashboard/chat`, `/dashboard/settings`, `/terms`, `/privacy`: PT default → switch EN → tema dark → light; screenshots finais em `/tmp/opencode/`; `agent-browser errors` limpo (para além do `bis_skin_checked`).
- [ ] **Step 3: Registo no `docs/PROBLEMAS-CONHECIDOS.md`** — se o OOM de sync voltar a aparecer durante a verificação, confirmar que a nota continua actual (não corrigir aqui).
- [ ] **Step 4: Commit final** — `chore: SuperCRM rebrand verification pass`

---

## Review Focus

1. **Composição do middleware pode partir a auth** — esperado: anónimo em `/dashboard` → redirect `/auth/login`; autenticado em `/auth/login` → `/dashboard`; cookie `NEXT_LOCALE` presente nos dois casos. Teste: Task 1 Step 8 + Task 15 Step 2 (ambos os fluxos).
2. **Hydration/flash do tema** — esperado: reload mantém `dark` no `<html>` sem erro de hydration nem flash branco. Teste: Task 2 Step 4 e Task 15 Step 2.
3. **Chave de tradução em falta → ecrã em branco ou fuga a inglês** — esperado: nunca string vazia; paridade garantida. Teste: `check:i18n` em todas as Tasks 8–12 + varrimento visual PT/EN na Task 15.
4. **Linha `SystemConfig` existente a sobrescrever o rename** — esperado: upsert idempotente deixa a UI a dizer SuperCRM mesmo com linha prévia. Teste: Task 4 Step 4 (correr 2×, confirmar UI na Step 5); se existir instância de produção, a linha lá terá de ser actualizada manualmente (risco conhecido da spec).
5. **Troca de idioma no dashboard não deve partir sessão/socket** — esperado: `router.refresh()` preserva sessão auth e ligação socket, chat continua funcional. Teste: Task 10 Step 3 (trocar PT↔EN dentro de uma conversa aberta e enviar mensagem).
