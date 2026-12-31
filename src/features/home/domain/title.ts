type Day = {
  toLog: number;
  logged: number;
  /** What the plan has for today, and how much of it is done. */
  planned: number;
  done: number;
};

/** Which title Início shows, by what is left to do and what was logged. */
export function chooseTitle({ toLog, logged, planned, done }: Day) {
  if (planned > 0) return toLog + planned > done ? "toDo" : "allDone";
  if (toLog > 0) return "toLog";

  return logged > 0 ? "allLogged" : "nothing";
}
