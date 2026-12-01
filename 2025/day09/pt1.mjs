import { lines } from '../../common.mjs';

const points = lines('./input.txt').map(line => line.split(',').map(Number));
const [[, , bl, tl], [, , br, tr]] = [
  points.toSorted(([, a], [, b]) => a - b),
  points.toSorted(([, a], [, b]) => b - a)
].map(pts =>
  pts.reduce(
    ([minY, maxY, b, t], p) => {
      const [y, x] = p;
      return [
        Math.min(minY, y),
        Math.max(maxY, y),
        y < minY ? (b.push(p), b) : b,
        y > maxY ? (t.push(p), t) : t
      ];
    },
    [Infinity, -Infinity, [], []]
  )
);
let maxArea = 0;
let bestPair;
[
  [bl, tr, 1],
  [tl, br, -1]
].forEach(([a, b, dir]) => {
  a.forEach(([ay, ax]) =>
    b.forEach(([by, bx]) => {
      if (bx > ax && dir * (by - ay) >= 0) {
        const area = (bx - ax + 1) * (Math.abs(by - ay) + 1);
        if (area > maxArea) {
          maxArea = area;
          bestPair = [
            [ay, ax],
            [by, bx]
          ];
        }
      }
    })
  );
});
console.log({ maxArea, bestPair });
