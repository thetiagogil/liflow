import type { Viewport } from "next";

/** The top of a phone, in the green of this module. */
export const viewport: Viewport = { themeColor: "#0a7438" };

export default function FinanceLayout({ children }: LayoutProps<"/finance">) {
  return children;
}
