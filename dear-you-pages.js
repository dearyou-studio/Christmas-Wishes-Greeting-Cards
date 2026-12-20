(() => {
  const root = document.documentElement;
  const statusMessage = document.querySelector('#status-message');
  const themeToggle = document.querySelector('#theme-toggle');
  const soundToggle = document.querySelector('#sound-toggle');
  const snowToggle = document.querySelector('#snow-toggle');
  const snowfall = document.querySelector('#snowfall');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const noteDefaults = {
    recipient: 'Emma',
    sender: 'dear you',
    note: 'I hope you find a little calm, a little wonder, and a warm light waiting for you in every winter day.'
  };
  let soundOn = false;
  let audioContext;

  function setTheme(theme, announce = true) {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? 'Turn off dark mode' : 'Turn on dark mode');
      const icon = themeToggle.querySelector('#theme-icon');
      const label = themeToggle.querySelector('#theme-label');
      if (icon) icon.textContent = dark ? '☀' : '☾';
      if (label) label.textContent = dark ? 'Light mode' : 'Dark mode';
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#16231c' : '#f2ede3';
    try { window.localStorage.setItem('dear-you-theme', dark ? 'dark' : 'light'); } catch {}
    if (announce && statusMessage) statusMessage.textContent = dark ? 'Dark mode turned on.' : 'Light mode turned on.';
  }

  function chime() {
    if (!soundOn) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext ??= new AudioContextClass();
    const now = audioContext.currentTime;
    [587.33, 783.99].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = now + index * .12;
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(.035, start + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .85);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + .88);
    });
  }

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
    const globeTitle = document.querySelector('#globe-title');
    if (globeTitle) globeTitle.textContent = `${clean.recipient}'s little winter world`;
    return clean;
  }

  function saveDetails(details) {
    const clean = safeDetails(details);
    try { window.localStorage.setItem('dear-you-message', JSON.stringify(clean)); } catch {}
    renderDetails(clean);
    return clean;
  }

  function createShareUrl(details) {
    const url = new URL('index.html', window.location.href);
    const clean = safeDetails(details);
    url.search = new URLSearchParams({ to: clean.recipient, from: clean.sender, note: clean.note }).toString();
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

  async function copyShareUrl(details) {
    return copyText(createShareUrl(details));
  }

  const noteDetails = renderDetails(readDetails());
  try {
    if (window.localStorage.getItem('dear-you-theme') === 'dark') setTheme('dark', false);
  } catch {}

  if (themeToggle) themeToggle.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  if (soundToggle) soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundToggle.setAttribute('aria-label', soundOn ? 'Turn off little chimes' : 'Turn on little chimes');
    const label = soundToggle.querySelector('#sound-label');
    if (label) label.textContent = soundOn ? 'Chimes on' : 'Chimes off';
    if (statusMessage) statusMessage.textContent = soundOn ? 'Little chimes turned on.' : 'Little chimes turned off.';
    if (soundOn) chime();
  });

  const snowPositions = [3, 8, 12, 17, 22, 27, 31, 36, 41, 46, 51, 56, 61, 65, 70, 75, 79, 84, 89, 94, 98];
  if (snowfall) snowPositions.forEach((left, index) => {
    const flake = document.createElement('span');
    flake.className = 'ambient-flake';
    flake.style.setProperty('--left', `${left}%`);
    flake.style.setProperty('--size', `${3 + (index % 4)}px`);
    flake.style.setProperty('--duration', `${11 + ((index * 7) % 9)}s`);
    flake.style.setProperty('--delay', `-${(index * 1.37) % 17}s`);
    flake.style.setProperty('--drift', `${((index * 31) % 75) - 37}px`);
    snowfall.append(flake);
  });

  function setSnow(enabled, announce = true) {
    const active = enabled && !reducedMotion.matches;
    root.dataset.snow = active ? 'on' : 'off';
    if (snowToggle) {
      snowToggle.setAttribute('aria-pressed', String(active));
      snowToggle.setAttribute('aria-label', reducedMotion.matches ? 'Snow paused because reduced motion is enabled' : (active ? 'Pause snowfall' : 'Resume snowfall'));
      snowToggle.title = reducedMotion.matches ? 'Snow paused because reduced motion is enabled' : (active ? 'Pause snowfall' : 'Resume snowfall');
      const label = snowToggle.querySelector('#snow-label');
      if (label) label.textContent = reducedMotion.matches ? 'Snow paused' : (active ? 'Snow on' : 'Snow paused');
      snowToggle.disabled = reducedMotion.matches;
    }
    try { window.localStorage.setItem('dear-you-snow', active ? 'on' : 'off'); } catch {}
    if (announce && statusMessage) statusMessage.textContent = reducedMotion.matches ? 'Snowfall is paused because reduced motion is enabled.' : (active ? 'Snowfall resumed.' : 'Snowfall paused.');
  }

  let wantsSnow = !reducedMotion.matches;
  try {
    const storedSnow = window.localStorage.getItem('dear-you-snow');
    if (storedSnow) wantsSnow = storedSnow === 'on';
  } catch {}
  setSnow(wantsSnow, false);
  if (snowToggle) snowToggle.addEventListener('click', () => {
    wantsSnow = root.dataset.snow !== 'on';
    setSnow(wantsSnow);
  });
  reducedMotion.addEventListener?.('change', () => setSnow(wantsSnow));

  window.DearYou = { noteDetails, noteDefaults, chime, readDetails, renderDetails, saveDetails, createShareUrl, copyText, copyShareUrl };
})();
