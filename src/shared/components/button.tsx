"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import Link from "next/link";
import { Icon, type IconName } from "./icon";

const looks = {
  main: "bg-accent text-surface hover:bg-accent-strong",
  soft: "bg-soft text-accent hover:bg-line",
  plain: "text-accent hover:bg-soft",
  outline: "border border-edge bg-surface text-accent hover:bg-soft",
};

const sizes = {
  medium: "min-h-11 rounded-md text-base",
  large: "min-h-14 rounded-md text-base",
};

type ButtonProps = {
  /** The words on the button, or its name when only the icon shows. */
  children: string;
  look?: keyof typeof looks;
  size?: keyof typeof sizes;
  icon?: IconName;
  iconOnly?: boolean;
  /** Fills the width of its place. */
  wide?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  /** Opens a page, after `onClick` if there is one. */
  href?: string;
  /** The address is a file, to save and not to open. */
  download?: boolean;
};

export function Button({
  children,
  look = "main",
  size = "medium",
  icon,
  iconOnly = false,
  wide = false,
  type = "button",
  disabled,
  onClick,
  href,
  download = false,
}: ButtonProps) {
  const name = iconOnly ? children : undefined;
  const className = [
    "inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-2 text-center font-semibold transition-colors",
    "data-disabled:cursor-not-allowed data-disabled:bg-line data-disabled:text-muted",
    looks[look],
    sizes[size],
    iconOnly ? "aspect-square" : "px-5 py-1",
    wide ? "w-full" : "",
  ].join(" ");
  const content = (
    <>
      {icon && <Icon name={icon} />}
      {!iconOnly && children}
    </>
  );

  if (href && download) {
    return (
      // Not a `Link`, which would already read the file to be faster.
      <a href={href} download onClick={onClick} className={className}>
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label={name}
        title={name}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <BaseButton
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={name}
      title={name}
      className={className}
    >
      {content}
    </BaseButton>
  );
}
