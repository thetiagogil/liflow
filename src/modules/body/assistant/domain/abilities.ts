/** What a key may do besides reading. The database has the same list. */
export const abilityNames = ["add", "change", "delete"] as const;

export type Ability = (typeof abilityNames)[number];

/** Goes up when what a person agrees to changes: `body.assistant` in pt.json. */
export const textVersion = 1;

export type Connection = {
  /** Such as "2026-12-30". */
  agreedOn: string;
  may: Ability[];
};
