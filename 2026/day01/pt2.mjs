import { lines } from '../../common.mjs';

let numZeroes = 0;

console.log(
  lines('./input.txt')
    .map(id => Number(id))
    .reduce((map, id) => {
      map.set(id, map.getOrInsert(id, 0) + 1);
      return map;
    }, new Map())
    .entries()
    .toArray()
    .toSorted(([, a], [, b]) => a - b)
    .slice(0, 3)
    .reduce((prod, [id]) => prod * id, 1)
);
