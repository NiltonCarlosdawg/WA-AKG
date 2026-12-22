import { defineRouting } from "next-intl/routing";

// Só a lista de idiomas e o default são usados (resolução por cookie em
// src/i18n/request.ts). Sem middleware de routing — ver Ruling da Task 1.
export const routing = defineRouting({
  locales: ["pt", "en"],
  defaultLocale: "pt",
});

export type AppLocale = (typeof routing.locales)[number];

// Partilhado por src/i18n/request.ts (server) e providers.tsx (client).
export const timeZone = "Africa/Luanda";
