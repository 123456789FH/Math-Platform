(() => {
  'use strict';

  const app = document.getElementById('app');
  const library = window.TreasureLearning;
  const originals = window.QUESTIONS;
  const questions = [...originals, ...library.enrichment];
  const banks = {original:originals, adventure:library.enrichment, mixed:questions};
  const byId = new Map(questions.map(q => [q.id, q]));
  const digits = new Intl.NumberFormat('ar-SA-u-nu-arab', {useGrouping:false});
  const number = value => digits.format(value);
  const chapterName = n => n === 3 ? 'الطرح' : 'الضرب (١)';
  const letters = ['أ','ب','ج','د'];
  const setup = {mode:'solo', chapter:'all', length:'8', bank:'original', avatar:'rashed', solo:'', roster:'', timed:false};
  const sessionKey = 'practice-treasure-beach-session-v1';
  const icons = {
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-2.8 6.2-6.2 2.8 2.8-6.2Z"/>',
    bridge:'<path d="M2 12q10 8 20 0M4 6v13m16-13v13M4 7q8 7 16 0M8 10v5m4-3v5m4-7v5"/>',
    rocks:'<path d="M2 18q2 2 4 0t4 0t4 0t4 0t4 0M3 13l2-4h5l2 4Zm10-6 2-3h4l2 3Z"/>',
    sail:'<path d="M12 2v15M10 5 3 15h7ZM14 4l7 11h-7ZM2 18h20l-4 3H6Z"/>',
    chest:'<path d="M3 11V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v3ZM3 12v8h18v-8M8 4v7m8-7v7m-6 0v4h4v-4"/>',
    motion:'<path d="M3 6h7m-9 6h7m-5 6h5m6-13 7 7-7 7m-3-14 7 7-7 7"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    moon:'<path d="M20.4 14.2A8.7 8.7 0 0 1 9.8 3.6 8.6 8.6 0 1 0 20.4 14.2Z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    volume:'<path d="M3 9v6h4l5 4V5L7 9H3Zm12 0a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12"/>',
    muted:'<path d="M3 9v6h4l5 4V5L7 9H3Zm13.5.5 5 5m0-5-5 5"/>',
    solo:'<circle cx="12" cy="7" r="3.4"/><path d="M5 20v-2a7 7 0 0 1 14 0v2Z"/>',
    group:'<circle cx="10" cy="7" r="3.1"/><path d="M3 20v-2a7 7 0 0 1 14 0v2Zm13-16a3.4 3.4 0 0 1 0 6.5m2 3a5.1 5.1 0 0 1 3 4.6V20"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    star:'<path d="m12 2.6 2.8 5.7 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z"/>',
    check:'<path d="m4.5 12.5 5 5 10-11"/>', cross:'<path d="m6 6 12 12M18 6 6 18"/>',
    tune:'<path d="M4 7h9m5 0h2M4 17h2m6 0h8"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
    rocket:'<path d="M10 15c1.5-4.5 5-10 11-11 0 6-5.2 10.5-10 12l-1-1Zm-2-2-4-1 4-4h5m-1 9 1 4 4-4v-5m-9 4c-3 1-3 4-3 4s3 0 4-3"/><circle cx="16" cy="8.5" r="1.2"/>',
    arrow:'<path d="M20 12H4m6-6-6 6 6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    flag:'<path d="M5 21V4m0 1c5-4 8 4 14 0v10c-6 4-9-4-14 0"/>',
    pause:'<path d="M8 5v14m8-14v14"/>',play:'<path d="m8 4 12 8L8 20Z"/>',
    book:'<path d="M12 6c-4-3-8-2-9-1v14c2-1 5-2 9 1 4-3 7-2 9-1V5c-2-1-5-2-9 1Zm0 0v14"/>'
  };
  const icon = key => '<svg aria-hidden="true" class="ic" viewBox="0 0 24 24">'+icons[key]+'</svg>';
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rich = window.TreasureMath.rich;
  const get = id => document.getElementById(id);
  const readLocal = (key, fallback) => {try{return localStorage.getItem(key) ?? fallback;}catch{return fallback;}};
  const saveLocal = (key,value) => {try{localStorage.setItem(key,value);}catch{}};
  let sound = readLocal('star-race-sound','on') !== 'off';
  let theme = readLocal('star-race-theme','light') === 'dark' ? 'dark':'light';
  let reduce = readLocal('treasure-motion',matchMedia('(prefers-reduced-motion: reduce)').matches?'reduce':'full')==='reduce';
  let scene = null;
  let viewId = 0;
  let moving = false;
  let bankSource = 'original';
  let run = readSession();
  let screen = '';
  let timer = null;
  let lastTick = 0;
  let confirmAction = null;
  let bankChapter = 'all';
  let bankTerm = '';

function privateParticipant(number){return 'مشارك '+String(number).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);}
  function privateRound(r){
    const codes=new Map(r.names.map((v,i)=>[v,privateParticipant(i+1)]));
    const code=v=>v?(codes.get(v)||'مشارك'):v;
    return {...r, names:r.names.map(code),eligible:(r.eligible||[]).map(code),activeName:code(r.activeName),
      attempts:r.attempts.map(a=>({...a,name:code(a.name)}))};
  }
  function readSession(){
    try{
      const saved = JSON.parse(sessionStorage.getItem(sessionKey));
      if(saved && Array.isArray(saved.deck) && saved.deck.length && saved.deck.every(id => byId.has(id)) &&
         Array.isArray(saved.names) && saved.names.length && Array.isArray(saved.attempts) &&
         saved.pos >= 0 && saved.pos < saved.deck.length && ['wheel','question','result'].includes(saved.phase)) return saved;
    }catch{}
    return null;
  }
  function save(){
    try{if(run) sessionStorage.setItem(sessionKey,JSON.stringify(privateRound(run)));else sessionStorage.removeItem(sessionKey);}catch{}
  }
  function shuffle(items){
    const arr = [...items];
    for(let i=arr.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [arr[i],arr[j]] = [arr[j],arr[i]];
    }
    return arr;
  }
  function syncTools(){
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.motion = reduce ? 'reduce':'full';
    setTool('motionBtn','motion',reduce?'تشغيل الحركة الكاملة':'تقليل الحركة',reduce);
    document.querySelector('meta[name="theme-color"]').content = theme==='dark' ? '#141321':'#f8f7fc';
    setTool('themeBtn',theme==='light'?'moon':'sun',theme==='light'?'تفعيل الوضع الليلي':'تفعيل الوضع النهاري',theme==='dark');
    setTool('soundBtn',sound?'volume':'muted',sound?'كتم الصوت':'تشغيل الصوت',sound);
    window.Effects.setSound(sound);
  }
  function setTool(id, symbol, label, pressed){
    const btn=get(id);
    btn.innerHTML=icon(symbol);
    btn.setAttribute('aria-label',label);
    btn.setAttribute('aria-pressed',String(pressed));
    btn.title=label;
  }
  function enter(page){
    pauseTimer();
    viewId++; moving=false; scene=null; screen=page;
    document.querySelectorAll('[data-nav]').forEach(el=>{
      if(el.dataset.nav===page) el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
    });
  }
  function topFocus(){
    window.scrollTo({top:0,behavior:'instant'});
    app.focus({preventScroll:true});
  }
  function dialog(title, message, label, yes){
    pauseTimer();
    get('confirmTitle').textContent=title;
    get('confirmText').textContent=message;
    get('confirmYes').textContent=label;
    confirmAction=yes;
    get('confirmDialog').showModal();
  }
  get('confirmYes').onclick=()=>{
    const act=confirmAction;
    confirmAction=null;
    get('confirmDialog').close();
    if(act) act();
  };
  get('confirmNo').onclick=()=>{confirmAction=null;get('confirmDialog').close();};
  get('confirmDialog').onclose=()=>{confirmAction=null;startTimer();};
  get('soundBtn').onclick=()=>{sound=!sound;saveLocal('star-race-sound',sound?'on':'off');syncTools();if(sound) window.Effects.tone('tick');};
  const refreshScene = () => {if(screen==='question')question();};
  get('motionBtn').onclick=()=>{reduce=!reduce;saveLocal('treasure-motion',reduce?'reduce':'full');syncTools();refreshScene();};
  get('themeBtn').onclick=()=>{theme=theme==='dark'?'light':'dark';saveLocal('star-race-theme',theme);syncTools();refreshScene();};
  get('brandHome').onclick=()=>{home();topFocus();};
  document.querySelectorAll('[data-nav]').forEach(el=>el.onclick=()=>{
    el.dataset.nav==='home'?home():bank();
    topFocus();
  });

  function available(chapter, source=setup.bank){return banks[source].filter(q=>chapter==='all'||String(q.chapter)===chapter);}
  const chapters = '<option value="all">الفصلان معًا</option><option value="3">الفصل الثالث · الطرح</option><option value="4">الفصل الرابع · الضرب (١)</option>';
  function lengthOptions(){
    const n=available(setup.chapter).length;
    return '<option value="all">جميع الأسئلة ('+number(n)+')</option>'+[5,8,12,20].filter(k=>k<n).map(k=>'<option value="'+k+'">'+number(k)+(k>=11?' سؤالًا':' أسئلة')+'</option>').join('');
  }
  function modeCard(mode, title, desc){
    const selected=setup.mode===mode;
    return '<button type="button" role="radio" aria-checked="'+selected+'" class="mode '+(mode==='class'?'class-mode':'')+'" data-mode="'+mode+'"><span class="mode-ico">'+icon(mode==='class'?'group':'solo')+'</span><span class="mode-copy"><strong>'+title+'</strong><small>'+desc+'</small></span><span class="target">'+(selected?icon('check'):'')+'</span></button>';
  }
  const stations = [
    {name:'الجسر الخشبي', icon:'bridge', action:'اختر اللوح الذي يُكمل الجسر.', arrival:'عبرت الجسر الخشبي!'},
    {name:'نهر الصخور', icon:'rocks', action:'اختر الصخرة التي ستقفز إليها.', arrival:'وصلت إلى الضفة المقابلة!'},
    {name:'خليج القوارب', icon:'sail', action:'اختر الشراع وأبحر نحو الرصيف.', arrival:'رسا قاربك عند شاطئ الكنز!'},
    {name:'شاطئ الكنز', icon:'chest', action:'اختر المفتاح لفتح القفل.', arrival:'فتحت صندوق الكنز!'}
  ];
  const sourceOptions='<option value="original">أسئلة النماذج (٥٢)</option><option value="adventure">تحديات المغامرة (٢٤)</option><option value="mixed">البنكان معًا (٧٦)</option>';
  function routeMap(active=-1){
    return '<ol class="route-map" aria-label="خريطة الرحلة">'+stations.map((station,i)=>{
      const status=active===i?'current':active>i?'done':'later';
      return '<li class="route-stop '+status+'" '+(active===i?'aria-current="step"':'')+'><span class="route-ico">'+icon(station.icon)+'</span><span>'+station.name+'</span>'+(active>i?'<span class="route-done" aria-label="اكتملت">'+icon('check')+'</span>':'')+'</li>';
    }).join('')+'</ol>';
  }
  function avatarOption(key,label){
    const picked=setup.avatar===key;
    return '<button type="button" role="radio" aria-checked="'+picked+'" data-avatar="'+key+'" class="avatar-choice"><span class="avatar-picture">'+window.Journey.portrait(key)+'</span><b>'+label+'</b><span>'+(picked?icon('check'):'')+'</span></button>';
  }
  function home(){
    enter('home');
    const solo=setup.mode==='solo';
    const active=run && run.phase!=='result';
    const saved=run?'<aside class="saved">'+icon(active?'compass':'chest')+'<div><b>'+(active?'رحلتك في انتظارك':'نتيجة رحلتك الأخيرة')+'</b><small>'+number(run.attempts.length)+' من '+number(run.deck.length)+' سؤالًا</small></div><div class="actions"><button class="secondary" id="resume">'+(active?'متابعة الرحلة':'فتح النتيجة')+'</button></div></aside>':'';
    app.innerHTML='<section class="hero treasure-hero"><div class="hero-body"><div class="hero-kicker">'+icon('compass')+' سباق النجوم</div><h1>رحلة إلى<br><em>شاطئ الكنز</em></h1><p>مُدَّ الجسر، واقفز بين الصخور، وأبحر نحو الكنز بإجاباتك في الطرح والضرب.</p><button type="button" class="hero-link" id="toSetup">جهّز رحلتك '+icon('arrow')+'</button></div></section>'+routeMap()+saved+
      '<div class="section-head" id="setupHeading"><h2>إعداد الرحلة</h2></div><form id="setupForm" class="adventure-form" novalidate>'+
      '<div class="home-grid"><section class="card settings-card"><h3 id="modeLabel">كيف تريد أن تلعب؟</h3><div class="mode-grid" role="radiogroup" aria-labelledby="modeLabel">'+modeCard('solo','رحلة فردية','شهادة إنجاز باسمك')+modeCard('class','رحلة الصف','عجلة أسماء وتقرير نتائج')+'</div>'+
      (solo?'<div class="field name-field"><label for="studentName">لقب المتسابق</label><input id="studentName" name="student" maxlength="80" autocomplete="off" required placeholder="اكتب لقبك ليظهر على الشهادة" value="'+escape(setup.solo)+'"></div>':
      '<div class="field name-field"><label for="rosterNames">ألقاب المشاركين فقط</label><textarea id="rosterNames" required placeholder="اكتب لقبًا في كل سطر، دون الأسماء الحقيقية">'+escape(setup.roster)+'</textarea><small class="helper">تختار العجلة من لم يشارك في دورة الأسماء الحالية.</small></div>')+
      '<div class="avatar-line"><span class="field-title" id="avatarLabel">اختر شخصيتك</span><div class="avatar-choices" role="radiogroup" aria-labelledby="avatarLabel">'+avatarOption('rashed','راشد')+avatarOption('basma','بسمة')+'</div></div></section>'+
      '<section class="card settings-card"><h3>'+icon('book')+' أسئلة الرحلة</h3><div class="field"><label for="sourceBank">بنك الأسئلة</label><select id="sourceBank">'+sourceOptions+'</select></div><div class="side-fields"><div class="field"><label for="chap">الفصل</label><select id="chap">'+chapters+'</select></div><div class="field"><label for="qlength">طول الرحلة</label><select id="qlength">'+lengthOptions()+'</select></div></div><label class="timer-setting"><input type="checkbox" id="timed" '+(setup.timed?'checked':'')+'> تفعيل المؤقّت</label><p class="helper">٣٠ ثانية للمحاولة، ودقيقة للمسائل اللفظية.</p><div class="scoring-note">'+icon('star')+'<span>الإجابة من أول محاولة تمنحك نجمة و١٠ نقاط، وبعد التلميح تحصل على ٥ نقاط.</span></div></section></div>'+
      '<div class="launch-row"><p class="form-err" id="setupError" role="alert"></p><button type="submit" class="primary" id="launch">'+icon('compass')+' ابدأ الرحلة</button></div></form>';
    get('chap').value=setup.chapter;
    get('sourceBank').value=setup.bank;
    function updateLengths(){
      const length=get('qlength');
      length.innerHTML=lengthOptions();
      length.value=setup.length;
      if(!length.value){setup.length='all';length.value='all';}
    }
    updateLengths();
    get('toSetup').onclick=()=>{
      get('setupHeading').scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'});
      app.querySelector('.mode[aria-checked="true"]').focus({preventScroll:true});
    };
    if(get('resume'))get('resume').onclick=()=>{showRun();topFocus();};
    app.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
      if(setup.mode===btn.dataset.mode)return;
      setup.mode=btn.dataset.mode; home();
      app.querySelector('[data-mode="'+setup.mode+'"]').focus({preventScroll:true});
    });
    app.querySelectorAll('[data-avatar]').forEach(btn=>btn.onclick=()=>{
      setup.avatar=btn.dataset.avatar;
      app.querySelectorAll('[data-avatar]').forEach(el=>{
        const selected=el.dataset.avatar===setup.avatar;
        el.setAttribute('aria-checked',String(selected));
        el.lastElementChild.innerHTML=selected?icon('check'):'';
      });
    });
    if(solo)get('studentName').oninput=e=>setup.solo=e.target.value;
    else get('rosterNames').oninput=e=>setup.roster=e.target.value;
    get('sourceBank').onchange=e=>{setup.bank=e.target.value;updateLengths();};
    get('chap').onchange=e=>{setup.chapter=e.target.value;updateLengths();};
    get('qlength').onchange=e=>setup.length=e.target.value;
    get('timed').onchange=e=>setup.timed=e.target.checked;
    get('setupForm').onsubmit=event=>{event.preventDefault();prepareRace();};
  }
  function prepareRace(){
    const solo=setup.mode==='solo';
    const input=solo?get('studentName'):get('rosterNames');
    const names=(solo?[input.value]:input.value.split(/[\n\r،,;؛]+/)).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean);
    let error='';
    if(!names.length) error=solo?'اكتب لقبك ليظهر في شهادة الإنجاز.':'أضف أسماء المشاركين إلى العجلة.';
    else if(names.some(x=>x.length>80))error='اختصر كل اسم إلى ٨٠ حرفًا كحد أقصى.';
    else if(new Set(names).size!==names.length)error='يوجد اسم مكرّر. أضف ما يميّز كل متسابق حتى تُحسب نقاطه باسمه.';
    if(error){get('setupError').textContent=error;input.focus();return;}
    if(run && run.phase!=='result'){
      dialog('بدء سباق جديد؟','سيحلّ السباق الجديد محل السباق الجاري ونتائجه.','ابدأ سباقًا جديدًا',()=>begin(names));
    }else begin(names);
  }
  // Most original items can be played anywhere. Give each station tasks that fit its scenery.
  const preferred = [
    ['b01','b04','b07','b11','b12','c01','c11','c12','c19','a02','a09','b14','c08'],
    ['b02','b03','b08','c02','c03','c04','c05','a05','a08','a12','a13','a14','c14'],
    ['a01','a03','a04','a06','a11','a19','b09','b13','c07','c09','c10','c13','c20'],
    ['a07','a10','a15','a16','a17','a18','a20','b05','b15','b16','b18','b19','b20']
  ];
  function journeyDeck(pool, count){
    const extraStops=[1,0,3,2].slice(0,count%4);
    const stages=Array.from({length:4},(_,i)=>({
      size:Math.floor(count/4)+(extraStops.includes(i)?1:0), items:[]
    }));
    const enriched=pool.filter(q=>Number.isInteger(q.stage));
    const original=shuffle(pool.filter(q=>!Number.isInteger(q.stage)));
    // Quotas are rounded cumulatively so that mixed short journeys include both banks.
    const enrichmentCount=Math.round(count*enriched.length/pool.length);
    let accumulated=0, assigned=0;
    stages.forEach((station,i)=>{
      accumulated+=station.size;
      const target=Math.round(accumulated*enrichmentCount/count);
      const matches=shuffle(enriched.filter(q=>q.stage===i));
      station.items.push(...matches.slice(0,Math.min(station.size,target-assigned)));
      assigned+=station.items.length;
    });
    const used=new Set(stages.flatMap(s=>s.items.map(q=>q.id)));
    stages.forEach((station,i)=>{
      const fitting=original.filter(q=>!used.has(q.id)&&preferred[i].includes(q.id));
      fitting.slice(0,station.size-station.items.length).forEach(q=>{station.items.push(q);used.add(q.id);});
    });
    const spare=shuffle(original.filter(q=>!used.has(q.id)));
    stages.forEach((station,i)=>{
      const localExtra=enriched.filter(q=>q.stage===i&&!used.has(q.id));
      while(station.items.length<station.size)station.items.push(spare.pop()||localExtra.pop());
      station.items=shuffle(station.items);
    });
    return {deck:stages.flatMap(s=>s.items.map(q=>q.id)),sizes:stages.map(s=>s.size)};
  }
  function stageAt(pos=run.pos){
    let start=0;
    for(let i=0;i<run.sizes.length;i++){
      const total=run.sizes[i];
      if(pos<start+total)return {stage:i,step:pos-start,total};
      start+=total;
    }
    return {stage:3,step:run.sizes[3]-1,total:run.sizes[3]};
  }
  function begin(names){
    const pool=available(setup.chapter);
    const count=setup.length==='all'?pool.length:Number(setup.length);
    const route=journeyDeck(pool,count);
    run={mode:setup.mode, avatar:setup.avatar, bank:setup.bank, names, ...route, pos:0, attempts:[], cycle:1, eligible:[...names],
      activeName:null,timed:setup.timed,remaining:0,order:[],misses:[],retryReady:false,phase:'wheel'};
    if(run.mode==='solo')openQuestion(names[0]);
    else {save();showRun();topFocus();}
    window.Effects.tone('start');
  }
  function openQuestion(name){
    if(!run || run.phase!=='wheel')return;
    if(run.mode==='class'){
      if(!run.eligible.includes(name))return;
      run.eligible=run.eligible.filter(item=>item!==name);
    }
    const q=byId.get(run.deck[run.pos]);
    run.activeName=name;
    run.order=shuffle([0,1,2,3]);
    run.misses=[];run.retryReady=false;
    run.remaining=(q.word?60:30)*1000;
    run.phase='question';
    save();showRun();topFocus();
  }
  function gameHead(heading, symbol){
    return '<div class="game-head"><h1>'+icon(symbol)+heading+'</h1><div class="actions"><button type="button" class="subtle" id="pauseRace">'+icon('pause')+'استراحة</button>'+(run.mode==='class'?'<button type="button" class="subtle" id="finishEarly">'+icon('flag')+'إنهاء السباق</button>':'')+'</div></div>';
  }
  function gameButtons(){
    get('pauseRace').onclick=()=>{home();topFocus();};
    if(get('finishEarly'))get('finishEarly').onclick=()=>{
      dialog('إنهاء سباق الصف؟','سيظهر تقرير جميع المشاركين وفق الإجابات المسجّلة حتى الآن.','إنهاء وعرض النتائج',finish);
    };
  }
  function progress(){
    const done=run.attempts.length;
    const total=run.deck.length;
    return '<div class="progress-info"><span>السؤال '+number(run.pos+1)+' من '+number(total)+'</span><span>'+number(Math.round(done/total*100))+'٪ من السباق</span></div><div class="progress" role="progressbar" aria-label="تقدّم السباق" aria-valuenow="'+done+'" aria-valuemin="0" aria-valuemax="'+total+'"><i style="width:'+(100*done/total)+'%"></i></div>';
  }
  function showRun(){
    if(!run){home();return;}
    if(run.phase==='result'){
      enter('result');app.innerHTML='';
      window.renderResults({host:app,mode:run.mode,names:run.names,attempts:run.attempts,total:run.deck.length,logo:window.GAME_LOGO,completedAt:run.completedAt,
        restart:()=>{if(run.mode==='class'){setup.roster=run.names.join('\n');}else setup.solo=run.names[0];setup.mode=run.mode;home();topFocus();}});
      return;
    }
    if(run.phase==='wheel')wheel();else question();
  }
  function wheel(){
    enter('wheel');
    if(!run.eligible.length){run.eligible=[...run.names];run.cycle++;save();}
    app.innerHTML='<div class="game-shell">'+gameHead('عجلة الأسماء','group')+routeMap(stageAt().stage)+progress()+
      '<div class="wheel-layout"><section class="card wheel-stage" aria-label="اختيار المتسابق"><div id="wheelHost"></div></section><section class="card roster"><h2>مشاركو الصف</h2><p class="roundline">دورة الأسماء '+number(run.cycle)+' · المتبقون في العجلة '+number(run.eligible.length)+'</p><ul class="roster-list">'+run.names.map((name,i)=>{
        const own=run.attempts.filter(t=>t.name===name);
        const hits=own.reduce((n,t)=>n+t.stars,0);
        const points=own.reduce((n,t)=>n+t.points,0);
        const inPool=run.eligible.includes(name);
        return '<li><span class="roster-badge">'+number(i+1)+'</span><bdi class="roster-name">'+escape(name)+'</bdi><span class="roster-total">'+number(hits)+' ★ · '+number(points)+' نقطة</span>'+(inPool?'':'<button class="restore" data-restore="'+i+'" type="button" aria-label="إعادة '+escape(name)+' للعجلة">إعادة للعجلة</button>')+'</li>';
      }).join('')+'</ul></section></div></div>';
    const expected=run;
    window.Effects.showWheel({host:get('wheelHost'),names:run.eligible,onPick:name=>{if(run===expected && screen==='wheel')openQuestion(name);}});
    app.querySelectorAll('[data-restore]').forEach(btn=>btn.onclick=()=>{const name=run.names[Number(btn.dataset.restore)];if(!run.eligible.includes(name))run.eligible.push(name);save();wheel();});
    gameButtons();
  }
  function figure(q){
    if(q.model?.kind==='shells'){
      const shell='<svg aria-hidden="true" viewBox="0 0 24 20"><path fill="#efb18a" stroke="#945534" d="M10 16Q0 13 2 8q0-4 4-4 2-4 6-2 4-2 6 2 4 0 4 4 2 5-8 8l1 2H9Z"/><path fill="none" stroke="#ad5f44" d="M12 15 5 6m7 9L9 4m3 11V3m0 12 4-11m-4 11 7-9"/></svg>';
      const group='<span class="shell-group">'+shell.repeat(q.model.each)+'</span>';
      return '<div class="shell-groups" role="img" aria-label="'+number(q.model.groups)+' مجموعات في كل مجموعة '+number(q.model.each)+' أصداف">'+group.repeat(q.model.groups)+'</div>';
    }
    if(q.table){
      const head=q.table.headers.map(item=>'<th scope="col">'+escape(item)+'</th>').join('');
      const rows=q.table.rows.map(row=>'<tr><th scope="row">'+escape(row[0])+'</th><td>'+escape(row[1])+'</td></tr>').join('');
      return '<table class="q-table" aria-label="جدول معطيات السؤال"><thead><tr>'+head+'</tr></thead><tbody>'+rows+'</tbody></table>';
    }
    if(!q.figure)return '';
    return '<figure class="fig figure-'+escape(q.id)+'"><img src="'+escape(q.figure)+'" alt="'+escape(q.alt||'شبكة مربّعات للسؤال')+'"></figure>';
  }
  function grid(q,index){
    const dims=q.optionGrids?.[index];
    if(!dims)return '';
    return '<span class="mini-grid" aria-hidden="true" style="grid-template-columns:repeat('+dims[1]+',8px)">'+Array(dims[0]*dims[1]).fill('<i></i>').join('')+'</span>';
  }
  function choices(q,order,attempt,preview=false){
    const misses=preview?[]:run.misses;
    return '<div class="answers">'+order.map((index,pos)=>{
      const state=(attempt||preview) && index===q.answer?'right':misses.includes(index)?'wrong':'';
      const disabled=Boolean(attempt || misses.includes(index) || (misses.length&&!run.retryReady));
      const mark=state==='right'?icon('check'):state==='wrong'?icon('cross'):'';
      const body='<span class="opt-letter" aria-hidden="true">'+letters[pos]+'</span><span class="opt-text '+(q.options[index].length>31?'long':'')+(/⟦[^⟧]{9,}⟧/u.test(q.options[index])?' wide-equation':'')+'">'+grid(q,index)+rich(q.options[index])+'</span><span class="answer-mark">'+mark+'</span>';
      return preview?'<div class="choice '+state+'" data-lane="'+pos+'">'+body+'</div>':'<button type="button" class="choice '+state+'" data-lane="'+pos+'" data-choice="'+index+'" '+(disabled?'disabled':'')+'>'+body+'</button>';
    }).join('')+'</div>';
  }
  function outcomeText(a){
    if(a.outcome==='first')return 'أحسنت! نجمة و١٠ نقاط من المحاولة الأولى.';
    if(a.outcome==='retry')return 'أحسنت الاستفادة من التلميح! حصلت على ٥ نقاط.';
    return a.choice===null?'انتهى الوقت. تأمّل الحل، ثم تابع طريقك.':'تأمّل الحل، ثم تابع طريقك.';
  }
  function response(q,a,st){
    if(!a && !run.misses.length)return '';
    if(!a){
      const timedOut=run.misses[0]===null&&!run.retryReady?'انتهى وقت المحاولة الأولى. ':'';
      return '<div class="hint-box" role="status"><div><b>'+icon('compass')+timedOut+' تلميح '+(run.avatar==='basma'?'بسمة':'راشد')+'</b><p>'+rich(library.hint(q))+'</p></div>'+
        (run.retryReady?'<span class="try-note">اختر من جديد</span>':'<button type="button" class="primary" id="retry">حاول مرة أخرى '+icon('arrow')+'</button>')+'</div>';
    }
    const lastHere=st.step===st.total-1;
    const nextTitle=run.pos===run.deck.length-1?(run.mode==='solo'?'استلم شهادتك':'اعرض نتائج الصف'):run.mode==='class'?'إلى عجلة الأسماء':lastHere?'إلى '+stations[st.stage+1].name:'تابع الرحلة';
    return '<div class="feedback solution-box" role="status"><div class="solution-heading"><strong>'+outcomeText(a)+'</strong>'+(lastHere&&a.moved?'<b class="arrival">'+icon('flag')+stations[st.stage].arrival+'</b>':'')+'</div><div class="worked"><div><p class="correct-line"><b>الإجابة الصحيحة</b> '+rich(q.options[q.answer])+'</p><p>'+rich(q.why)+'</p></div><div class="visual-work">'+library.visual(q)+'</div></div><div class="after">'+
      (a.moved?'<button type="button" class="primary" id="next">'+nextTitle+icon('arrow')+'</button>':'<button type="button" class="primary" id="guideMove">اعبر مع الحل '+icon('arrow')+'</button>')+'</div></div>';
  }
  function question(){
    enter('question');
    const q=byId.get(run.deck[run.pos]), st=stageAt(), place=stations[st.stage];
    const attempt=run.attempts[run.pos];
    const own=run.attempts.filter(t=>t.name===run.activeName);
    const score=own.reduce((sum,t)=>sum+t.points,0), stars=own.reduce((sum,t)=>sum+t.stars,0);
    app.innerHTML='<div class="game-shell adventure-game">'+gameHead(place.name,place.icon)+routeMap(st.stage)+
      '<div class="game-summary"><div class="q-meta"><span class="tag">'+icon('book')+chapterName(q.chapter)+'</span><span class="who"><bdi>'+escape(run.activeName)+'</bdi></span><span class="score-chip">'+icon('star')+'النجوم '+number(stars)+' · النقاط '+number(score)+'</span>'+
      (run.timed?'<span class="clock" id="clock">'+icon('clock')+'<span id="timeValue"></span></span>':'')+'</div><span class="qnumber">السؤال '+number(run.pos+1)+' من '+number(run.deck.length)+'</span></div>'+
      '<section class="card voyage-card"><div class="prompt-zone"><div class="task-label">'+place.action+'</div><h2 class="qtext">'+rich(q.stem)+'</h2>'+figure(q)+(q.context?'<p class="qcontext">'+rich(q.context)+'</p>':'')+'</div>'+
      '<div class="scene-zone"><div id="journeyScene"></div><div class="scene-caption"><span>'+icon('pin')+place.name+'</span><span>الخطوة '+number(st.step+1)+' من '+number(st.total)+'</span></div></div>'+
      '<div class="options-zone">'+choices(q,run.order,attempt)+'</div><div class="response-zone" id="responseZone">'+response(q,attempt,st)+'</div></section></div>';
    const options=run.order.map((index,i)=>({index,label:letters[i],text:q.options[index],grid:q.optionGrids?.[index]||null}));
    const previous=st.step>0 ? run.attempts[run.pos-1]?.lane:null;
    scene=window.Journey.mount(get('journeyScene'),{
      ...st, avatar:run.avatar, name:run.activeName, options, wrong:run.misses.filter(Number.isInteger),
      solved:attempt?.moved?q.answer:null, previousLane:previous??null, reduce, theme, anim:false
    },answer);
    if(attempt || (run.misses.length&&!run.retryReady))lockChoices(true);
    gameButtons();
    app.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>answer(Number(btn.dataset.choice)));
    if(get('next'))get('next').onclick=next;
    if(get('retry'))get('retry').onclick=()=>{
      if(run.retryReady || run.attempts[run.pos])return;
      run.retryReady=true;run.remaining=(q.word?60:30)*1000;save();question();
      const target=app.querySelector('[data-choice]:not(:disabled)');
      if(target)target.focus({preventScroll:true});
    };
    if(get('guideMove'))get('guideMove').onclick=()=>{
      if(moving||attempt.moved)return;
      attempt.moved=true;save();playCrossing(q.answer,true);
    };
    clockLabel();startTimer();
  }
  function lockChoices(alsoScene){
    app.querySelectorAll('[data-choice]').forEach(btn=>{btn.disabled=true;});
    if(alsoScene)app.querySelectorAll('[data-journey-index]').forEach(btn=>{btn.disabled=true;});
  }
  async function playCrossing(correctIndex,guided){
    const expected=viewId;
    moving=true;
    lockChoices(false);
    const guide=get('guideMove');
    if(guide)guide.disabled=true;
    const sceneHost=get('journeyScene');
    const bounds=sceneHost.getBoundingClientRect();
    if(bounds.top<0 || bounds.bottom>window.innerHeight-10)sceneHost.scrollIntoView({block:'center',behavior:'instant'});
    try{
      await scene.animate(correctIndex,guided);
    }finally{
      if(expected===viewId && screen==='question'){
        if(!guided && !reduce)window.Effects.burst();
        question();
        const nextBtn=get('next');
        if(nextBtn)nextBtn.focus({preventScroll:true});
        get('responseZone').scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'});
      }
    }
  }
  function answer(choice){
    if(!run || screen!=='question' || moving || run.phase!=='question' || run.attempts[run.pos] || (run.misses.length&&!run.retryReady))return;
    if(choice!==null && (!run.order.includes(choice)||run.misses.includes(choice)))return;
    pauseTimer();
    const q=byId.get(run.deck[run.pos]);
    const correct=choice===q.answer;
    if(!correct){
      run.misses.push(choice);
      run.retryReady=false;
      window.Effects.tone('wrong');
      if(run.misses.length===1){
        if(choice!==null)scene.markWrong(choice);
        save();question();
        get('retry').focus({preventScroll:true});
        get('responseZone').scrollIntoView({block:'nearest',behavior:'instant'});
        return;
      }
    }
    const outcome=correct?(run.misses.length?'retry':'first'):'guided';
    const a={name:run.activeName,id:q.id,choice,correct,outcome,stars:outcome==='first'?1:0,points:outcome==='first'?10:outcome==='retry'?5:0,lane:run.order.indexOf(q.answer),moved:correct};
    run.attempts.push(a);save();
    if(correct){window.Effects.tone('correct');playCrossing(q.answer,false);}
    else{
      question();
      get('guideMove').focus({preventScroll:true});
      get('responseZone').scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function next(){
    if(!run.attempts[run.pos]?.moved || moving)return;
    if(run.pos===run.deck.length-1){finish();return;}
    run.pos++;run.phase='wheel';run.activeName=null;
    if(run.mode==='class'){save();wheel();topFocus();}else openQuestion(run.names[0]);
  }
  function finish(){
    pauseTimer();run.phase='result';run.completedAt=new Date().toISOString();save();showRun();topFocus();window.Effects.tone('finish');window.Effects.burst();
  }
  function clockLabel(){
    const label=get('timeValue');
    if(!label||!run)return;
    const secs=Math.max(0,Math.ceil(run.remaining/1000));
    label.textContent=number(secs)+' ث';
    get('clock').classList.toggle('warn',secs<=7);
  }
  function pauseTimer(){
    if(timer===null)return;
    clearInterval(timer);
    timer=null;
    run.remaining=Math.max(0,run.remaining-(performance.now()-lastTick));
    save();
  }
  function startTimer(){
    if(timer!==null || !run || (run.misses?.length && !run.retryReady) || !run.timed || screen!=='question' || run.phase!=='question' || run.attempts[run.pos] || document.hidden || get('confirmDialog').open)return;
    lastTick=performance.now();
    let lastPersist=Math.ceil(run.remaining/1000);
    timer=setInterval(()=>{
      const now=performance.now();
      run.remaining=Math.max(0,run.remaining-(now-lastTick));lastTick=now;
      const secs=Math.ceil(run.remaining/1000);
      if(lastPersist!==secs){save();lastPersist=secs;}
      clockLabel();
      if(run.remaining<=0)answer(null);
    },170);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTimer();else startTimer();});
  window.addEventListener('pagehide',pauseTimer);
  window.addEventListener('pageshow',startTimer);

  function searchText(value){
    return String(value).normalize('NFKD').replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[⟦⟧]/g,'').toLowerCase().trim();
  }
  function bank(){
    enter('bank');
    app.innerHTML='<div class="page-head"><div><h1>بنك الأسئلة</h1><p>افتح السؤال للاطّلاع على خياراته وطريقة حلّه.</p></div></div>'+
      '<div class="bank-controls"><div class="field"><label for="bankSource">بنك الأسئلة</label><select id="bankSource">'+sourceOptions+'</select></div><div class="field"><label for="bankTerm">ابحث في نص السؤال</label><input type="search" id="bankTerm" placeholder="اكتب كلمة أو عددًا" value="'+escape(bankTerm)+'"></div><div class="field"><label for="bankChapter">الفصل</label><select id="bankChapter">'+chapters+'</select></div></div><p class="bank-info" id="bankCount" role="status"></p><div class="bank-list" id="bankList"></div>';
    get('bankSource').value=bankSource;
    get('bankSource').onchange=e=>{bankSource=e.target.value;bankItems();};
    get('bankChapter').value=bankChapter;
    get('bankChapter').onchange=e=>{bankChapter=e.target.value;bankItems();};
    get('bankTerm').oninput=e=>{bankTerm=e.target.value;bankItems();};
    bankItems();
  }
  function bankItems(){
    const term=searchText(bankTerm);
    const list=available(bankChapter,bankSource).filter(q=>searchText(q.stem).includes(term));
    get('bankCount').textContent=number(list.length)+' سؤالًا';
    get('bankList').innerHTML=list.length?list.map(q=>'<details class="bank-item"><summary><span class="num-tag">'+number(questions.indexOf(q)+1)+'</span><span class="bank-stem">'+rich(q.stem)+'</span>'+icon('down')+'</summary><div class="bank-body"><span class="tag">'+chapterName(q.chapter)+'</span>'+figure(q)+(q.context?'<p class="qcontext">'+rich(q.context)+'</p>':'')+choices(q,[0,1,2,3],null,true)+'<div class="feedback"><strong>الإجابة الصحيحة</strong><p>'+rich(q.options[q.answer])+'</p><p>'+rich(q.why)+'</p>'+library.visual(q)+'</div></div></details>').join(''):'<p class="empty">لم نجد سؤالًا بهذا النص. جرّب كلمة أخرى.</p>';
  }
  syncTools();
  home();
})();
