import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { Geist } from "next/font/google";
import { getLocale, getTranslations } from "next-intl/server";
import { OfflineWorker } from "@/features/install/components/offline-worker";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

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
  themeColor: "#ffffff",
  // Lets the bar below reach the bottom edge of a phone.
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={await getLocale()} className={geist.variable}>
      <body>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <OfflineWorker />
      </body>
    </html>
  );
}
