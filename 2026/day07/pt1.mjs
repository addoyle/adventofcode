import { lines } from '../../common.mjs';

const insts = new Map(
  lines('./input.txt')
    .map(line => line.split(' is '))
    .map(([k, v]) => {
      if (v.startsWith('at ')) {
        const [x, y] = v.split('at ')[1].split(',').map(Number);
        return [k, () => [x, y]];
      }

      if (v.startsWith('between ')) {
        const [a, b] = v.split('between ')[1].split(' and ');
        return [
          k,
          () => {
            const [[ax, ay], [bx, by]] = [a, b].map(l => insts.get(l)());
            return [ax + (bx - ax) / 2, ay + (by - ay) / 2];
          }
        ];
      }

      const [d, [from]] = v.split(' from ').map(p => p.split(',').map(n => (Number.isNaN(Number(n)) ? n : Number(n))));

      return [
        k,
        () =>
          insts
            .get(from)()
            .map((n, i) => n + d[i])
      ];
    })
);

console.log(insts.get('SHOVEL')().join(','));
