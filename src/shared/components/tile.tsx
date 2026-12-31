import { Icon, type IconName } from "./icon";

const colours = {
  finance: "bg-finance/12 text-finance",
  violet: "bg-violet/12 text-violet",
  green: "bg-green/12 text-green",
  orange: "bg-orange/12 text-orange",
  pink: "bg-pink/12 text-pink",
  red: "bg-red/12 text-red",
  teal: "bg-teal/12 text-teal",
  steel: "bg-steel/12 text-steel",
  muted: "bg-muted/12 text-muted",
  /** Only for the sign of Claude. */
  claude: "bg-claude/12 text-claude",
  /** The full colour of the module around it, for the module itself. */
  module: "bg-module text-surface",
};

export type TileColour = Exclude<keyof typeof colours, "claude">;

type TileProps = { icon: IconName; colour: keyof typeof colours };

/** A small round picture on its own colour, to tell things apart at a glance. */
export function Tile({ icon, colour }: TileProps) {
  return (
    <span
      aria-hidden="true"
      // Only for show, so with large text it gives its room to the words.
      className={`flex size-10 shrink-0 items-center justify-center rounded-full @max-3xs:hidden ${colours[colour]}`}
    >
      <Icon name={icon} />
    </span>
  );
}
