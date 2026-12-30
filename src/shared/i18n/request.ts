import { getRequestConfig } from "next-intl/server";
import { defaultLocale, timeZone } from "./config";
import messages from "./pt.json";

export default getRequestConfig(async () => ({
  locale: defaultLocale,
  timeZone,
  messages,
}));
