const paths = {
  back: "M15 5l-7 7 7 7",
  bank: "M4 10l8-5 8 5zM6 10v8M12 10v8M18 10v8M4 19h16",
  calendar:
    "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 11h16M8 3v4M16 3v4",
  check: "M5 13l4 4L19 7",
  checklist: "M4 7l2 2 3-4M4 16l2 2 3-4M13 7h7M13 17h7",
  close: "M6 6l12 12M18 6L6 18",
  down: "M6 9l6 6 6-6",
  forward: "M9 5l7 7-7 7",
  goal: "M6 21V4M6 5h11l-2.5 4 2.5 4H6",
  home: "M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  plus: "M12 5v14M5 12h14",
  repeat:
    "M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  summary: "M5 19v-6M12 19V5M19 19v-9",
  wallet:
    "M18 8V5H6a2 2 0 0 0 0 4h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V7M16 14h.01",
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
