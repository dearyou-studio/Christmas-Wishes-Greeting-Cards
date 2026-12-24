/*
 * Dear You: original illustration library.
 * Every picture on the site is drawn here as SVG, from the same small set of
 * shapes. Scenes on the page use CSS variables, so they change with the theme.
 * Scenes on cards use fixed colours, so they can be exported as an image.
 */
(() => {
  const base = {
    red: '#cf2e41', redSh: '#a11d35', pink: '#f2777f', gold: '#eda93b', goldSh: '#cf8426',
    teal: '#2b7a78', cream: '#ffeccd', trim: '#fff8ec', glow: '#ffd36b', pane: '#6d2c3c',
    wood: '#8a4b2a', woodSh: '#66331c', ink: '#3a1c08', fur: '#e8702f', furSh: '#c65420',
    skin: '#f9c9a8', skinSh: '#eda783', white: '#fffaf3', whiteSh: '#ecd6d0', bird: '#7b4a33', birdSh: '#5a3223'
  };
  const PALETTES = {
    berry: {
      ...base, sky1: '#f58d86', sky2: '#fbb8a4', sky3: '#ffe2cc', moon: '#fff3dc', star: '#fff6e6',
      hillFar: '#f3a5a0', hillMid: '#f9cdc4', hillNear: '#fde0d9', snow: '#fff8f4', snowSh: '#f3d2d1',
      fir: '#1f6154', firSh: '#144a41', firFar: '#cf8a8b'
    },
    pine: {
      ...base, sky1: '#93c9b9', sky2: '#c9e4d3', sky3: '#fbf0d6', moon: '#fffbe6', star: '#ffffff',
      hillFar: '#a2cdbd', hillMid: '#c3dfd1', hillNear: '#dfeee4', snow: '#fbfdf7', snowSh: '#cbe0d6',
      fir: '#1d5f4c', firSh: '#12483a', firFar: '#7cb09d'
    },
    midnight: {
      ...base, sky1: '#101b3f', sky2: '#2c3d78', sky3: '#8173a6', moon: '#ffeec2', star: '#ffeec2',
      hillFar: '#46558f', hillMid: '#7485bd', hillNear: '#aab7df', snow: '#eef1fb', snowSh: '#b9c4e6',
      fir: '#1a5058', firSh: '#103841', firFar: '#3c5088'
    }
  };
  // The page itself: rosy dusk in the light theme, moonlight in the dark one.
  const NIGHT = {
    ...PALETTES.midnight, snow: '#c6d0ee', snowSh: '#98a6d3', hillNear: '#8d9ccc', hillMid: '#6474ad', hillFar: '#3d4b84',
    red: '#b82b42', redSh: '#851c35', pink: '#c85c70', gold: '#d4943a', goldSh: '#a86b25', teal: '#23606f',
    cream: '#e8d0b8', trim: '#f6e9dc', pane: '#2b2347', wood: '#6f3e2b', woodSh: '#4a2620', ink: '#24101a',
    white: '#eef0fa', whiteSh: '#b4bfe2'
  };
  const names = Object.keys(PALETTES.berry);
  const vars = (palette) => names.map((name) => `--art-${name}:${palette[name]}`).join(';');
  const style = document.createElement('style');
  style.textContent = `:root{${vars(PALETTES.berry)}}:root[data-theme="dark"]{${vars(NIGHT)}}`;
  document.head.append(style);
  const LIVE = Object.fromEntries(names.map((name) => [name, `var(--art-${name})`]));

  let uid = 0;
  const at = (x, y, s, body, attrs = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g ${attrs}>${body}</g></g>`;
  const n = (value) => Math.round(value * 10) / 10;

  /* ---------- nature ---------- */

  function firTier(w, t, b) {
    const h = b - t;
    const side = (d) => [
      `C${n(d * w * .2)} ${n(t + h * .5)} ${n(d * w * .6)} ${n(b - h * .22)} ${n(d * w)} ${n(b - 6)}`,
      `Q${n(d * w * .98)} ${n(b + 6)} ${n(d * w * .78)} ${n(b + 2)}Q${n(d * w * .62)} ${n(b + 14)} ${n(d * w * .42)} ${n(b + 5)}Q${n(d * w * .2)} ${n(b + 16)} 0 ${n(b + 6)}`
    ].join('');
    return { left: `M0 ${t}${side(-1)}Z`, right: `M0 ${t}${side(1)}Q${n(-w * .16)} ${n(t + h * .55)} 0 ${t}Z`,
      snow: `M0 ${t - 2}C${n(-w * .2)} ${n(t + h * .5)} ${n(-w * .6)} ${n(b - h * .22)} ${n(-w)} ${n(b - 6)}Q${n(-w * .82)} ${n(b - 2)} ${n(-w * .68)} ${n(b - h * .13)}Q${n(-w * .54)} ${n(b - h * .08)} ${n(-w * .42)} ${n(b - h * .27)}Q${n(-w * .24)} ${n(b - h * .28)} ${n(-w * .17)} ${n(t + h * .5)}Q${n(-w * .02)} ${n(t + h * .5)} ${n(w * .1)} ${n(t + h * .28)}Z` };
  }

  function fir(p, tiers = 4, snow = true) {
    let out = `<path d="M-9-34h18v36q-9 5-18 0z" fill="${p.woodSh}"/>`;
    for (let i = 0; i < tiers; i += 1) {
      const k = i / tiers;
      const tier = firTier(98 * (1 - k * .74), -130 - i * 62, -24 - i * 66 + i * 4);
      out += `<path d="${tier.left}" fill="${p.fir}"/><path d="${tier.right}" fill="${p.fir}"/><path d="${tier.right}" fill="${p.firSh}"/>`;
      if (snow) out += `<path d="${tier.snow}" fill="${p.snow}"/>`;
    }
    return out;
  }

  const farFir = (fill) => `<path d="M0-120C8-84 22-60 32-46Q24-42 18-44 30-20 44-6 0 6-44-6-30-20-18-44-24-42-32-46-22-60 0-120Z" fill="${fill}"/>`;

  function flakes(p, w, h, count, seed = 7) {
    let out = '';
    for (let i = 0; i < count; i += 1) {
      const x = (Math.sin((i + 1) * 12.9898 * seed) * 43758.5453) % 1;
      const y = (Math.sin((i + 1) * 78.233 * seed) * 12543.123) % 1;
      out += `<circle cx="${n(Math.abs(x) * w)}" cy="${n(Math.abs(y) * h)}" r="${n(2.4 + (i % 4) * 1.3)}"/>`;
    }
    return `<g fill="${p.white}" opacity=".92">${out}</g>`;
  }

  /* ---------- buildings ---------- */

  function windowPane(p, x, y, w, h, lit, i) {
    return `<g><rect x="${n(x - 3)}" y="${n(y - 3)}" width="${n(w + 6)}" height="${n(h + 6)}" rx="3" fill="${p.trim}"/>`
      + `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${p.pane}"/>`
      + (lit ? `<rect class="lit lit-${i % 5}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${p.glow}"/>` : '')
      + `<path d="M${n(x + w / 2)} ${n(y)}v${n(h)}M${n(x)} ${n(y + h * .42)}h${n(w)}" stroke="${p.trim}" stroke-width="2.4"/>`
      + `<path d="M${n(x - 6)} ${n(y + h + 5)}q${n(w / 2 + 6)}-9 ${n(w + 12)} 0z" fill="${p.snow}" stroke="${p.snow}" stroke-width="4" stroke-linejoin="round"/></g>`;
  }

  const wreath = (p, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${p.fir}" stroke-width="${n(r * .7)}"/><circle cx="${x - r * .7}" cy="${y - r * .5}" r="${n(r * .24)}" fill="${p.gold}"/><circle cx="${x + r * .8}" cy="${y - r * .2}" r="${n(r * .24)}" fill="${p.gold}"/><path d="M${x} ${n(y + r)}l${n(-r * .7)} ${n(r * .75)}h${n(r * .55)}l${n(r * .15)}${n(-r * .4)} ${n(r * .15)} ${n(r * .4)}h${n(r * .55)}z" fill="${p.red}"/>`;

  const smoke = (p, x, y) => `<g fill="${p.white}" opacity=".85"><circle class="puff" cx="${x}" cy="${y}" r="9"/><circle class="puff puff-b" cx="${x}" cy="${y}" r="9"/><circle class="puff puff-c" cx="${x}" cy="${y}" r="9"/></g>`;

  // Origin: bottom left corner of the building.
  function house(p, o) {
    const id = `dy${(uid += 1)}`;
    const { w, h, rh = 62, roof = 'gable', wall = p.red, cols = 2, rows = 2, door = true, doorFill = p.teal, chimney = true, sign = '' } = o;
    const peak = -(h + rh);
    let body;
    let caps = '';
    if (roof === 'step') {
      const s = rh / 3;
      const k = w / 7;
      body = `M0 0V${-h}H${n(k)}V${n(-h - s)}H${n(k * 2)}V${n(-h - s * 2)}H${n(k * 2.8)}V${n(peak)}H${n(k * 4.2)}V${n(-h - s * 2)}H${n(k * 5)}V${n(-h - s)}H${n(k * 6)}V${-h}H${w}V0Z`;
      caps = [[0, -h, k], [k, -h - s, k], [k * 2, -h - s * 2, k * .8], [k * 2.8, peak, k * 1.4], [k * 4.2, -h - s * 2, k * .8], [k * 5, -h - s, k], [k * 6, -h, k]]
        .map(([x, y, cw]) => `<rect x="${n(x - 3)}" y="${n(y - 8)}" width="${n(cw + 6)}" height="13" rx="6.5"/>`).join('');
      caps = `<g fill="${p.snow}">${caps}</g>`;
    } else if (roof === 'bell') {
      const curve = `M0 ${-h}C${n(w * .16)} ${-h} ${n(w * .18)} ${n(-h - rh * .4)} ${n(w * .25)} ${n(-h - rh * .66)}Q${n(w * .32)} ${n(peak)} ${n(w * .5)} ${n(peak)}Q${n(w * .68)} ${n(peak)} ${n(w * .75)} ${n(-h - rh * .66)}C${n(w * .82)} ${n(-h - rh * .4)} ${n(w * .84)} ${-h} ${w} ${-h}`;
      body = `${curve}V0H0Z`;
      caps = `<path d="${curve}" fill="none" stroke="${p.snow}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else {
      body = `M0 0V${-h}L${n(w / 2)} ${peak}L${w} ${-h}V0Z`;
      caps = `<path d="M-9 ${-h + 6}L${n(w / 2)} ${peak}L${w + 9} ${-h + 6}" fill="none" stroke="${p.snow}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M${n(w * .2)} ${n(-h - rh * .32)}q6 22 12-9M${n(w * .76)} ${n(-h - rh * .36)}q6 18 11 8" fill="${p.snow}" stroke="${p.snow}" stroke-width="7" stroke-linecap="round"/>`;
    }
    const doorH = door ? 62 : 14;
    const ww = Math.min(30, (w - 24) / (cols * 1.75));
    const usable = h - doorH - 22;
    const wh = Math.min(ww * 1.35, usable / rows - 16);
    let windows = '';
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = (w / cols) * (c + .5) - ww / 2;
        const y = -h + 14 + r * (usable / rows);
        windows += windowPane(p, x, y, ww, wh, (r * 3 + c * 2 + w) % 5 !== 1, r * 2 + c + Math.round(w));
      }
    }
    if (roof !== 'step') windows += `<circle cx="${n(w / 2)}" cy="${n(-h - rh * .38)}" r="${n(rh * .16 + 3)}" fill="${p.trim}"/><circle class="lit lit-2" cx="${n(w / 2)}" cy="${n(-h - rh * .38)}" r="${n(rh * .16)}" fill="${p.glow}"/>`;
    const doorSvg = door ? `<path d="M${n(w / 2 - 19)} 0V-40q0-17 19-17t19 17V0z" fill="${p.trim}"/><path d="M${n(w / 2 - 14)} 0V-39q0-13 14-13t14 13V0z" fill="${doorFill}"/>${wreath(p, n(w / 2), -33, 6)}` : '';
    const signSvg = sign ? `<rect x="6" y="-88" width="${w - 12}" height="25" rx="4" fill="${p.ink}"/><text x="${w / 2}" y="-70" text-anchor="middle" fill="${p.trim}" font-family="Caprasimo, Georgia, serif" font-size="16">${sign}</text>` : '';
    return `<defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>`
      + (chimney ? `<path d="M${n(w * .74)} ${n(-h - rh * .1)}V${n(peak - 2)}h18V${-h}z" fill="${p.redSh}"/><rect x="${n(w * .74 - 4)}" y="${n(peak - 10)}" width="26" height="12" rx="6" fill="${p.snow}"/>${smoke(p, n(w * .74 + 9), n(peak - 18))}` : '')
      + `<path d="${body}" fill="${wall}"/><g clip-path="url(#${id})"><path d="M${n(w * .72)} 0V${n(peak)}H${w}V0z" fill="${p.ink}" opacity=".14"/><path d="M0 0V-13H${w}V0z" fill="${p.ink}" opacity=".16"/></g>`
      + windows + doorSvg + signSvg + caps;
  }

  function tower(p) {
    return `<path d="M0 0V-250H78V0z" fill="${p.cream}"/><path d="M54 0V-250H78V0z" fill="${p.ink}" opacity=".13"/>`
      + `<path d="M-8-246 39-392 86-246z" fill="${p.teal}"/><path d="M39-392 86-246H50z" fill="${p.ink}" opacity=".2"/>`
      + `<path d="M39-396C31-356 14-306-4-256Q10-262 18-282 26-272 34-306 40-330 39-396Z" fill="${p.snow}"/>`
      + `<path d="M39-392v-30M30-412h18" stroke="${p.gold}" stroke-width="5" stroke-linecap="round"/>`
      + `<rect x="-10" y="-256" width="98" height="14" rx="7" fill="${p.snow}"/>`
      + `<circle cx="39" cy="-200" r="25" fill="${p.trim}"/><circle class="lit lit-1" cx="39" cy="-200" r="20" fill="${p.glow}"/><path d="M39-214v14l9 7" fill="none" stroke="${p.ink}" stroke-width="4" stroke-linecap="round"/>`
      + windowPane(p, 26, -142, 26, 40, true, 3) + `<path d="M22 0V-44q0-18 17-18t17 18V0z" fill="${p.red}"/>${wreath(p, 39, -36, 7)}`;
  }

  function lights(p, x1, y1, x2, y2, sag, count) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + sag * 2;
    const colours = [p.gold, p.red, p.trim, p.teal, p.pink];
    let bulbs = '';
    for (let i = 1; i <= count; i += 1) {
      const t = i / (count + 1);
      const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t ** 2 * x2;
      const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t ** 2 * y2;
      bulbs += `<path class="bulb bulb-${i % 4}" d="M${n(x)} ${n(y)}q-7 9 0 17 7-8 0-17z" fill="${colours[i % 5]}"/>`;
    }
    return `<path d="M${x1} ${y1}Q${n(mx)} ${n(my)} ${x2} ${y2}" fill="none" stroke="${p.ink}" stroke-width="2.4"/>${bulbs}`;
  }

  /* ---------- objects ---------- */

  const heart = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-15-2-11-13-4.5-12-1.5-11.5 0-9 0-7 0-9 1.5-11.5 4.5-12 11-13 15-2 0 9Z" fill="${fill}"/>`;

  const envelope = (p, seal = true) => `<rect x="-50" y="-33" width="100" height="66" rx="5" fill="${p.white}"/><path d="M-50 28 -8-4H8L50 28V28q0 5-5 5H-45q-5 0-5-5z" fill="${p.whiteSh}" opacity=".7"/><path d="M-49-30 0 8 49-30q-1-3-4-3H-45q-3 0-4 3z" fill="${p.white}" stroke="${p.whiteSh}" stroke-width="3" stroke-linejoin="round"/>${seal ? `<circle cy="5" r="12" fill="${p.red}"/>${heart(0, 6, .62, p.trim)}` : ''}`;

  const postbox = (p) => `<path d="M-60 4q60-16 130 0-60 12-130 0z" fill="${p.snowSh}"/><rect x="-36" y="-14" width="72" height="18" rx="4" fill="${p.ink}"/><path d="M-32-12V-142H32V-12z" fill="${p.red}"/><path d="M8-12V-142H32V-12z" fill="${p.redSh}"/><path d="M-26-138V-16" stroke="${p.pink}" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M-40-140q0-34 40-36 40 2 40 36z" fill="${p.red}"/><path d="M12-175q28 5 28 35H8q8-20 4-35z" fill="${p.redSh}"/><path d="M-44-150q4-38 46-38 40 2 42 34-10 9-20 0-9 12-20 2-14 14-26 1-10 10-22 1z" fill="${p.snow}"/><rect x="-22" y="-124" width="44" height="9" rx="4.5" fill="${p.ink}"/><rect x="-18" y="-100" width="36" height="42" rx="4" fill="${p.trim}"/>${heart(0, -78, 1.05, p.red)}`;

  const lantern = (p) => `<path d="M-4 0V-150H4V0z" fill="${p.ink}"/><path d="M-13 2q13-14 26 0z" fill="${p.ink}"/><circle class="halo" cy="-176" r="46" fill="${p.glow}" opacity=".28"/><path d="M-15-156-19-196H19L15-156z" fill="${p.ink}"/><path class="lit lit-3" d="M-10-160-13-192H13L10-160z" fill="${p.glow}"/><path d="M-24-196Q0-222 24-196q-24 8-48 0z" fill="${p.snow}"/>${wreath(p, 0, -132, 9)}`;

  const snowman = (p) => `<ellipse cx="10" cy="2" rx="72" ry="10" fill="${p.snowSh}"/><path d="M42-80 92-112m-14 9 4-18m-4 18 17 4M-40-78l-46-22m12 6-16 6m16-6-2-16" stroke="${p.woodSh}" stroke-width="6" stroke-linecap="round" fill="none"/><circle cy="-42" r="50" fill="${p.white}"/><path d="M28-83A50 50 0 0 1-22 3 58 58 0 0 0 28-83Z" fill="${p.whiteSh}"/><circle cy="-116" r="36" fill="${p.white}"/><path d="M20-146A36 36 0 0 1-14-83 44 44 0 0 0 20-146Z" fill="${p.whiteSh}"/><g fill="${p.ink}"><circle cx="-13" cy="-122" r="4"/><circle cx="11" cy="-122" r="4"/><circle cy="-52" r="4.5"/><circle cy="-34" r="4.5"/></g><path d="M-1-115 34-108-1-105q-5-5 0-10z" fill="${p.fur}"/><path d="M-13-98q11 9 22 1" fill="none" stroke="${p.ink}" stroke-width="3.5" stroke-linecap="round"/><path d="M-31-92Q0-72 32-92l4 15Q0-55-35-77z" fill="${p.red}"/><path d="M12-74 34-78 40-30 20-28z" fill="${p.redSh}"/><path d="M-34-134Q-32-172 0-172T34-134Q0-148-34-134Z" fill="${p.teal}"/><path d="M-37-130Q0-148 37-130" fill="none" stroke="${p.gold}" stroke-width="12" stroke-linecap="round"/><circle cy="-176" r="11" fill="${p.gold}"/>`;

  // The Dear You postmaster: a small fox with a satchel of letters.
  const fox = (p) => `<ellipse cx="14" cy="142" rx="86" ry="11" fill="${p.snowSh}"/><g class="tail"><path d="M34 136C96 146 126 104 108 58 100 34 80 36 80 56 82 84 66 104 34 106Z" fill="${p.fur}"/><path d="M108 58C100 34 80 36 80 56q0 12-4 21 10-12 18-3 9-10 17 3 0-10-3-19z" fill="${p.white}"/></g>`
    + `<path d="M-34 26C-56 68-58 118-46 140H46C58 118 56 68 34 26Z" fill="${p.fur}"/><path d="M20 26H34C56 68 58 118 46 140H22C40 104 36 60 20 26Z" fill="${p.furSh}"/><path d="M-21 34C-25 72-14 100 0 106 14 100 25 72 21 34Z" fill="${p.white}"/><path d="M-34 140q0-16 16-16t16 16zM2 140q0-16 16-16t16 16z" fill="${p.ink}"/>`
    + `<path d="M-30 40 36 96" stroke="${p.woodSh}" stroke-width="7"/>${at(46, 78, .46, envelope(p), '')}<rect x="20" y="84" width="54" height="40" rx="7" fill="${p.wood}"/><path d="M20 91q0-7 7-7h40q7 0 7 7v10q-27 15-54 0z" fill="${p.woodSh}"/><circle cx="47" cy="106" r="4.5" fill="${p.gold}"/>`
    + `<path d="M-42-26C-50-52-50-72-42-84-28-76-14-62-6-42Z" fill="${p.fur}"/><path d="M42-26C50-52 50-72 42-84 28-76 14-62 6-42Z" fill="${p.furSh}"/><path d="M-37-40q-3-16 0-28 9 8 15 19zM37-40q3-16 0-28-9 8-15 19z" fill="${p.ink}"/>`
    + `<path d="M-50-10C-50-36-28-48 0-48S50-36 50-10C42 14 16 30 0 34-16 30-42 14-50-10Z" fill="${p.fur}"/><path d="M-50-10C-34-10-14-4-7 10Q0 18 7 10C14-4 34-10 50-10 42 14 16 30 0 34-16 30-42 14-50-10Z" fill="${p.white}"/>`
    + `<path class="blink" d="M-29-9q8-10 16 0M13-9q8-10 16 0" fill="none" stroke="${p.ink}" stroke-width="4.5" stroke-linecap="round"/><path d="M-8 17Q0 11 8 17 6 26 0 27-6 26-8 17Z" fill="${p.ink}"/><circle cx="-31" cy="4" r="6" fill="${p.pink}" opacity=".6"/><circle cx="31" cy="4" r="6" fill="${p.pink}" opacity=".6"/>`
    + `<path d="M-36 30Q0 50 36 30l6 15Q0 68-42 45z" fill="${p.red}"/><path d="M-24 50-6 56-12 98-32 92z" fill="${p.redSh}"/><path d="M-32 92-12 98" stroke="${p.gold}" stroke-width="6"/>`
    + `<path d="M-30-44Q-26-72 2-72T32-44Q0-56-30-44Z" fill="${p.teal}"/><path d="M-36-38Q0-58 38-38 42-31 34-31 0-46-32-31-40-31-36-38Z" fill="${p.ink}"/>${heart(1, -58, .7, p.gold)}`;

  // Flying robin with a letter. Wings are separate so they can beat.
  const robin = (p, letter = true) => `${letter ? `<path d="M12 34 4 62M24 32 32 62" stroke="${p.ink}" stroke-width="2.5"/>${at(18, 84, .62, envelope(p), 'transform="rotate(-6)"')}` : ''}`
    + `<path class="wing-back" d="M0-26C-18-66-8-96 22-110 26-80 26-52 22-28Z" fill="${p.birdSh}"/><path d="M-34 6-86-12-76 4-88 14-30 24Z" fill="${p.birdSh}"/><path d="M-44 6C-40-30-8-46 18-42 34-62 66-54 68-28 68 10 36 38 4 36-22 34-42 22-44 6Z" fill="${p.bird}"/><path d="M34-40C52-46 66-40 68-28 68 10 40 36 12 36 26 18 22-12 34-40Z" fill="${p.red}"/><path d="M-28 24C-8 20 8 24 22 34 4 40-14 36-28 24Z" fill="${p.cream}"/><path d="M66-34 88-27 67-21z" fill="${p.gold}"/><circle cx="50" cy="-34" r="4.5" fill="${p.ink}"/><circle cx="51.5" cy="-35.5" r="1.5" fill="${p.white}"/><path class="wing" d="M-20-14C-46-50-52-88-34-112-6-92 14-52 16-14 6 0-12 0-20-14Z" fill="${p.birdSh}"/><path class="wing" d="M-16-20C-32-46-38-72-32-92-14-74-2-48 4-20Z" fill="${p.bird}"/>`;

  const gift = (p, w, h, fill, ribbon) => `<rect width="${w}" height="${h}" y="${-h}" rx="4" fill="${fill}"/><path d="M${n(w * .72)} ${-h}H${w - 4}q4 0 4 4V-4q0 4-4 4H${n(w * .72)}z" fill="${p.ink}" opacity=".16"/><path d="M${n(w * .42)} 0V${-h}h${n(w * .16)}V0z" fill="${ribbon}"/><path d="M${w / 2} ${-h}C${n(w * .1)} ${-h - 30} ${n(w * .12)} ${-h - 2} ${w / 2} ${-h}C${n(w * .9)} ${-h - 30} ${n(w * .88)} ${-h - 2} ${w / 2} ${-h}" fill="none" stroke="${ribbon}" stroke-width="8" stroke-linejoin="round"/>`;

  /* ---------- the mail train ---------- */

  function train(p) {
    const wheel = (x, r) => `<g class="wheel"><circle cx="${x}" cy="${-r}" r="${r}" fill="${p.ink}"/><circle cx="${x}" cy="${-r}" r="${n(r * .72)}" fill="${p.gold}"/><path d="M${x} ${n(-r * 1.7)}V${n(-r * .3)}M${n(x - r * .7)} ${-r}H${n(x + r * .7)}M${n(x - r * .5)} ${n(-r * 1.5)}L${n(x + r * .5)} ${n(-r * .5)}M${n(x - r * .5)} ${n(-r * .5)}L${n(x + r * .5)} ${n(-r * 1.5)}" stroke="${p.ink}" stroke-width="4"/><circle cx="${x}" cy="${-r}" r="${n(r * .22)}" fill="${p.ink}"/></g>`;
    const wagon = (x, fill, load) => `<g transform="translate(${x} 0)"><path d="M-26-34H8" stroke="${p.ink}" stroke-width="7"/>${load}<path d="M0-92H210V-34q0 8-8 8H8q-8 0-8-8z" fill="${fill}"/><path d="M150-92h60V-34q0 8-8 8H150z" fill="${p.ink}" opacity=".15"/><path d="M0-92H210" stroke="${p.trim}" stroke-width="9" stroke-linecap="round"/>${wheel(46, 23)}${wheel(164, 23)}</g>`;
    const parcels = `<g transform="translate(14 -90)">${gift(p, 62, 54, p.gold, p.red)}</g><g transform="translate(82 -90)">${gift(p, 74, 76, p.teal, p.trim)}</g><g transform="translate(150 -90)">${gift(p, 46, 40, p.pink, p.red)}</g>`;
    const letters = [[30, -104, -14], [78, -116, 8], [128, -112, -6], [176, -104, 14], [104, -140, 20], [56, -134, -24]].map(([x, y, r]) => at(x, y, .72, envelope(p), `transform="rotate(${r})"`)).join('');
    return wagon(0, p.red, at(105, -78, .86, fir(p, 4), ''))
      + wagon(240, p.teal, letters) + `<text x="345" y="-52" text-anchor="middle" font-family="Caprasimo, Georgia, serif" font-size="25" fill="${p.trim}">Dear You Post</text>`
      + wagon(480, p.pink, parcels)
      + `<g transform="translate(720 0)"><path d="M-26-34H8" stroke="${p.ink}" stroke-width="7"/>`
      + `<rect x="96" y="-116" width="176" height="74" rx="26" fill="${p.red}"/><path d="M96-68H272q0 26-26 26H96z" fill="${p.redSh}"/><path d="M146-116v74M214-116v74" stroke="${p.gold}" stroke-width="7"/>`
      + `<path d="M4-42V-176H108V-42z" fill="${p.red}"/><path d="M78-42V-176H108V-42z" fill="${p.redSh}"/><rect x="24" y="-156" width="50" height="46" rx="5" fill="${p.trim}"/><rect class="lit lit-1" x="29" y="-151" width="40" height="36" rx="3" fill="${p.glow}"/><path d="M-10-176H122" stroke="${p.ink}" stroke-width="14" stroke-linecap="round"/><path d="M-12-184q26-18 60-16 44-4 76 16-24 8-60 4-40 6-76-4z" fill="${p.snow}"/>`
      + `<path d="M220-114 214-160H254L248-114z" fill="${p.ink}"/><path d="M206-164H262" stroke="${p.gold}" stroke-width="12" stroke-linecap="round"/><path d="M158-116q0-26 18-26t18 26z" fill="${p.gold}"/>${smoke(p, 234, -186)}`
      + `<circle cx="276" cy="-82" r="13" fill="${p.trim}"/><circle class="lit lit-0" cx="276" cy="-82" r="9" fill="${p.glow}"/><path d="M0-50H274L306-12H258L250-30H0z" fill="${p.ink}"/>${wheel(50, 34)}${wheel(138, 26)}${wheel(214, 26)}</g>`;
  }

  /* ---------- scenery ---------- */

  const TOWN = [
    [330, 118, 128, 'bell', 'pink', 2, 1], [452, 96, 168, 'step', 'gold', 2, 2], [552, 132, 146, 'gable', 'red', 3, 1, 'Post office'],
    [690, 92, 196, 'bell', 'teal', 2, 3], [888, 112, 176, 'gable', 'cream', 2, 2], [1004, 98, 210, 'step', 'red', 2, 3], [1106, 124, 150, 'bell', 'gold', 2, 2], [1234, 104, 122, 'gable', 'pink', 2, 1]
  ];
  function townRow(p, y = 0) {
    const doors = [p.redSh, p.teal, p.teal, p.gold, p.red, p.gold, p.redSh, p.teal];
    return at(796, y, 1, tower(p)) + TOWN.map(([x, w, h, roof, wall, cols, rows, sign], i) => at(x, y, 1, house(p, { w, h, roof, wall: p[wall], cols, rows, doorFill: doors[i], sign, chimney: i % 2 === 0 }))).join('');
  }

  const homeLayers = () => {
    const p = LIVE;
    const wrap = (body, name) => `<svg class="layer layer-${name}" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${body}</svg>`;
    const far = `<path d="M0 330C120 230 210 190 300 250 380 180 470 130 590 236 700 150 800 170 900 250 1010 130 1130 120 1230 230 1330 160 1470 190 1600 300V620H0Z" fill="${p.hillFar}"/><path d="M590 236C560 208 530 188 500 178q14 30 34 30 2 26 24 20 8 20 32 8zM1230 230c-34-40-70-64-104-72 4 28 24 30 34 32 0 24 22 22 34 22 6 18 24 22 36 18z" fill="${p.snow}" opacity=".7"/><path d="M0 420C180 330 330 350 520 384 760 330 930 350 1100 380 1290 330 1450 340 1600 390V620H0Z" fill="${p.hillMid}"/>`
      + [[40, 412, 1], [96, 402, .8], [150, 390, 1.1], [208, 376, .8], [262, 372, 1], [1330, 372, 1], [1386, 366, .8], [1440, 366, 1.1], [1500, 374, .85], [1560, 386, 1.1]].map(([x, y, s]) => at(x, y, s, farFir(p.firFar))).join('');
    const town = `<path d="M0 500C220 420 420 440 640 452 900 440 1180 440 1600 490V620H0Z" fill="${p.hillNear}"/>${townRow(p, 466)}`
      + lights(p, 448, 300, 556, 330, 26, 4) + lights(p, 684, 322, 800, 262, 26, 5) + lights(p, 1000, 300, 874, 262, 26, 5) + lights(p, 1102, 282, 1230, 322, 26, 5)
      + `<path d="M280 480C480 448 900 446 1380 478L1400 520H260Z" fill="${p.hillNear}"/>`
      + at(300, 482, .56, fir(p)) + at(1366, 484, .6, fir(p)) + at(1422, 492, .46, fir(p)) + at(244, 494, .42, fir(p));
    const front = `<path d="M0 520C150 470 340 480 560 528 800 566 1040 520 1240 506 1400 496 1520 510 1600 536V620H0Z" fill="${p.snow}"/><path d="M0 566C240 540 420 566 640 590 480 600 220 598 0 610ZM960 574C1180 540 1400 540 1600 572V600C1400 582 1180 586 960 574Z" fill="${p.snowSh}" opacity=".65"/>`
      + at(74, 560, 1.02, fir(p), 'class="sway"') + at(196, 540, .66, fir(p), 'class="sway sway-b"') + at(1530, 566, 1.12, fir(p), 'class="sway sway-b"') + at(1412, 540, .7, fir(p), 'class="sway"')
      + at(470, 548, .82, lantern(p)) + at(742, 572, .8, postbox(p)) + at(612, 474, .74, fox(p)) + at(1010, 566, .74, snowman(p)) + at(1214, 536, .82, lantern(p));
    return wrap(far, 'far') + wrap(town, 'town') + wrap(front, 'front');
  };

  /* ---------- card pictures: 1200 x 900 ---------- */

  function sky(p, id) {
    return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${p.sky1}"/><stop offset=".55" stop-color="${p.sky2}"/><stop offset="1" stop-color="${p.sky3}"/></linearGradient></defs><rect width="1200" height="900" fill="url(#${id})"/>`;
  }
  const hills = (p) => `<path d="M0 500C140 380 260 360 380 450 500 330 640 310 780 440 900 350 1040 350 1200 470V900H0Z" fill="${p.hillFar}"/><path d="M0 610C200 520 380 530 600 580 820 520 1000 530 1200 590V900H0Z" fill="${p.hillMid}"/>`;
  const floor = (p) => `<path d="M0 760C220 690 420 700 640 752 860 790 1020 730 1200 730V900H0Z" fill="${p.snow}"/>`;

  const CARD_ART = {
    village: (p) => `<circle cx="930" cy="170" r="70" fill="${p.moon}"/>${hills(p)}${at(-232, 716, 1.06, townRow(p, 0))}<path d="M0 700C300 670 760 676 1200 696V900H0Z" fill="${p.hillNear}"/>${floor(p)}${at(96, 806, 1.18, fir(p))}${at(1112, 800, 1.25, fir(p))}${at(490, 664, .92, fox(p))}${at(672, 792, 1, postbox(p))}`,
    forest: (p) => `<circle cx="600" cy="250" r="128" fill="${p.moon}"/>${hills(p)}${[[60, 640, 1.8], [190, 620, 1.5], [330, 630, 1.9], [860, 630, 1.8], [1010, 616, 1.5], [1130, 640, 2]].map(([x, y, s]) => at(x, y, s, farFir(p.firFar))).join('')}<path d="M0 690C260 620 420 640 640 680 860 640 1000 650 1200 680V900H0Z" fill="${p.hillNear}"/>${at(300, 730, 1.35, fir(p))}${at(920, 734, 1.42, fir(p))}${floor(p)}${at(110, 820, 1.95, fir(p))}${at(1096, 822, 2.05, fir(p))}${at(600, 806, 1.12, deer(p))}`,
    globe: (p) => `${hills(p)}${[[70, 650, 1.5], [180, 630, 1.2], [1010, 630, 1.3], [1130, 650, 1.7]].map(([x, y, s]) => at(x, y, s, farFir(p.firFar))).join('')}${floor(p)}<ellipse cx="620" cy="812" rx="270" ry="24" fill="${p.snowSh}"/>${globe(p, 600, 400, 292, 'village')}`,
    santa: (p) => `<circle cx="600" cy="330" r="270" fill="${p.moon}"/>${hills(p)}${at(120, 780, 1.6, fir(p))}${at(1090, 784, 1.7, fir(p))}${at(600, 452, 1.36, santa(p))}${floor(p)}`,
    robin: (p) => `<circle cx="860" cy="230" r="96" fill="${p.moon}"/>${hills(p)}${floor(p)}${at(170, 812, 1.5, fir(p))}${at(1070, 800, 1.15, fir(p))}${at(560, 420, 2.6, robin(p))}`,
    reindeer: (p) => `<circle cx="600" cy="390" r="300" fill="${p.moon}"/>${hills(p)}${at(110, 790, 1.5, fir(p))}${at(1100, 790, 1.6, fir(p))}${at(600, 500, 1.55, reindeer(p))}${floor(p)}`
  };

  // Standing deer, seen from the side.
  function deer(p) {
    return `<ellipse cx="6" cy="0" rx="92" ry="9" fill="${p.snowSh}"/><path d="M-52-70 -58 0h12l8-60zM36-70 40 0h12l4-70z" fill="${p.woodSh}"/><path d="M-40-70-36 0h12l0-62zM52-74 62 0h12l-6-80z" fill="${p.wood}"/><path d="M-62-104C-50-124-8-118 28-122 40-140 46-166 58-182L92-172Q108-164 104-156L84-150C86-120 82-90 66-72 30-58-20-58-50-64-66-72-70-90-62-104Z" fill="${p.wood}"/><path d="M-50-64C-20-58 30-58 66-72L70-80C30-74-20-76-64-88-64-76-60-68-50-64Z" fill="${p.cream}"/><path d="M-62-104q-16-4-16 12 8 6 14-2z" fill="${p.white}"/><path d="M58-180Q42-190 40-178 48-168 60-170Z" fill="${p.woodSh}"/><circle cx="82" cy="-166" r="3" fill="${p.ink}"/><circle cx="103" cy="-160" r="5.5" fill="${p.red}"/><path d="M66-182C62-206 50-214 38-232M58-204 34-206M74-182C78-206 90-212 98-232M80-204 102-208" fill="none" stroke="${p.goldSh}" stroke-width="6" stroke-linecap="round"/><path d="M44-150 80-140 78-124 38-134z" fill="${p.red}"/><g fill="${p.cream}"><circle cx="-34" cy="-100" r="4"/><circle cx="-14" cy="-106" r="4"/><circle cx="-22" cy="-90" r="3"/><circle cx="6" cy="-104" r="3.5"/></g>`;
  }

  function reindeer(p) {
    const bulbs = [[-118, -196, p.gold], [-92, -150, p.red], [-60, -122, p.teal], [60, -122, p.gold], [92, -150, p.teal], [118, -196, p.red], [0, -108, p.pink]];
    return `<path d="M-96 200C-98 120-60 70 0 70S98 120 96 200Z" fill="${p.wood}"/><path d="M40 78C80 96 97 140 96 200H36Z" fill="${p.woodSh}"/>`
      + `<g fill="none" stroke="${p.goldSh}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"><path d="M-34-70C-50-120-92-130-108-200M-66-122C-60-150-62-170-54-190M-94-160-138-168"/><path d="M34-70C50-120 92-130 108-200M66-122C60-150 62-170 54-190M94-160 138-168"/></g>`
      + `<path d="M-52-50C-88-78-124-70-132-54-112-30-80-24-54-30Z" fill="${p.wood}"/><path d="M52-50C88-78 124-70 132-54 112-30 80-24 54-30Z" fill="${p.woodSh}"/><path d="M-66-46q-26-14-46-8 18 16 46 16zM66-46q26-14 46-8-18 16-46 16z" fill="${p.pink}"/>`
      + `<path d="M0-88C44-88 64-56 60-18 58 6 50 22 52 44 52 80 26 96 0 96S-52 80-52 44C-50 22-58 6-60-18-64-56-44-88 0-88Z" fill="${p.wood}"/><path d="M14-87C48-82 64-54 60-18 58 6 50 22 52 44 52 76 32 92 10 96 34 60 34-30 14-87Z" fill="${p.woodSh}" opacity=".55"/>`
      + `<path d="M0 18C32 18 48 34 48 54 48 80 24 94 0 94S-48 80-48 54C-48 34-32 18 0 18Z" fill="${p.cream}"/><ellipse cy="36" rx="24" ry="19" fill="${p.red}"/><ellipse cx="-8" cy="29" rx="7" ry="5" fill="${p.trim}" opacity=".85"/><path d="M-18 72Q0 86 18 72" fill="none" stroke="${p.ink}" stroke-width="5" stroke-linecap="round"/>`
      + `<ellipse cx="-29" cy="-20" rx="8" ry="10" fill="${p.ink}"/><ellipse cx="29" cy="-20" rx="8" ry="10" fill="${p.ink}"/><circle cx="-26" cy="-24" r="3" fill="${p.white}"/><circle cx="32" cy="-24" r="3" fill="${p.white}"/><circle cx="-42" cy="4" r="9" fill="${p.pink}" opacity=".6"/><circle cx="42" cy="4" r="9" fill="${p.pink}" opacity=".6"/>`
      + `<path d="M-120-200C-108-140-70-100 0-112 70-100 108-140 120-200" fill="none" stroke="${p.ink}" stroke-width="4"/>${bulbs.map(([x, y, c]) => `<path d="M${x} ${y}q-13 16 0 30 13-14 0-30z" fill="${c}"/>`).join('')}`
      + `<path d="M-70 96Q0 132 70 96L84 128Q0 172-84 128Z" fill="${p.red}"/><path d="M-60 140-22 150-30 236-76 226z" fill="${p.redSh}"/><path d="M-72 190-28 200" stroke="${p.gold}" stroke-width="12"/>`;
  }

  function santa(p) {
    return `<path d="M-176 240C-176 120-104 60 0 60S176 120 176 240Z" fill="${p.red}"/><path d="M70 72C140 100 176 150 176 240H100C116 170 104 110 70 72Z" fill="${p.redSh}"/>`
      + `<path d="M-84-52C-84-98-46-122 0-122S84-98 84-52V10H-84Z" fill="${p.skin}"/><path d="M50-108C74-94 84-76 84-52V10H56C66-30 64-76 50-108Z" fill="${p.skinSh}"/>`
      + `<path d="M-92-30C-112 0-120 50-100 86-84 128-46 156 0 158 46 156 84 128 100 86 120 50 112 0 92-30 80-22 74-6 60 0 40-8 18-10 0-4-18-10-40-8-60 0-74-6-80-22-92-30Z" fill="${p.white}"/><path d="M92-30C112 0 120 50 100 86 84 128 46 156 0 158 50 128 84 60 74-14 80-20 84-26 92-30Z" fill="${p.whiteSh}"/>`
      + `<path d="M-40 70q-10 26 6 46M4 84q-6 24 4 44M44 68q8 24-6 46" fill="none" stroke="${p.whiteSh}" stroke-width="6" stroke-linecap="round"/><path d="M-20 40Q0 58 20 40 14 60 0 60T-20 40Z" fill="${p.redSh}"/>`
      + `<path d="M0 14C-18-8-44-4-66 22-54 46-18 48 0 28 18 48 54 46 66 22 44-4 18-8 0 14Z" fill="${p.trim}"/><ellipse cy="0" rx="18" ry="15" fill="${p.pink}"/><ellipse cx="-6" cy="-5" rx="5" ry="4" fill="${p.trim}" opacity=".8"/>`
      + `<path d="M-46-28q12-16 24 0M22-28q12-16 24 0" fill="none" stroke="${p.ink}" stroke-width="7" stroke-linecap="round"/><circle cx="-54" cy="-6" r="13" fill="${p.pink}" opacity=".6"/><circle cx="54" cy="-6" r="13" fill="${p.pink}" opacity=".6"/><path d="M-54-50q18-14 34-4M20-54q18-10 34 4" fill="none" stroke="${p.white}" stroke-width="11" stroke-linecap="round"/>`
      + `<path d="M-86-76C-86-160-30-206 34-200 96-196 134-150 140-84 118-104 98-108 82-76Z" fill="${p.red}"/><path d="M34-200C96-196 134-150 140-84 118-104 98-108 82-76H52C70-120 66-166 34-200Z" fill="${p.redSh}"/><path d="M-90-56C-104-58-104-88-86-92-30-112 40-112 90-90 104-84 104-56 90-56 40-74-30-74-90-56Z" fill="${p.white}"/><path d="M50-101C66-98 80-94 90-90 104-84 104-56 90-56 76-61 62-64 48-66Z" fill="${p.whiteSh}"/><circle cx="140" cy="-76" r="23" fill="${p.white}"/><path d="M156-92A23 23 0 0 1 124-60 30 30 0 0 0 156-92Z" fill="${p.whiteSh}"/>`
      + at(0, 176, 1.25, envelope(p)) + `<path d="M-96 176C-98 152-74 146-62 160-46 156-42 170-54 178-50 200-88 206-96 176ZM96 176C98 152 74 146 62 160 46 156 42 170 54 178 50 200 88 206 96 176Z" fill="${p.teal}"/><path d="M-120 196q12-28 26-38l14 40q-18 14-40-2zM120 196q-12-28-26-38l-14 40q18 14 40-2z" fill="${p.white}"/>`;
  }

  /* ---------- snow globe ---------- */

  function globeWorld(p, cx, cy, r, world) {
    const k = r / 292;
    const inside = {
      village: `${at(-160, 104, .62, house(p, { w: 118, h: 150, roof: 'bell', wall: p.teal, rows: 2, doorFill: p.gold, chimney: false }))}${at(-78, 104, .62, tower(p))}${at(-24, 104, .66, house(p, { w: 132, h: 146, roof: 'gable', wall: p.red, cols: 3, rows: 1, sign: 'Dear You' }))}${at(68, 104, .62, house(p, { w: 112, h: 190, roof: 'step', wall: p.gold, rows: 3, doorFill: p.redSh, chimney: false }))}${at(-196, 128, .62, fir(p))}${at(178, 130, .74, fir(p))}<path d="M-300 118C-160 88 40 128 300 100V300H-300Z" fill="${p.snow}"/>${at(-84, 88, .5, fox(p))}${at(30, 168, .56, postbox(p))}`,
      forest: `${[[-190, 76, 1.5], [-120, 66, 1.2], [110, 66, 1.3], [190, 76, 1.5]].map(([x, y, s]) => at(x, y, s, farFir(p.firFar))).join('')}${at(-150, 132, .92, fir(p))}${at(150, 134, .98, fir(p))}<path d="M-300 110C-160 84 60 124 300 96V300H-300Z" fill="${p.snow}"/>${at(0, 158, .86, deer(p))}${at(-218, 176, .8, fir(p))}${at(222, 178, .74, fir(p))}`,
      northpole: `<path d="M-300 60C-200-10-120 0-60 40 0-20 90-30 300 60V200H-300Z" fill="${p.hillMid}"/>${at(-196, 140, .84, fir(p))}${at(196, 136, .74, fir(p))}<path d="M-300 116C-160 92 60 124 300 100V300H-300Z" fill="${p.snow}"/><path d="M-116 130V-70" stroke="${p.trim}" stroke-width="17" stroke-linecap="round"/><path d="M-116 130V-70" stroke="${p.red}" stroke-width="17" stroke-dasharray="14 14"/><circle cx="-116" cy="-86" r="17" fill="${p.gold}"/><path d="M-176-46H-66l18 18-18 18H-176z" fill="${p.ink}"/><text x="-118" y="-22" text-anchor="middle" font-family="Caprasimo, Georgia, serif" font-size="18" fill="${p.trim}">North Pole</text>${at(20, 30, .5, santa(p))}${at(130, 164, .66, snowman(p))}<path d="M-300 156C-160 140 60 172 300 146V300H-300Z" fill="${p.snow}"/>`
    };
    return `<g transform="translate(${cx} ${cy}) scale(${k})"><path d="M-300 70C-200-30-130-30-60 40 20-60 120-60 300 60V300H-300Z" fill="${p.hillFar}"/><circle cx="110" cy="-150" r="36" fill="${p.moon}"/><g transform="translate(0 -14) scale(1.24)">${inside[world] || inside.village}</g></g>`;
  }
  function globeBase(p, cx, cy, r, plate = '') {
    const k = r / 292;
    return `<g transform="translate(${cx} ${cy}) scale(${k})"><path d="M-188 236Q0 296 188 236L214 318Q0 372-214 318Z" fill="${p.red}"/><path d="M92 260Q146 252 188 236L214 318Q160 338 104 344Z" fill="${p.redSh}"/><path d="M-190 240Q0 300 190 240" fill="none" stroke="${p.gold}" stroke-width="17" stroke-linecap="round"/><path d="M-222 320Q0 376 222 320L234 352Q0 414-234 352Z" fill="${p.ink}"/><path d="M-218 322Q0 378 218 322" fill="none" stroke="${p.gold}" stroke-width="8"/>`
      + `<path d="M-92 284Q0 304 92 284V322Q0 342-92 322Z" fill="${p.trim}"/>${plate || heart(0, 316, 1.5, p.red)}</g>`;
  }
  const globeGlass = (p, cx, cy, r) => { const k = r / 292; return `<g transform="translate(${cx} ${cy}) scale(${k})"><circle r="286" fill="none" stroke="${p.white}" stroke-width="12" opacity=".75"/><path d="M-232-96C-206-168-156-214-92-236M-248-34C-250-46-248-56-246-62" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" opacity=".85"/><path d="M238 90C216 156 176 200 124 224" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".45"/></g>`; };
  function globe(p, cx, cy, r, world) {
    const id = `dy${(uid += 1)}`;
    return `<defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${p.sky1}"/><stop offset="1" stop-color="${p.sky3}"/></linearGradient><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><g clip-path="url(#${id})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}s)"/>${globeWorld(p, cx, cy, r, world)}<g transform="translate(${cx - r} ${cy - r})">${flakes(p, r * 2, r * 1.5, 34, 3)}</g></g>${globeGlass(p, cx, cy, r)}${globeBase(p, cx, cy, r)}`;
  }

  /* ---------- the wish tree and its ornaments ---------- */

  function wishTree(p) {
    let boughs = '';
    const tiers = [[316, 430, 690], [282, 350, 594], [242, 270, 498], [198, 196, 402], [150, 126, 306], [100, 66, 214]];
    tiers.forEach(([w, t, b]) => {
      const tier = firTier(w, t, b);
      boughs += `<path d="${tier.left}" fill="${p.fir}"/><path d="${tier.right}" fill="${p.fir}"/><path d="${tier.right}" fill="${p.firSh}"/>`;
    });
    const garland = (y, w, drop, count) => {
      const pts = [];
      for (let i = 0; i <= count; i += 1) { const t = i / count; pts.push([n(-w + 2 * w * t), n(y + Math.sin(t * Math.PI) * drop + t * 18)]); }
      const colours = [p.gold, p.pink, p.trim, p.gold, p.red];
      return `<path d="M${pts.map((pt) => pt.join(' ')).join('L')}" fill="none" stroke="${p.gold}" stroke-width="3" opacity=".7"/>` + pts.map(([x, y2], i) => `<circle class="bulb bulb-${i % 4}" cx="${x}" cy="${y2}" r="6.5" fill="${colours[i % 5]}"/>`).join('');
    };
    return `<g transform="translate(360 0)"><ellipse cx="0" cy="792" rx="330" ry="26" fill="${p.ink}" opacity=".16"/><path d="M-28 680H28V760H-28z" fill="${p.woodSh}"/><path d="M-74 742H74L58 806H-58Z" fill="${p.red}"/><path d="M26 742H74L58 806H20Z" fill="${p.redSh}"/><path d="M-78 744H78" stroke="${p.gold}" stroke-width="12" stroke-linecap="round"/>`
      + boughs + garland(196, 62, 22, 7) + garland(288, 104, 28, 9) + garland(384, 146, 34, 12) + garland(480, 186, 38, 15) + garland(576, 228, 42, 18)
      + `<g class="topper"><circle cy="44" r="60" fill="${p.glow}" opacity=".25" class="halo"/><path d="M0-14 15 26 58 28 24 54 36 96 0 72-36 96-24 54-58 28-15 26Z" fill="${p.gold}"/><path d="M0-14 15 26 58 28 24 54 36 96 0 72Z" fill="${p.goldSh}"/></g>`
      + `<g transform="translate(-296 800)">${gift(p, 104, 86, p.pink, p.trim)}</g><g transform="translate(-196 806)">${gift(p, 76, 58, p.gold, p.red)}</g><g transform="translate(108 806)">${gift(p, 92, 70, p.teal, p.gold)}</g>${at(246, 666, .98, fox(p))}</g>`;
  }

  const ORNAMENTS = {
    star: (p) => `<path d="M0-40 12-13 42-11 19 8 27 37 0 21-27 37-19 8-42-11-12-13Z" fill="${p.gold}"/><path d="M0-40 12-13 42-11 19 8 27 37 0 21Z" fill="${p.goldSh}"/>`,
    house: (p) => `<path d="M-32 36V-6L0-36 32-6V36Z" fill="${p.red}"/><path d="M10-26 32-6V36H10Z" fill="${p.redSh}"/><path d="M-39 0 0-38 39 0" fill="none" stroke="${p.trim}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-11 36V14q0-10 11-10t11 10V36z" fill="${p.glow}"/>`,
    mitten: (p) => `<path d="M-22 18V-12Q-22-38 4-38T28-12V-6Q44-20 46-4 46 12 26 22L26 24Z" fill="${p.teal}"/>${heart(3, -8, 1, p.trim)}<rect x="-28" y="18" width="60" height="20" rx="10" fill="${p.trim}"/>`,
    moon: (p) => `<path d="M12-40A40 40 0 1 0 36 22 34 34 0 0 1 12-40Z" fill="${p.trim}"/><path d="M-26 28A40 40 0 0 0 36 22 34 34 0 0 1 16 24 46 46 0 0 1-26 28Z" fill="${p.whiteSh}"/><path d="M-20-2q6 6 12 0M-14 14q8 5 14-1" fill="none" stroke="${p.ink}" stroke-width="3.5" stroke-linecap="round"/>`,
    heart: (p) => `${heart(0, 6, 3.1, p.pink)}<path d="M-26-16Q-24-26-14-26" fill="none" stroke="${p.trim}" stroke-width="6" stroke-linecap="round"/>`,
    bell: (p) => `<circle cy="32" r="9" fill="${p.ink}"/><path d="M-38 28Q-26 14-26-8-24-38 0-38T26-8Q26 14 38 28 0 40-38 28Z" fill="${p.gold}"/><path d="M6-37Q26-32 26-8 26 14 38 28 24 33 8 34 18 0 6-37Z" fill="${p.goldSh}"/><path d="M-29 6Q0 16 29 6" fill="none" stroke="${p.red}" stroke-width="7"/>`,
    candle: (p) => `<path d="M-16 38V-4H16V38Z" fill="${p.trim}"/><path d="M4 38V-4H16V38Z" fill="${p.whiteSh}"/><path class="flame" d="M0-42Q17-22 0-8-17-22 0-42Z" fill="${p.glow}"/><path d="M-30 34H30Q24 48 0 48T-30 34Z" fill="${p.gold}"/>`,
    ball: (p) => `<circle r="38" cy="2" fill="${p.trim}"/><path d="M-38-2Q0 14 38-2V8Q0 26-37 10Z" fill="${p.red}"/><path d="M18-31A38 38 0 0 1-12 38 48 48 0 0 0 18-31Z" fill="${p.ink}" opacity=".13"/><path d="M0-22 4-14 13-13 6-7 8 2 0-3-8 2-6-7-13-13-4-14Z" fill="${p.gold}"/>`
  };
  const ornament = (kind, p = LIVE) => `<svg viewBox="-60 -84 120 146" aria-hidden="true"><path d="M0-84V-40" stroke="${p.gold}" stroke-width="3"/><rect x="-7" y="-50" width="14" height="13" rx="3" fill="${p.goldSh}"/>${(ORNAMENTS[kind] || ORNAMENTS.ball)(p)}</svg>`;

  /* ---------- things on the mantelpiece ---------- */

  const mug = (p) => `<g fill="none" stroke="${p.white}" stroke-width="7" stroke-linecap="round" opacity=".7"><path class="steam" d="M-20-104q-14-16 0-32t0-32"/><path class="steam steam-b" d="M14-104q-14-16 0-32t0-32"/></g><path d="M44-74Q88-78 84-44T38-18" fill="none" stroke="${p.teal}" stroke-width="13"/><path d="M-52-92H52L44-8Q42 0 32 0H-32Q-42 0-44-8Z" fill="${p.teal}"/><path d="M18-92H52L44-8Q42 0 32 0H6Q22-44 18-92Z" fill="${p.ink}" opacity=".18"/><ellipse cy="-92" rx="52" ry="12" fill="${p.woodSh}"/><g fill="${p.white}"><rect x="-32" y="-104" width="24" height="17" rx="6" transform="rotate(-9 -20 -96)"/><rect x="0" y="-106" width="24" height="17" rx="6" transform="rotate(12 12 -98)"/></g>${heart(-10, -44, 1.6, p.trim)}`;
  const candle = (p, h, fill) => `<circle class="halo" cy="${-h - 34}" r="52" fill="${p.glow}" opacity=".25"/><path d="M-44 0q0-14 14-14H30q14 0 14 14z" fill="${p.goldSh}"/><path d="M-20-12V${-h}Q0 ${-h - 10} 20 ${-h}V-12Z" fill="${fill}"/><path d="M4-10V${-h - 5}Q14 ${-h - 4} 20 ${-h}V-12Z" fill="${p.ink}" opacity=".14"/><path d="M0 ${-h - 4}v-10" stroke="${p.ink}" stroke-width="3"/><path class="flame" d="M0 ${-h - 54}q17 22 0 42-17-20 0-42z" fill="${p.glow}"/>`;
  const letters = (p) => at(0, -14, 1.3, `<rect x="-52" y="-6" width="104" height="17" rx="3" fill="${p.whiteSh}"/><rect x="-48" y="-22" width="104" height="17" rx="3" fill="${p.pink}"/><rect x="-54" y="-38" width="104" height="17" rx="3" fill="${p.white}"/><rect x="-46" y="-54" width="104" height="17" rx="3" fill="${p.gold}"/><path d="M-10-55h18V11h-18z" fill="${p.red}"/><path d="M0-54C-34-82-36-50 0-54 34-82 36-50 0-54" fill="none" stroke="${p.red}" stroke-width="8" stroke-linejoin="round"/>`);

  function garlandTop(p) {
    let out = '';
    for (let swag = 0; swag < 4; swag += 1) {
      const x0 = swag * 400;
      for (let i = 0; i <= 26; i += 1) {
        const t = i / 26;
        const x = x0 + t * 400;
        const y = 10 + Math.sin(t * Math.PI) * 74;
        const a = 40 + Math.cos(t * Math.PI) * 24;
        out += `<path d="M${n(x)} ${n(y)}q${n(a * .5)} 8 ${n(a)} 34-30-4-${n(a)}-34z" fill="${i % 2 ? p.fir : p.firSh}"/><path d="M${n(x)} ${n(y)}q-16 14-${n(26)} 36 26-6 26-36z" fill="${i % 2 ? p.firSh : p.fir}"/>`;
      }
      for (let i = 1; i < 6; i += 1) { const t = i / 6; out += `<circle class="bulb bulb-${i % 4}" cx="${n(x0 + t * 400)}" cy="${n(32 + Math.sin(t * Math.PI) * 74)}" r="9" fill="${[p.gold, p.trim, p.pink][i % 3]}"/>`; }
      if (swag) out += `<g transform="translate(${x0} 22)"><path d="M0 0C-50-34-58 26 0 0 50-34 58 26 0 0" fill="${p.gold}"/><path d="M-4 4-24 60-8 52 0 64 0 6 12 60 24 48z" fill="${p.goldSh}"/><circle r="10" fill="${p.goldSh}"/></g>`;
    }
    return out;
  }

  /* ---------- public ---------- */

  function cardSvg(kind, theme = 'berry') {
    const p = PALETTES[theme] || PALETTES.berry;
    const draw = CARD_ART[kind] || CARD_ART.village;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">${sky(p, `sky${(uid += 1)}`)}${flakes(p, 1200, 640, 60)}${draw(p)}</svg>`;
  }
  const cardArt = (kind, theme) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cardSvg(kind, theme))}`;
  const svg = (viewBox, body, cls = '') => `<svg class="${cls}" viewBox="${viewBox}" aria-hidden="true">${body}</svg>`;

  const slots = {
    town: homeLayers,
    robin: () => svg('-100 -130 200 250', robin(LIVE), 'robin-svg'),
    train: () => svg('-20 -250 1050 260', train(LIVE)),
    globe: () => svg('0 0 640 760', globe(LIVE, 320, 310, 292, 'village')),
    fox: () => svg('-70 -96 200 252', fox(LIVE)),
    tree: () => svg('0 -34 720 860', wishTree(LIVE)),
    garland: () => `<svg viewBox="0 0 1600 150" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${garlandTop(LIVE)}</svg>`,
    mug: () => svg('-70 -190 170 194', mug(LIVE)),
    candles: () => svg('-60 -260 210 264', candle(LIVE, 150, LIVE.trim) + at(92, 0, .86, candle(LIVE, 92, LIVE.pink))),
    letters: () => svg('-80 -112 170 118', letters(LIVE)),
    envelope: () => svg('-54 -37 108 74', envelope(LIVE)),
    stamp: () => svg('0 0 200 240', `<rect width="200" height="240" fill="${LIVE.teal}"/><circle cx="100" cy="112" r="78" fill="${LIVE.gold}"/>${at(92, 128, .92, robin(LIVE, false))}<text x="100" y="222" text-anchor="middle" font-family="Caprasimo, Georgia, serif" font-size="22" fill="${LIVE.trim}">Winter post</text>`)
  };
  document.querySelectorAll('[data-art]').forEach((element) => {
    const [name, option] = element.dataset.art.split(':');
    if (name === 'ornament') element.innerHTML = ornament(option);
    else if (slots[name]) element.innerHTML = slots[name]();
  });

  window.DearYouArt = {
    kinds: { village: 'Post office', globe: 'Snow globe', santa: 'Santa', reindeer: 'Reindeer', robin: 'Robin post', forest: 'Quiet forest' },
    themes: Object.keys(PALETTES), PALETTES, LIVE, cardArt, ornament,
    globeWorld: (world) => globeWorld(LIVE, 320, 310, 292, world),
    globeBase: () => globeBase(LIVE, 320, 310, 292, '<text id="globe-plate" y="319" text-anchor="middle" font-family="Caprasimo, Georgia, serif" font-size="26"></text>'),
    globeGlass: () => globeGlass(LIVE, 320, 310, 292)
  };
})();
