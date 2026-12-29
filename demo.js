// Klikabilan prikaz početnog ekrana. Ništa se ne čuva, sve traje dok je strana otvorena.
{
  const en = document.documentElement.lang === 'en';
  const img = en ? '../img/' : 'img/';
  const $ = id => document.getElementById(id);
  // Veličine u GB, pre i posle sabijanja LZX: baza programa CompactGUI, decembar 2026.
  const games = [
    { name: 'Hollow Knight', img: 'hollow-knight', steam: 367520, wall: 'ljubicasta', copies: 3, size: 7.129, archive: 1.383 },
    { name: 'Baldur’s Gate 3', img: 'baldurs-gate-3', steam: 1086940, wall: 'crvena', copies: 6, size: 156.535, archive: 138.584 },
    { name: 'Subnautica', img: 'subnautica', steam: 264710, wall: 'tirkizna', copies: 2, size: 7.099, archive: 3.807 },
    { name: 'The Witcher 3', img: 'witcher-3', steam: 292030, wall: 'crvena', copies: 5, size: 60.552, archive: 57.818 },
    { name: 'Stardew Valley', img: 'stardew-valley', steam: 413150, wall: 'tirkizna', copies: 4, size: 0.847, archive: 0.611 },
    { name: 'Elden Ring', img: 'elden-ring', steam: 1245620, wall: 'crvena', copies: 7, size: 59.584, archive: 59.067 },
    { name: 'Valheim', img: 'valheim', steam: 892970, wall: 'tirkizna', copies: 1, size: 1.847, archive: 1.364 },
    { name: 'Skyrim', img: 'skyrim', steam: 489830, wall: 'ljubicasta', copies: 5, size: 23.84, archive: 18.875 },
  ].map(g => ({ ...g, src: `omoti/${g.img}.png` })).concat([
    // Prave slike sa slobodnim licencama: slike.html. Bez veličina, jer za ove igre nemamo merenja.
    ['0 A.D.', '0ad', 'crvena', 4], ['Shattered Pixel Dungeon', 'shattered-pixel-dungeon', 'tirkizna', 2],
    ['Battle for Wesnoth', 'wesnoth', 'ljubicasta', 6], ['SuperTuxKart', 'supertuxkart', 'crvena', 1],
    ['SuperTux', 'supertux', 'tirkizna', 3], ['Endless Sky', 'endless-sky', 'ljubicasta', 5],
    ['Mindustry', 'mindustry', 'crvena', 2], ['OpenTTD', 'openttd', 'tirkizna', 7],
  ].map(([name, file, wall, copies]) => ({ name, src: `slobodne/${file}.jpg`, wall, copies })))
    .map(g => ({ ...g, packed: false, when: en ? 'today at 00:43' : 'danas u 00:43' }));
  let current = games[0];

  const plural = n => {
    if (en) return n === 1 ? 'backup' : 'backups';
    const d = n % 10, h = n % 100;
    if (d === 1 && h !== 11) return 'kopiju';
    return d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'kopije' : 'kopija';
  };
  const time = () => {
    const t = new Date().toLocaleTimeString('sr-Latn', { hour: '2-digit', minute: '2-digit', hour12: false });
    return en ? `today at ${t}` : `danas u ${t}`;
  };

  const size = gb => gb < 0.9995 ? `${Math.round(gb * 1000)} MB`
    : `${gb.toLocaleString(en ? 'en' : 'sr-Latn', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} GB`;

  function draw() {
    const g = current;
    $('back').src = `${img}banka-${g.wall}.png`;
    $('space').hidden = $('pack').hidden = !g.size;
    if (g.size) $('space').textContent = g.packed
      ? (en ? `Packed: ≈ ${size(g.archive)} instead of ${size(g.size)}.` : `Spakovana: ≈ ${size(g.archive)} umesto ${size(g.size)}.`)
      : (en ? `The game takes ${size(g.size)}. Its archive would be ≈ ${size(g.archive)}.` : `Igra zauzima ${size(g.size)}. Arhiva bi imala ≈ ${size(g.archive)}.`);
    $('pack').lastElementChild.textContent = g.packed ? (en ? 'Unpack' : 'Raspakuj') : (en ? 'Pack game' : 'Spakuj igru');
    $('game').textContent = current.name;
    $('state').innerHTML = en
      ? `Progress saved ${current.when}.<br>You have ${current.copies} ${plural(current.copies)} on this PC.`
      : `Napredak je sačuvan ${current.when}.<br>Imaš ${current.copies} ${plural(current.copies)} na ovom računaru.`;
    games.forEach((g, i) => {
      const b = $('games').children[i];
      b.setAttribute('aria-pressed', g === current);
      b.lastElementChild.textContent = g.when[0].toUpperCase() + g.when.slice(1);
    });
  }
  function say(text, pose, canUndo = false) {
    $('toast').firstElementChild.textContent = text;
    $('toast').classList.toggle('on', !!text);
    $('undo').hidden = !canUndo;
    $('pal').src = `${img}sefko-${pose}.png`;
  }

  $('games').innerHTML = games.map(g =>
    `<button type="button"><img src="${img}${g.src}" width="384" height="480" alt=""><b>${g.name}</b><small></small></button>`).join('');
  [...$('games').children].forEach((b, i) => b.addEventListener('click', () => {
    current = games[i];
    const row = $('steam'), card = row.children[i];
    if (card) row.scrollTo({ left: card.offsetLeft - row.firstElementChild.offsetLeft });
    say('', 'calm');
    draw();
  }));
  // Zvanični Steam okvir: partner.steamgames.com/doc/marketing/widget
  $('steam').innerHTML = games.filter(g => g.steam).map(g =>
    `<iframe src="https://store.steampowered.com/widget/${g.steam}/" title="${g.name}, Steam" width="460" height="190" loading="lazy"></iframe>`).join('');
  $('save').addEventListener('click', () => {
    current.copies++;
    current.when = time();
    say(en ? 'Saved. The older versions are still there.' : 'Sačuvano. Starije verzije su i dalje tu.', 'backup');
    draw();
  });
  $('restore').addEventListener('click', () => {
    current.copies++; // pre vraćanja se čuva i trenutno stanje
    say(en ? 'Restored. The state before it was saved too.' : 'Vraćeno. Sačuvano je i stanje pre toga.', 'restore', true);
    draw();
  });
  $('pack').addEventListener('click', () => {
    const g = current;
    g.packed = !g.packed;
    const freed = size(g.size - g.archive);
    if (!g.packed) say(en ? 'Unpacked. The game is ready to play.' : 'Raspakovano. Igra je spremna za igranje.', 'restore');
    else if (g.archive / g.size > 0.93) say(en ? `Packed, but it frees only ≈ ${freed}.` : `Spakovano, ali oslobađa samo ≈ ${freed}.`, 'calm');
    else say(en ? `Packed. ≈ ${freed} freed.` : `Spakovano. Oslobođeno ≈ ${freed}.`, 'cheer');
    draw();
  });
  $('undo').addEventListener('click', () => {
    say(en ? 'Undone. You are back where you were.' : 'Poništeno. Sve je kao pre vraćanja.', 'cheer');
    $('restore').focus();
  });
  draw();
}
