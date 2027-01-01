"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import Link from "next/link";
import { Icon, type IconName } from "./icon";

const looks = {
  main: "bg-accent text-surface hover:bg-accent-strong on-colour:bg-surface on-colour:text-accent on-colour:hover:bg-canvas",
  soft: "bg-canvas text-accent hover:bg-accent hover:text-surface on-colour:bg-surface/12 on-colour:text-surface on-colour:hover:bg-accent-strong",
  /** For what deletes for good. */
  danger: "bg-danger/10 text-danger hover:bg-danger hover:text-surface",
  /** The last yes before that. */
  dangerMain: "bg-danger text-surface hover:bg-danger/85",
  plain:
    "text-accent hover:bg-canvas on-colour:text-surface on-colour:hover:bg-surface/12",
};

const sizes = {
  medium: "min-h-11 text-base",
  large: "min-h-14 text-base",
  /** For the one button of a phone's bar. The same size with large text. */
  round: "min-h-[58px] text-base [&_svg]:size-[26px]",
};

type ButtonProps = {
  /** The words on the button, or its name when only the icon shows. */
  children: string;
  look?: keyof typeof looks;
  size?: keyof typeof sizes;
  icon?: IconName;
  iconOnly?: boolean;
  /** Which one it is, when several have the same words. For screen readers. */
  about?: string;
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
  about,
  wide = false,
  type = "button",
  disabled,
  onClick,
  href,
  download = false,
}: ButtonProps) {
  const title = iconOnly ? children : undefined;
  const name = about ? `${children}: ${about}` : title;
  const className = [
    "inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full text-center font-medium transition duration-150 active:scale-95",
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
        title={title}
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
      title={title}
      className={className}
    >
      {content}
    </BaseButton>
  );
}
