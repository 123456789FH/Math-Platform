(() => {
  'use strict';

  const app = document.getElementById('app');
  const questions = window.QUESTIONS;
  const byId = new Map(questions.map(q => [q.id, q]));
  const digits = new Intl.NumberFormat('ar-SA-u-nu-arab', {useGrouping:false});
  const number = value => digits.format(value);
  const chapterName = n => n === 3 ? 'الطرح' : 'الضرب (١)';
  const letters = ['أ','ب','ج','د'];
  const setup = {mode:'solo', chapter:'all', length:'all', solo:'', roster:'', timed:false};
  const sessionKey = 'practice-star-race-session-v1';
  const icons = {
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
  const rich = value => escape(value).replace(/⟦([^⟧]+)⟧/g,'<bdi dir="ltr" class="math">$1</bdi>');
  const get = id => document.getElementById(id);
  const readLocal = (key, fallback) => {try{return localStorage.getItem(key) ?? fallback;}catch{return fallback;}};
  const saveLocal = (key,value) => {try{localStorage.setItem(key,value);}catch{}};
  let sound = readLocal('star-race-sound','on') !== 'off';
  let theme = readLocal('star-race-theme','light') === 'dark' ? 'dark':'light';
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
    screen=page;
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
  get('themeBtn').onclick=()=>{theme=theme==='dark'?'light':'dark';saveLocal('star-race-theme',theme);syncTools();};
  get('brandHome').onclick=()=>{home();topFocus();};
  document.querySelectorAll('[data-nav]').forEach(el=>el.onclick=()=>{
    el.dataset.nav==='home'?home():bank();
    topFocus();
  });

  function available(chapter){return questions.filter(q=>chapter==='all'||String(q.chapter)===chapter);}
  const chapters = '<option value="all">الفصلان معًا</option><option value="3">الفصل الثالث · الطرح</option><option value="4">الفصل الرابع · الضرب (١)</option>';
  function lengthOptions(){
    const n=available(setup.chapter).length;
    return '<option value="all">جميع الأسئلة ('+number(n)+')</option>'+[5,10,20].filter(k=>k<n).map(k=>'<option value="'+k+'">'+number(k)+(k===20?' سؤالًا':' أسئلة')+'</option>').join('');
  }
  function modeCard(mode, title, desc){
    const selected=setup.mode===mode;
    return '<button type="button" role="radio" aria-checked="'+selected+'" class="mode '+(mode==='class'?'class-mode':'')+'" data-mode="'+mode+'"><span class="mode-ico">'+icon(mode==='class'?'group':'solo')+'</span><span class="mode-copy"><strong>'+title+'</strong><small>'+desc+'</small></span><span class="target">'+(selected?icon('check'):'')+'</span></button>';
  }
  function home(){
    enter('home');
    const solo=setup.mode==='solo';
    const active=run && run.phase!=='result';
    const saved=run?'<aside class="saved">'+icon(active?'pause':'flag')+'<div><b>'+(active?'لديك سباق جارٍ':'نتيجة سباقك الأخير')+'</b><small>'+number(run.attempts.length)+' من '+number(run.deck.length)+' سؤالًا</small></div><div class="actions"><button class="secondary" id="resume">'+(active?'متابعة السباق':'فتح النتيجة')+'</button></div></aside>':'';
    app.innerHTML='<section class="hero"><div class="hero-body"><div class="hero-kicker">الفصلان الثالث والرابع</div><h1>سباق <em>النجوم</em></h1><p>انطلق في تحدّي الطرح والضرب، واجمع نجمةً مع كل إجابة صحيحة.</p><div class="hero-stats"><span>'+icon('layers')+number(questions.length)+' سؤالًا</span><i></i><span>'+icon('star')+'١٠ نقاط لكل نجمة</span></div></div></section>'+saved+
      '<div class="section-head"><h2 id="modeLabel">اختر نمط اللعب</h2></div><div class="mode-grid" role="radiogroup" aria-labelledby="modeLabel">'+modeCard('solo','السباق الفردي','العب باسمك واحصل على شهادة إنجاز.')+modeCard('class','سباق الصف','أدِر عجلة الأسماء وتابع نتائج المشاركين.')+'</div>'+
      '<form class="config" id="setupForm" novalidate><div class="config-head">'+icon('tune')+'<h2>إعداد السباق</h2></div><div class="fields">'+
      (solo?'<div class="field"><label for="studentName">لقب المتسابق</label><input id="studentName" name="student" maxlength="80" autocomplete="off" required placeholder="اكتب لقبك للشهادة" value="'+escape(setup.solo)+'"></div>':
      '<div class="field"><label for="rosterNames">ألقاب المشاركين فقط</label><textarea id="rosterNames" required placeholder="اكتب لقبًا في كل سطر، دون الأسماء الحقيقية">'+escape(setup.roster)+'</textarea><small class="helper">تدور العجلة على الجميع قبل أن يبدأ دور جديد.</small></div>')+
      '<div class="field"><label for="chap">أسئلة السباق</label><select id="chap">'+chapters+'</select></div><div class="field"><label for="qlength">عدد الأسئلة</label><select id="qlength">'+lengthOptions()+'</select></div></div><div class="form-err" id="setupError" role="alert"></div><div class="config-foot"><label class="timer-setting"><input type="checkbox" id="timed" '+(setup.timed?'checked':'')+'> مؤقّت اختياري · ٣٠ ثانية، ودقيقة للمسائل اللفظية</label><button type="submit" class="primary" id="launch">'+icon('rocket')+' ابدأ السباق</button></div></form>';
    get('chap').value=setup.chapter;
    get('qlength').value=setup.length;
    if(!get('qlength').value){setup.length='all';get('qlength').value='all';}
    if(get('resume')) get('resume').onclick=()=>{showRun();topFocus();};
    app.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
      if(setup.mode===btn.dataset.mode)return;
      setup.mode=btn.dataset.mode;
      home();
      app.querySelector('[data-mode="'+setup.mode+'"]').focus({preventScroll:true});
    });
    if(solo)get('studentName').oninput=e=>setup.solo=e.target.value;
    else get('rosterNames').oninput=e=>setup.roster=e.target.value;
    get('chap').onchange=e=>{setup.chapter=e.target.value;setup.length='all';get('qlength').innerHTML=lengthOptions();};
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
  function begin(names){
    const pool=available(setup.chapter);
    const total=setup.length==='all'?pool.length:Number(setup.length);
    const deck=shuffle(pool.map(q=>q.id)).slice(0,total);
    run={mode:setup.mode, names, deck, pos:0, attempts:[], cycle:1, eligible:[...names],
      activeName:null, timed:setup.timed, remaining:0, order:[], phase:'wheel'};
    if(run.mode==='solo') openQuestion(names[0]);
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
    app.innerHTML='<div class="game-shell">'+gameHead('عجلة الأسماء','group')+progress()+
      '<div class="wheel-layout"><section class="card wheel-stage" aria-label="اختيار المتسابق"><div id="wheelHost"></div></section><section class="card roster"><h2>مشاركو الصف</h2><p class="roundline">دورة الأسماء '+number(run.cycle)+' · المتبقون في العجلة '+number(run.eligible.length)+'</p><ul class="roster-list">'+run.names.map((name,i)=>{
        const hits=run.attempts.filter(t=>t.name===name && t.correct).length;
        const inPool=run.eligible.includes(name);
        return '<li><span class="roster-badge">'+number(i+1)+'</span><bdi class="roster-name">'+escape(name)+'</bdi><span class="roster-total">'+number(hits)+' ★</span>'+(inPool?'':'<button class="restore" data-restore="'+i+'" type="button" aria-label="إعادة '+escape(name)+' للعجلة">إعادة للعجلة</button>')+'</li>';
      }).join('')+'</ul></section></div></div>';
    const expected=run;
    window.Effects.showWheel({host:get('wheelHost'),names:run.eligible,onPick:name=>{if(run===expected && screen==='wheel')openQuestion(name);}});
    app.querySelectorAll('[data-restore]').forEach(btn=>btn.onclick=()=>{const name=run.names[Number(btn.dataset.restore)];if(!run.eligible.includes(name))run.eligible.push(name);save();wheel();});
    gameButtons();
  }
  function figure(q){
    if(q.table){
      const head=q.table.headers.map(item=>'<th scope="col">'+escape(item)+'</th>').join('');
      const rows=q.table.rows.map(row=>'<tr><th scope="row">'+escape(row[0])+'</th><td>'+escape(row[1])+'</td></tr>').join('');
      return '<table class="q-table" aria-label="أعداد الطلاب في الصفوف الثلاثة"><thead><tr>'+head+'</tr></thead><tbody>'+rows+'</tbody></table>';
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
    return '<div class="answers">'+order.map((index,pos)=>{
      const state=(attempt||preview) && index===q.answer?'right':attempt && index===attempt.choice?'wrong':'';
      const label=state==='right'?icon('check'):state==='wrong'?icon('cross'):letters[pos];
      const body='<span class="opt-letter" aria-hidden="true">'+label+'</span><span class="opt-text">'+grid(q,index)+rich(q.options[index])+'</span>';
      return preview?'<div class="choice '+state+'">'+body+'</div>':'<button type="button" class="choice '+state+'" data-choice="'+index+'" '+(attempt?'disabled':'')+'>'+body+'</button>';
    }).join('')+'</div>';
  }
  function question(){
    enter('question');
    const q=byId.get(run.deck[run.pos]);
    const attempt=run.attempts[run.pos];
    const score=run.attempts.filter(t=>t.name===run.activeName && t.correct).length;
    app.innerHTML='<div class="game-shell">'+gameHead(run.mode==='solo'?'السباق الفردي':'سباق الصف',run.mode==='solo'?'solo':'group')+progress()+
      '<section class="card question-card"><div class="q-meta"><span class="tag">'+icon('book')+chapterName(q.chapter)+'</span><span class="score-chip">'+icon('star')+'النجوم '+number(score)+' · النقاط '+number(score*10)+'</span>'+
      (run.timed?'<span class="clock" id="clock">'+icon('clock')+'<span id="timeValue"></span></span>':'')+'</div><p class="turn-label">دور المتسابق <bdi><b>'+escape(run.activeName)+'</b></bdi></p><h2 class="qtext">'+rich(q.stem)+'</h2>'+figure(q)+
      (q.context?'<p class="qcontext">'+rich(q.context)+'</p>':'')+choices(q,run.order,attempt)+
      (attempt?'<div class="feedback" role="status"><strong>'+(attempt.correct?'أحسنت! حصلت على نجمة و١٠ نقاط.':attempt.choice===null?'انتهى الوقت. لنتعرّف على الحل.':'محاولة طيبة، تأمّل الحل.')+'</strong>'+
        '<p class="correct-line"><b>الإجابة الصحيحة</b> '+rich(q.options[q.answer])+'</p><p>'+rich(q.why)+'</p></div><div class="after"><button type="button" class="primary" id="next">'+(run.pos===run.deck.length-1?'عرض النتيجة':run.mode==='class'?'إلى عجلة الأسماء':'السؤال التالي')+icon('arrow')+'</button></div>':'')+'</section></div>';
    gameButtons();
    if(attempt)get('next').onclick=next;
    else app.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>answer(Number(btn.dataset.choice)));
    clockLabel();startTimer();
  }
  function answer(choice){
    if(!run || screen!=='question' || run.phase!=='question' || run.attempts[run.pos])return;
    pauseTimer();
    const q=byId.get(run.deck[run.pos]);
    const correct=choice===q.answer;
    run.attempts.push({name:run.activeName,id:q.id,correct,choice});
    save();question();
    window.Effects.tone(correct?'correct':'wrong');
    if(correct)window.Effects.burst();
    get('next').focus({preventScroll:true});
    app.querySelector('.feedback').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function next(){
    if(!run.attempts[run.pos])return;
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
    if(timer!==null || !run || !run.timed || screen!=='question' || run.phase!=='question' || run.attempts[run.pos] || document.hidden || get('confirmDialog').open)return;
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
      '<div class="bank-controls"><div class="field"><label for="bankTerm">ابحث في نص السؤال</label><input type="search" id="bankTerm" placeholder="اكتب كلمة أو عددًا" value="'+escape(bankTerm)+'"></div><div class="field"><label for="bankChapter">الفصل</label><select id="bankChapter">'+chapters+'</select></div></div><p class="bank-info" id="bankCount" role="status"></p><div class="bank-list" id="bankList"></div>';
    get('bankChapter').value=bankChapter;
    get('bankChapter').onchange=e=>{bankChapter=e.target.value;bankItems();};
    get('bankTerm').oninput=e=>{bankTerm=e.target.value;bankItems();};
    bankItems();
  }
  function bankItems(){
    const term=searchText(bankTerm);
    const list=available(bankChapter).filter(q=>searchText(q.stem).includes(term));
    get('bankCount').textContent=number(list.length)+' سؤالًا';
    get('bankList').innerHTML=list.length?list.map(q=>'<details class="bank-item"><summary><span class="num-tag">'+number(questions.indexOf(q)+1)+'</span><span class="bank-stem">'+rich(q.stem)+'</span>'+icon('down')+'</summary><div class="bank-body"><span class="tag">'+chapterName(q.chapter)+'</span>'+figure(q)+(q.context?'<p class="qcontext">'+rich(q.context)+'</p>':'')+choices(q,[0,1,2,3],null,true)+'<div class="feedback"><strong>الإجابة الصحيحة</strong><p>'+rich(q.options[q.answer])+'</p><p>'+rich(q.why)+'</p></div></div></details>').join(''):'<p class="empty">لم نجد سؤالًا بهذا النص. جرّب كلمة أخرى.</p>';
  }
  syncTools();
  home();
})();
