import { lines } from '../../common.mjs';

const waypoint = 'roygbv';
const len = waypoint.length;

const countMap = lines('./input.txt')[0]
  .split('')
  .reduce((map, c) => map.set(c, map.getOrInsert(c, 0) + 1), new Map());

let totalDist = 0;
let last = 0;
let c = 0;
let move = len;
while (countMap.size) {
  const k = waypoint[c];
  const num = countMap.get(k);

  if (num) {
    countMap.delete(k);
    totalDist += (num - 1) * len + move;
    move = len;
    last = c;
  }

  move--;
  c = (last + move) % len;
}

console.log(totalDist);
