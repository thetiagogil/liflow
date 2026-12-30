/** Which title Início shows, by what is left to log and what was logged. */
export function chooseTitle(toLog: number, logged: number) {
  if (toLog > 0) return "toLog";

  return logged > 0 ? "allLogged" : "nothing";
}
