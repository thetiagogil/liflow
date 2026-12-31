type Point = [x: number, y: number];

/**
 * The path of a soft line through all the points. It never goes above or below
 * two points that follow each other, so it doesn't show what didn't happen.
 */
export function drawLine(points: Point[]): string {
  const slopes = points.slice(1).map(([x, y], index) => {
    const [beforeX, beforeY] = points[index]!;
    return (y - beforeY) / (x - beforeX);
  });
  // Flat where the line turns, and at both ends.
  const tilts = points.map((_, index) => {
    const before = slopes[index - 1] ?? 0;
    const after = slopes[index] ?? 0;
    return before * after > 0 ? (2 * before * after) / (before + after) : 0;
  });

  return points
    .map(([x, y], index) => {
      const before = points[index - 1];
      if (!before) return `M${x},${y}`;

      const third = (x - before[0]) / 3;
      const first = `${before[0] + third},${before[1] + third * tilts[index - 1]!}`;
      const second = `${x - third},${y - third * tilts[index]!}`;
      return `C${first} ${second} ${x},${y}`;
    })
    .join(" ");
}
