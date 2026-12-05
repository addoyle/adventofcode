import { lines } from '../../common.mjs';

const actions = [
  // Apend
  {
    match: /^\d+$/,
    do: groups => value => Number(`${value ? value : ''}${groups[0]}`)
  },
  // Multiply
  {
    match: /^\*(\d+)$/,
    do: groups => value => value * Number(groups[1])
  },
  // Divide
  {
    match: /^\/(\d+)$/,
    do: groups => value => Math.floor(value / Number(groups[1]))
  },
  // Replace
  {
    match: /^(\d+)->(\d+)$/,
    do: groups => value => Number(value.toString().replaceAll(groups[1], groups[2]))
  },
  // Octal
  {
    match: /^oct$/,
    do: () => value => Number(value.toString(8))
  },
  // Backspace
  {
    match: /^bksp$/,
    do: () => value => Number(value.toString().slice(0, -1) || 0)
  }
];

const btns = lines('./input.txt')[0]
  .split(' ')
  .map(btn => btn.slice(1, -1))
  .map(btn => {
    const action = { ...actions.find(action => action.match.test(btn)) };
    action.do = action.do(action.match.exec(btn));
    return action;
  });

const possible = new Set();
const pending = [0];

while (pending.length) {
  const value = pending.pop();
  btns.forEach(btn => {
    const next = btn.do(value);
    if (next > 0 && next < 10000 && !possible.has(next)) {
      possible.add(next);
      pending.push(next);
    }
  });
}

console.log(possible.values().reduce((sum, val) => sum + val, 0));
