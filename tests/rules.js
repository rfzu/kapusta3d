() => {
  function check(condition, label) {
    if (!condition) throw Error(label);
  }
  function campaign() {
    play();
    frame(last + 1500);
    check(clock === .05 && h === 320 && !ctx.imageSmoothingEnabled, 'frame limit and resolution');
    const volume = assaultSong.volume;
    showClip(2);
    soundtrack();
    check(assaultSong.loop && assaultSong.volume < volume, 'campaign dialogue music');
    endClip();
    reset();
    const door = cast(player.x, player.y, 1, 0);
    check(door.x === 6 && door.y === 4 && !door.side && door.z === 3.5 + inset, 'door depth');
    const target = makeEnemy(8.5, 4.5, 4);
    objects = [target];
    takeWeapon(3);
    takeWeapon(1);
    check(activeWeapon() === 3 && player.ammo === weapons[1].ammo + weapons[3].ammo, 'weapon priority');
    fire();
    check(target.hp === target.maxHp && !visible(target), 'closed door blocks shots');
    openTile(6, 4);
    fire();
    const damage = target.maxHp - target.hp;
    check(damage === weapons[3].damage, 'open door passes shots');
    player.power = 20;
    fire();
    check(target.hp === target.maxHp - 3 * damage, 'double damage');
    for (let stage = 1; stage <= 10; stage++) {
      player.stage = stage;
      enterFloor();
      const guns = objects.filter(o => o.type === 'weapon');
      const power = objects.filter(o => o.type === 'power');
      const id = {1:1, 3:2, 5:3}[stage];
      check(id ? guns.length === 1 && guns[0].id === id && (guns[0].x < 6) === (id === 1) :
            !guns.length, 'weapon placement ' + stage);
      check(power.length === Number([2,4,6,8].includes(stage)), 'bonus placement ' + stage);
    }
    for (const [id, distance, sinceDash, damage] of [[10,1,5,2], [10,4,5,1], [8,4,0,2], [8,4,5,1]]) {
      branch = id;
      raid = {lastDash: clock - sinceDash};
      check(raidShot({x:player.x + distance, y:player.y}, 1) === damage, 'raid bonus ' + id);
    }
  }

  function checkpoint(winter) {
    launchCity(false, winter);
    check(level.length === 46 && level.every(row => row.length === 60) && city.cells.length === 60 * 46,
          'district dimensions');
    check(city.cells.every(c => typeof c.floor === 'string' && typeof c.wall === 'string' &&
          typeof c.roof === 'string' && Number.isFinite(c.height)), 'city cell type');
    const key = winter ? 'voeslav' : 'kolos';
    const start = city[key].x;
    objects.push({type:'bullet', x:player.x, y:player.y});
    player.hp = 5;
    if (winter) saveGrinch(); else saveCity();
    const saved = city.checkpoint;
    const p = saved.player;
    check([saved.clock, p.x, p.y, p.a, p.power].every(Number.isFinite) &&
          [p.stage, p.kills, p.hp, p.maxHp, p.weapon, p.ammo].every(Number.isInteger) &&
          p.hp <= p.maxHp && weapons[p.weapon] && p.ammo >= 0, 'checkpoint player ' + key);
    check(saved.objects.every(o => typeof o.type === 'string' && Number.isFinite(o.x) &&
          Number.isFinite(o.y)), 'checkpoint actors ' + key);
    check(!saved.objects.some(o => o.type === 'bullet') && saved.level !== level &&
          saved.player !== player, 'checkpoint isolation ' + key);
    city[key].x = -1;
    launchCity(true, winter);
    check(player.hp === player.maxHp && saved.player.hp === 5 && city[key].x === start &&
          objects.includes(city[key]) && !saved.objects.includes(city[key]), 'checkpoint restore ' + key);
  }

  function district() {
    checkpoint(false);
    for (const drunk of [false, true]) {
      for (const strong of [false, true]) {
        Object.assign(city, {drunk, strong});
        unlockRelax();
        const gate = drunk && strong ? '.' : 'S';
        check(tile(41,36) === gate && tile(49,29) === gate, 'Relax access ' + drunk + '/' + strong);
      }
    }
  }

  function winter() {
    checkpoint(true);
    const bottles = objects.filter(o => o.type === 'bottle');
    const gift = objects.find(o => o.type === 'gift');
    check(bottles.length === 8 && bottles.filter(o => o.x < 32 && o.y >= 31).length === 5 &&
          bottles.filter(o => o.x >= 38 && o.y >= 31).length === 3, 'bottle distribution');
    const at = o => floor(o.y) * townW + floor(o.x);
    const {field} = cityDistances(at(player));
    for (const [x, y] of [[11,9], [8,13], [37,22], [42,10], [42,34]]) {
      check(tile(x,y) === 'D' && field[y*townW+x] >= 0, 'district door ' + x + ',' + y);
    }
    check([city.voeslav, city.lina, city.gosha, gift, ...bottles].every(o => field[at(o)] >= 0) &&
          field[at(objects.find(o => o.type === 'weapon' && o.id === 3))] < 0, 'pre-banquet routes');
    Object.assign(player, {x:gift.x, y:gift.y+1, a:-PI/2});
    check(aimTarget(1.2) === gift && !aimTarget(1.2, true), 'no automatic sabotage');
    sabotage(gift);
    check(holidayMood() === '80%' && city.checkpoint.progress.gifts === 4, 'gift mood');
    check(city.gosha.maxHp === 34 && city.ikonostas.maxHp === 36, 'shop boss health');
    for (const boss of [city.ikonostas, city.gosha]) {
      Object.assign(player, {x:boss.x, y:boss.y-2, hp:50});
      boss.cool = .56;
      const attack = () => {
        const dx = player.x - boss.x, dy = player.y - boss.y;
        holidayAttack(boss, 0, dx, dy, hypot(dx, dy));
      };
      attack();
      check(!boss.aim, 'early aim ' + boss.name);
      boss.cool = .55;
      attack();
      check(boss.aim, 'aim window ' + boss.name);
      const {x, y} = player;
      player.x++;
      boss.cool = 0;
      attack();
      const bullet = objects.at(-1);
      check(bullet.type === 'bullet' && abs((x-bullet.x)*bullet.vy - (y-bullet.y)*bullet.vx) < 1e-6,
            'locked aim ' + boss.name);
      const interval = boss.cool;
      boss.hp = boss.maxHp / 2;
      boss.cool = 0;
      attack();
      check(boss.cool < interval, 'enraged attack ' + boss.name);
      knockOut(boss);
      check(player.hp === 70, 'boss healing ' + boss.name);
    }
    check(holidayMood() === '75%', 'Gosha mood');
    bottles.forEach(o => sabotage(o));
    check(holidayMood() === '60%' && tile(47,22) === 'S', 'bottle mood and lock');
    knockOut(city.lina);
    check(holidayMood() === '50%' && tile(47,22) === '.', 'Lina mood and unlock');
    for (let mask = 0; mask < 32; mask++) {
      city.ikonostas.hp = mask & 1 ? 0 : 1;
      city.gosha.hp = mask & 2 ? 0 : 1;
      city.lina.hp = mask & 4 ? 0 : 1;
      city.gifts = mask & 8 ? 4 : 0;
      city.bottles = mask & 16 ? 8 : 7;
      check(banquetReady() === (mask === 31), 'banquet requirements ' + mask);
    }
    Object.assign(player, {x:48.5, y:22.5});
    check(enterBanquet() && film.id === 'igorSolo', 'solo entrance');
    endClip();
    sabotage(objects.find(o => o.type === 'fir'));
    launchCity(true, true);
    check(!film && city.burned && city.king.name === 'Игорь' && holidayMood() === '35%', 'solo retry');
    check(midnightCue === 38.5 && winterBpm === 150, 'midnight sync');
  }

  function pilgrimage() {
    cleared = new Set([10,8,7,9,6,5,4,2,3,11]);
    branch = 1;
    reset();
    check(raid.allies.length === 2 && player.maxHp === 135, 'goths and armour');
    const guard = cabbageGuard(player.x + 1, player.y);
    objects.push(guard);
    const y = player.y;
    rush();
    check(player.y < y - 1 && charge < dashCooldown && guard.hp === 1 &&
          guard.distractedUntil > clock, 'blink, ram, wave and stun');
    player.hp = 80;
    raid.hits = 3;
    raid.shots = 5;
    check(hikeHit(guard, 1) === 7 && raid.beam > 0, 'third shot and solar beam');
    takeWeapon(3);
    fire(guard);
    check(player.hp === 84 && shot < weapons[3].delay, 'mercy and rapid fire');
    wakeKeeper();
    raid.lastDash = clock - .4;
    tickHike(.01);
    check(player.lift > .3, 'bass jump');
    raid.lastDash = clock - 1;
    tickHike(.01);
    check(player.lift === 0, 'landing');
    cleared.clear();
    branch = 4;
    reset();
    wakeKeeper();
    check(keeper.hp < keeper.maxHp, 'spared guards weaken the keeper');
    branch = 10;
    reset();
    const inspector = cabbageGuard(player.x + .5, player.y);
    objects = [inspector];
    knockOut(inspector);
    check(objects.some(o=>o.type==='inspector'), 'inspector spawns');
    for(let i=0;i<60;i++)update(1/60);
    check(raid.tickets===1 && raid.small>.95 && ticketTime()>4, 'child ticket');
    const bullet=()=>({type:'bullet',x:player.x,y:player.y,vx:0,vy:0});
    objects = [bullet()];
    update(1/60);
    check(player.hp===100, 'ticket dodges guard bullets');
    objects = [];
    for(let i=0;i<330;i++)update(1/60);
    objects = [bullet()];
    update(1/60);
    check(raid.small<.01 && player.hp===93, 'ticket expires');
  }

  campaign();
  pilgrimage();
  district();
  winter();
}
