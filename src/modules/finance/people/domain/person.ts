export type Person = {
  id: string;
  name: string;
  isHidden: boolean;
  /** What they owe. Below zero, it is owed to them. */
  balanceCents: number;
};
