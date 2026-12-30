import Link from "next/link";
import { Icon, type IconName } from "./icon";

const layouts = {
  row: "min-h-11 gap-3 px-3 py-2 text-base",
  icon: "size-11 justify-center",
  bar: "min-h-13 flex-col justify-center gap-0.5 px-2 py-1 text-xs",
};

type MenuLinkProps = {
  href: string;
  icon: IconName;
  children: string;
  /** A row of a sidebar, only its icon, or a place in the bar of a phone. */
  layout: keyof typeof layouts;
  /** "page" when it is this page, "true" when this page is inside it. */
  current?: "page" | "true";
};

/** One place in a menu. Goes inside a `ul`. */
export function MenuLink({
  href,
  icon,
  children,
  layout,
  current,
}: MenuLinkProps) {
  const isIcon = layout === "icon";

  return (
    <li className={layout === "bar" ? "min-w-fit flex-1" : undefined}>
      <Link
        href={href}
        aria-current={current}
        aria-label={isIcon ? children : undefined}
        title={isIcon ? children : undefined}
        className={`flex items-center rounded-md font-medium transition-colors ${layouts[layout]} ${current ? "bg-soft text-accent" : "text-muted hover:bg-soft"}`}
      >
        <Icon name={icon} />
        {!isIcon && children}
      </Link>
    </li>
  );
}
