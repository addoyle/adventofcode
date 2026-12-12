import { lines } from '../../common.mjs';

let acc = 2026;

lines('./input.txt')
  .map(line => line.split(' = ')[1].split(' '))
  .forEach(([a, op, b, iff, l, cmp, r]) => {
    const val = (a === 'acc' ? acc : Number(a)) + (op === '+' ? 1 : -1) * (b === 'acc' ? acc : Number(b));
    acc = iff ? ((cmp === '>' ? acc > Number(r) : acc < Number(r)) ? val : acc) : val;
  });

console.log(acc);
