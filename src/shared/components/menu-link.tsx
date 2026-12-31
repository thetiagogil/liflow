import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

const layouts = {
  row: {
    list: "flex flex-col gap-1",
    link: "min-h-11 gap-3 px-3 py-2 text-base",
  },
  bar: {
    // With large text, it takes more lines.
    list: "flex flex-wrap items-center gap-0.5 [--marker:var(--color-canvas)]",
    link: "min-h-13 flex-col justify-center gap-0.5 px-0.5 py-1 text-xs",
  },
};

/** The rows of a sidebar, or the places in the bar of a phone. */
type MenuLayout = keyof typeof layouts;

type MenuListProps = { layout: MenuLayout; children: ReactNode };

/** The places of a menu. A shape slides to the one that is open. */
export function MenuList({ layout, children }: MenuListProps) {
  return <ul className={`menu-marker ${layouts[layout].list}`}>{children}</ul>;
}

type MenuLinkProps = {
  href: string;
  icon: IconName;
  children: string;
  layout: MenuLayout;
  /** "page" when it is this page, "true" when this page is inside it. */
  current?: "page" | "true";
};

/** One place in a menu. Goes inside a `MenuList`. */
export function MenuLink({
  href,
  icon,
  children,
  layout,
  current,
}: MenuLinkProps) {
  return (
    <li className={layout === "bar" ? "min-w-fit flex-1" : undefined}>
      <Link
        href={href}
        aria-current={current}
        className={`flex items-center rounded-md font-medium transition-colors ${layouts[layout].link} ${current ? "text-accent" : `text-muted ${layout === "row" ? "hover:bg-surface/60" : "hover:text-ink"}`}`}
      >
        <Icon name={icon} />
        {children}
      </Link>
    </li>
  );
}
