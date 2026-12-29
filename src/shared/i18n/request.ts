import { getRequestConfig } from "next-intl/server";
import messages from "@/messages/pt.json";
import { defaultLocale, timeZone } from "./config";

export default getRequestConfig(async () => ({
  locale: defaultLocale,
  timeZone,
  messages,
}));
