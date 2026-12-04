import { lines } from '../../common.mjs';

const machines = lines('./sample.txt')
  .map(machine => /\[(.+?)\] ((\(.+?\) )+)\{(.+?)\}/.exec(machine))
  .map(([match, diagram, schematics, _, joltages], m) => ({
    indicators: ((diagramExpected, joltage) =>
      diagramExpected.map((expected, i) => ({
        expected,
        joltage: joltage[i],
        state: false
      })))(
      diagram.split('').map(c => c === '#'),
      joltages.split(',').map(Number)
    ),
    buttons: schematics
      .trim()
      .split(' ')
      .map(scheme => scheme.slice(1, -1).split(',').map(Number)),
    get on() {
      return this.indicators.every(({ expected, state }) => expected === state);
    },
    test(presses) {
      const clone = Object.defineProperties({}, Object.getOwnPropertyDescriptors(this));
      clone.indicators = structuredClone(this.indicators);
      presses.forEach(press => {
        clone.press(press);
      });
      return clone.on;
    },
    press(button) {
      this.buttons[button].forEach(wire => {
        this.indicators[wire].state = !this.indicators[wire].state;
      });
    }
  }));

const machine = machines[0];

console.log(machine.test([4, 5]));
