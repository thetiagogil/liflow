const paths = {
  close: "M6 6l12 12M18 6L6 18",
  forward: "M9 5l7 7-7 7",
  plus: "M12 5v14M5 12h14",
};

export type IconName = keyof typeof paths;

/** A picture beside words. It has no name of its own for screen readers. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
    >
      <path d={paths[name]} />
    </svg>
  );
}
