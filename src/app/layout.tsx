import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { Rubik } from "next/font/google";
import { getLocale, getTranslations } from "next-intl/server";
import { OfflineWorker } from "@/features/install/components/offline-worker";
import "./globals.css";

const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("app");

  return {
    title: t("name"),
    description: t("description"),
    appleWebApp: { title: t("name") },
    // A private app, so search engines don't list it.
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  // The blue top of a phone. A module has its own, in its layout.
  themeColor: "#1b57d6",
  // Lets the bar below reach the bottom edge of a phone.
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={await getLocale()} className={rubik.variable}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <OfflineWorker />
      </body>
    </html>
  );
}
