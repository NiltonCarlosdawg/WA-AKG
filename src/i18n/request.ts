import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { routing, timeZone } from "./routing";

// Sem middleware de i18n: o locale vem do cookie NEXT_LOCALE (definido pelo
// switcher) e, na sua ausência, do defaultLocale "pt".
export default getRequestConfig(async () => {
  const store = await cookies();
  const requested = store.get("NEXT_LOCALE")?.value;
  const locale =
    requested && routing.locales.includes(requested as (typeof routing.locales)[number])
      ? requested
      : routing.defaultLocale;

  return {
    locale,
    timeZone,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
