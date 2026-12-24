(() => {
  const root = document.documentElement;
  const statusMessage = document.querySelector('#status-message');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const noteDefaults = {
    recipient: 'Emma',
    sender: 'dear you',
    note: 'I hope you find a little calm, a little wonder, and a warm light waiting for you in every winter day.'
  };
  const say = (text) => { if (statusMessage) statusMessage.textContent = text; };
  // Header buttons speak through their own hidden region, so they never cover a page's message.
  const headerStatus = document.createElement('p');
  headerStatus.className = 'sr-only';
  headerStatus.setAttribute('role', 'status');
  document.body.append(headerStatus);
  const announceTool = (text) => { headerStatus.textContent = text; };
  const remember = (key, value) => { try { window.localStorage.setItem(key, value); } catch {} };
  const recall = (key) => { try { return window.localStorage.getItem(key); } catch { return null; } };

  /* ---------- header buttons ---------- */

  const tools = document.querySelector('#tools');
  if (tools) tools.innerHTML = `
    <button class="tool" id="snow-toggle" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5"/><path class="slash" d="M3 3l18 18" stroke-width="3"/></svg></button>
    <button class="tool" id="sound-toggle" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path class="slash" d="M3 3l18 18" stroke-width="3"/></svg></button>
    <button class="tool" id="theme-toggle" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path id="theme-icon"/></svg></button>`;
  const themeToggle = document.querySelector('#theme-toggle');
  const soundToggle = document.querySelector('#sound-toggle');
  const snowToggle = document.querySelector('#snow-toggle');
  const label = (button, text) => { if (button) { button.setAttribute('aria-label', text); button.title = text; } };

  /* ---------- dusk and moonlight ---------- */

  function setTheme(theme, announce = true) {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    label(themeToggle, dark ? 'Switch to dusk' : 'Switch to night');
    document.querySelector('#theme-icon')?.setAttribute('d', dark
      ? 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6 6 6M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4'
      : 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#101b3f' : '#f58d86';
    if (announce) {
      remember('dear-you-theme', dark ? 'dark' : 'light');
      announceTool(dark ? 'Night has fallen. Dark mode is on.' : 'Back to dusk. Light mode is on.');
    }
  }
  setTheme(recall('dear-you-theme') === 'dark' ? 'dark' : 'light', false);

  themeToggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reducedMotion.matches) { setTheme(next); return; }
    const box = themeToggle.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    // The new sky opens outwards from the button.
    const css = document.createElement('style');
    css.textContent = '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-old(root){z-index:0}::view-transition-new(root){z-index:1}.masthead{view-transition-name:none}';
    document.head.append(css);
    const change = document.startViewTransition(() => setTheme(next));
    change.ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
    change.finished.finally(() => css.remove());
  });

  /* ---------- sound ---------- */

  let soundOn = false;
  let audioContext;
  function pluck(frequency, delay = 0, volume = .05, length = 1.1) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext ??= new AudioContextClass();
    const start = audioContext.currentTime + delay;
    [[1, volume], [3, volume * .22]].forEach(([multiple, level]) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.value = frequency * multiple;
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(level, start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + length);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + length + .05);
    });
  }
  function chime() {
    if (soundOn) [587.33, 783.99, 1174.66].forEach((note, index) => pluck(note, index * .1, .035));
  }
  // "Jingle Bells" (1857), as a small music box would play it. Returns its length in seconds.
  function playTune() {
    const pitch = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
    const tune = 'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'.split(' ');
    let time = .05;
    tune.forEach((step) => {
      pluck(pitch[step[0]] * 2, time, .045, 1.3);
      time += Number(step.slice(1)) * .27;
    });
    return time;
  }
  function setSound(on) {
    soundOn = on;
    soundToggle?.setAttribute('aria-pressed', String(on));
    label(soundToggle, on ? 'Turn off chimes' : 'Turn on chimes');
  }
  setSound(false);
  soundToggle?.addEventListener('click', () => {
    setSound(!soundOn);
    announceTool(soundOn ? 'Chimes are on.' : 'Chimes are off.');
    chime();
  });

  function safeDetails(value) {
    return {
      recipient: String(value?.recipient || noteDefaults.recipient).trim().slice(0, 40) || noteDefaults.recipient,
      sender: String(value?.sender || noteDefaults.sender).trim().slice(0, 40) || noteDefaults.sender,
      note: String(value?.note || noteDefaults.note).trim().slice(0, 280) || noteDefaults.note
    };
  }

  function readDetails() {
    let saved = {};
    try { saved = JSON.parse(window.localStorage.getItem('dear-you-message') || '{}'); } catch {}
    const params = new URLSearchParams(window.location.search);
    const fromLink = params.has('to') || params.has('from') || params.has('note');
    const details = safeDetails(fromLink ? {
      recipient: params.get('to') || saved.recipient,
      sender: params.get('from') || saved.sender,
      note: params.get('note') || saved.note
    } : { ...noteDefaults, ...saved });
    if (fromLink) {
      try { window.localStorage.setItem('dear-you-message', JSON.stringify(details)); } catch {}
    }
    return details;
  }

  function renderDetails(details) {
    const clean = safeDetails(details);
    document.querySelectorAll('[data-recipient]').forEach((element) => { element.textContent = clean.recipient; });
    document.querySelectorAll('[data-recipient-initial]').forEach((element) => { element.textContent = clean.recipient.slice(0, 1).toUpperCase(); });
    document.querySelectorAll('[data-sender]').forEach((element) => { element.textContent = clean.sender; });
    document.querySelectorAll('[data-note]').forEach((element) => { element.textContent = clean.note; });
    document.querySelectorAll('[data-recipient-aria]').forEach((element) => {
      element.setAttribute('aria-label', `${element.dataset.recipientAria} ${clean.recipient}`);
    });
    return clean;
  }

  function saveDetails(details) {
    const clean = safeDetails(details);
    try { window.localStorage.setItem('dear-you-message', JSON.stringify(clean)); } catch {}
    renderDetails(clean);
    return clean;
  }

  function createShareUrl(details, picture = {}) {
    const url = new URL('index.html', window.location.href);
    const clean = safeDetails(details);
    url.search = new URLSearchParams({ to: clean.recipient, from: clean.sender, note: clean.note, ...picture }).toString();
    url.hash = '';
    return url.toString();
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
      return copied;
    }
  }

  async function copyShareUrl(details, picture) {
    return copyText(createShareUrl(details, picture));
  }

  const noteDetails = renderDetails(readDetails());

  /* ---------- snowfall, blown by the pointer ---------- */

  const canvas = document.querySelector('#snowfall');
  const context = canvas?.getContext('2d');
  let flakes = [];
  let wind = 0;
  let lastX = null;
  let frame = 0;
  let previous = 0;
  let width = 0;
  let height = 0;
  function sizeSnow() {
    if (!canvas) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.round(Math.min(130, width / 10) * Number(canvas.dataset.density || 1));
    flakes = Array.from({ length: count }, () => {
      const depth = Math.random() ** 1.8;
      return { x: Math.random() * width, y: Math.random() * height, r: 1.2 + depth * 3.8, v: 18 + depth * 46, sway: Math.random() * 6.28, depth };
    });
  }
  function drawSnow(now) {
    const step = Math.min(.05, (now - previous) / 1000 || 0);
    previous = now;
    wind *= .965;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#ffffff';
    flakes.forEach((flake) => {
      flake.sway += step * 1.1;
      flake.y += flake.v * step;
      flake.x += (Math.sin(flake.sway) * 12 + wind * (.3 + flake.depth)) * step;
      if (flake.y > height + 8) { flake.y = -8; flake.x = Math.random() * width; }
      if (flake.x > width + 8) flake.x = -8;
      if (flake.x < -8) flake.x = width + 8;
      context.globalAlpha = .5 + flake.depth * .45;
      context.beginPath();
      context.arc(flake.x, flake.y, flake.r, 0, 6.283);
      context.fill();
    });
    if (root.dataset.snow === 'on') frame = window.requestAnimationFrame(drawSnow);
  }
  window.addEventListener('pointermove', (event) => {
    if (lastX !== null) wind = Math.max(-420, Math.min(420, wind + (event.clientX - lastX) * .9));
    lastX = event.clientX;
  }, { passive: true });

  function setSnow(on) {
    const active = on && !reducedMotion.matches;
    root.dataset.snow = active ? 'on' : 'off';
    snowToggle?.setAttribute('aria-pressed', String(active));
    label(snowToggle, reducedMotion.matches ? 'Animation is off because your device asks for reduced motion' : (active ? 'Pause the snow and animation' : 'Start the snow and animation'));
    if (snowToggle) snowToggle.disabled = reducedMotion.matches;
    window.cancelAnimationFrame(frame);
    if (context && active) { previous = window.performance.now(); frame = window.requestAnimationFrame(drawSnow); }
  }
  let wantsSnow = recall('dear-you-snow') !== 'off';
  sizeSnow();
  setSnow(wantsSnow);
  let snowWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    // Phone toolbars change the height while scrolling. Only a new width needs new snow.
    if (window.innerWidth !== snowWidth) { snowWidth = window.innerWidth; sizeSnow(); }
  });
  snowToggle?.addEventListener('click', () => {
    wantsSnow = root.dataset.snow !== 'on';
    remember('dear-you-snow', wantsSnow ? 'on' : 'off');
    setSnow(wantsSnow);
    announceTool(wantsSnow ? 'Snow and animation are on.' : 'Snow and animation are paused.');
  });
  reducedMotion.addEventListener?.('change', () => setSnow(wantsSnow));

  /* ---------- illustrations rest while they are off screen ---------- */

  if ('IntersectionObserver' in window) {
    const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => entry.target.classList.toggle('still', !entry.isIntersecting)), { rootMargin: '80px' });
    document.querySelectorAll('[data-art]').forEach((element) => watcher.observe(element.closest('.track, .hero') || element));
  }

  /* ---------- small helpers for the pages ---------- */

  // Plays a movement and resolves when it is over, even in a background tab.
  function move(element, keyframes, options) {
    const settings = { fill: 'both', easing: 'cubic-bezier(.2,.75,.2,1)', ...options };
    if (reducedMotion.matches) settings.duration = 1;
    const animation = element.animate(keyframes, settings);
    const limit = new Promise((resolve) => { window.setTimeout(resolve, (settings.duration || 0) + (settings.delay || 0) + 150); });
    return Promise.race([animation.finished.catch(() => {}), limit]).then(() => animation);
  }

  const bits = [
    '<path d="M10 18C-3 9 1 2 6 2c2 0 3.5 1.5 4 3 .5-1.5 2-3 4-3 5 0 9 7-4 16Z"/>',
    '<path d="m10 0 2.5 7.5L20 10l-7.5 2.5L10 20l-2.5-7.5L0 10l7.5-2.5Z"/>',
    '<circle cx="10" cy="10" r="6"/>'
  ];
  function burst(x, y, count = 26) {
    if (reducedMotion.matches) return;
    const colours = ['#cf2e41', '#eda93b', '#fffaf3', '#2b7a78', '#f2777f'];
    for (let i = 0; i < count; i += 1) {
      const bit = document.createElement('span');
      bit.className = 'burst';
      bit.style.left = `${x}px`;
      bit.style.top = `${y}px`;
      bit.innerHTML = `<svg viewBox="0 0 20 20" fill="${colours[i % colours.length]}" aria-hidden="true">${bits[i % bits.length]}</svg>`;
      document.body.append(bit);
      const angle = (i / count) * 6.283 + Math.random() * .4;
      const reach = 90 + Math.random() * 170;
      const size = .5 + Math.random() * .8;
      const dx = Math.cos(angle) * reach;
      const dy = Math.sin(angle) * reach;
      move(bit, [
        { transform: 'scale(.2)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy - 40}px) scale(${size}) rotate(${angle * 90}deg)`, opacity: 1, offset: .55 },
        { transform: `translate(${dx * 1.15}px, ${dy + 130}px) scale(${size * .7}) rotate(${angle * 200}deg)`, opacity: 0 }
      ], { duration: 1200 + Math.random() * 700, easing: 'cubic-bezier(.15,.7,.4,1)' }).then(() => bit.remove());
    }
  }
  const burstFrom = (element, count) => { const box = element.getBoundingClientRect(); burst(box.left + box.width / 2, box.top + box.height / 2, count); };

  // Arrow keys move between the choices of a radio group.
  function radioKeys(buttons) {
    const sync = () => buttons.forEach((button) => { button.tabIndex = button.getAttribute('aria-checked') === 'true' ? 0 : -1; });
    buttons.forEach((button, index) => button.addEventListener('keydown', (event) => {
      const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const target = buttons[(index + step + buttons.length) % buttons.length];
      target.click();
      target.focus();
    }));
    buttons.forEach((button) => button.addEventListener('click', () => window.setTimeout(() => {
      sync();
      if (!buttons.some((item) => item.tabIndex === 0)) buttons[0].tabIndex = 0;
    })));
    sync();
  }

  window.DearYou = { noteDetails, noteDefaults, reducedMotion, chime, playTune, setSound, readDetails, renderDetails, saveDetails, createShareUrl, copyText, copyShareUrl, move, burst, burstFrom, radioKeys, say, remember, recall };
})();
