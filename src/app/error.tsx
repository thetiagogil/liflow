"use client";

import { ErrorPage } from "@/features/shell/components/error-page";

/** When what is around the pages breaks, such as the menus. */
export default function AppError({ retry }: { retry: () => void }) {
  return (
    <main>
      <ErrorPage onRetry={retry} />
    </main>
  );
}
