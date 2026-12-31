import type { Viewport } from "next";
import { requireModule } from "@/features/shell/server/modules";

/** The top of a phone, in the green of this module. */
export const viewport: Viewport = { themeColor: "#0a7438" };

export default async function FinanceLayout({
  children,
}: LayoutProps<"/finance">) {
  await requireModule("finance");

  return children;
}
