"use client";

import { NextIntlClientProvider } from "next-intl";
import { ErrorPage } from "@/features/shell/components/error-page";
import { defaultLocale } from "@/shared/i18n/config";
import messages from "@/shared/i18n/pt.json";
import "./globals.css";

/** When everything breaks. It replaces the whole page, so it brings its own. */
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang={defaultLocale}>
      <body>
        <title>{messages.app.name}</title>
        <NextIntlClientProvider
          locale={defaultLocale}
          messages={{ shell: messages.shell }}
        >
          <main>
            <ErrorPage onRetry={retry} />
          </main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
