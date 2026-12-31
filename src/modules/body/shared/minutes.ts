/**
 * 175 becomes "2 h 55 min", 60 becomes "1 h" and 30 becomes "30 min". A number
 * never leaves its unit for another line.
 */
export function showMinutes(total: number): string {
  const all = Math.round(total);
  const hours = Math.floor(all / 60);
  const minutes = all % 60;

  return [
    hours > 0 && `${hours}\u00a0h`,
    (minutes > 0 || hours === 0) && `${minutes}\u00a0min`,
  ]
    .filter(Boolean)
    .join(" ");
}
