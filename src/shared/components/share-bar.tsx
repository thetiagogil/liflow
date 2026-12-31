import type { TileColour } from "./tile";

const colours: Record<TileColour, string> = {
  finance: "bg-finance",
  violet: "bg-violet",
  green: "bg-green",
  orange: "bg-orange",
  pink: "bg-pink",
  red: "bg-red",
  teal: "bg-teal",
  steel: "bg-steel",
  muted: "bg-muted",
  module: "bg-module",
};

type ShareBarProps = {
  /** Each one is as wide as its size next to the others. */
  parts: { size: number; colour: TileColour }[];
};

/** How a whole is divided. The numbers beside it say the same in words. */
export function ShareBar({ parts }: ShareBarProps) {
  return (
    <div
      aria-hidden="true"
      className="flex h-3 gap-1 overflow-hidden rounded-full"
    >
      {parts.map(({ size, colour }, index) => (
        <span
          key={index}
          className={`min-w-1 ${colours[colour]}`}
          style={{ flex: `${size} 1 0` }}
        />
      ))}
    </div>
  );
}
