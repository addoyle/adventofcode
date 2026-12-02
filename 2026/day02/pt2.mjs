import { lines } from '../../common.mjs';

const waypoint = 'roygbv';

const countMap = lines('./sample4.txt')[0]
  .split('')
  .reduce((map, c) => map.set(c, map.getOrInsert(c, 0) + 1), new Map());

let totalDist = 0;
let c = waypoint[0];
console.log(c);
// lines('./sample1.txt')[0]
//   .split('')
//   .forEach(op => {
//     totalDist += (waypoint + waypoint).indexOf(op, c + 1) - c;
//     c = totalDist % waypoint.length;
//   });
// console.log(totalDist);
