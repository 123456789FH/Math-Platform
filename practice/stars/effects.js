/* Wheel, synthesised sounds, and celebration effects. No external assets. */
(() => {
  'use strict';

  const fullTurn = 2 * Math.PI;
  const sin = Math.sin;
  const palette = [
    ['#6950a6', '#ffffff'], ['#bde9dd', '#193e42'],
    ['#f6c78f', '#4c3226'], ['#a391d3', '#26203f'],
    ['#357e80', '#ffffff'], ['#edb6cb', '#432b46'],
    ['#879eca', '#1c2c49'], ['#e6dba1', '#473924']
  ];
  const num = value => value.toLocaleString('ar-SA');
  const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let sound = true;
  let audio;
  let volume;
  let clapBuffer;
  const wheels = new WeakMap();

  function soundContext() {
    if (!sound) return null;
    try {
      if (!audio) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return null;
        audio = new Audio();
        volume = audio.createGain();
        volume.gain.value = 0.55;
        const limiter = audio.createDynamicsCompressor();
        limiter.threshold.value = -16;
        limiter.ratio.value = 6;
        volume.connect(limiter).connect(audio.destination);
      }
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      return audio;
    } catch { return null; }
  }

  function setSound(on) {
    sound = !!on;
    if (audio && volume) {
      const now = audio.currentTime;
      volume.gain.cancelScheduledValues(now);
      volume.gain.setTargetAtTime(sound ? 0.55 : 0, now, 0.01);
    }
  }

  function note(hz, start, length, strength, shape = 'sine', endHz = hz) {
    const osc = audio.createOscillator();
    const env = audio.createGain();
    osc.type = shape;
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(endHz, start + length);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(strength, start + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(env).connect(volume);
    osc.onended = () => { osc.disconnect(); env.disconnect(); };
    osc.start(start);
    osc.stop(start + length + 0.01);
  }

  function applause(start, long) {
    if (!clapBuffer) {
      const frames = Math.ceil(audio.sampleRate * 0.16);
      clapBuffer = audio.createBuffer(1, frames, audio.sampleRate);
      const data = clapBuffer.getChannelData(0);
      let previous = 0;
      for (let i = 0; i < frames; i++) {
        const t = i / audio.sampleRate;
        const impulse = Math.exp(-t * 43)
          + (t >= 0.011 ? 0.6 * Math.exp(-(t - 0.011) * 65) : 0)
          + (t >= 0.024 ? 0.44 * Math.exp(-(t - 0.024) * 75) : 0);
        const white = Math.random() * 2 - 1;
        data[i] = (white - previous * 0.46) * impulse * 0.72;
        previous = white;
      }
    }
    const duration = long ? 1.85 : 1.08;
    // Four slightly unsynchronised pairs of hands.
    for (let person = 0; person < 4; person++) {
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1150 + person * 510;
      filter.Q.value = 0.62;
      const pan = audio.createStereoPanner ? audio.createStereoPanner() : audio.createGain();
      if (pan.pan) pan.pan.value = (person - 1.5) * 0.39;
      filter.connect(pan).connect(volume);
      let last = null;
      for (let t = Math.random() * 0.13; t < duration; t += 0.15 + Math.random() * 0.095) {
        const src = audio.createBufferSource();
        const env = audio.createGain();
        src.buffer = clapBuffer;
        src.playbackRate.value = 0.84 + Math.random() * 0.46;
        env.gain.value = (0.4 + Math.random() * 0.3) * (0.65 + 0.35 * sin(t / duration * Math.PI));
        src.connect(env).connect(filter);
        src.onended = () => { src.disconnect(); env.disconnect(); if (src === last) { filter.disconnect(); pan.disconnect(); } };
        src.start(start + t);
        last = src;
      }
    }
  }

  function tone(type) {
    const ctx = soundContext();
    if (!ctx) return;
    const t = ctx.currentTime + 0.008;
    if (type === 'tick') { note(960, t, 0.033, 0.09, 'triangle', 540); return; }
    if (type === 'wrong') {
      note(330, t, 0.13, 0.12);
      note(262, t + 0.12, 0.22, 0.10);
      return;
    }
    if (!['start', 'correct', 'finish'].includes(type)) return;
    const melody = type === 'finish' ? [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5]
      : type === 'correct' ? [523.25, 659.25, 783.99, 1046.5] : [392, 493.88, 587.33];
    melody.forEach((hz, i) => {
      const start = t + i * 0.105;
      note(hz, start, i === melody.length - 1 ? 0.4 : 0.22, 0.12);
      note(hz * 2, start, 0.14, 0.026);
    });
    if (type !== 'start') applause(t + 0.15, type === 'finish');
  }

  function burst() {
    if (reduce() || !document.body) return;
    const layer = document.createElement('div');
    layer.className = 'fx-celebration';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 39; i++) {
      const el = document.createElement('span');
      const star = i % 3 !== 0;
      el.className = star ? 'fx-particle fx-star' : 'fx-particle fx-bubble';
      if (star) el.textContent = i % 4 === 0 ? '✦' : '★';
      el.style.setProperty('--fx-x', (2 + Math.random() * 96) + '%');
      el.style.setProperty('--fx-size', (star ? 10 + Math.random() * 20 : 16 + Math.random() * 37) + 'px');
      el.style.setProperty('--fx-start', (2 + Math.random() * 58) + 'vh');
      el.style.setProperty('--fx-shift', (-82 + Math.random() * 164) + 'px');
      el.style.setProperty('--fx-raise', (-150 - Math.random() * 320) + 'px');
      el.style.setProperty('--fx-spin', (star ? -95 + Math.random() * 190 : 0) + 'deg');
      el.style.setProperty('--fx-delay', (Math.random() * 0.23) + 's');
      el.style.setProperty('--fx-length', (1.35 + Math.random() * 0.72) + 's');
      el.style.setProperty('--fx-color', ['#ffcc67', '#ab8be0', '#62c6ba', '#f29d9d', '#ffa856'][i % 5]);
      layer.append(el);
    }
    document.body.append(layer);
    window.setTimeout(() => layer.remove(), 2450);
  }

  function fairIndex(n) {
    if (!window.crypto?.getRandomValues) return Math.floor(Math.random() * n);
    const integer = new Uint32Array(1);
    const max = 0x100000000 - 0x100000000 % n;
    do { window.crypto.getRandomValues(integer); } while (integer[0] >= max);
    return integer[0] % n;
  }

  function drawWheel(canvas, names) {
    const size = 960;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const radius = size / 2;
    const arc = fullTurn / names.length;
    ctx.translate(radius, radius);
    names.forEach((name, i) => {
      const mid = -Math.PI / 2 + arc * i;
      const [fill, ink] = palette[i % palette.length];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius - 1, mid - arc / 2, mid + arc / 2);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.56)';
      ctx.lineWidth = names.length > 60 ? 0.7 : 2.6;
      ctx.stroke();
      const labelRadius = radius * 0.92;
      const size = Math.min(53, Math.max(10, arc * radius * 0.52));
      ctx.save();
      ctx.rotate(mid);
      const flip = Math.cos(mid) < -0.001;
      ctx.translate(labelRadius, 0);
      if (flip) ctx.rotate(Math.PI);
      ctx.fillStyle = ink;
      ctx.font = '700 ' + size + 'px Tahoma, Arial, sans-serif';
      ctx.textAlign = flip ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.direction = 'rtl';
      const maxWidth = radius * 0.62;
      let label = name;
      if (ctx.measureText(label).width > maxWidth) {
        const chars = Array.from(label);
        while (chars.length > 1 && ctx.measureText(chars.join('') + '…').width > maxWidth) chars.pop();
        label = chars.join('') + '…';
      }
      ctx.fillText(label, 0, 0);
      ctx.restore();
    });
  }

  function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value) el.textContent = value;
    return el;
  }

  function showWheel({ host, names, onPick }) {
    wheels.get(host)?.();
    const players = [...names];
    const root = node('div', 'fx-wheel');
    root.dir = 'rtl';
    host.replaceChildren(root);
    if (!players.length) {
      root.append(node('p', 'fx-wheel-message', 'أضف أسماء المشاركين لتدوير العجلة.'));
      return;
    }
    const frame = node('div', 'fx-wheel-frame');
    const canvas = node('canvas', 'fx-wheel-disc');
    canvas.setAttribute('aria-hidden', 'true');
    const center = node('div', 'fx-wheel-hub', '✦');
    center.setAttribute('aria-hidden', 'true');
    const pointer = node('div', 'fx-wheel-pointer');
    pointer.setAttribute('aria-hidden', 'true');
    frame.append(canvas, center, pointer);
    const status = node('p', 'fx-wheel-message', 'من صاحب الدور؟');
    status.setAttribute('role', 'status');
    const button = node('button', 'fx-wheel-button', 'أدِر العجلة');
    button.type = 'button';
    const roster = node('details', 'fx-wheel-roster');
    const summary = node('summary', '', 'أسماء المشاركين في السحب (' + num(players.length) + ')');
    const list = node('ul', '');
    players.forEach(name => list.append(node('li', '', name)));
    roster.append(summary, list);
    root.append(frame, status, button, roster);
    drawWheel(canvas, players);

    let state = 'ready';
    let raf = 0;
    let selected = null;
    let cancelled = false;
    function cancel() {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      button.removeEventListener('click', activate);
    }
    wheels.set(host, cancel);
    function activate() {
      if (state === 'picked') {
        state = 'done';
        cancel();
        onPick?.(players[selected]);
        return;
      }
      if (state !== 'ready') return;
      state = 'spinning';
      selected = fairIndex(players.length);
      tone('start');
      button.disabled = true;
      button.textContent = 'تدور العجلة…';
      status.textContent = 'جارٍ اختيار اسم…';
      const sector = fullTurn / players.length;
      const target = ((players.length - selected) % players.length) * sector;
      const travel = fullTurn * 4 + target;
      const duration = reduce() ? 0 : 3100;
      const start = performance.now();
      let lastSector = 0;
      let lastTick = start;
      function paint(time) {
        if (cancelled || !root.isConnected) { cancel(); return; }
        const progress = duration ? Math.min(1, Math.max(0, (time - start) / duration)) : 1;
        const angle = travel * (1 - (1 - progress) ** 3);
        canvas.style.transform = 'rotate(' + angle + 'rad)';
        const segment = Math.floor(angle / sector + 0.5);
        if (progress < 1 && segment !== lastSector && time - lastTick > 62) {
          tone('tick'); lastTick = time;
        }
        lastSector = segment;
        if (progress < 1) { raf = window.requestAnimationFrame(paint); return; }
        state = 'picked';
        status.replaceChildren(node('span', 'fx-wheel-caption', 'وقع الاختيار على'), node('strong', 'fx-wheel-name', players[selected]));
        button.disabled = false;
        button.textContent = 'افتح السؤال';
        tone('start');
      }
      raf = window.requestAnimationFrame(paint);
    }
    button.addEventListener('click', activate);
  }

  window.Effects = Object.freeze({ tone, setSound, burst, showWheel });
})();
