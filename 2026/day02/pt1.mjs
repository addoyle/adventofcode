import { lines } from '../../common.mjs';

const waypoint = 'roygbv';

let totalDist = 0;
let c = 0;
lines('./input.txt')[0]
  .split('')
  .forEach(op => {
    totalDist += (waypoint + waypoint).indexOf(op, c + 1) - c;
    c = totalDist % waypoint.length;
  });
console.log(totalDist);
