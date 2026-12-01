import { lines } from '../../common.mjs';

const points = lines('./input.txt').map(line => line.split(',').map(Number));
const rects = points.flatMap((a, i) =>
  points.slice(i + 1).map(b => ({
    a,
    b,
    area: (Math.abs(a[0] - b[0]) + 1) * (Math.abs(a[1] - b[1]) + 1)
  }))
);

const isInside = ([y, x]) => {
  let inside = false;

  for (
    let i = 0, [ay, ax] = points[0], [by, bx] = points[1];
    i < points.length;
    i++,
      [ay, ax] = points[i % points.length],
      [by, bx] = points[(i + 1) % points.length]
  ) {
    // On an edge, valid
    if (
      (ax === bx &&
        x === ax &&
        y >= Math.min(ay, by) &&
        y <= Math.max(ay, by)) ||
      (ay === by && y === ay && x >= Math.min(ax, bx) && x <= Math.max(ax, bx))
    ) {
      return true;
    }

    // Cast horizontal ray and flip inside if the ray hits a vertical edge
    if (ax === bx && ay > y !== by > y && ax > x) {
      inside = !inside;
    }
  }

  return inside;
};

// Sort rects descending by area and then find the first one that's valid
console.log(
  rects
    .toSorted(({ area: a }, { area: b }) => b - a)
    .find(({ a: [ay, ax], b: [by, bx], area }) => {
      const minX = Math.min(ax, bx);
      const maxX = Math.max(ax, bx);
      const minY = Math.min(ay, by);
      const maxY = Math.max(ay, by);

      // Not all corners are inside
      if (
        ![
          [minY, minX],
          [minY, maxX],
          [maxY, minX],
          [maxY, maxX]
        ].every(isInside)
      ) {
        return false;
      }

      // Check if any edge enters the rectangle
      for (
        let i = 0, [eay, eax] = points[0], [eby, ebx] = points[1];
        i < points.length;
        i++,
          [eay, eax] = points[i % points.length],
          [eby, ebx] = points[(i + 1) % points.length]
      ) {
        // Vertical edge
        if (
          eax === ebx &&
          eax > minX &&
          eax < maxX &&
          Math.max(eay, eby) > minY &&
          Math.min(eay, eby) < maxY
        ) {
          return false;
        }
        // Horizontal edge
        else if (
          eay === eby &&
          eay > minY &&
          eay < maxY &&
          Math.max(eax, ebx) > minX &&
          Math.min(eax, ebx) < maxX
        ) {
          return false;
        }
      }

      return true;
    })?.area
);
