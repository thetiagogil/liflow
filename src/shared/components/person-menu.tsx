"use client";

import { Menu } from "@base-ui/react/menu";
import Link from "next/link";
import { startTransition } from "react";

type PersonMenuProps = {
  name: string;
  /** What a screen reader says for the round initial. */
  label: string;
  /** Shows the name beside the initial. */
  showName?: boolean;
  /** Each one opens a page or does something. */
  items: (
    { label: string; href: string } | { label: string; onSelect: () => void }
  )[];
};

/** The round initial of a person, which opens a small menu. */
export function PersonMenu({
  name,
  label,
  showName = false,
  items,
}: PersonMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        className={`flex min-h-11 min-w-11 cursor-pointer items-center gap-3 transition-colors ${showName ? "w-full rounded-lg px-4 py-1 hover:bg-surface/60 data-popup-open:bg-surface/60" : "justify-center rounded-full bg-surface/12 text-surface hover:bg-accent-strong"}`}
      >
        <span
          aria-hidden="true"
          className={`flex size-8 shrink-0 items-center justify-center rounded-full font-medium ${showName ? "-mx-1.5 bg-surface text-sm text-accent" : ""}`}
        >
          {Array.from(name)[0]?.toUpperCase()}
        </span>
        {showName && (
          <span
            aria-hidden="true"
            className="min-w-0 text-left text-sm font-medium wrap-anywhere"
          >
            {name}
          </span>
        )}
        <span className="sr-only">{label}</span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} align="start" collisionPadding={12}>
          <Menu.Popup className="min-w-40 rounded-md bg-surface p-1.5 shadow-lg">
            {items.map((item) => (
              <Menu.Item
                key={item.label}
                {...("href" in item
                  ? { render: <Link href={item.href} /> }
                  : { onClick: () => startTransition(item.onSelect) })}
                className="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-base outline-none data-highlighted:bg-soft data-highlighted:text-accent"
              >
                {item.label}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
