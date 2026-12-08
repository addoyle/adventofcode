import { lines } from '../../common.mjs';

const [seed, start, length] = lines('./input.txt')
  .map(line => line.split(': ')[1])
  .map(val => (Number.isNaN(Number(val)) ? val : Number(val)));

let hash = seed;
for (let n = 1; hash.length < start + length; n++) {
  hash += hash
    .slice(n - 1, 2 * n - 1)
    .split('')
    .toReversed()
    .join('');
}
console.log(hash.slice(start - 1, start + length - 1));
