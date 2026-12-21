'use strict';
const {drawWheel,spinWheel}=(()=>{
  const tau=Math.PI*2, states=new WeakMap(),running=new WeakMap();
  const normal=a=>((a%tau)+tau)%tau;
  const number=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
  const gems=[
    ['#9b74ff','#643bd9','#47309f'],['#10c2aa','#008579','#056862'],
    ['#ff6398','#d02970','#a01553'],['#429df9','#236bc7','#164998'],
    ['#d36af7','#9836cb','#652397'],['#ff9451','#cf5307','#aa3700'],
    ['#7889ff','#4353d0','#332a99'],['#04bbc7','#057f96','#006172']
  ];
  function gradient(c,a,b,d,e,stops){
    const g=c.createLinearGradient(a,b,d,e);
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));return g;
  }
  function circle(c,x,y,r,fill,stroke,width=1){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function star(c,x,y,r,fill,stroke,width=1){
    c.beginPath();
    for(let i=0;i<10;i++){
      const a=Math.PI*i/5-Math.PI/2,k=i%2?r*.57:r;
      c[i?'lineTo':'moveTo'](x+Math.cos(a)*k,y+Math.sin(a)*k);
    }
    c.closePath();c.fillStyle=fill;c.fill();
    if(stroke){c.lineJoin='round';c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function hub(c){
    circle(c,0,8,104,'#210e6b66');
    circle(c,0,0,101,gradient(c,0,-100,0,100,['#fff7af','#ffb916','#e5760c']),'#36167c',6);
    circle(c,0,0,91,gradient(c,0,-90,0,90,['#3e259f','#7162ed']),'#fff593',4);
    circle(c,0,0,79,null,'#aa93ff',2.4);
    star(c,0,6,67,'#dc730d','#d66d0c',13);
    star(c,0,0,67,gradient(c,0,-59,0,64,['#fff8a1','#ffdb2c','#ffac13']),'#ffdb48',11);
    circle(c,-20,-3,6.3,'#412051');circle(c,20,-3,6.3,'#412051');
    circle(c,-22,-5,1.9,'#fff');circle(c,18,-5,1.9,'#fff');
    c.fillStyle='#fc7983';
    for(const x of [-31,31]){c.beginPath();c.ellipse(x,9,8,5,0,0,tau);c.fill()}
    c.beginPath();c.moveTo(-13,11);c.bezierCurveTo(-10,26,10,26,13,11);
    c.lineCap='round';c.strokeStyle='#412051';c.lineWidth=6.5;c.stroke();
    c.beginPath();c.moveTo(-15,-32);c.lineTo(-5,-50);
    c.strokeStyle='#fffcd3';c.lineWidth=6;c.stroke();
    for(const x of [-58,58])star(c,x,-43,7,'#fff');
  }
  function pointer(c){
    c.save();c.translate(0,-470);c.lineJoin='round';
    function needle(y,fill,stroke){
      c.beginPath();c.moveTo(-48,y+3);c.bezierCurveTo(-61,y-49,61,y-49,48,y+3);
      c.quadraticCurveTo(45,y+19,7,y+85);
      c.quadraticCurveTo(0,y+98,-7,y+85);
      c.quadraticCurveTo(-45,y+19,-48,y+3);
      c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=7;c.stroke();
    }
    needle(9,'#2a0d675c','#2f146342');
    needle(0,gradient(c,0,-30,0,82,['#fffbb2','#ffcf29','#ff9500']),'#622278');
    circle(c,0,-1,23,'#c46918','#fff6ab',4);
    circle(c,0,-3,18,gradient(c,0,-22,0,18,['#ff7096','#ef245c','#a20d50']));
    circle(c,-6,-10,5.8,'#fff7ee');
    c.restore();
  }
  function rim(c){
    circle(c,0,9,475,'#25116566');
    circle(c,0,0,474,gradient(c,0,-470,0,470,['#b3c3ff','#6f49db','#362592']),'#21135f',6);
    circle(c,0,0,462,gradient(c,0,-460,0,460,['#fff8ac','#ffae1c','#cb651a']),'#382393',6);
    circle(c,0,0,448,gradient(c,0,-450,0,450,['#48328b','#392885','#281463']),'#fff897',3);
    for(let i=0;i<36;i++){
      const a=tau*i/36,x=432*Math.cos(a),y=432*Math.sin(a);
      const r=i%3===0?10:7.8;
      circle(c,x,y+1,r+2,'#211260');
      circle(c,x,y,r,gradient(c,x,y-r,x,y+r,['#fffde6','#fff07c','#ff9910']));
      circle(c,x-r*.23,y-r*.34,r*.36,'#fff');
    }
    circle(c,0,0,416,'#462c9b','#ffda55',6);
  }
  function sectors(c,count,winner){
    const step=tau/count;
    for(let i=0;i<count;i++){
      const a=step*i-Math.PI/2,p=gems[(i===count-1&&i>0&&i%8===0)?3:i%8];
      const g=c.createRadialGradient(0,0,85,0,0,414);
      g.addColorStop(0,p[2]);g.addColorStop(.53,p[1]);g.addColorStop(.92,p[1]);g.addColorStop(1,p[0]);
      c.beginPath();if(count>1)c.moveTo(0,0);
      c.arc(0,0,412,a-step/2,a+step/2);c.closePath();
      c.fillStyle=g;c.fill();c.strokeStyle='#ffffffa8';c.lineWidth=count>24?1.5:3.5;c.stroke();
      if(winner>=0&&i!==winner){c.fillStyle='#15074861';c.fill()}
    }
    if(winner>=0){
      const a=step*winner-Math.PI/2;
      c.beginPath();if(count>1)c.moveTo(0,0);
      c.arc(0,0,410,a-step/2,a+step/2);c.closePath();
      c.fillStyle='#fff59827';c.fill();c.strokeStyle='#fff380';c.lineWidth=8;c.stroke();
    }
    circle(c,0,0,412,null,'#fff2ad',3);
  }
  function makeLayout(c,names){
    const count=names.length,radial=count>9;
    const base=radial?Math.max(3,Math.min(53,Math.floor(900/count))):Math.max(48,Math.min(73,Math.floor(485/count)));
    const max=radial?238:Math.min(352,460*Math.sin(Math.PI/Math.max(2,count)));
    const words=names.map(v=>String(v).trim().replace(/\s+/g,' ').split(' '));
    const matches=new Map();
    for(const [first] of words)matches.set(first,(matches.get(first)||0)+1);
    const style=size=>'700 '+size+'px Kufi, Tahoma, Arial, sans-serif';
    return words.map((parts,i)=>{
      let size=base,label=parts.join(' ');
      const first=parts[0],same=matches.get(first)>1;
      if(count>45)label=number(i+1);
      else if(count>=13&&parts.length>1)label=same?first+' '+parts[1]:first;
      c.font=style(size);
      const min=Math.max(3,Math.floor(base*.66));
      const total=c.measureText(label).width;
      if(total>max){
        size=Math.max(min,Math.floor(size*max/total));c.font=style(size);
        if(c.measureText(label).width>max*1.20){
          label=same&&parts[1]?first+' '+Array.from(parts[1])[0]+'.':first;
          if(c.measureText(label).width>max*1.3){
            const chars=Array.from(first).slice(0,16),ending=same?' '+number(i+1):'...';
            while(chars.length>1&&c.measureText(chars.join('')+ending).width>max)chars.pop();
            label=chars.join('')+ending;
          }
        }
      }
      const metrics=c.measureText(label);
      const dy=Number.isFinite(metrics.actualBoundingBoxAscent)?(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2:size*.3;
      return {label,font:style(size),dy,max};
    });
  }
  function labels(c,items,angle){
    const n=items.length,radial=n>9,r=radial?264:270;
    c.textAlign='center';c.textBaseline='alphabetic';c.direction='rtl';
    for(let i=0;i<n;i++){
      const a=i*tau/n+angle-Math.PI/2,{label,font,dy,max}=items[i];
      const rot=radial?a:a+Math.PI/2;
      c.save();c.translate(r*Math.cos(a),r*Math.sin(a));
      c.rotate(rot+(Math.cos(rot)<-1e-5?Math.PI:0));c.font=font;
      c.fillStyle='#11094960';c.fillText(label,0,dy+2.5,max);
      c.fillStyle='#fff';c.fillText(label,0,dy,max);
      c.restore();
    }
  }
  function scene(canvas,names,winner){
    const c=canvas.getContext('2d');
    const width=canvas.clientWidth||canvas.getBoundingClientRect?.().width||400;
    const size=Math.min(1800,Math.max(720,Math.round(width*Math.max(1.6,window.devicePixelRatio||1))));
    if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size}
    const s=size/1000;
    const background=document.createElement('canvas');
    background.width=background.height=size;
    const b=background.getContext('2d');
    b.setTransform(s,0,0,s,500*s,510*s);
    rim(b);sectors(b,names.length||8,winner);
    const items=makeLayout(c,names);
    return angle=>{
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,size,size);
      c.setTransform(s,0,0,s,500*s,510*s);
      c.save();c.rotate(angle);c.drawImage(background,-500,-510,1000,1000);c.restore();
      labels(c,items,angle);
      hub(c);pointer(c);
    };
  }
  function drawWheel(canvas,names,angle=0,selected=-1){
    if(running.has(canvas))return;
    states.set(canvas,normal(angle));
    scene(canvas,names,selected)(angle);
  }
  function spinWheel(canvas,names,index,onDone,onTick){
    running.get(canvas)?.();
    if(!Number.isInteger(index)||index<0||index>=names.length)return ()=>{};
    const list=names.slice(),step=tau/list.length,from=states.get(canvas)||0;
    const end=normal(-step*index),delta=4*tau+normal(end-from);
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const render=scene(canvas,list,-1);
    let frame=0,active=true,started=null,lastIndex=-1,lastTick=-Infinity;
    function cancel(){
      if(!active)return;
      active=false;cancelAnimationFrame(frame);running.delete(canvas);
    }
    function move(time){
      if(!active)return;
      if(started===null)started=time;
      const t=reduced?1:Math.min(1,(time-started)/3450);
      if(t>=1){
        cancel();drawWheel(canvas,list,end,index);onDone?.(index,list[index]);return;
      }
      const angle=normal(from+delta*(1-(1-t)**3.35));
      states.set(canvas,angle);render(angle);
      const under=Math.round(normal(-angle)/step)%list.length;
      if(under!==lastIndex&&time-lastTick>54){
        lastIndex=under;lastTick=time;onTick?.(under);
      }
      if(active)frame=requestAnimationFrame(move);
    }
    running.set(canvas,cancel);frame=requestAnimationFrame(move);return cancel;
  }
  return {drawWheel,spinWheel};
})();

// High-resolution on-device Arabic documents. No player records leave the browser.
