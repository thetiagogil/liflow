import type { MetadataRoute } from "next";
import { getLocale, getTranslations } from "next-intl/server";

/** What the phone needs to install the app. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await getTranslations("app");

  return {
    id: "/",
    name: t("name"),
    short_name: t("name"),
    description: t("description"),
    lang: await getLocale(),
    start_url: "/",
    display: "standalone",
    // The white of the page, as in globals.css.
    background_color: "#ffffff",
    // The blue at the top of the first page.
    theme_color: "#1b57d6",
    // The drawing is far from the edges, so a phone may cut them round.
    icons: [192, 512].flatMap((size) =>
      (["any", "maskable"] as const).map((purpose) => ({
        src: `/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose,
      })),
    ),
  };
}
