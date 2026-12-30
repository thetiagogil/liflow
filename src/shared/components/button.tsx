"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { Icon, type IconName } from "./icon";

const looks = {
  main: "bg-accent text-surface hover:bg-accent-strong",
  soft: "bg-soft text-accent hover:bg-line",
  plain: "text-accent hover:bg-soft",
};

const sizes = {
  medium: "h-11 rounded-md text-base",
  large: "h-14 rounded-md text-base",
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
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={iconOnly ? children : undefined}
      title={iconOnly ? children : undefined}
      className={[
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors",
        "data-disabled:cursor-not-allowed data-disabled:bg-line data-disabled:text-muted",
        looks[look],
        sizes[size],
        iconOnly ? "aspect-square" : "px-5",
        wide ? "w-full" : "",
      ].join(" ")}
    >
      {icon && <Icon name={icon} />}
      {!iconOnly && children}
    </BaseButton>
  );
}
