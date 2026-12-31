import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

const layouts = {
  row: {
    list: "menu-marker flex flex-col gap-1",
    place: "min-h-11 w-full gap-3 rounded-lg px-4 py-2 text-base",
    current: "text-surface",
    other: "text-muted hover:bg-surface/60",
  },
  bar: {
    // With large text, it takes more lines, and stops where a word still fits.
    list: "flex flex-1 flex-wrap items-center justify-around",
    place:
      "min-h-15 w-full flex-col justify-center gap-1 rounded-md px-0.5 text-[min(0.8125rem,5.6vw)] leading-tight [&_svg]:size-6",
    current: "text-accent",
    other: "text-muted hover:text-ink",
  },
  window: {
    list: "flex flex-col gap-2",
    place: "min-h-14 w-full gap-4 rounded-lg px-5 py-2 text-base",
    current: "bg-accent text-surface",
    other: "bg-canvas text-accent hover:bg-accent hover:text-surface",
  },
};

/** The rows of a sidebar or of a window, or the places in the bar of a phone. */
type MenuLayout = keyof typeof layouts;

type MenuListProps = { layout: MenuLayout; children: ReactNode };

/** The places of a menu. In a sidebar, a shape slides to the open one. */
export function MenuList({ layout, children }: MenuListProps) {
  return <ul className={layouts[layout].list}>{children}</ul>;
}

type MenuLinkProps = {
  /** The page it opens. Without one, `onOpen` opens a window with more. */
  href?: string;
  onOpen?: () => void;
  icon: IconName;
  children: string;
  layout: MenuLayout;
  /** "page" when it is this page, "true" when this page is inside it. */
  current?: "page" | "true";
};

/** One place in a menu. Goes inside a `MenuList`. */
export function MenuLink({
  href,
  onOpen,
  icon,
  children,
  layout,
  current,
}: MenuLinkProps) {
  const { place, ...colours } = layouts[layout];
  const className = `flex cursor-pointer items-center transition-colors ${place} ${current ? `font-medium ${colours.current}` : colours.other}`;
  const content = (
    <>
      <Icon name={icon} />
      {children}
    </>
  );

  return (
    <li className={layout === "bar" ? "min-w-fit flex-1" : undefined}>
      {href ? (
        <Link
          href={href}
          onClick={onOpen}
          aria-current={current}
          className={className}
        >
          {content}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-current={current}
          className={className}
        >
          {content}
        </button>
      )}
    </li>
  );
}
