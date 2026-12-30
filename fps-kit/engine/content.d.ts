type Art = {name:string, image:string}
type Wall = Art & {color?:string, gate?:boolean}
type Weapon = Art & {damage:number, delay:number, range:number, shots:number, spread?:number}
type Enemy = Art & {
  kind:"enemy", size:number, hp:number, speed:number, attack:"melee"|"shot"|"fan",
  damage:number, delay:number, attackImage?:string, windup?:number, bulletSpeed?:number,
  shots?:number, spread?:number, phase?:number, rageShots?:number, rageDelay?:number,
  boss?:boolean, onDefeat?:string
}
type Item = Art & {size:number} & (
  {kind:"heal"|"weapon", value:number} | {kind:"prop"|"exit"|"key"|"checkpoint"}
)
type Variant = {base:string} & Partial<Enemy | Item>
export type Game = {
  title:string, intro:string, ending:string, defeat?:string, accent:string,
  health:number, speed:number, dash?:number, sky?:"orbit"|"deck", cover?:string,
  walls:Record<string,Wall>, weapons:Weapon[], actors:Record<string,Enemy | Item | Variant>
}
export type Level = {
  name:string, map:string[], story?:string, objective?:string, sky?:Game["sky"]
}
