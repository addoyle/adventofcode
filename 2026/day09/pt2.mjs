import { lines } from '../../common.mjs';

const tiles = {
  '|': {
    label: '|',
    time: 2,
    connections: [
      [-1, 0],
      [1, 0]
    ]
  },
  '-': {
    label: '-',
    time: 3,
    connections: [
      [0, -1],
      [0, 1]
    ]
  },
  F: {
    label: 'F',
    time: 5,
    connections: [
      [0, 1],
      [1, 0]
    ]
  },
  ['7']: {
    label: '7',
    time: 7,
    connections: [
      [0, -1],
      [1, 0]
    ]
  },
  L: {
    label: 'L',
    time: 11,
    connections: [
      [-1, 0],
      [0, 1]
    ]
  },
  J: {
    label: 'J',
    time: 13,
    connections: [
      [-1, 0],
      [0, -1]
    ]
  },
  '#': {
    label: '#',
    time: 0,
    connections: []
  }
};
const grid = lines('./sample1.txt').map(line => line.split('').map(c => tiles[c]));

const toTileKey = conns =>
  conns
    .map(conn => conn.join(''))
    .toSorted((a, b) => a.localeCompare(b))
    .join(',');

const tilesByConn = new Map(Object.values(tiles).map(tile => [toTileKey(tile.connections), tile]));

const connectsTo = ([y, x], [oy, ox]) =>
  grid[oy][ox]?.connections.some(([cy, cx]) => {
    return cy + oy === y && cx + ox === x;
  });

// Corners
grid[0][0] = tiles.F;
grid[0].splice(-1, 1, tiles['7']);
grid.at(-1)[0] = tiles.L;
grid.at(-1).splice(-1, 1, tiles.J);

// Top edge obstructions
grid[0].forEach((tile, x) => {
  const row = grid[0];
  if (tile === tiles['#']) {
    x >= 0 && (row[x - 1] ??= tiles['7']);
    x < row.length - 1 && (row[x + 1] ??= tiles.F);
  }
});
// Bottom edge
grid.at(-1).forEach((tile, x) => {
  const row = grid.at(-1);
  if (tile === tiles['#']) {
    x >= 0 && (row[x - 1] ??= tiles.J);
    x < row.length - 1 && (row[x + 1] ??= tiles.L);
  }
});
// Left edge
grid.forEach((row, y) => {
  const tile = row[0];
  if (tile === tiles['#']) {
    y >= 0 && (grid[y - 1][0] ??= tiles.L);
    y < grid.length - 1 && (grid[y + 1][0] ??= tiles.F);
  }
});
// Right edge
grid.forEach((row, y) => {
  const tile = row.at(-1);
  if (tile === tiles['#']) {
    y >= 0 && (grid[y - 1][row.length - 1] ??= tiles.J);
    y < grid.length - 1 && (grid[y + 1][row.length - 1] ??= tiles['7']);
  }
});

const deduce = () => {
  let changed = true;
  while (changed) {
    changed = false;

    grid.forEach((row, y) => {
      row.forEach((c, x) => {
        const unknowns = [];

        // Unknown tile, can we infer it?
        if (!c) {
          const pos = [];
          const neg = [];
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ]
            .map(([dy, dx]) => [y + dy, x + dx])
            .filter(([cy, cx]) => {
              if (cy < 0 || cy >= grid.length || cx < 0 || cx >= row.length) {
                return false;
              }

              if (!grid[cy][cx]) {
                unknowns.push([cy, cx]);
              }

              return Boolean(grid[cy][cx]);
            })
            .forEach(([cy, cx]) => {
              if (connectsTo([y, x], [cy, cx])) {
                pos.push([cy, cx]);
              } else {
                neg.push([cy, cx]);
              }
            });

          // Exactly two positives, connect both sides
          if (pos.length === 2) {
            grid[y][x] = tilesByConn.get(toTileKey(pos.map(([py, px]) => [py - y, px - x])));
            changed = true;
          }
          // One pos, at least one neg, with only one unknown, connect pos to unknown
          else if (pos.length === 1 && neg.length && unknowns.length === 1) {
            grid[y][x] = tilesByConn.get(toTileKey([pos[0], unknowns[0]].map(([py, px]) => [py - y, px - x])));
            changed = true;
          }
          // No pos, at least one neg, two unknowns
          else if (!pos.length && neg.length && unknowns.length === 2) {
            grid[y][x] = tilesByConn.get(toTileKey(unknowns.map(([py, px]) => [py - y, px - x])));
            changed = true;
          }
        }
      });
    });
  }
};

const print = () => console.log(grid.map(row => row.map(tile => tile?.label ?? '.').join('')).join('\n'));

const createCircuit = ([y, x]) => {
  const loopEnds = grid[y][x].connections.toSpliced(1, 0, [0, 0], [0, 0]).map(([dy, dx]) => [y + dy, x + dx]);
  return {
    loopEnds,
    seen: new Set(loopEnds.map(coord => coord.join(',')))
  };
};

const follow = ({ loopEnds, seen }) => {
  const followEnd = (idx, prevIdx) => {
    while (true) {
      const [y, x] = loopEnds[idx];
      const [prevY, prevX] = loopEnds[prevIdx];
      const d = grid[y]?.[x]?.connections?.find(([dy, dx]) => y + dy !== prevY || x + dx !== prevX);
      if (!d) {
        break;
      }

      const next = [y + d[0], x + d[1]];
      const nextKey = next.join(',');

      // In a closed loop, abort
      if (seen.has(nextKey)) {
        return;
      }

      seen.add(nextKey);
      loopEnds[prevIdx] = [y, x];
      loopEnds[idx] = next;
    }
  };
  followEnd(0, 1);
  followEnd(3, 2);
};

deduce();

// Find disconnected circuits
const getCircuits = () =>
  grid.reduce((segments, row, y) => {
    row.forEach((tile, x) => {
      if (!tile || tile === tiles['#']) {
        return;
      }

      const key = [y, x].join(',');
      if (!segments.some(circuit => circuit.seen.has(key))) {
        const circuit = createCircuit([y, x]);
        follow(circuit);
        segments.push(circuit);
      }
    });

    return segments;
  }, []);

print();

while (grid.some(row => row.some(tile => !tile))) {
  const circuits = getCircuits();

  circuits.forEach(({ loopEnds }) => {
    const [startConns, endConns] = [
      [0, 1],
      [3, 2]
    ].map(([idx, prevIdx]) => {
      const [y, x] = loopEnds[idx];
      const [prevY, prevX] = loopEnds[prevIdx];
      return [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]
        .map(([dy, dx]) => [y + dy, x + dx])
        .filter(([cy, cx]) => {
          if (cy < 0 || cy >= grid.length || cx < 0 || cx >= grid[0].length) {
            return false;
          }

          // Connects to previous, exclude
          if (cy === prevY && cx === prevX) {
            return false;
          }

          // Connects to another circuit, valid connection
          if (connectsTo([cy, cx], [y, x])) {
            return true;
          }

          // Empty, valid connection
          if (!grid[cy][cx]) {
            return true;
          }

          // Otherwise false
          return false;
        });
    });

    const [[sy, sx], [psy, psx], [pey, pex], [ey, ex]] = loopEnds;

    // Strip out invalid connections
    [
      [startConns, [sy, sx], [psy, psx]],
      [endConns, [ey, ex], [pey, pex]]
    ]
      .map(([conns, ...other]) => [
        conns.filter(([cy, cx]) => {
          // Loop ends connect to one another, invalid
          if ((cy === sy && cx === sx) || (cy === ey && cx === ex)) {
            return false;
          }

          return true;
        }),
        ...other
      ])
      .forEach(([conns, [y, x], [prevY, prevX]]) => {
        // Only one left, make the connection
        if (conns.length === 1) {
          const [nextY, nextX] = conns[0];
          grid[y][x] = tilesByConn.get(
            toTileKey(
              [
                [prevY, prevX],
                [nextY, nextX]
              ].map(([py, px]) => [py - y, px - x])
            )
          );
        }
      });
  });

  deduce();
  print();
}

console.log(
  grid.reduce(
    (total, row, y) => total + row.reduce((sum, tile, x) => sum + (tile?.time ?? 0) * (1000 * x + y + 1), 0),
    0
  )
);
