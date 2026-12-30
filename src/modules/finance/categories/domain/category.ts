export const categoryKinds = ["expense", "income"] as const;

export type CategoryKind = (typeof categoryKinds)[number];

export type Category = {
  id: string;
  kind: CategoryKind;
  name: string;
  isHidden: boolean;
};
