window.pixelBatch("1621-iso",[
function(){
const escalator_iso = (() => {
  // エスカレーター　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", T: "#f6a454", G: "#ffbf24", Q: "#104a64",
    Z: "#008c9a", X: "#1adac3", n: "#a6f2ff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const advance=Math.floor(t/3)%4;
    // 奥の鋼板とガラスの欄干
    poly("D",2,36,10,32,38,4,45,1,46,19,38,23,10,51,2,55);
    poly("Q",3,36,10,33,38,5,45,2,45,13,38,17,10,45,3,48);
    poly("X",4,36,11,33,39,5,44,3,44,10,38,13,10,41,4,44);
    line("n",2,5,39,11,36,39,8,44,6);
    line("K",4,3,42,3,37,5,35,10,33,38,5,43,2,45,3,45,8);
    line("B",1,3,36,11,32,39,4,43,2);
    poly("D",3,43,45,10,61,18,61,29,54,33,26,59,19,62,3,54);
    poly("B",3,43,11,39,39,11,45,9,61,17,54,21,26,52,19,55);
    block("A","S","B",44,10,16,6,5);
    line("C",1,39,13,54,20);
    line("G",1,38,14,52,21);
    // 踏み板と黄色い段鼻を上から順に重ねる
    for(let i=6;i>=-1;i--){
      const x=10+i*4+advance,y=Math.max(12,Math.min(40,50-x));
      block("A","B","D",x+3,y-1,15,3,6);
      line("C",1,x+1,y,x+15,y+7);
      line("G",1,x,y+1,x+14,y+8);
      line("B",1,x,y+2,x+14,y+9);
      line("S",1,x,y+3,x+14,y+10);
    }
    block("S","B","D",10,40,16,7,10);
    line("C",1,4,43,19,50);
    line("D",1,3,47,19,55);
    line("G",2,7,48,13,51);
    line("S",1,4,51,18,58);
    // 近くの手すりの返しと、上へ進む反射
    rim("D","K",18,47,26,43,54,15,61,12,62,14,62,29,54,33,26,60,19,63);
    poly("S",19,55,26,52,54,24,61,21,61,27,54,30,26,58,19,61);
    line("C",2,20,56,26,53,54,25,60,22);
    poly("Q",20,46,26,44,55,15,60,13,60,19,54,22,26,50,20,53);
    line("X",2,20,49,26,46,54,18,60,15);
    line("K",4,19,51,19,47,21,45,26,42,54,14,59,12,61,13,61,17);
    line("B",1,19,46,26,42,54,14,59,12);
    const x=28+Math.floor(t*23/36);
    line("A",1,x,68-x,x+3,65-x);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/36);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return escalator_iso;
},
function(){
const crosswalk_iso = (() => {
  // 横断歩道　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#42475f", S: "#7586ac", A: "#abc7ea",
    C: "#d3e4f6", W: "#ffffff", d: "#4dcfff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    // 路面の手前に厚みを付け、両端の区画線を引く
    block("B","D","D",40,14,22,38,5);
    line("S",1,2,33,24,44,62,25);
    line("B",1,3,36,23,46,61,27);
    line("D",1,3,38,24,48,24,44);
    for(const k of [2,19]){
      const x=40+k,y=14+k/2;
      line("D",3,x,y,x-38,y+19);
      line("A",1,x,y,x-38,y+19);
      line("S",1,x,y+1,x-38,y+20);
    }
    for(const k of [5,29]){
      dot("W",42-k,15+k/2);
      dot("C",60-k,24+k/2);
    }
    // 五本の白帯を手前の端から順に照らす
    for(let y=16;y<44;y++)for(let x=4;x<=59;x++){
      const j=y-14+(x-40)*.5,k=y-14-(x-40)*.5;
      if(j<5||j>=17||k<3||k>=35)continue;
      const q=35-k,i=Math.floor(q/7),w=q-i*7;
      if(w>4||i>=5)continue;
      const front=t-i*3,flash=front>=3&&front<=23&&Math.abs(front-18+(j-5)*1.33)<=3;
      const edge=j>15||w<1;
      dot(edge?(flash?"d":"S"):(flash?"W":j<7?"W":j<14?"C":"A"),x,y);
    }
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return crosswalk_iso;
},
function(){
const parkingmeter_iso = (() => {
  // パーキングメーター　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", R: "#f33743", P: "#ff7f7d",
    N: "#167341", U: "#43b746", L: "#b1ed58", Q: "#104967", n: "#bdffff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const elapsed=pulse(t,3,24,29,48),v=Math.PI*(1.21+.62*elapsed);
    // 支柱は丸い銀色のパイプ
    disk("A","B",30,38,5.5,2.65,22);
    rect("S",26,40,6,21);
    rect("A",27,40,4,21);
    rect("C",28,40,1,20);
    disk("S","D",30,42,7.45,3.4,3);
    // 一体鋳造のメーターの奥行き
    const s=-.31,x=35,y=22;
    for(let j=8;j>=0;j--){
      const u=x-j,w=y-j*.5;
      const c=j===8?"D":j>6?"B":j>2?"S":j?"A":"S";
      oval(c,u,w,19.2,17.5,s);
      oval(j?"B":"S",u,w+13,14.8,10.4,s);
      panel(j?"B":"S",u-15,w+8.7,31,10,s);
    }
    arc("C",3,x-3,y-2,18,16.6,3.23,5.47,s);
    arc("W",1,x-4,y-3,18,16.8,3.72,4.59,s);
    oval("B",x,y,18.65,16.8,s);
    oval("A",x,y-1,17.65,15.8,s);
    panel("A",x-14,y+9,29,11,s);
    oval("A",x,y+14,14,7.9,s);
    // 扇形の目盛りと、支点を中心に回る赤い針
    for(let i=-15;i<=15;i++){
      const h=Math.floor(14*Math.sqrt(1-(i/15.5)**2));
      const row=y+s*i;
      rect("Q",x+i,row-h,1,h+5);
      if(h>6)rect("W",x+i,row-h+2,1,h+1);
      if(h>7)rect("n",x+i,row+1,1,2);
    }
    for(let i=0;i<10;i++){
      const q=3.52+i*.263,d=Math.cos(q),e=Math.sin(q)+s*d;
      line(i<4?"N":i<6?"B":"R",i%3?1:2,x+12.45*d,y+11.85*e,x+10*d,y+9*e);
    }
    const end=[x+10.7*Math.cos(v),y+10*(Math.sin(v)+s*Math.cos(v))];
    line("M",3,x,y,...end);line("R",1,x,y-1,end[0],end[1]-1);
    ball("DBSA",x,y,3,2.85);
    panel("C",22,36,17,7,s);
    panel("D",23,37,15,4,s);
    panel("K",24,37,13,2,s);
    panel("S",25,39,12,1,s);
    oval("B",44,30,4.6,4.25,s);
    ball(elapsed>.6?"MRRP":"NUUL",44,29,3.6,3.1,s);
    dot("W",43,28);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return parkingmeter_iso;
},
function(){
const waterfountain_iso = (() => {
  // 水飲み場　12fps・58コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", Q: "#104967", Z: "#098d9d", X: "#2dd1c5",
    z: "#9dffeb", c: "#198be8", d: "#55cdff", n: "#bdffff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const flow=pulse(t,3,16,28,45);
    block("S","B","D",32,45,17,17,3,"D");
    line("A",1,15,54,32,62,49,54);
    block("S","Q","B",32,22,14,14,29);
    poly("Z",19,25,31,31,31,58,19,52);
    line("X",3,22,31,22,50);
    line("z",1,21,32,21,49);
    panel("S",33,34,12,21);
    panel("A",34,36,2,18);
    // 椀のふくらみと、排水口までのくぼみ
    for(let i=0;i<=10;i++){
      const r=15+12*Math.sqrt(1-(1-i/10)**2);
      oval(i<3?"B":i<8?"S":"A",32,33-i,r+.45,r*.48);
    }
    disk("C","B",32,22,28.2,13.5,4);
    arc("A",3,32,24,27,13,.81,2.95);
    arc("W",2,32,22,27,12.6,1.51,3.22);
    oval("B",32,22,23.7,10.7);
    oval("S",33,23,22.4,9.65);
    oval("A",33,25,19.85,7.4);
    oval("C",33,26,15.1,5.1);
    oval("B",33,26,5.6,2.35);
    for(let j=-2;j<=2;j++)line("D",1,32+2*j,25,33+2*j,27);
    if(flow>0){
      const path=[];
      for(let i=0;i<=30;i++){
        const u=i/30;
        path.push(22+u*(8+16*flow),13+14*u-4*u*(1-u)*(4+10*flow));
      }
      line("c",3,...path);
      for(let i=0;i<31;i++){
        const x=path[2*i],y=path[2*i+1];
        rect((i+30-t%30)%8<3?"W":"n",x-1,y-1,2,1);
        if(i===30){
          oval("d",x,y,5.55,1.55);
          line("W",2,x-2,y-1,x+2,y-1);
        }
      }
    }
    // 水栓は水の立ち上がりより手前
    disk("S","D",14,23,8.25,4.4,4);
    tube("DBSACW",14,22,6.5,14,14,6.1,16,12,5.2,20,13,3.8);
    oval("S",22,13,3.6,3.2,-.49);
    oval("Q",22,12,2.15,1.72,-.49);
    disk("X","Z",13,9,4.15,2.15,2);
    line("z",1,10,9,13,8,15,8);
  }
  return function(frame = 0) {
    const t = frame % 58;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/58);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return waterfountain_iso;
},
function(){
const wellpump_iso = (() => {
  // 手押しポンプ　12fps・46コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", H: "#883b20", O: "#d97a12", T: "#f79f2a",
    G: "#ffc523", Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0", V: "#103b37",
    N: "#087154", U: "#17b575", L: "#b1ed58", X: "#88ef9c", b: "#1a54b2",
    c: "#198be8", d: "#55cdff", n: "#bdffff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const down=pulse(t,3,15,17,29),flow=pulse(t,10,18,21,32);
    // レバーは支点の向こう側で上下する
    function lever(...p){
      return turn(33,10,.34*(1-down),...p).map((v,i)=>i%2?v+Math.round(2*down)+1:v+5);
    }
    line("D",8,...lever(34,11,27,7,19,8,9,20,5,30,5,36));
    line("N",6,...lever(33,10,27,6,19,7,8,20,5,31));
    line("U",2,...lever(31,7,26,5,19,6,7,19,4,26));
    line("X",1,...lever(25,5,19,6,13,13));
    line("H",7,...lever(7,25,5,31,5,37));
    line("O",5,...lever(6,25,4,31,4,36));
    line("I",2,...lever(5,25,3,31,3,34));
    // ボルト付きの台座と鋳鉄のポンプ
    disk("N","D",33,52,15.8,7.45,3);
    disk("U","V",33,51,14,6.6,2);
    arc("X",1,33,51,14,6.6,1.6,2.7);
    for(const x of [22,44])oval("B",x,53,1.9,1.25);
    disk("N","V",33,20,9.4,5.2,32);
    rect("N",25,23,12,30);
    rect("U",27,22,4,30);
    rect("X",28,23,1,28);
    for(const y of [37,16]){
      disk("U","V",33,y,11.45,5.43,3);
      oval("N",33,y-1,8.8,4.34);
      arc("X",1,33,y,10,4.65,1.64,2.9);
    }
    tube("VVNU",33,14,7,33,9,6.5);
    oval("D",33,10,4.25,4.3);
    ball("HOTGY",33,10,3.4,3.1);
    // 右に突き出す吐水口
    tube("VVNNUX",38,27,5.4,48,24,4.8,54,26,4.75,55,33,4.65);
    line("V",1,38,32,46,29);
    disk("U","V",55,32,6.4,3.15,3);
    oval("D",55,35,4.6,1.4);
    line("N",2,53,33,57,33);
    line("X",1,51,32,54,32);
    if(flow>0){
      for(let j=0;j<=Math.round(20*flow);j++){
        const x=55+Math.round(.6*Math.sin((t-j)*.6));
        rect("b",x-2,35+j,5,1);
        rect((t-j+20)%5<2?"W":"d",x-1,35+j,3,1);
      }
    }else if(t>=32&&t<=39){
      const y=38+Math.floor((t-32)**2*.34);
      ball("bcdn",55,y,2.65,2.94);
    }
  }
  return function(frame = 0) {
    const t = frame % 46;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/46);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return wellpump_iso;
},
function(){
const ticketgate_iso = (() => {
  // 自動改札機　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", U: "#43b746", L: "#b1ed58", Q: "#104a64", X: "#1adac3",
    z: "#9effe4", a: "#15295e", b: "#1552af", d: "#4dcfff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const open=pulse(t,8,18,28,38),lit=t>=3&&t<=38;
    // 青い帯の通るステンレス製の筐体
    block("S","B","D",29,6,20,26,33,"D");
    block("A","A","S",29,2,20,26,34,"B");
    poly("b",3,16,29,3,39,8,13,21);
    line("W",1,31,4,47,12,23,24,4,15);
    line("C",2,23,27,48,15);
    panel("b",24,31,25,8);
    panel("d",24,31,25,3);
    panel("A",25,40,22,15);
    panel("C",26,41,2,11);
    panel("B",31,36,5,18);
    panel("D",32,36,3,17);
    // 手前の通行表示
    panel("D",4,19,19,22,.5);
    panel("a",5,19,17,19,.5);
    panel("K",6,21,15,15,.5);
    const h=Math.round(open);
    const arrow=(...p)=>p.map((v,i)=>i%2?v:v+h);
    poly("U",...arrow(7,30,12,32,12,28,19,37,12,40,12,36,7,34));
    poly("L",...arrow(7,30,13,33,13,31,18,36,13,38,13,35,7,32));
    line("W",1,5,44,20,51);
    line("S",2,6,48,20,55);
    // 天面の読み取り部
    oval("a",22,15,8.6,4.5);
    oval("Q",22,15,7.5,3.5);
    oval("X",22,15,6.4,2.62);
    if(lit){
      oval("L",22,15,5.85,2.6);
      line("z",2,16,15,28,15);
    }
    // 赤い扉は脇の溝へ引き込む
    const span=Math.round(26*(1-open)),x=34+span,y=36-Math.round(span*.32),z=Math.round(16*(1-open*.5));
    if(span){
      rim("M","D",32,38,32,36,34,34,x,y-2,x+3,y,x+3,y+z-1,x,y+z+1,34,37+z,32,37+z);
      poly("E",34,36,x,y-1,x+1,y,x+1,y+z-3,34,34+z);
      poly("R",34,36,x,y-1,x+1,y+1,x+1,y+z-7,34,31+z);
      line("P",1,34,36,x,y-1);
      if(span>8)line("P",1,36,39,40,38);
    }
  }
  return function(frame = 0) {
    const t = frame % 50;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/50);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return ticketgate_iso;
},
function(){
const beaconlight_iso = (() => {
  // 回転灯　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", W: "#fffefb",
    M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d", G: "#ffc523",
    Y: "#ffed76", F: "#fffbd0", o: "#ec5632"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    // 金属の台座と赤いフード
    disk("B","D",32,46,29.3,11.55,6);
    arc("S",2,32,47,28,10.95,1.84,3.12);
    arc("B",2,32,51,27.8,10,.12,2.95);
    arc("W",2,32,48,28,11,1.97,2.52);
    arc("S",2,32,48,28,11,.6,1.17);
    oval("K",32,45,25.3,10.2);
    for(let i=0;i<23;i++){
      const h=45-i;
      oval("M",32,h,23.45,9.5);
      oval("E",30,h-1,19.38,7.5);
      oval("R",28,h-2,14.5,5.5);
    }
    for(let y=-21;y<=0;y++){
      const w=23.45*Math.sqrt(1-(y/21.3)**2);
      for(let i=Math.ceil(-w);i<=w;i++)
        dot(i<-.85*w||i>.7*w?"M":i<-.68*w||i>.5*w?"E":"R",32+i,24+y);
    }
    arc("E",1,31,24,21,19.8,3.53,4.89);
    arc("o",1,31,24,18,17,3.48,4.86);
    // 反射板は手前へ回ると広く明るく見える
    const x=32-Math.round(13*Math.sin(a)),front=(1-Math.cos(a))*.5,r=4+Math.round(8*front);
    oval("E",31,38,17.35,9.5);
    rect("E",14,26,35,13);
    oval("M",32,43,13.45,3.24);
    rect("M",29,38,7,6);
    oval("M",x,30,7.35+5*front,11.7);
    oval("o",x,30,5.6+5*front,10.75);
    oval(front>.35?"o":"R",x,29,r+.52,r+.52);
    oval(front>.35?"G":"R",x,28,r-1,r-1);
    if(front>.47){
      oval("Y",x,28,r-3.4,r-3.4);
      oval("F",x-1,27,r-5.6,r-5.6);
      spark("W",x-1,27,r);
    }
    // 覆いの光沢は固定
    arc("P",4,31,24,17.6,16.44,3.19,4.69);
    line("P",4,14,23,14,36);
    line("W",2,15,18,18,13,22,10);
    line("W",2,14,23,14,27);
    arc("P",1,32,41,19,7.8,1.02,2.4);
    rect("P",49,35,3,4);
  }
  return function(frame = 0) {
    const t = frame % 32;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/32);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return beaconlight_iso;
},
function(){
const cashmachine_iso = (() => {
  // ATM　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", G: "#ffbf24", Y: "#fff18b", V: "#124135",
    N: "#167341", U: "#43b746", L: "#b1ed58", Q: "#104a64", X: "#1adac3",
    z: "#9effe4", a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    n: "#a6f2ff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const raise=pulse(t,6,13,34,41),cash=pulse(t,13,22,25,33);
    block("S","B","D",31,1,14,30,36);
    block("c","b","a",31,1,14,30,4);
    line("d",1,2,16,31,2,44,8);
    line("S",2,3,22,3,50,14,55);
    line("a",1,1,20,15,27);
    panel("c",16,23,28,3);
    panel("X",34,14,7,2);
    // 奥まった表示パネル
    line("B",1,15,23,45,8);
    panel("S",15,27,3,15);
    panel("A",16,27,1,15);
    panel("B",42,14,3,15);
    panel("a",18,26,24,15);
    panel("Q",18,27,17,13);
    panel("c",19,27,15,11);
    poly("d",19,27,32,21,26,30,19,37);
    poly("n",20,27,26,24,20,33);
    line("W",1,21,27,24,26);
    line("n",1,27,32,32,24);
    for(let i=0;i<2;i++)panel("A",37,19+4*i,4,2);
    panel("U",37,26,4,2);
    if(raise>0&&t%8<6){panel("L",37,26,4,1);panel("z",37,27,4,1);}
    // 銀色の操作台は正面より手前
    block("B","S","B",45,27,10,30,14);
    block("C","A","D",45,27,10,30,3);
    line("S",2,15,45,15,57,24,61);
    line("W",1,15,42,25,47,55,32);
    line("S",1,2,51,25,62,54,48);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=21+i*3+j*3,y=39-1.5*i+1.5*j;
      block(i===2&&j===2?"G":"B","D","a",x,y,2,2,1);
    }
    block("a","B","S",39,31,6,7,1);
    line("U",1,39,35,43,33);
    // シャッターの奥から手前に出てくる紙幣
    panel("D",27,50,26,8);
    panel("K",29,50,22,6);
    if(cash>0){
      const d=9*cash;
      const bill=(...p)=>p.map((n,i)=>i%2?n+d*.5:n+d);
      rim("U","V",30,51,49,41.5,...bill(49,41.5,30,51));
      line("L",1,...bill(32,49,48,41));
      if(cash>.45){
        oval("N",39+d*.6,47+d*.3,3.45,1.8,-.45);
        line("Y",1,...bill(32,49,35,47.5));
      }
    }
    const h=Math.round(6*(1-raise));
    if(h){
      panel("S",30,50,20,h);
      panel("A",31,50,18,1);
    }
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return cashmachine_iso;
},
function(){
const gasometer_iso = (() => {
  // ガスメーター　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", R: "#f33743", P: "#ff7f7d",
    L: "#b1ed58", Q: "#104967"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const s=-.32;
    // 一対の配管を、左右に曲げて上部の継ぎ手に接続する
    for(const [x,y,side] of [[17,17,-1],[43,9,1]]){
      tube("DBSACW",x+side*9,y-3,5.35,x+side*4,y-3,5.44,x,y-2,5.4,x,y+11,5.4);
      oval("B",x+side*10,y-3,2.1,5.45,.45);
      oval(side>0?"D":"A",x+side*10,y-3,1.8,3.7,.45);
  
    }
    // 本体の角を面取りし、前面を厚いガラスで覆う
    const p=(x,y,...v)=>v.map((n,i)=>i%2?y+n+v[i-1]*s:x+n);
    for(let j=11;j>=0;j--){
      const u=36-j,v=39-j*.5;
      const c=j>9?"D":j>4?"B":j>1?"S":"A";
      poly(c,...p(u,v,-22,-10,-15,-18,14,-18,22,-10,22,10,15,17,-15,17,-22,10));
      if(j>1)line(j>8?"S":"C",2,...p(u,v,-21,-10,-15,-17,14,-17,20,-11));
    }
    poly("A",10,25,14,19,40,10,50,15,21,25);
    line("C",1,11,25,21,25,50,15);
    for(const [x,y] of [[17,17],[43,9]]){
      disk("S","D",x,y+1,8.5,3.8,5);
      disk("A","B",x,y,8.3,3.72,4);
      rect("S",x-6,y,9,5);
      rect("A",x-5,y+1,4,4);
      line("C",1,x-5,y,x-5,y+3);
      arc("W",1,x,y-2,7.3,2.7,3.55,4.8);
    }
    line("W",2,...p(36,39,-21,6,-21,-9,-14,-16,11,-16));
    line("S",2,...p(36,39,21,-6,21,9,15,15,-14,15));
    panel("Q",18,34,36,15,s);
    panel("D",20,35,32,11,s);
    for(let n=0;n<5;n++){
      const x=48-6*n,y=35+s*(x-36),tick=Math.round(6*pulse(t,2+n*4,10+n*4,11+n*4,19+n*4));
      for(let k=0;k<8;k++){
        const j=(Math.floor(k*.75)+tick)%6;
        panel(n===0?(j===5?"M":"P"):j===5?"B":j<2?"A":"C",x-2,y+k-2,4,1,s);
      }
    }
    line("S",1,32,51,41,48);
    oval("B",24,53,3.6,3.2,s);
    ball(t%13<5?"BLLL":"DSAC",24,52,2.55,2.4,s);
    dot("W",23,51);
    oval("D",47,46,5.45,5.14,s);
    ball("MMRRP",48,45,4.65,4.6,s);
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return gasometer_iso;
},
function(){
const bollard_iso = (() => {
  // 車止めポール　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", H: "#883b20", J: "#ad531d", O: "#d97a12",
    T: "#f79f2a", G: "#ffc523", Y: "#ffed76"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const down=pulse(t,4,22,30,49),top=10+Math.round(36*down);
    // 地面に収まる銀色のリング
    disk("A","D",32,51,24.8,10.35,4);
    arc("B",2,32,53,24,9.85,.12,2.94);
    arc("S",1,32,52,23.9,9.7,.21,2.3);
    arc("W",2,32,51,23.55,9.1,1.57,3.1);
    oval("B",32,51,20.4,7.85);
    oval("K",32,51,17.45,7.15);
    // 手前の縁に隠れる高さを、柱の丸みに応じて決める
    for(let i=-15;i<=15;i++){
      const h=Math.sqrt(1-(i/15.55)**2);
      const x=32+i,y0=top+Math.round(h*6.6),limit=51+Math.round(6.25*h);
      const stripe=i<-13?0:i<-10?2:i<-7?4:i<-4?5:i<2?3:i<8?2:i<12?1:0;
      for(let y=y0;y<=limit;y++){
        const j=y-y0;
        const color=j===0||j===8||j===17||j===35?"B":j>8&&j<17?"HJOTGY"[stripe]:"DBSACW"[stripe];
        dot(color,x,y);
      }
    }
    oval("B",32,top,15.75,7);
    oval("S",32,top-1,15.35,6.5);
    oval("C",31,top-2,14.1,5.35);
    oval("W",27,top-3,7.4,3.34,-.15);
    arc("A",1,32,top-1,13.2,5.35,.36,1.67);
    if(t>49&&t<59)spark("Y",32+Math.round(2.55*(t-54)),28,4);
  }
  return function(frame = 0) {
    const t = frame % 68;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/68);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return bollard_iso;
}
]);
