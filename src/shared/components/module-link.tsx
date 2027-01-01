import Link from "next/link";
import type { ModuleColour } from "../module";
import type { IconName } from "./icon";
import { Tile } from "./tile";

type ModuleLinkProps = {
  name: string;
  colour: ModuleColour;
  icon: IconName;
  href: string;
  detail: string;
  value?: string;
};

/** A row for a module: its picture and name in its own colour, and its number. Opens it. Goes inside a `ul`. */
export function ModuleLink({
  name,
  colour,
  icon,
  href,
  detail,
  value,
}: ModuleLinkProps) {
  return (
    <li data-module={colour} className="border-line not-first:border-t">
      <Link
        href={href}
        className="flex min-h-15 items-center gap-4 rounded-md py-2 transition-colors hover:text-module"
      >
        <Tile icon={icon} colour="module" />
        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
          <span className="min-w-0">
            <span className="block font-medium text-module">{name}</span>
            <span className="block text-sm text-muted">{detail}</span>
          </span>
          {value && (
            <span className="ml-auto font-medium whitespace-nowrap">
              {value}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
