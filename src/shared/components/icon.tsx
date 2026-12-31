const paths = {
  back: "M15 5l-7 7 7 7",
  bag: "M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0",
  bank: "M4 10l8-5 8 5zM6 10v8M12 10v8M18 10v8M4 19h16",
  calendar:
    "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 11h16M8 3v4M16 3v4",
  cart: "M3 5h3l2 10h10l2-7H7M9 19h.01M17 19h.01",
  chat: "M6 5h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-6l-4 4v-4H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  check: "M5 13l4 4L19 7",
  checklist: "M4 7l2 2 3-4M4 16l2 2 3-4M13 7h7M13 17h7",
  copy: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM16 5V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1",
  close: "M6 6l12 12M18 6L6 18",
  down: "M6 9l6 6 6-6",
  filter: "M5 7h14M8 12h8M10.5 17h3",
  forward: "M9 5l7 7-7 7",
  food: "M7 4v16M4 4v5a3 3 0 0 0 6 0V4M17 4c-3 2-3 7 0 9v7",
  goal: "M6 21V4M6 5h11l-2.5 4 2.5 4H6",
  heart: "M12 20s-8-5-8-11a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z",
  home: "M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  plus: "M12 5v14M5 12h14",
  repeat:
    "M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4",
  summary: "M5 19v-6M12 19V5M19 19v-9",
  tag: "M4 4h8l8 8-8 8-8-8zM8 8h.01",
  ticket: "M4 7h16v4a2 2 0 0 0 0 3v4H4v-4a2 2 0 0 0 0-3zM14 7v11",
  train:
    "M7 4h10a2 2 0 0 1 2 2v9H5V6a2 2 0 0 1 2-2zM5 10h14M8 19l-2 2M16 19l2 2",
  weight:
    "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM7 12a5 5 0 0 1 10 0zM12 12l2-2.5",
  health: "M4 12h4l2-6 4 12 2-6h4",
  more: "M5 11.6v.8M4.6 12h.8M12 11.6v.8M11.6 12h.8M19 11.6v.8M18.6 12h.8",
  pill: "M10 5l9 9a3.5 3.5 0 0 1-5 5l-9-9a3.5 3.5 0 0 1 5-5zM14.5 9.5l-5 5",
  workout: "M7 6v12M4 9v6M17 6v12M20 9v6M7 12h10",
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
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 shrink-0"
    >
      <path d={paths[name]} />
    </svg>
  );
}
