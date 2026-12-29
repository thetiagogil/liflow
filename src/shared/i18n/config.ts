import type messages from "@/messages/pt.json";

/** European Portuguese. English is added as a second locale later. */
export const defaultLocale = "pt-PT";

/** Days start and end in Portugal, also when the server runs elsewhere. */
export const timeZone = "Europe/Lisbon";

declare module "next-intl" {
  interface AppConfig {
    Locale: typeof defaultLocale;
    Messages: typeof messages;
  }
}
