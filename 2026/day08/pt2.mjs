import { lines } from '../../common.mjs';

const [seed, start, length] = lines('./input.txt')
  .map(line => line.split(': ')[1])
  .map(val => (Number.isNaN(Number(val)) ? val : Number(val)));
const paddedStart = 100_000_000_000_000 + start;

const getIteration = p => Math.ceil((Math.sqrt(1 + 8 * (p - seed.length)) - 1) / 2);

for (let i = 0; i < length; i++) {
  console.log(getIteration(paddedStart + i));
}

// L = Lseed + (n * (n + 1)) / 2
// Solve for n
// L - Lseed = n(n+1) / 2
// 2(L - Lseed) = n^2 + n
// 0 = n^2 + n - 2(L - Lseed)
// n = (-1 + sqrt(1 + 8(L - Lseed))) / 2
