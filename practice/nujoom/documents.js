'use strict';
const {drawCertificate, buildCertificate, buildReport} = (() => {
  const W = 1240, H = 1754, SCALE = 1.5;
  const ink = '#20245a', muted = '#505780', blue = '#393a9a', teal = '#00736d';
  const gold = '#ffc945', bronze = '#925413', ruby = '#ae2c5d';
  const logo = () => document.getElementById('brandLogo');
  const author = 'أ/ فاطمة هزازي', forum = 'ملتقى التعليم التفاعلي', teachers = 'ملتقى معلمي ومعلمات الرياضيات';
  const number = n => ar(String(n));
  const clean = v => String(v ?? '').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
  const gradient = (g,x,y,dx,dy,colors) => {
    const p = g.createLinearGradient(x,y,x+dx,y+dy);
    colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));
    return p;
  };
  function paint(g,fill,stroke,width) {
    if (fill) { g.fillStyle=fill; g.fill(); }
    if (stroke) { g.lineWidth=width||1; g.strokeStyle=stroke; g.stroke(); }
  }
  function box(g,x,y,w,h,r,fill,stroke,width) {
    g.beginPath();
    g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
    g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
    paint(g,fill,stroke,width);
  }
  function dot(g,x,y,r,fill,stroke,w) {
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);paint(g,fill,stroke,w);
  }
  function line(g,x1,y1,x2,y2,color,w=2) {
    g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);paint(g,null,color,w);
  }
  function star(g,x,y,r,fill,points=5,rotation=0,stroke,width) {
    g.beginPath();
    for (let i=0;i<2*points;i++) {
      const a=i*Math.PI/points - Math.PI/2 + rotation;
      const radius = (i%2 ? points===4 ? .26 : .49 : 1)*r;
      g.lineTo(x+Math.cos(a)*radius,y+Math.sin(a)*radius);
    }
    g.closePath();paint(g,fill,stroke,width);
  }
  function text(g,value,x,y,size,color=ink,max=1100,align='center',face='Kufi') {
    const s = clean(value);
    if (!s) return;
    g.save();g.fillStyle=color;g.direction='rtl';g.textAlign=align;g.textBaseline='alphabetic';
    const setFont = px => {g.font='700 '+px+'px '+face+', Kufi, Tahoma, Arial, sans-serif';};
    setFont(size);
    let m = g.measureText(s);
    if (m.width>max) {
      size=Math.max(size*.64,size*max/m.width);setFont(size);m=g.measureText(s);
    }
    const center=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    g.fillText(s,x,y+(Number.isFinite(center)?center:.33*size),max);
    g.restore();
  }
  function init(canvas,landscape) {
    const w=landscape?H:W,h=landscape?W:H;
    canvas.width=Math.round(w*SCALE);canvas.height=Math.round(h*SCALE);
    const g=canvas.getContext('2d',{alpha:false});
    g.scale(SCALE,SCALE);g.lineJoin='round';g.lineCap='round';g.imageSmoothingQuality='high';
    g.fillStyle='#fff';g.fillRect(0,0,w,h);return g;
  }
  function emblem(g,x,y,r) {
    const img=logo();
    dot(g,x,y,r+5,'#fff','#eed18c',4);
    if (img && (img.naturalWidth || img.width)) {
      g.save();dot(g,x,y,r,'#fff');g.clip();g.drawImage(img,x-r,y-r,r*2,r*2);g.restore();
    } else star(g,x,y,r*.79,gold);
  }
  function sky(g,x,y,w,h) {
    g.save();
    box(g,x,y,w,h,0,gradient(g,x,y,w,h,['#101357','#28277e','#12377d','#171951']));
    let n=193;
    function random(){ n=n*16807%2147483647;return n/2147483647; }
    for(let i=0;i<Math.floor(w*h/2400);i++) {
      const sx=x+w*random(),sy=y+h*random(),r=random();
      if(i%19===0)star(g,sx,sy,4+r*7,i%2?'#ffe49d':'#a6eeff',4);
      else dot(g,sx,sy,.7+r*1.7,i%2?'#ffffffaa':'#8cc7fd77');
    }
    g.restore();
  }
  function planet(g,x,y,r,colors,tilt){
    g.save();g.translate(x,y);g.rotate(tilt);
    function ring(start,end){
      g.beginPath();g.ellipse(0,0,r*1.67,r*.38,0,start,end);
      paint(g,null,'#fff',r*.23);paint(g,null,'#f0af35',r*.15);paint(g,null,'#ffdc70',r*.085);
    }
    ring(Math.PI,2*Math.PI);
    dot(g,0,0,r,gradient(g,-r*.25,-r,r*.45,r*2,colors),'#fff',4);
    g.save();g.clip();
    for(const [at,width] of [[-.65,.135],[-.32,.06],[.5,.22]]) {
      g.beginPath();g.moveTo(-r,at*r);g.quadraticCurveTo(0,at*r+r*.58,r,at*r);
      paint(g,null,'#ffffff44',width*r);
    }
    g.restore();ring(0,Math.PI);g.restore();
  }
  function medal(g,x,y) {
    g.save();g.translate(x,y);
    for(const flip of [1,-1]){
      g.save();g.scale(flip,1);g.beginPath();
      g.moveTo(2,35);g.lineTo(32,127);g.lineTo(54,103);g.lineTo(87,113);g.lineTo(57,18);
      g.closePath();paint(g,gradient(g,25,30,18,79,['#0a5d75','#00a3a2']));g.restore();
    }
    for(let i=0;i<32;i++) {
      const a=2*Math.PI*i/32;dot(g,Math.cos(a)*79,Math.sin(a)*79,10,'#ce8420');
    }
    dot(g,0,0,83,gradient(g,-31,-87,45,174,['#ffec99','#ffc354','#d19933']),'#ffde72',3);
    dot(g,0,0,69,'#21266b','#b67b23',3);dot(g,0,0,62,null,'#f6c964',2);
    for(let i=-1;i<=1;i++)star(g,i*25,i===0?-32:-26,i===0?13:8,'#ffdd63');
    text(g,'١٠٠٪',0,8,35,'#fff',104);
    line(g,-15,36,15,36,'#ffd966',3);g.restore();
  }
  function drawCertificate(canvas,data) {
    const g=init(canvas,true), x=H/2;
    sky(g,0,0,H,W);
    const frame=gradient(g,48,56,H-96,W-102,['#e7ad41','#fff4bd','#d19a35','#fff6ca','#ebb349']);
    box(g,43,42,H-86,W-84,54,null,frame,3);
    box(g,66,65,H-132,W-130,44,gradient(g,0,66,0,W-132,['#eef4ff','#fffdf7','#fffdf7','#f1f6ff']),frame,8);
    box(g,85,84,H-170,W-168,33,null,'#e2c079',2);
    for (const flip of [-1,1]) {
      const at=dist=>x+flip*dist;
      for (const [dx,y,r,color] of [[660,315,19,'#f8ae36'],[483,169,18,'#5bc7c4'],[572,239,8,'#6d74d8'],[724,399,9,'#89b6f3'],[700,972,19,'#eeb449'],[646,999,9,'#4faeaf'],[717,881,9,'#7370ca']]){
        star(g,at(dx),y,r,color,4);
      }
      planet(g,at(656),199,58,flip===1?['#a390ff','#755cdf','#4334ac']:['#57ebcf','#18b7c3','#1d74bd'],flip*.33);
      line(g,at(305),365,at(517),365,'#daa339',3);
      dot(g,at(517),365,5,'#daa339');star(g,at(280),365,17,'#daa339',4);
      line(g,at(33),651,at(482),651,'#dbb467',2);
      dot(g,at(482),651,5,'#dbb467');
    }
    emblem(g,x,143,89);
    text(g,'نجوم جداول الضرب',x,267,33,teal,880);
    text(g,'شهادة إتقان',x,362,92,ink,504);
    text(g,'بكل فخر، نمنح هذه الشهادة إلى',x,475,34,muted,1100);
    text(g,data.name,x,572,70,'#4539a6',1260);
    star(g,x,651,20,'#eeac2c');
    text(g,'تقديرًا لإتقان جداول الضرب من ١ إلى ٩',x,732,41,ink,1380);
    text(g,'٩٩ إجابة صحيحة من أصل ٩٩',x,805,33,teal,990);
    medal(g,x,956);
    for(const col of [x+425,x-425])line(g,col-178,949,col+178,949,'#d9be86',2);
    text(g,'المعلّمة',x+425,905,26,muted,435);
    text(g,author,x+425,999,34,ink,575);
    text(g,'تاريخ الإنجاز',x-425,905,26,muted,435);
    text(g,data.date,x-425,999,32,ink,575);
    text(g,teachers,x+30,1108,23,muted,560,'left');
    text(g,forum,x-30,1108,23,muted,560,'right');
    star(g,x,1108,10,'#dfac34',4);
    return canvas;
  }
  const num = n=>Math.max(0,Math.floor(Number(n)||0));
  function equation(g,n,f,cx,cy) {
    text(g,number(n),cx+42,cy,28,ink,45,'center','MathAr');
    text(g,number(f),cx-42,cy,28,ink,45,'center','MathAr');
    line(g,cx-7,cy-7,cx+7,cy+7,'#58618a',3.5);
    line(g,cx+7,cy-7,cx-7,cy+7,'#58618a',3.5);
  }
  function renderReport(canvas,data,pages,pIndex,totals) {
    const g=init(canvas,false);
    const {mistakes,rows}=pages[pIndex];
    const left=60,right=W-60,contentWidth=right-left;
    g.save();box(g,left,56,contentWidth,194,30,'#19235e');g.clip();
    sky(g,left,56,contentWidth,194);g.restore();
    emblem(g,right-105,153,70);
    text(g,'نتائج مسابقة نجوم جداول الضرب',right-214,127,41,'#fff',827,'right');
    text(g,data.date,right-214,195,26,'#e2edff',594,'right');
    text(g,mistakes?'تفاصيل الأخطاء':'نتائج المشاركين',left+36,195,24,'#ffe176',310,'left');
    const stats=[
      ['المشاركون',data.players.length,blue,'#f2f1ff'],
      ['الأسئلة المجابة',totals.turns,'#115aab','#edf6ff'],
      ['النجوم',totals.stars,bronze,'#fff6e3'],
      ['الأخطاء',totals.errors,ruby,'#ffeff4']
    ];
    const gap=15,sw=(contentWidth-gap*3)/4;
    stats.forEach(([label,count,color,bg],i)=>{
      const x=right-i*(sw+gap)-sw;
      box(g,x,279,sw,90,18,bg);
      text(g,label,x+sw-18,323,22,color,sw-111,'right');
      text(g,number(count),x+51,323,35,color,82,'center','MathAr');
    });
    const tables=(data.tables||[]).map(number).join('، ');
    text(g,'الجداول المختارة  '+tables,right,413,23,ink,702,'right');
    text(g,'الجولات لكل مشارك  '+number(data.rounds),left,413,23,muted,395,'left');
    const cols = mistakes
      ? [['اسم الطالب',382],['الجولة',132],['المسألة',193],['إجابة الطالب',225],['الصواب',188]]
      : [['المركز',123],['اسم الطالب',346],['النجوم',150],['الإجابات',161],['الأخطاء',154],['نسبة الصواب',186]];
    const top=459,head=66,step=53;
    let xx=right;
    for(const col of cols){col.push(xx-col[1]/2);xx-=col[1];}
    g.save();
    box(g,left,top,contentWidth,head+rows.length*step,17,'#fff');g.clip();
    box(g,left,top,contentWidth,head,0,mistakes?'#673c78':'#333587');
    cols.forEach(([label,w,cx],i)=>{text(g,label,cx,top+head/2,23,'white',w-15)});
    rows.forEach((rec,i)=>{
      const y=top+head+i*step;
      if(i%2===1)box(g,left,y,contentWidth,step,0,'#f4f6fd');
      const yy=y+step/2;
      const cell=(j,s,color=ink,face='Kufi',size=23)=>{
        const [,wd,cx]=cols[j];
        text(g,s,cx,yy,size,color,wd-20,'center',face);
      };
      const nameAt=j=>text(g,rec.name,cols[j][2]+cols[j][1]/2-14,yy,21,ink,cols[j][1]-26,'right');
      if (mistakes){
        nameAt(0);cell(1,number(rec.round),muted,'MathAr',26);
        equation(g,rec.n,rec.f,cols[2][2],yy);
        cell(3,rec.answer==null||rec.answer===''?'—':number(rec.answer),ruby,'MathAr',27);
        cell(4,number(rec.product??Number(rec.n)*Number(rec.f)),teal,'MathAr',28);
      }else {
        if(rec.rank===1&&rec.stars>0)dot(g,cols[0][2],yy,20,'#ffe499');
        cell(0,rec.rank==null?'—':number(rec.rank),blue,'MathAr',24);
        nameAt(1);
        cell(2,number(rec.stars),bronze,'MathAr',27);
        cell(3,number(rec.turns),ink,'MathAr',26);
        cell(4,number(rec.errors),rec.errors?ruby:muted,'MathAr',26);
        cell(5,rec.turns?number(Math.floor(100*rec.stars/rec.turns))+'٪':'—',rec.turns&&rec.turns===rec.stars?teal:blue);
      }
      if(i<rows.length-1)line(g,left,y+step,right,y+step,'#dce1f0',1);
    });
    cols.slice(1).forEach(([,w,cx])=>line(g,cx+w/2,top+head,cx+w/2,top+head+rows.length*step,'#e3e6f2',1.2));
    g.restore();
    box(g,left,top,contentWidth,head+rows.length*step,17,null,'#d8ddef',1.3);
    const note=mistakes?'راجع إجابة كل طالب مع الناتج الصحيح، ثم أعد التدريب على المسائل التي أخطأ فيها.'
      :'تُحتسب نجمة لكل إجابة صحيحة. تُحسب نسبة الصواب من الأسئلة التي أُجيب عنها فقط.';
    text(g,note,right,top+head+rows.length*step+38,20,muted,contentWidth,'right');
    line(g,left,1650,right,1650,'#bdc7e4');
    text(g,author,right,1691,20,ink,222,'right');
    text(g,teachers+'   •   '+forum,603,1691,18,muted,657);
    text(g,'صفحة '+number(pIndex+1)+' من '+number(pages.length),left,1691,19,ink,184,'left');
    return canvas;
  }
  // The JPEG streams are written directly to the PDF; offsets are byte counts.
  function encodePages(images,landscape) {
    const encoder=new TextEncoder(), chunks=[],offsets=[0];
    let pos=0;
    function append(s){
      const bytes=typeof s==='string'?encoder.encode(s):s;
      chunks.push(bytes);pos+=bytes.size??bytes.byteLength;
    }
    function start(id){offsets[id]=pos;append(id+' 0 obj\n');}
    const end=()=>append('\nendobj\n');
    const size=landscape?'841.89 595.28':'595.28 841.89';
    const [w,h]=size.split(' ');
    append('%PDF-1.4\n%');append(new Uint8Array([226,227,207,211,10]));
    start(1);append('<< /Type /Catalog /Pages 2 0 R >>');end();
    start(2);append('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');end();
    images.forEach(({blob,width,height},i)=>{
      const id=3+i*3;
      start(id);append('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+size+'] /Resources << /XObject << /Im '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');end();
      start(id+1);append('<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+blob.size+' >>\nstream\n');
      append(blob);append('\nendstream');end();
      const ops='q\n'+w+' 0 0 '+h+' 0 0 cm\n/Im Do\nQ\n';
      start(id+2);append('<< /Length '+ops.length+' >>\nstream\n'+ops+'endstream');end();
    });
    const xref=pos;
    append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for(const offset of offsets.slice(1))append(String(offset).padStart(10,'0')+' 00000 n \n');
    append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  async function makePDF(count,landscape,draw) {
    const img=logo();
    if(document.fonts){
      await Promise.all([document.fonts.load('700 32px Kufi','إتقان'),document.fonts.load('700 30px MathAr','٩٩')]).catch(()=>{});
      await document.fonts.ready;
    }
    if(img?.decode)await img.decode().catch(()=>{});
    const canvas=document.createElement('canvas'), pages=[];
    try{
      for(let i=0;i<count;i++) {
        draw(canvas,i);
        const blob=await new Promise((resolve,reject)=>{
          canvas.toBlob(b=>b?.type==='image/jpeg'?resolve(b):reject(Error('تعذّر إنشاء ملف PDF.')),'image/jpeg',landscape?.95:.92);
        });
        pages.push({blob,width:canvas.width,height:canvas.height});
      }
      return encodePages(pages,landscape);
    } finally {canvas.width=canvas.height=1;}
  }
  function buildCertificate(data) {
    return makePDF(1,true,c=>drawCertificate(c,data));
  }
  function buildReport(data) {
    const totals={turns:0,stars:0,errors:0}, errors=[],pages=[];
    let rank=0,previous=-1,participated=0;
    const rows=data.players.map(p=>{
      const turns=num(p.turns), stars=num(p.stars), mistakes=p.mistakes||[];
      if(turns>0){participated++;if(stars!==previous)rank=participated;previous=stars;}
      totals.turns+=turns;totals.stars+=stars;totals.errors+=mistakes.length;
      mistakes.forEach(m=>errors.push({...m,name:p.name}));
      return {rank:turns?rank:null,name:p.name,stars,turns,errors:mistakes.length};
    });
    const limit=20;
    for(let i=0;i<Math.max(1,rows.length);i+=limit)pages.push({mistakes:false,rows:rows.slice(i,i+limit)});
    for(let i=0;i<errors.length;i+=limit)pages.push({mistakes:true,rows:errors.slice(i,i+limit)});
    return makePDF(pages.length,false,(canvas,i)=>renderReport(canvas,data,pages,i,totals));
  }
  return {drawCertificate,buildReport,buildCertificate};
})();

