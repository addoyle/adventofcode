import { lines } from '../../common.mjs';

const keyRefs = new Map();
const insts = lines('./input.txt')
  .map(line => line.split(' is '))
  .map(([k, v]) => {
    if (v.startsWith('at ')) {
      const [x, y] = v.split('at ')[1].split(',').map(Number);
      return [k, () => [x, y]];
    }

    if (v.startsWith('between ')) {
      const [a, b] = v.split('between ')[1].split(' and ');
      keyRefs.getOrInsert(k, []).push(a, b);
      return [
        k,
        () => {
<<<<<<< HEAD
          const [[ax, ay], [bx, by]] = [a, b].map(l => insts.get(l)());
=======
          const [[ax, ay], [bx, by]] = [a, b].map(l => getResolved(l)());
>>>>>>> 471dd11 (Finished day 7 pt1, started on pt2)
          return [ax + (bx - ax) / 2, ay + (by - ay) / 2];
        }
      ];
    }

    const [d, [from]] = v.split(' from ').map(p => p.split(',').map(n => (Number.isNaN(Number(n)) ? n : Number(n))));
    keyRefs.getOrInsert(k, []).push(from);
    return [k, () => getResolved(from)().map((n, i) => n + d[i])];
  })
  .reduce((map, [k, v]) => (map.getOrInsert(k, []).push(v), map), new Map());

const getResolved = k => {
  const inst = insts.get(k);

  // Exists and there's only one
  if (inst && inst.length === 1) {
    return inst[0];
  }

  // Search for matching keyref
  if (inst) {
    console.log();
  }
};

console.log(getResolved('X')().join(','));
