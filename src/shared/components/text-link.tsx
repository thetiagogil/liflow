import Link from "next/link";

const sizes = {
  medium: "min-h-11 text-base",
  // The area to tap is taller than the words.
  small: "relative text-sm after:absolute after:-inset-x-2 after:-inset-y-3",
};

type TextLinkProps = {
  href: string;
  children: string;
  size?: keyof typeof sizes;
  /** For another site, so that this page stays open. */
  newTab?: boolean;
};

/** A link in words that opens a page. */
export function TextLink({
  href,
  children,
  size = "medium",
  newTab = false,
}: TextLinkProps) {
  return (
    <Link
      href={href}
      target={newTab ? "_blank" : undefined}
      className={`inline-flex items-center font-medium text-accent underline-offset-4 hover:underline ${sizes[size]}`}
    >
      {children}
    </Link>
  );
}
