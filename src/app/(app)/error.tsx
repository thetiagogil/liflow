"use client";

import { ErrorPage } from "@/features/shell/components/error-page";

export default function PageError({ retry }: { retry: () => void }) {
  return <ErrorPage onRetry={retry} />;
}
