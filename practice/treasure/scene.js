/* Interactive vector scenery for the four stations of the treasure coast. */
(() => {
  'use strict';
  const H = 330;
  const TAU = Math.PI * 2;
  const accents = ['#117f86','#8552b1','#c27720','#bb5361'];
  const nouns = ['اللوح','الصخرة','القارب','المفتاح'];
  const titles = ['الجسر الخشبي','نهر الصخور','خليج القوارب','شاطئ الكنز'];
  const clamp = (n, lo=0, hi=1) => Math.max(lo,Math.min(hi,n));
  const lerp = (a,b,t) => a+(b-a)*t;
  const smooth = n => { const t=clamp(n); return t*t*(3-2*t); };
  const round = n => Number(n.toFixed(2));
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const path = (d, fill, more='') => '<path d="'+d+'" fill="'+fill+'" '+more+'/>';
  const line = (d, color, width, more='') => path(d,'none','stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+more);
  const circle = (x,y,r,fill,more='') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+more+'/>';
  const oval = (x,y,rx,ry,fill,more='') => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" '+more+'/>';
  const group = (x,y,scale,content,more='') => '<g transform="translate('+round(x)+' '+round(y)+') scale('+round(scale)+')" '+more+'>'+content+'</g>';
  function sparkle(x,y,r,fill){return path('M0 '+(-r)+' Q1 -1 '+r+' 0 Q1 1 0 '+r+' Q-1 1 '+(-r)+' 0 Q-1 -1 0 '+(-r)+'Z',fill,'transform="translate('+x+' '+y+')"');}
  function gradient(id, colors, horizontal=false){
    return '<linearGradient id="'+id+'" x1="0" x2="'+(horizontal?'100%':'0')+'" y1="0" y2="'+(horizontal?'0':'100%')+'">'+colors.map((c,i)=>'<stop offset="'+(100*i/(colors.length-1))+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  }
  function sprout(x,y,s,color){
    return group(x,y,s,path('M-11 0Q-12-7-14-11Q-6-9-3-3Q-3-15 2-20Q5-12 2-3Q9-13 15-12Q12-4 5 0Z',color));
  }
  function palm(x,y,size,flip,night){
    const trunk=night?'#73554e':'#ad7250', light=night?'#b58362':'#d9a068';
    const leaf=night?'#296b67':'#188572',tip=night?'#499884':'#55af79';
    const crown=path('M0 0 Q-22 -24 -49 -5 Q-32 -10 -20 -5 Q-24 0 -28 2 Q-15 0 -6 0Z',leaf)+
      path('M0 -2 Q-13 -31 -36 -33 Q-17 -29 -12 -13 L-18 -15 Q-9 -5 -4 -1Z',tip)+
      path('M-1 -2 Q2 -32 24 -38 Q13 -25 11 -20 L17 -24 Q10 -9 3 -1Z',leaf)+
      path('M0 -2 Q25 -27 51 -10 Q32 -16 18 -6 L26 -8 Q13 1 1 2Z',tip)+
      path('M2 -1 Q36 -5 42 25 Q30 12 21 9 L25 16 Q13 9 0 3Z',leaf)+
      path('M-1 -1 Q-30 -5 -33 25 Q-22 11 -17 8 L-21 16 Q-10 11 1 1Z',tip);
    return '<g transform="translate('+round(x)+' '+round(y)+') scale('+(flip?-size:size)+' '+size+')">'+
      path('M-8 1 Q7 -37 1 -79 L8 -78 Q17 -34 6 1Z',trunk)+
      line('M1 -12l7 -2M4 -29l6 -2M5 -44l6 -2M5 -61l6 -2',light,2)+group(5,-78,1,crown+circle(0,2,4,'#92714d')+circle(5,4,3,'#795c42'))+'</g>';
  }
  function cloud(x,y,s,col){
    return group(x,y,s,path('M-43 4Q-42-5-29-5Q-23-21-7-14Q3-29 18-17Q29-19 34-8Q48-10 52 3Q27 9-43 4Z',col),'opacity=".86"');
  }
  function flag(x,y,s,night){
    return group(x,y,s,line('M0 0V-54',night?'#efc89c':'#845632',3.8)+path('M2 -52 C14 -57 20 -43 34 -47L26 -38Q16 -34 2 -42Z','#e8754c')+circle(0,-55,3,'#fff3bc'));
  }
  function avatarBody(kind,walk=0){
    const b=kind==='basma';
    const ink='#563f43',skin='#bd744e',face='#e6a26d',light='#f0ba84',hair='#403137';
    let parts='';
    // Shoes, trousers and a shadowed edge anchor both moving legs.
    function leg(dx,tilt){
      return '<g transform="translate('+dx+' -21) rotate('+round(tilt)+')">'+
        path('M-3 -1H4L3 16Q2 19-3 18Z',b?'#86495a':'#304a56')+
        path('M-4 15L3 15L6 18Q10 19 8 22H-5Z','#433c43')+
        line('M-4 21H7','#d9ad79',1.5)+'</g>';
    }
    parts+=leg(-5,walk*19)+leg(4,-walk*19);
    parts+=path('M-14-45Q-21-45-20-34L-17-24Q-10-22-8-28L-7-39Z',b?'#db875b':'#659784')+line('M-16-39L-14-30','#e6c98b',2);
    if(b)parts+=path('M-8-49Q-5-52 3-50L10-46L13-33L18-22Q9-15-11-21L-15-23L-9-41Z','#236e74')+
      path('M-4-47L7-46L12-25Q1-21-9-26Z','#39a39b')+line('M-10-24Q3-18 15-24','#f1be73',2);
    else parts+=path('M-9-48Q-1-52 10-47L13-24Q2-20-12-24L-12-42Z','#d9774f')+
      path('M-4-48L7-47L9-26H-5Z','#ec9d61')+line('M-9-25Q1-22 11-25','#79594d',3);
    parts+=path('M-9-47L-3-51L8-47L0-40Z',b?'#f3bc73':'#358b84');
    parts+='<g transform="rotate('+round(-walk*12)+' 7 -43)">'+path('M8-45Q13-46 14-39L14-34L9-32L6-40Z',b?'#2a8a89':'#da8250')+
      path('M10-35L14-36L18-29Q22-27 21-24Q17-21 14-26Z',face)+'</g>';
    if(b)parts+=oval(-12,-55,8,15,hair,'transform="rotate(13 -12 -55)"')+circle(-14,-65,6,'#714844');
    parts+=path('M-11-72Q-3-82 9-73Q16-70 14-57L11-49Q5-44-2-48Q-9-51-10-60Z',skin)+
      path('M-10-69Q0-77 10-70Q17-64 13-55Q11-47 4-48Q-4-48-8-56Z',face)+
      oval(-9,-57,3.6,4,face)+path('M12-61L16-58Q16-56 12-56Z',face)+
      line('M3-63Q5-65 8-63',ink,1.5)+oval(7,-60,1.3,1.8,ink)+circle(7.3,-60.5,.44,'white')+
      path('M6-53Q9-52 11-54Q10-51 7-52Z','#935452')+oval(5,-56,2.3,1.2,'#df8968');
    if(b)parts+=path('M-12-56Q-20-66-12-75Q-6-82 3-79Q12-80 16-70Q6-68 0-72Q0-66-7-63L-8-55Z',hair)+
      path('M-14-70L-23-75Q-24-68-18-66Q-22-61-18-60L-13-66Z','#e87875')+circle(-14,-67,2.6,'#ffc59d')+
      line('M-9-75Q-4-78 1-76','#745141',1.7);
    else parts+=path('M-12-58Q-15-66-10-74L10-75L14-68L0-67Q-4-62-9-61L-8-55Z',hair)+
      path('M-15-69Q-14-78-7-81Q0-85 8-79L12-72Z','#e5be78')+
      path('M-16-68L13-73L16-69L-13-63Z','#318b83')+path('M-14-66Q0-71 16-71L21-69Q12-65-12-63Z','#f1cc8b')+line('M-4-79Q1-81 5-77','#f7dc9f',1.5);
    parts+=circle(-9,-57,1.35,b?'#ffd972':light);
    return parts;
  }
  function portrait(avatar){
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" aria-hidden="true" focusable="false" style="display:block;width:100%;height:100%">'+
      circle(36,36,35,avatar==='basma'?'#d8f0e7':'#fae3ba')+
      group(34,98,1,avatarBody(avatar))+'</svg>';
  }
  function hero(x,y,scale,model,walk=0,jump=0){
    let name=String(model.name||'');
    const chars=Array.from(name);
    if(chars.length>18)name=chars.slice(0,17).join('')+'…';
    const bubbleW=Math.max(40,Math.min(123,Array.from(name).length*7+18));
    const badgeY=model.stage===1?-117:-91;
    const badge=name ? '<g transform="translate(0 '+badgeY+')"><rect x="'+(-bubbleW/2)+'" y="-16" width="'+bubbleW+'" height="21" rx="10" fill="#133c40" stroke="#fff0c1" stroke-width="1.5"/>'+
      '<text x="0" y="-2" text-anchor="middle" style="font:700 12px Tahoma,Arial,sans-serif" fill="white" direction="rtl">'+esc(name)+'</text></g>':'';
    return oval(x,y+2,15*scale*(1-.2*jump),4.2*scale,'#1d4244','opacity=".21"')+group(x,y-jump*33*scale,scale,avatarBody(model.avatar,walk)+badge);
  }
  function propsTheme(stage,night){
    if(night) return {sky:['#293554','#486886','#83919f'],far:'#586584',mid:'#405d70',near:'#284e5d',water:['#538b99','#427e8c','#306775'],cloud:'#9faebe',sand:'#c0a78a',sandLo:'#a18770',grass:'#46765c',leaves:'#689576'};
    return [
      {sky:['#a6dedf','#ccead9','#f8e0ac'],far:'#b1cbb0',mid:'#80afa2',near:'#669e89',water:['#8bcfc3','#52b8ae','#289a98'],cloud:'#fff4d9',sand:'#eac58c',sandLo:'#b98460',grass:'#65a96d',leaves:'#89bd74'},
      {sky:['#98dce7','#c7ebeb','#f3e7bd'],far:'#a1c9c6',mid:'#75afa5',near:'#558f7c',water:['#9eddd1','#63c8c3','#269da6'],cloud:'#fffae7',sand:'#edce93',sandLo:'#c69c72',grass:'#73ad71',leaves:'#a4c87c'},
      {sky:['#a2d8ec','#d4e8e7','#ffe1aa'],far:'#b1c4cb',mid:'#829daa',near:'#678f91',water:['#99d9d2','#59b8bb','#388da5'],cloud:'#fff3dc',sand:'#edcb96',sandLo:'#c29273',grass:'#7ca66f',leaves:'#a7b97b'},
      {sky:['#efbe9d','#fed5ad','#ffeab7'],far:'#c9b2aa',mid:'#aaa5a1',near:'#879d8d',water:['#a3ccc1','#6bbdb0','#459d9a'],cloud:'#fff1cf',sand:'#f5d7a0',sandLo:'#d6b180',grass:'#8faf6b',leaves:'#abc882'}
    ][stage];
  }
  function backdrop(W,stage,night,id){
    const p=propsTheme(stage,night), U=W/1000;
    const defs='<defs>'+gradient(id+'sky',p.sky)+gradient(id+'sea',p.water)+gradient(id+'wood',['#97664e','#715440'])+gradient(id+'rock',['#97b4a5','#73968c'])+gradient(id+'sun',['#ffedb0','#ffc88a'])+'</defs>';
    let out=defs+'<rect width="'+W+'" height="'+H+'" fill="url(#'+id+'sky)"/>';
    if(night){
      for(let i=0;i<34;i++)out+=i%5?sparkle(round((i*151.9%997)*U),10+(i*23)%80,i%3+1,'#e5d7a6'):circle(round((i*71%991)*U),12+(i*17)%78,1.5,'#fceabb');
      out+=circle(W*.78,44,24,'#e7dcb5')+circle(W*.78+9,36,20,'#526785');
    }else out+=circle(W*.78,54,41,'#ffecc7','opacity=".36"')+circle(W*.78,54,27,'url(#'+id+'sun)');
    out+=cloud(W*.13,43,0.64,p.cloud)+cloud(W*.40,29,.37,p.cloud)+cloud(W*.91,69,.51,p.cloud);
    // Smooth illustrated headlands with accent facets evoke a paper diorama.
    out+='<g transform="scale('+U+' 1)">'+path('M0 110L50 95Q75 82 100 88L150 71L198 96L255 65L289 80L337 59L380 86L410 76L452 98L490 88L530 103L570 82L607 91L650 73L680 81L724 58L776 89L831 78L885 95L917 75L962 92L1000 82V145H0Z',p.far)+
      path('M122 91L150 71L179 89L158 81L145 84ZM221 88L255 65L289 80L264 74L252 79ZM304 78L337 59L373 84L344 70L326 76ZM680 81L724 58L769 85L734 69L719 72ZM893 91L917 75L939 87L921 82L910 87Z',night?'#6a748d':'#c7d9bc','opacity=".75"')+
      path('M0 111Q77 102 109 95Q134 82 158 90L202 105Q250 112 298 94Q335 79 362 95Q391 100 448 112L500 118Q583 111 620 98Q657 83 691 94L745 104Q801 113 849 96Q882 85 903 92L963 106Q986 108 1000 107V135H0Z',p.mid)+
      path('M0 106Q78 90 120 105Q167 110 205 120L276 123H0ZM1000 105Q944 98 913 105L855 119L806 122H1000Z',p.near)+'</g>';
    out+=line('M'+round(W*.54)+' 54q4-2 8 1q3-5 8-5',night?'#b7c3bb':'#709e9c',1.35,'opacity=".74"')+line('M'+round(W*.57)+' 48q3-1 6 1q3-4 6-4',night?'#b7c3bb':'#709e9c',1.15,'opacity=".65"');
    out+='<rect y="120" width="'+W+'" height="210" fill="url(#'+id+'sea)"/>';
    for(let i=0;i<33;i++){
      const x=(i*151.7%997)*U,y=126+(i*37)%177,stroke=night?'#a3c2c4':'#e6f4d8';
      const l=7+(i*17)%37;
      out+=line('M'+round(x)+' '+y+'q'+round(l*.32)+' -2 '+round(l*.6)+' 0t'+round(l*.4)+' 0',stroke,i%2?1.7:1.15,'opacity="'+(.26+(i%3)*.09)+'" class="j-wavelet" style="animation-delay:-'+(i%7)/2+'s"');
    }
    if(stage===2||stage===3){
      const lighthouse=path('M-18 0Q-8-9 8-4L22 0Z',p.near)+path('M-4-3L-2-22H4L7-3Z',night?'#b7a69f':'#f4dfb1')+
        path('M-3-20H5L6-16H-3Z','#c37664')+path('M-3-25H5V-22H-3Z','#355963')+path('M-5-25L1-30L8-25Z','#ac6356');
      out+=group(W*.61,119,.8,lighthouse);
    }
    return out;
  }
  function labelButton(index,W,x,y,width,height,scale=1){return {index,x:x/W*100,y:y/H*100,width:width/W*100,height:height/H*100,scale};}
  const laneX=(W,i)=>W*(.865-i*.242);
  function plank(x,y,width,height,accent,angle=0){
    const w=width/2,h=height/2, d='M'+(-w+7)+' '+(-h)+'L'+(w-8)+' '+(-h-1)+'Q'+(w+1)+' '+(-h+2)+' '+w+' '+(-h+6)+'L'+(w-2)+' '+(h-3)+'L'+(w-10)+' '+h+'L'+(-w+3)+' '+(h+1)+'L'+(-w)+' '+(h-4)+'L'+(-w+2)+' '+(-h+4)+'Z';
    return '<g transform="translate('+round(x)+' '+round(y)+') rotate('+angle+')">'+
      path(d,'#966444','transform="translate(0 4)"')+path(d,'#e7b878','stroke="#946947" stroke-width="1.5"')+
      line('M'+(-w+10)+' '+(-h+4)+'Q0 '+(-h+2)+' '+(w-10)+' '+(-h+4),'#ffde9c',2)+
      line('M'+(-w+10)+' '+(h-4)+'Q-2 '+(h-6)+' '+(w-10)+' '+(h-4),'#c49561',1.4)+
      (accent?path('M'+(-w+6)+' '+(-h+2)+'L'+(-w+13)+' '+(-h+2)+'L'+(-w+11)+' '+(h-2)+'L'+(-w+5)+' '+(h-1)+'Z',accent):'')+
      circle(-w+6,0,1.4,'#795f55')+circle(w-7,0,1.4,'#795f55')+'</g>';
  }
  function cliff(x,y,side,p,night,W){
    const b=side==='left'?-1:1, C=night?'#816c66':'#bb8a64';
    return '<g transform="translate('+round(x)+' '+round(y)+') scale('+b+' 1)">'+
      path('M-9 0L10-8L'+W+' -10V91H40L29 69L17 56L12 29L2 24Z',C)+
      path('M7 6L17 13L26 40L45 52L52 76L35 70L19 51L12 28Z',night?'#685d5d':'#a9765a')+
      path('M-14 0Q-2-5 11-8L'+W+' -13V2L18 4L4 9Z',p.sand)+
      path('M-10-1L8-8Q24-13 49-13L'+W+' -14V-8L38-9L6-4Z',p.grass)+
      sprout(30,-9,.65,p.grass)+sprout(69,-12,.4,p.leaves)+'</g>';
  }
  function bridge(W,m,p,chosen,night){
    const colors=propsTheme(0,night);
    const total=m.total, step=m.step;
    const stride=W*.69/Math.min(Math.max(total,2),3.7);
    const cam=clamp(step+smooth((p-.46)/.54)-1.04,0,Math.max(0,total-(W*.74/stride)))*stride;
    const X=n=>W*.14+n*stride-cam;
    const Y=n=>151+21*Math.sin(Math.PI*clamp(n/total));
    const start=X(0),end=X(total);
    let s=cliff(start-4,153,'left',colors,night,W)+cliff(end+4,153,'right',colors,night,W)+
      palm(start-50,141,.68,false,night)+sprout(start-21,146,.4,colors.leaves)+
      palm(end+65,138,.75,true,night)+flag(end+20,145,.61,night);
    // Two sagging handrails are fixed on posts at both shores.
    const rope=(offset)=>{
      let d='M'+round(start)+' '+round(Y(0)+offset);
      for(let i=1;i<=32;i++){const n=total*i/32;d+='L'+round(X(n))+' '+round(Y(n)+offset);}
      return line(d,night?'#bd9c73':'#97704b',2.5);
    };
    s+=rope(-30)+rope(-3);
    const first=Math.max(0,Math.floor((0-start)/stride)-1), last=Math.min(total,Math.ceil((W-start)/stride)+1);
    for(let i=first;i<=last;i++){
      const xx=X(i),yy=Y(i);
      if(i<total){
        const dist=stride;
        const dx=xx+dist/2,dy=Y(i+.5);
        if(i<step || (i===step && p>.44)){
          for(let j=0;j<5;j++){
            const n=i+(j+.5)/5, boardY=Y(n);
            s+=plank(X(n),boardY+1,dist/5-1.3,14,null,-2+(i+j)%4);
          }
        }else if(i===step){
          s+=line('M'+round(xx+4)+' '+round(yy+7)+'L'+round(X(i+1)-4)+' '+round(Y(i+1)+7),'#ffedb4',2.45,'stroke-dasharray="5 5" opacity=".95"');
        }else{
          s+=plank(xx,yy+1,11,13,null,0)+line('M'+round(xx+6)+' '+round(yy+6)+'L'+round(X(i+1)-4)+' '+round(Y(i+1)+6),'#a2a584',1.25,'opacity=".68"');
        }
        if(i===step && p>0&&p<.49&&chosen!==null){
          const q=smooth(p/.46), from=laneX(W,chosen);
          s+=plank(lerp(from,dx,q),lerp(267,dy,q)-Math.sin(q*Math.PI)*25,lerp(W*.207,dist*.95,q),lerp(37,14,q),accents[chosen],round(lerp((chosen-1.5)*1.8,0,q)));
        }
      }
      s+=line('M'+round(xx)+' '+round(yy+7)+'v-38',night?'#a48a69':'#99704c',3)+circle(xx,yy-31,2.5,'#e7c589');
    }
    const f=smooth((p-.45)/.55),n=step+f;
    const hx=X(n),hy=Y(n)-6;
    s+=hero(hx,hy-Math.abs(Math.sin(f*Math.PI*6))*1.8,W<620?.73:.81,m,Math.sin(f*Math.PI*7));
    s+=path('M0 266Q'+round(W*.12)+' 237 '+round(W*.29)+' 253T'+round(W*.69)+' 248Q'+round(W*.87)+' 236 '+W+' 248V330H0Z',colors.sandLo)+
       path('M0 261Q'+round(W*.12)+' 231 '+round(W*.29)+' 247T'+round(W*.69)+' 242Q'+round(W*.87)+' 231 '+W+' 242V330H0Z',colors.sand);
    s+=sprout(W*.015,294,.6,colors.grass)+sprout(W*.976,317,.6,colors.grass);
    for(let j=0;j<10;j++)s+=line('M'+round(W*(.023+j*.105))+' '+(303+(j*7)%21)+'q7-2 14 0',colors.sandLo,1.25,'opacity=".54"');
    for(let i=0;i<4;i++)if(!(p>0&&i===chosen))s+=plank(laneX(W,i),277,W*.202,W<640?39:43,accents[i],(i-1.5)*1.2);
    const targets=[0,1,2,3].map(i=>labelButton(i,W,laneX(W,i),277,W*.201,47));
    return {art:s,targets};
  }
  function rock(x,y,rx,ry,face,night){
    const c=face?face:(night?'#7d9991':'#adc3a7');
    return '<g transform="translate('+round(x)+' '+round(y)+') scale('+round(rx/50)+' '+round(ry/19)+')">'+
      oval(0,12,54,8,'#175d61','opacity=".2"')+line('M-48 14q19 5 34 3m32-1q19 0 31-5',night?'#a7cec0':'#dbedcf',2,'opacity=".67"')+
      path('M-49 0L-46-9L-25-16L8-18L32-14L48-6L51 4L41 11L13 16L-25 13L-45 8Z',night?'#577c78':'#6c9188')+
      path('M-47-4L-43-10L-22-17L8-19L30-16L46-8L39-3L12 3L-18 2Z',c)+
      path('M-45-7L-21-14L7-17L24-13L-1-10L-29-4Z',night?'#a2b4a2':'#c5cfae')+
      path('M39-3L47-6L50 3L40 10L32 11Z',night?'#496d6d':'#5a807b')+
      line('M-18 6l8 3m27-4 8-3','#d4d5b6',.8,'opacity=".62"')+'</g>';
  }
  function river(W,m,p,chosen,night){
    const colors=propsTheme(1,night),step=m.step,total=m.total;
    const landingLast=step+1===total;
    const hop=landingLast?smooth(p/.76):smooth(p);
    const scroll=smooth((hop-.20)/.80);
    const current=step+scroll;
    const coord=(n,i)=>{
      const d=n-current;
      const scale=Math.exp(-.45*d);
      const center= .49*W+ .026*W*Math.sin(n*1.8);
      const spread=Math.min(1.22, .88+(.22*Math.exp(-Math.max(-1,d)*.53)));
      const x=center+(.5-i/3)*W*.71*spread;
      const y=124+150*Math.exp(-.73*d)+Math.cos(i*1.8+n)*6*scale;
      return {x,y,scale};
    };
    const farD=total-current;
    const farY=121+Math.max(0,140*(Math.exp(-.65*farD)-.05));
    const bend=W*.07;
    let s=path('M0 120H'+W+'V'+round(farY-6)+'Q'+round(W*.82)+' '+round(farY-5)+' '+round(W*.68)+' '+round(farY+2)+'T'+round(W*.35)+' '+round(farY+1)+'Q'+round(bend)+' '+round(farY-7)+' 0 '+round(farY+1)+'Z',colors.sandLo)+
      path('M0 116H'+W+'V'+round(farY-10)+'Q'+round(W*.79)+' '+round(farY-8)+' '+round(W*.69)+' '+round(farY-2)+'T'+round(W*.35)+' '+round(farY-3)+'Q'+round(bend)+' '+round(farY-11)+' 0 '+round(farY-3)+'Z',colors.sand);
    // Fine sandy ridges, shells and grass make the far bank read as a real destination.
    const bankDepth=Math.max(0,farY-122);
    if(bankDepth>9){
      for(let k=0;k<11;k++){
        const sx=W*((.12+k*.232)%1), sy=121+bankDepth*(.28+((k*9)%13)/24);
        s+=line('M'+round(sx)+' '+round(sy)+'q5-2 12 0',night?'#a58b75':'#d4b37c',1.2,'opacity=".68"');
      }
      s+=sprout(W*.61,121+bankDepth*.63,.39,colors.leaves)+sprout(W*.14,121+bankDepth*.47,.27,colors.grass);
    }
    const destScale=.28+.62*Math.exp(-.56*farD);
    s+=palm(W*.85,farY-7,destScale,true,night)+palm(W*.88,farY-9,destScale*.6,false,night)+
      flag(W*.38,farY-6,destScale*.9,night)+sprout(W*.15,farY-4,destScale*.7,colors.grass);
    for(let j=Math.min(total,step+4);j>=Math.max(1,step-1);j--){
      for(let i=0;i<4;i++){
        const a=coord(j,i), active=j===step+1;
        if(a.y>366)continue;
        const rx=Math.min(W*.112,(W*.15)*a.scale);
        s+=rock(a.x,a.y,rx,Math.min(24,21*a.scale),active?(night?'#9fafa0':'#c2c5a4'):null,night);
      }
    }
    if(step===0){
      const yy=265+scroll*148;
      s+=path('M0 '+round(yy-22)+'Q'+round(W*.22)+' '+round(yy-26)+' '+round(W*.46)+' '+round(yy-3)+'T'+W+' '+round(yy+13)+'V430H0Z',colors.sandLo)+
        path('M0 '+round(yy-17)+'Q'+round(W*.22)+' '+round(yy-21)+' '+round(W*.46)+' '+round(yy+2)+'T'+W+' '+round(yy+18)+'V430H0Z',colors.sand)+
        sprout(W*.1,yy-14,.63,colors.grass)+sprout(W*.97,yy+20,.55,colors.leaves);
    }
    const from=step===0 ? {x:W*.50,y:279+scroll*148} : coord(step,m.previousLane??1);
    const to=coord(step+1,chosen??1);
    let x=lerp(from.x,to.x,hop),y=lerp(from.y,to.y,hop)-4;
    const hop2=landingLast?smooth((p-.73)/.27):0;
    x=lerp(x,clamp(to.x,W*.12,W*.88),hop2);
    y=lerp(y,farY-10,hop2);
    s+=hero(x,y,W<650?.71:.8,m,Math.sin(hop*Math.PI)*.7,Math.sin(hop*Math.PI)*1.36+Math.sin(hop2*Math.PI)*.55);
    if(hop>.68&&hop<.99){
      const a=(hop-.68)/.31;
      s+=oval(to.x,to.y+10,18+a*37,4+a*6,'none','stroke="#d1efe1" stroke-width="2" opacity="'+round(1-a)+'"');
    }
    const targets=[0,1,2,3].map(i=>{const a=coord(step+1,i);return labelButton(i,W,a.x,a.y-3,W*.203,43);});
    return {art:s,targets};
  }
  function sailDiagram(grid){
    if(!Array.isArray(grid) || grid.length!==2)return '';
    const [rows,cols]=grid;
    if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows<1||cols<1||rows>16||cols>16)return '';
    const cell=Math.min(4.8,28/cols,22/rows), ww=cols*cell,hh=rows*cell;
    const left=-ww/2, top=-51-hh/2;
    let cells='';
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      cells+='<rect x="'+round(left+c*cell+.28)+'" y="'+round(top+r*cell+.28)+'" width="'+round(cell-.52)+'" height="'+round(cell-.52)+'" rx=".5" fill="#327b7c"/>';
    }
    return '<rect x="'+round(left-2)+'" y="'+round(top-2)+'" width="'+round(ww+4)+'" height="'+round(hh+4)+'" rx="2.3" fill="#fff5d9" stroke="#9c906b" stroke-width=".7"/>'+cells;
  }
  function sailboat(x,y,size,accent,flip,night,grid){
    const timber=night?'#886359':'#b77750';
    return '<g transform="translate('+round(x)+' '+round(y)+') scale('+(flip?-size:size)+' '+size+')">'+
      oval(0,3,48,6,'#1e5866','opacity=".25"')+
      line('M-47 6q16 4 40 2m7 2q24 1 42-6','#d6f0dc',2,'opacity=".8"')+
      path('M-45-13Q-7-8 43-16L32-2Q23 4-30 1L-42-5Z',timber)+
      path('M-39-7Q-10-3 38-10L34-5Q6 2-35-2Z',accent)+
      line('M-45-13Q-7-8 43-16','#f5c991',3)+
      line('M-4-12V-86',night?'#b69a7d':'#926346',2.5)+
      path('M-2-81Q16-73 37-31Q17-26-1-27Z','#faf0d4','stroke="#a78969" stroke-width="1.2"')+
      path('M-3-78Q-25-65-37-32Q-19-36-5-30Z',accent)+
      path('M-2-80Q5-54 29-32L38-31Q16-68-2-81Z',accent,'opacity=".35"')+
      path('M-4-87L14-84L-4-79Z',accent)+line('M-4-82L-39-14M37-31L41-15','#d3b68e',1.2)+sailDiagram(grid)+'</g>';
  }
  function dock(x,y,dir,scale,night){
    return '<g transform="translate('+round(x)+' '+round(y)+') scale('+(dir*scale)+' '+scale+')">'+
      line('M-76 0v37m48-34v32m26-36v24',night?'#7f675a':'#976d51',7)+
      path('M-125-13L-2-7L8 0L-4 7L-129 0Z','#a57851')+
      path('M-128-14L-4-10L7-2L-121-6Z','#e2b67c')+
      line('M-26-10l6 7m-27-7 6 7m-24-8 6 6m-25-7 7 6','#a07d58',1.6)+
      line('M-4 0v-17m-83 12v-16','#986f54',5)+circle(-4,-17,2.8,'#f8cc8e')+'</g>';
  }
  function bay(W,m,p,chosen,night){
    const colors=propsTheme(2,night),step=m.step;
    const reverse=step%2===1;
    const X=n=>W*(reverse?1-n:n);
    const dx=X(.15),ex=X(.83);
    let s=path('M0 157Q'+round(W*.10)+' 148 '+round(W*.16)+' 170Q'+round(W*.085)+' 171 0 184Z',colors.sand)+
      path('M'+W+' 148Q'+round(W*.92)+' 149 '+round(W*.84)+' 163Q'+round(W*.925)+' 168 '+W+' 169Z',colors.sand)+
      palm(W*.036,161,.62,false,night)+palm(W*.97,157,.63,true,night)+
      dock(dx,184,reverse?-1:1,.98,night)+dock(ex,171,reverse?1:-1,.92,night)+
      flag(ex+(reverse?-23:23),163,.54,night);
    const sx=dx+(reverse?11:-11),sy=188;
    const xe=ex+(reverse?-9:9),ye=175;
    // Channel buoys put movement along the water in context.
    for(let i=0;i<5;i++){
      const bx=W*(.27+.105*i),by=174+Math.sin(1.2*i+step)*8;
      s+=group(bx,by,.8,oval(0,3,8,2,'#d6e8cf')+path('M-5 1L-2-7H2L5 1Z',i%2?'#d68c62':'#60a797')+line('M0-6v-3','#eff0d6',1.5));
    }
    const sz=Math.min(1.11,W/655),targets=[];
    let heroX=sx,heroY=186,heroScale=W<640?.70:.77, heroJump=0,heel=0;
    const positions=[];
    for(let i=0;i<4;i++){
      const startX=laneX(W,i),startY=272+(i%2)*9;
      let x=startX,y=startY,ss=sz;
      if(i===chosen){
        const collect=smooth(p/.31),sail=smooth((p-.43)/.50);
        x=lerp(lerp(startX,dx,collect),ex,sail);
        y=lerp(lerp(startY,206,collect),193,sail)+Math.sin(sail*Math.PI)*14;
        ss=lerp(sz,.75*sz,collect);
        const boarding=smooth((p-.28)/.19),disembark=smooth((p-.86)/.14);
        heroX=lerp(lerp(sx,x,boarding),xe,disembark);
        heroY=lerp(lerp(sy,y-9,boarding),ye,disembark);
        heroJump=Math.sin(boarding*Math.PI)*.58+Math.sin(disembark*Math.PI)*.44;
        heel=Math.sin(boarding*Math.PI);
        if(sail>0&&sail<1){
          const w=reverse?1:-1;
          s+=line('M'+round(x+w*28)+' '+round(y+2)+'q'+(w*24)+' 6 '+(w*58)+' 6','#e4f1cc',3,'opacity=".72"')+
            line('M'+round(x+w*29)+' '+round(y+6)+'q'+(w*27)+' 10 '+(w*46)+' 8','#d4e9cf',2,'opacity=".68"');
        }
      }
      positions.push({i,x,y,ss});
      targets[i]=labelButton(i,W,x,y-(m.options[i].grid?16:47)*ss,W*.20,45);
    }
    positions.sort((a,b)=>a.y-b.y).forEach(v=>{
      s+=sailboat(v.x,v.y,v.ss,accents[v.i],reverse,night,m.options[v.i].grid);
      if(v.i===chosen && p>.3&&p<.92)s+=hero(heroX+3,heroY,heroScale*.83,m,heel,heroJump);
    });
    if(chosen===null||p<=.3||p>=.92)s+=hero(heroX,heroY,heroScale,m,heel,heroJump);
    return {art:s,targets};
  }
  function treasure(x,y,k,open,shine,night,total,step){
    const brown=night?'#a35c42':'#ad5d40';
    let glimmer='';
    if(open>.25){
      const intensity=smooth((open-.25)/.75);
      for(let i=0;i<11;i++){
        const a=(i/10 * 148 - 164)*Math.PI/180;
        const l=67+(i%3)*16;
        glimmer+=line('M0-24L'+round(Math.cos(a)*l)+' '+round(-24+Math.sin(a)*l),'#fff5b7',i%2?3:5,'opacity="'+(.65*intensity)+'"');
      }
    }
    const body=path('M-55-25L51-27L55 4L44 14L-43 13L-54 5Z',brown,'stroke="#81553f" stroke-width="2"')+
      path('M-50-18L46-20L48-9L-50-8Z','#c5814d')+line('M-47 1l92-2','#945c43',2)+
      path('M-40-26L-31-26L-28 10L-37 11ZM28-27L38-27L39 10L30 12Z','#e4ae55')+
      path('M-53 2L53 1L47 10L-45 10Z','#edbd68');
    const lid=path('M-55-26Q-55-54-37-58L34-58Q50-57 53-29L49-23L-52-22Z',brown,'stroke="#774d3e" stroke-width="2"')+
      path('M-52-42Q-47-56-33-55L32-56Q42-54 45-43Z','#d28a53')+
      path('M-40-56L-31-57Q-39-44-37-25L-46-25Q-47-47-40-56ZM27-57L37-56Q46-46 46-27L38-25Q39-46 27-57Z','#e9b85c')+
      path('M-54-29L53-31L52-23L-53-21Z','#f0c777');
    let gems='';
    if(open>0){
      for(let i=0;i<9;i++){
        const gx=-37+i*9,gy=-26-(i%3)*3;
        gems+=oval(gx,gy,8,4,'#ecb349','stroke="#fff1a0" stroke-width="1.3"');
      }
      gems+=path('M-19-31l5-9h9l5 9-10 7Z','#61c7ba')+path('M9-30l4-8h8l5 8-10 6Z','#d67984');
    }
    const lock=path('M-8-29L7-30L8-12L-7-11Z','#f9da81','stroke="#9c7042" stroke-width="1.5"')+
      circle(0,-23,2.5,'#80563d')+path('M-1-22h2l1 4h-4Z','#80563d');
    const slots=Math.min(total,8);
    let locks='';
    for(let i=0;i<slots;i++){
      const done=(i+1)/slots <= (step+(shine?1:0))/total;
      locks+=circle(-((slots-1)*6)/2+i*6,4,1.65,done?'#fff2ab':'#8b623d');
    }
    return group(x,y,k,oval(4,15,68,9,'#926b57','opacity=".19"')+glimmer+
      (open?'<g transform="translate(0 '+round(-27*open)+') scale(1 '+round(1-.42*open)+')">'+lid+'</g>':'')+gems+body+
      (open?'':lid)+((open>.5)?'':lock)+locks+
      (shine?sparkle(48,-49,5,'#fff4ad')+sparkle(-53,-34,4,'#fff4ad'):''));
  }
  function keyIcon(x,y,wide,accent,ang){
    return '<g transform="translate('+round(x)+' '+round(y)+') rotate('+round(ang)+') scale('+round(wide)+')">'+
      line('M-28 3H41','#a97c44',9)+path('M21 3h7v11h-7Zm12 0h7v8h-7Z','#aa7d42')+
      line('M-27 0H40','#f1c875',8)+line('M-21-2H38','#ffe9a5',2)+
      path('M21 0h7v11h-7Zm12 0h7v8h-7Z','#e6b561')+
      circle(-26,1,17,'#ac7d45')+circle(-26,-1,16,'#f5d489')+circle(-26,-1,11,accent)+circle(-29,-5,3,'#fff2c4','opacity=".8"')+'</g>';
  }
  function beach(W,m,p,chosen,night){
    const colors=propsTheme(3,night);
    const ground='M0 185Q'+round(W*.22)+' 163 '+round(W*.46)+' 169T'+W+' 146V330H0Z';
    let s=path('M0 182Q'+round(W*.22)+' 159 '+round(W*.46)+' 166T'+W+' 143V330H0Z',night?'#a7c6bd':'#f4ecd2')+
      path(ground,colors.sand)+path('M0 297Q'+round(W*.29)+' 273 '+round(W*.56)+' 292T'+W+' 267V330H0Z',colors.sandLo,'opacity=".33"')+
      palm(W*.045,191,.89,false,night)+palm(W*.086,180,.57,false,night)+palm(W*.957,158,.8,true,night)+
      flag(W*.883,167,.6,night)+sprout(W*.11,191,.7,colors.grass)+sprout(W*.924,177,.5,colors.grass)+
      sparkle(W*.26,191,3,'#fff0bc')+sparkle(W*.78,246,4,'#fff0bc');
    // A short dotted trail remains legible on the dunes without obscuring answers.
    for(let i=0;i<10;i++)s+=oval(W*(.25+i*.042),216+Math.sin(i*.7)*3,3,1.2,night?'#a78a77':'#d0ab78');
    const cx=W*.70,cy=206,cs=W<630?.72:.94;
    let open=(m.step+1===m.total)?smooth((p-.64)/.36):0;
    s+=treasure(cx,cy,cs,open,p>.74,night,m.total,m.step);
    const approach=smooth(p/.6);
    const hx=lerp(W*.23,W*.70-80*cs,approach);
    const hy=lerp(213,213,approach);
    s+=hero(hx,hy,W<630?.76:.86,m,Math.sin(approach*6*Math.PI));
    const targets=[];
    for(let i=0;i<4;i++){
      const x=laneX(W,i),y=271+(i%2)*2, width=W*.106;
      const active=chosen===i&&p>0;
      if(!active){
        s+=oval(x,y+10,width,13,colors.sandLo,'opacity=".48"')+
          keyIcon(x,y-6,Math.min(1.45,W/600),accents[i],-8);
      }else{
        const fly=smooth(p/.64);
        if(p<.83){
          s+=keyIcon(lerp(x,cx,fly),lerp(y-6,cy-22*cs,fly)-Math.sin(fly*Math.PI)*43,lerp(Math.min(1.45,W/600),.44,fly),accents[i],lerp(-8,-78,smooth((p-.46)/.3)));
        }
      }
      targets[i]=labelButton(i,W,x,y+13,W*.21,44);
    }
    return {art:s,targets};
  }
  const stations=[bridge,river,bay,beach];
  let instance=0;
  function mount(host, model, onPick){
    const m={...model,total:Math.max(1,model.total),step:Math.max(0,model.step)};
    const stage=clamp(m.stage,0,3), id='journey'+(++instance);
    const root=document.createElement('div');
    root.className='journey-view'+(m.reduce?' journey-reduced':'');
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',titles[stage]+'، '+(m.avatar==='basma'?'بسمة':'راشد')+' على مسار العبور');
    const back=document.createElementNS(ns,'g'), moving=document.createElementNS(ns,'g');
    svg.append(back,moving);
    const overlay=document.createElement('div');
    overlay.className='journey-choices';
    overlay.setAttribute('role','group');
    overlay.setAttribute('aria-label',nouns[stage]+' المناسب للإجابة');
    root.append(svg,overlay);
    host.replaceChildren(root);
    const wrong=new Set(m.wrong||[]);
    let picked=Number.isInteger(m.solved)?m.options.findIndex(o=>o.index===m.solved):null;
    if(picked===-1)picked=null;
    let progress=picked===null?0:1;
    let width=0, night=false, animation=null;
    const buttons=m.options.map((opt,i)=>{
      const btn=document.createElement('button');
      btn.type='button';btn.className='journey-object';
      btn.dataset.journeyIndex=String(opt.index);
      btn.style.setProperty('--lane-color',accents[i]);
      const readable=String(opt.text).replace(/[⟦⟧]/g,'').trim();
      const text=nouns[stage]+' '+opt.label+'، '+window.TreasureMath.speech(opt.text);
      btn.setAttribute('aria-label',text);
      btn.title=text;
      const letter=document.createElement('span');letter.className='journey-letter';letter.textContent=opt.label;
      btn.append(letter);
      const limit=17;
      if(Array.from(readable).length<=limit){
        const value=document.createElement('bdi');value.className='journey-value';
        value.dir='rtl';value.innerHTML=window.TreasureMath.rich(opt.text);btn.append(value);
      }
      btn.disabled=wrong.has(opt.index)||picked!==null;
      btn.classList.toggle('journey-rejected',wrong.has(opt.index));
      btn.classList.toggle('journey-selected',picked===i);
      btn.addEventListener('click',()=>{if(!btn.disabled && picked===null)onPick(opt.index);});
      overlay.append(btn);return btn;
    });
    function fitValues(){
      for(const btn of buttons){
        const value=btn.querySelector('.journey-value');
        if(!value || btn.hidden)continue;
        value.hidden=false;
        const required=btn.querySelector('.journey-letter').getBoundingClientRect().width+value.getBoundingClientRect().width;
        // Retain a small inset inside the object, in addition to the gap between its two labels.
        const usable=btn.getBoundingClientRect().width*.88-7;
        value.hidden=required>usable;
      }
    }
    function paint(){
      const rendered=stations[stage](width,m,progress,picked,night);
      moving.innerHTML=rendered.art;
      rendered.targets.forEach((target,i)=>{
        const b=buttons[i];
        b.style.left=round(target.x)+'%';b.style.top=round(target.y)+'%';
        b.style.width=round(target.width)+'%';b.style.height=round(target.height)+'%';
        b.hidden=progress>.4 || (progress>0 && i===picked && stage!==1);
      });
    }
    function size(){
      const w=Math.round(clamp((host.clientWidth||900)*1.10,480,1100));
      const dark=document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':m.theme==='dark';
      if(width===w && night===dark){fitValues();return;}
      width=w;night=dark;
      root.style.aspectRatio=w+' / '+H;
      svg.setAttribute('viewBox','0 0 '+w+' '+H);
      back.innerHTML=backdrop(w,stage,dark,id);
      paint();
      fitValues();
    }
    size();
    if(document.fonts?.ready)document.fonts.ready.then(()=>{if(root.isConnected)fitValues();});
    let resize=null;
    let themeObserver=null;
    function disconnect(){resize?.disconnect();themeObserver?.disconnect();}
    if(typeof ResizeObserver!=='undefined'){
      resize=new ResizeObserver(()=>{if(!root.isConnected){disconnect();return;}size();});
      resize.observe(root);
    }
    // Also accommodate a theme toggle without advancing the turn.
    themeObserver=new MutationObserver(()=>{if(!root.isConnected){disconnect();return;}size();});
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    function markWrong(index){
      if(picked!==null)return;
      const lane=m.options.findIndex(o=>o.index===index);
      if(lane<0)return;
      wrong.add(index);buttons[lane].disabled=true;buttons[lane].classList.add('journey-rejected');
    }
    function animate(index,assisted=false){
      if(animation)return animation;
      const lane=m.options.findIndex(o=>o.index===index);
      if(lane<0 || progress>=1)return Promise.resolve();
      picked=lane;root.dataset.crossing=assisted?'guided':'player';
      buttons.forEach((b,i)=>{b.disabled=true;b.classList.toggle('journey-selected',i===lane);});
      const reduced=m.reduce || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(reduced){progress=1;paint();return Promise.resolve();}
      animation=new Promise(resolve=>{
        const duration=[1310,1430,1530,1350][stage],start=performance.now();
        let lastDraw=-1000;
        function frame(now){
          if(!root.isConnected){disconnect();resolve();return;}
          progress=clamp((now-start)/duration);
          if(now-lastDraw>=28 || progress===1){paint();lastDraw=now;}
          if(progress<1)requestAnimationFrame(frame);else resolve();
        }
        requestAnimationFrame(frame);
      });
      return animation;
    }
    return {animate,markWrong};
  }
  window.Journey={mount,portrait};
})();
