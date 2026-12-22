import NextAuth from "next-auth";
import { authConfig } from "./src/auth.config";

// O locale é resolvido por cookie (NEXT_LOCALE) em src/i18n/request.ts —
// ver Ruling da Task 1 no ledger: next-intl v4 exige rotas app/[locale]
// para o seu middleware de routing, estrutura que este projecto não tem.
export default NextAuth(authConfig).auth;

export const config = {
  // https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
