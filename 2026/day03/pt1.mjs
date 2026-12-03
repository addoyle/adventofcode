import { lines } from '../../common.mjs';

const trees = lines('./input.txt')
  .map(line => line.split(''))
  .reduce(
    (map, line, y) => (
      line.forEach((c, x) => c === '#' && map.set(y, (map.getOrInsert(y, new Set()).add(x), map.get(y)))), map
    ),
    new Map()
  );

console.log(
  trees.entries().reduce(
    (total, [y, set]) =>
      total +
      set.values().reduce(
        (count, x) =>
          count +
          set
            .values()
            .filter(x2 => x2 > x && [x, x2].every(corner => trees.get(y + x2 - x)?.has(corner)))
            .toArray().length,
        0
      ),
    0
  )
);
