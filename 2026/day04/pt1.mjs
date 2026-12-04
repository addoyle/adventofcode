import { lines } from '../../common.mjs';

const passes = (barcode, n) => {
  const chunks = barcode.reduce((a, v, i) => (i % n ? a.at(-1).push(v) : a.push([v]), a), []);
  let ins = Array(n).fill('?');
  return chunks.every(chunk => {
    // Equality
    if (chunk.join('') === ins.slice(0, chunk.length).join('')) {
      return true;
    }

    // Fill in ?'s with known info
    chunk.forEach((v, i) => {
      if (v !== '?' && ins[i] === '?') {
        ins[i] = v;
      }
    });

    // Check if known values match
    return chunk.every((v, i) => v === '?' || v === ins[i]);
  });
};

console.log(
  lines('./input.txt')
    .map(barcode => barcode.split(''))
    .reduce((total, barcode) => {
      for (let n = 1; n <= barcode.length; n++) {
        if (passes(barcode, n)) {
          return total + n;
        }
      }
      return total;
    }, 0)
);
