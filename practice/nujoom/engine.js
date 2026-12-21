
'use strict';
function makeCoach() {
  // No names, answers or free-form text are passed to the voice service.
  const lines = new Map([
    ['أحسنت!', 'أَحْسَنْت!'],
    ['إجابة صحيحة!', 'إِجَابَةٌ صَحِيحَة!'],
    ['رائع!', 'رَائِع!'],
    ['ممتاز!', 'مُمْتَاز!'],
    ['عمل رائع!', 'عَمَلٌ رَائِع!'],
    ['أبدعت!', 'أَبْدَعْت!'],
    ['أحسنت! أكملت الجدول!', 'أَحْسَنْت، أَكْمَلْتَ الجَدْوَل!'],
    ['مبروك! جمعت كل النجوم!', 'مَبْرُوك، جَمَعْتَ كُلَّ النُّجُوم!'],
    ['حاول مرة أخرى، أنت تستطيع!', 'حَاوِلْ مَرَّةً أُخْرَى، أَنْتَ تَسْتَطِيع!'],
    ['لنراجع الإجابة معًا!', 'لِنُرَاجِعِ الإِجَابَةَ مَعًا!'],
    ['هيا نبدأ!', 'هَيَّا نَبْدَأ!'],
    ['اقتربت من الإجابة!', 'اِقْتَرَبْتَ مِنَ الإِجَابَة!'],
    ['أتممت التحدي بنجاح!', 'أَتْمَمْتَ التَّحَدِّيَ بِنَجَاح!']
  ]);
  const key = 'nujoom.mul9.v2.voice';
  const listeners = new Set();
  let synth, areas, preference = 'auto', voices = [], active = null;
  try { areas = new Intl.DisplayNames('ar', {type:'region'}); } catch {}
  try { synth = window.speechSynthesis; } catch {}
  try { preference = window.localStorage.getItem(key) || 'auto'; } catch {}

  function rank(voice) {
    const neural = /neural|natural|wavenet|premium|Siri|طبيعي|عصبي|ممتاز/i.test(voice.name);
    const high = /enhanced|standard.hd|google|زُريَّة|Zariyah|Hamed|محسّن/i.test(voice.name);
    const saudi = /^ar[-_]SA(?:[-_]|$)/i.test(voice.lang);
    return (neural ? 140 : high ? 65 : 0) + (saudi ? 80 : 0)
      + (voice.localService ? 9 : 0) + (voice.default ? 3 : 0)
      - (/compact|eSpeak|مضغوط/i.test(voice.name) ? 95 : 0);
  }
  function label(voice) {
    const region = voice.lang.split(/[-_]/).slice(1).find(x => x.length === 2);
    let area = region || 'العربية';
    if (region && areas) {
      try { area = areas.of(region.toUpperCase()); } catch {}
    }
    const name = voice.name.replace(/^Microsoft\s+/i, '').replace(/\s+-\s+Arabic.*$/i, '')
      .replace(/\bOnline\b/gi, '').replace(/\(Natural\)/gi, 'الطبيعي')
      .replace(/\(Enhanced\)/gi, 'المحسّن').replace(/\s+/g, ' ').trim();
    return name + ' · ' + area + (voice.localService === false ? ' (عبر الإنترنت)' : '');
  }
  function load() {
    if (!synth || !window.SpeechSynthesisUtterance) return;
    try {
      const seen = new Set();
      const available = synth.getVoices().filter(v => /^ar(?:[-_]|$)/i.test(v.lang));
      voices = available.sort((a,b) => rank(b)-rank(a)).map(v => ({
        id: v.lang + '|' + (v.voiceURI || v.name), name: label(v), voice: v
      })).filter(item => !seen.has(item.id) && seen.add(item.id));
    } catch {}
  }
  function notify() { for (const fn of listeners) { try { fn(); } catch {} } }
  function refresh() { load(); notify(); }
  load();
  synth?.addEventListener?.('voiceschanged', refresh);
  window.addEventListener?.('online', refresh);
  window.addEventListener?.('offline', refresh);
  const usable = item => item.voice.localService !== false || window.navigator?.onLine !== false;
  function best() {
    return voices.find(v => v.id === preference && usable(v)) || voices.find(usable);
  }
  function stop() {
    if (!active) return;
    active = null;
    try { synth.cancel(); } catch {}
  }
  function say(text, item, retry) {
    if (!item) return false;
    const fallback = () => retry && say(text, voices.find(v => v.id !== item.id && v.voice.localService), false);
    try {
      const line = new window.SpeechSynthesisUtterance(text);
      line.lang = item.voice.lang;
      line.voice = item.voice;
      line.rate = .95;
      line.pitch = 1;
      line.volume = 1;
      line.onend = () => { if (active === line) active = null; };
      line.onerror = e => {
        if (active !== line) return;
        active = null;
        if (!['interrupted','canceled','not-allowed'].includes(e?.error)) fallback();
      };
      active = line;
      synth.speak(line);
      return true;
    } catch { active = null; return fallback(); }
  }
  function speak(phrase) {
    const text = lines.get(phrase);
    if (!text) return false;
    stop();
    if (!voices.length) { load(); if (voices.length) notify(); }
    return say(text, best(), true);
  }
  return {
    speak, stop, preview: () => speak('هيا نبدأ!'),
    choices: () => [{id:'auto', name:'تلقائي · أفضل صوت عربي متاح'}, ...voices.map(({id,name}) => ({id,name}))],
    name: () => best()?.name || (voices.length ? 'يحتاج الصوت العربي إلى اتصال بالإنترنت' : 'لا يتوفر صوت عربي على هذا الجهاز'),
    chosen: () => voices.some(v => v.id === preference) ? preference : 'auto',
    select(id) {
      if (id !== 'auto' && !voices.some(v => v.id === id)) return false;
      stop();
      preference = id;
      try { window.localStorage.setItem(key, id); } catch {}
      notify();
      return true;
    },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
}

// Short, cleaned Arabic encouragements from the teacher's supplied screen recording.
function withRecordings(speaker) {
 const clips=["excellent.mp3","correct.mp3","great.mp3"];
 const version='nujoom.v2.recordings';
 let player=null,prefer=false,recent=-1;
 try{prefer=localStorage.getItem(version)==='yes'}catch{}
 const callbacks=[];
 const signal=()=>callbacks.forEach(fn=>fn());
 speaker.onChange(signal);
 const clipMode=()=>prefer||speaker.choices().length===1||speaker.name().startsWith('يحتاج الصوت');
 function stop(){
  speaker.stop();
  if(player){try{player.pause()}catch{}player=null}
 }
 function sayClip(line){
  const use={'رائع!':0,'إجابة صحيحة!':1,'ممتاز!':2,'أحسنت!':2,'عمل رائع!':0,'أبدعت!':1,'أحسنت! أكملت الجدول!':0,'مبروك! جمعت كل النجوم!':2,'أتممت التحدي بنجاح!':2};
  if(!Object.prototype.hasOwnProperty.call(use,line))return false;
  try{
   const index=use[line]===recent?(recent+1)%3:use[line];
   player=new Audio(clips[index]);player.volume=.95;player.play()?.catch(()=>{});recent=index;return true
  }catch{return false}
 }
 return {
  stop,
  speak(line){stop();return (!clipMode()&&speaker.speak(line))||sayClip(line)},
  preview(){stop();return !clipMode()&&speaker.preview()||sayClip('رائع!')},
  select(id){
   stop();prefer=id==='built-in';
   try{localStorage.setItem(version,prefer?'yes':'no')}catch{}
   if(!prefer)speaker.select(id);signal()
  },
  choices(){return [...speaker.choices(),{id:'built-in',name:'تشجيع عربي مسجّل · دون إنترنت'}]},
  chosen(){return prefer?'built-in':speaker.chosen()},
  name(){return clipMode()?'التشجيع المسجّل يعمل دون إنترنت. اختر أحد أصوات جهازك لسماع التعليقات الكاملة.':speaker.name()},
  onChange(fn){callbacks.push(fn)}
 }
}

const coach=withRecordings(makeCoach());
const sparkAudio = (() => {
  let ctx, active, spoken, enabled = true;
  const safe = fn => { try { return fn(); } catch (_) {} };

  function unlock() {
    if (!enabled) return;
    safe(() => {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        // A silent sample primes iOS audio during the first pointer gesture.
        const prime = ctx.createBufferSource();
        prime.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
        prime.connect(ctx.destination);
        prime.start();
        window.speechSynthesis?.getVoices();
      }
      if (ctx.state !== 'running') ctx.resume()?.catch(() => {});
    });
  }

  function stop() {
    coach.stop(); if (spoken) {
      spoken = null;
      safe(() => window.speechSynthesis.cancel());
    }
    if (!active) return;
    const {bus, sources} = active;
    active = null;
    const now = bus.context.currentTime;
    safe(() => {
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(0, now + .009);
    });
    sources.forEach(source => safe(() => source.stop(now + .01)));
  }

  function speak(phrase) { coach.speak(phrase) }
  // Many small, staggered, filtered noise bursts imitate a group of clapping hands.
  function applause(at, duration) {
    const rate = ctx.sampleRate;
    const sound = ctx.createBuffer(2, Math.ceil(duration * rate), rate);
    for (let t = 0; t < duration - .09; t += .006 + Math.random() * .018) {
      const pan = Math.random(), start = Math.floor(t * rate);
      const amount = (.18 + Math.random() * .5) * Math.min(1, (duration - t) * 2, .3 + t * 5);
      const decay = Math.exp(-1 / (rate * (.008 + .012 * Math.random())));
      const left = sound.getChannelData(0), right = sound.getChannelData(1);
      for (let i = start, a = amount; i < start + rate * .085; i++, a *= decay) {
        const x = (Math.random() * 2 - 1) * a;
        left[i] += x * (.3 + .7 * pan);
        right[i] += x * (1 - .7 * pan);
      }
    }
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = sound;
    filter.type = 'bandpass';
    filter.frequency.value = 1430;
    filter.Q.value = .85;
    source.connect(filter);
    filter.connect(active.bus);
    active.sources.push(source);
    source.start(at);
  }

  function play(kind, level = 0, phrase = '') {
    if (!enabled) return;
    stop();
    unlock();
    safe(() => {
      if (!ctx || ctx.state === 'closed') return;
      const bus = ctx.createGain(), sources = [], base = ctx.currentTime + .012;
      active = {bus, sources};
      bus.gain.value = .36;
      bus.connect(ctx.destination);
      function note(offset, midi, length, volume, wave = 'sine') {
        const t = base + offset, osc = ctx.createOscillator(), env = ctx.createGain();
        osc.type = wave;
        osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(volume, t + .005);
        env.gain.exponentialRampToValueAtTime(.0001, t + length);
        osc.connect(env);
        env.connect(bus);
        sources.push(osc);
        osc.start(t);
        osc.stop(t + length + .01);
      }
      if (kind === 'key') return note(0, 76, .066, .15);
      if (kind === 'retry') {
        note(0, 67, .25, .22);
        note(.12, 64, .34, .2);
        return;
      }
      const melody = [[72, 76, 79, 84], [72, 76, 79, 84, 83, 86, 88],
        [72, 76, 79, 84, 88, 86, 83, 79, 84, 88, 91]][level];
      const beat = level ? .105 : .075, end = (melody.length - 1) * beat;
      melody.forEach((pitch, i) => {
        const time = i * beat;
        note(time, pitch, time === end ? .75 : .39, .29);
        note(time, pitch + 12, .17, .075);
        note(time + .067, pitch, .22, .043);
      });
      if (level) {
        [48, 55, 64, 72, 79].forEach((pitch, i) => note(end + i * .012, pitch, 1.1, .116, 'triangle'));
        applause(base + end + .035, level === 2 ? 1.65 : 1.05);
      }
    });
    if (phrase) speak(phrase);
  }

  return {
    unlock,
    setEnabled(on) { enabled = !!on; if (enabled) unlock(); else stop(); },
    key() { play('key'); },
    retry(isClass=false) { play('retry',0,isClass?'لنراجع الإجابة معًا!':'حاول مرة أخرى، أنت تستطيع!'); },
    win(level = 0, phrase = '') { play('win', level === 2 ? 2 : level === 1 ? 1 : 0, phrase); }
  };
})();


// Names are ordered clockwise. Angles in radians, zero puts slot 0 below the pointer.
