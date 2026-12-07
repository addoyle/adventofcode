import { lines } from '../../common.mjs';

const lights = lines('./input.txt')
  .map(line => line.split(/[-,]/g).map(Number))
  .reduce((graph, [node, ...edges]) => {
    edges.forEach(edge => {
      graph.getOrInsert(node, new Set()).add(edge);
      graph.getOrInsert(edge, new Set()).add(node);
    });
    return graph;
  }, new Map());

const shortestDistanceToEdge = (id, seen = new Set(), dist = 0) => {
  const node = lights.get(id);

  if (node.size < 4) {
    return dist;
  }

  seen.add(id);

  let gen = node
    .values()
    .filter(next => !seen.has(next))
    .toArray();

  while (gen.length) {
    dist++;

    if (gen.some(next => lights.get(next).size < 4)) {
      return dist;
    }

    gen = gen.flatMap(next =>
      lights
        .get(next)
        .values()
        .filter(next => !seen.has(next))
        .map(next => (seen.add(next), next))
        .toArray()
    );
  }

  return null;
};

const isCenter = id => {
  return (
    new Set(
      lights
        .get(id)
        .values()
        .map(next => shortestDistanceToEdge(next, new Set([id])))
    ).size === 1
  );
};

console.log(
  lights
    .entries()
    .filter(([, v]) => v.size === 4)
    .find(([k]) => isCenter(k))[0]
);
