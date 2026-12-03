import { lines } from '../../common.mjs';

const trees = lines('./input.txt')
  .map(line => line.split(''))
  .reduce(
    (map, line, y) => (
      line.forEach((c, x) => c === '#' && map.set(y, (map.getOrInsert(y, new Set()).add(x), map.get(y)))), map
    ),
    new Map()
  );

const hasSquare = ([y1, x1], [y2, x2]) => {
  const [rise, run] = [y2 - y1, x2 - x1];
  return (
    trees.get(y1)?.has(x1) &&
    trees.get(y2)?.has(x2) &&
    trees.get(y1 + run)?.has(x1 - rise) &&
    trees.get(y1 + run + rise)?.has(x1 - rise + run)
  );
};

console.log(
  trees.entries().reduce(
    (total, [y, row]) =>
      total +
      row.values().reduce(
        (count, x) =>
          count +
          trees
            .entries()
            .filter(([y2]) => y2 >= y)
            .flatMap(([y2, irow]) =>
              irow
                .values()
                .filter(x2 => x2 > x && hasSquare([y, x], [y2, x2]))
                .toArray()
            )
            .toArray().length,
        0
      ),
    0
  )
);
