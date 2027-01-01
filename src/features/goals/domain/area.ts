import { z } from "zod";

/** The module a goal or a habit belongs to. Empty is the whole app. */
export const areaValue = z
  .union([
    z.enum(["finance", "fitness", "health"]),
    z.literal("").transform(() => null),
  ])
  .default(null);
