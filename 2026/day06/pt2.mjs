import { lines } from '../../common.mjs';

const expected = new Map([
  [1, [30, 47]],
  [2, [59, 29]],
  [3, [35, 56]]
]);

const lights = lines('./input.txt')
  .map(line => line.split(/[-,]/g).map(Number))
  .reduce((graph, [node, ...edges]) => {
    edges.forEach(edge => {
      graph.getOrInsert(node, new Set()).add(edge);
      graph.getOrInsert(edge, new Set()).add(node);
    });
    return graph;
  }, new Map());

const grid = [];

const shortestPathTo = (from, to, seen = new Set()) => {
  if (from === to) {
    return [from];
  }

  const node = lights.get(from);

  if (node.has(to)) {
    return [from, to];
  }

  seen.add(from);

  let gen = node
    .values()
    .filter(id => !seen.has(id))
    .map(id => (seen.add(id), { id, path: new Set([from, id]) }))
    .toArray();

  while (gen.length) {
    const done = gen.find(({ id }) => lights.get(id).has(to));
    if (done) {
      return done.path.add(to).values().toArray();
    }

    gen = gen.flatMap(({ id, path }) =>
      lights
        .get(id)
        .values()
        .filter(id => !seen.has(id))
        .map(id => (seen.add(id), { id, path: new Set(path).add(id) }))
        .toArray()
    );
  }

  return null;
};

const corners = lights
  .entries()
  .filter(([, next]) => next.size === 2)
  .map(([id]) => id)
  .toArray();

const [firstRow, firstCol, diagonal] = corners
  .slice(1)
  .map(corner => shortestPathTo(corners[0], corner))
  .toSorted((a, b) => a.length - b.length);

const lastRow = shortestPathTo(firstCol.at(-1), diagonal.at(-1));
const lastCol = shortestPathTo(firstRow.at(-1), diagonal.at(-1));

grid.push(firstRow);
firstCol.slice(1, -1).forEach((from, i) => grid.push(shortestPathTo(from, lastCol[i + 1])));
grid.push(lastRow);

const coordMap = grid => grid.reduce((map, row, y) => (row.forEach((id, x) => (map[id] = [y, x])), map), {});
const transpose = grid => grid[0].map((_, i) => grid.map(row => row[i]));
const flipX = grid => grid.map(row => row.toReversed());
const flipY = grid => grid.toReversed();

const orientations = [grid, transpose(grid)].flatMap(g => [g, flipX(g), flipY(g), flipY(flipX(g))]);

const getOffset = grid => {
  const cm = coordMap(grid);

  const offsets = expected
    .entries()
    .map(([id, [ey, ex]]) => [ey - cm[id][0], ex - cm[id][1]])
    .toArray();

  const [dy, dx] = offsets[0];

  return offsets.every(([y, x]) => y === dy && x === dx) ? [dy, dx] : null;
};

const oriented = orientations.find(g => getOffset(g) !== null);
const [dy, dx] = getOffset(oriented);
const cm = coordMap(oriented);

const getCoords = id => {
  const [y, x] = cm[id];
  return [y + dy, x + dx];
};

console.log(getCoords(2026).toReversed().join(','));
