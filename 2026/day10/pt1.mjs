import { lines } from '../../common.mjs';

console.log(
  lines('./input.txt')
    .reduce(
      (gs, line) => {
        if (!line) {
          gs.push([]);
        } else {
          gs.at(-1).push(line);
        }
        return gs;
      },
      [[]]
    )
    .reduce((prod, grid) => {
      const robots = [];
      grid.forEach((row, y) =>
        row.split('').forEach((c, x) => {
          if (c === '@') {
            robots.push([y, x]);
          }
        })
      );

      return (
        prod *
        robots.reduce((sum, robot) => {
          let gen = [{ p: robot, seen: new Set(robot.join(',')) }];
          let steps = 0;
          while (true) {
            let nextGen = [];
            for (let {
              p: [y, x],
              seen
            } of gen) {
              if (grid[y][x] === 'S') {
                return sum + steps;
              }

              nextGen.push(
                ...[
                  [1, 0],
                  [-1, 0],
                  [0, 1],
                  [0, -1]
                ]
                  .map(([dy, dx]) => [dy + y, dx + x])
                  .filter(([ny, nx]) => !seen.has([ny, nx].join(',')) && grid[ny][nx] !== '#')
                  .map(p => ({ p, seen: new Set([...seen, p.join(',')]) }))
              );
            }
            gen = nextGen;
            steps++;
          }
        }, 0)
      );
    }, 1)
);
