async standalone => {
  function check(condition, label) {
    if (!condition) throw Error(label);
  }
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const positive = n => Number.isFinite(n) && n > 0;

  check(chapters.length === 10 && fortressMaterials.length === chapters.length, 'campaign floors');
  check(chapters.filter(row => row[7]).length === 6 && new Set(secrets).size === 4, 'posters and secrets');
  for (const [i, row] of chapters.entries()) {
    const [title, path, key, exit] = row;
    const label = 'chapter ' + (i + 1);
    check([7, 8].includes(row.length) && text(title) && row.slice(4).every(text), label + ' artwork');
    if (i === 8) {
      check(path === '' && key === '' && exit === '', 'final arena');
      continue;
    }
    const rooms = 'ABCDEFGHIJKL';
    const edges = path.split(' ');
    check(/^[A-L]$/.test(key) && /^[A-L]$/.test(exit) && key !== exit, label + ' key/exit');
    check(new Set(edges).size === edges.length, label + ' duplicate corridor');
    const reached = new Set('A');
    for (const edge of edges) {
      const a = rooms.indexOf(edge[0]), b = rooms.indexOf(edge[1]);
      check(/^[A-L]{2}$/.test(edge) && (b - a === 4 || (b - a === 1 && a % 4 !== 3)),
            label + ' invalid corridor ' + edge);
    }
    for (const room of reached) {
      for (const [a, b] of edges) {
        if (room === a) reached.add(b);
        if (room === b) reached.add(a);
      }
    }
    check(reached.size === rooms.length, label + ' disconnected rooms');
    const {rows, spawns, tiles} = episodeFloor(i + 1);
    check(rows.every(line => line.length === rows[0].length && /^[#.DEKam?S]+$/.test(line)), label + ' tiles');
    check(spawns.every(([x, y, role]) => [x, y, role].every(Number.isInteger) && castNames[role]),
          label + ' enemy');
    check(tiles.every(t => episodeGroups[1].includes(t.name)), label + ' missing art');
  }

  check(weapons.length === 4, 'weapon count');
  for (const [id, gun] of weapons.entries()) {
    check(text(gun.name) && [gun.damage, gun.delay, gun.range, gun.pitch].every(positive) &&
          Number.isInteger(gun.ammo) && (id ? gun.ammo > 0 : gun.ammo === 0), 'weapon stats ' + id);
  }
  check(readingOrder.length === 11 && new Set(readingOrder).size === 11, 'ascent order');
  for (const id of readingOrder) {
    const plan = raids[id], lesson = teaching[id];
    check(spheres[id] && plan && [id, plan.start, plan.key, plan.cache].every(n => plan.rooms.includes(n)) &&
          plan.rooms.every(n => spheres[n]), 'raid rooms ' + id);
    check(lesson && Number.isInteger(lesson.ok) && lesson.answers[lesson.ok] &&
          lesson.refs.every(ref => Object.hasOwn(library, ref)), 'lesson references ' + id);
  }
  for (const [id, [title, duration, lines]] of Object.entries(clips)) {
    check(text(title) && positive(duration) && lines.length && lines[0][0] === 0, 'clip ' + id);
    let previous = -1;
    for (const [at, speaker, line] of lines) {
      check(Number.isFinite(at) && previous < at && at < duration && text(speaker) && text(line),
            'clip timing ' + id + ' at ' + at);
      previous = at;
    }
  }

  const images = {};
  for (const number of [1, 2, 3, 4]) {
    await prepareEpisode(number);
    for (const name of episodeGroups[number]) {
      const img = artwork[name]?.[0] ?? pictures[name];
      check(img?.naturalWidth > 0 && img.naturalHeight > 0, 'image ' + name);
      check(img.src.startsWith('data:image/') === standalone, 'image source ' + name);
      images[name] = [img.naturalWidth, img.naturalHeight];
    }
  }
  for (const [sheet, frames] of Object.entries(winterFrames)) {
    const img = winterImages[sheet];
    for (const [index, rect] of frames.entries()) {
      const [x, y, width, height] = rect;
      check(img && rect.length === 4 && rect.every(Number.isInteger) && x >= 0 && y >= 0 &&
            width > 0 && height > 0 && x + width <= img.naturalWidth && y + height <= img.naturalHeight,
            'atlas bounds ' + sheet + ' frame ' + index);
    }
  }
  return {groups: episodeGroups, images};
}
