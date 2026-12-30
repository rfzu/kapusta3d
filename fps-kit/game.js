// @ts-check
/** @type {import("./engine/content").Game} */
globalThis.GAME = {
  title: "Сигнал-7",
  defeat: "Потеря связи",
  intro: "Орбитальная станция замолчала. Верните питание и запустите аварийный передатчик.",
  ending: "Сигнал принят. На горизонте зажглись ответные огни.",
  accent: "#ffb43c",
  health: 100, speed: 3.8, dash: 2.1, sky: "orbit",
  walls: {
    "#": {name:"Стена", image:"art/wall.svg", color:"#435464"},
    "%": {name:"Опора", image:"art/beam.svg", color:"#ad6740"},
    "D": {name:"Шлюз", image:"art/gate.svg", color:"#b5534e", gate:true}
  },
  weapons: [
    {name:"Импульс", image:"art/gun.svg", damage:2, delay:0.29, range:14, shots:1},
    {name:"Каскад", image:"art/burst.svg", damage:2, delay:0.20, range:16, shots:3}
  ],
  actors: {
    "E": {kind:"exit", name:"Выход", image:"art/exit.svg", size:0.96},
    "*": {kind:"key", name:"Батарея", image:"art/cell.svg", size:0.52},
    "+": {kind:"heal", name:"Ремкомплект", image:"art/repair.svg", size:0.42, value:35},
    "!": {kind:"weapon", name:"Каскад", image:"art/upgrade.svg", size:0.55, value:1},
    "o": {kind:"checkpoint", name:"Маяк", image:"art/beacon.svg", size:0.74},
    "d": {kind:"enemy", name:"Искатель", image:"art/drone.svg", size:0.64,
          hp:6, speed:1.55, attack:"melee", damage:10, delay:1.2},
    "s": {kind:"enemy", name:"Стрелок", image:"art/sentry.svg", size:0.83,
          hp:10, speed:0.82, attack:"shot", damage:9, delay:1.65, windup:0.5},
    "B": {base:"s", name:"Смотритель", image:"art/core.svg", size:1.04, boss:true,
          hp:66, speed:1.12, attack:"fan", damage:10, delay:1.45, windup:0.55,
          shots:3, spread:0.23, phase:0.5, rageShots:5, rageDelay:1.05, bulletSpeed:4.7}
  }
};
