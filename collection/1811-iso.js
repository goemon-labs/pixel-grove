window.pixelBatch("1811-iso",[
function(){
const piranha_iso = (() => {
  // ピラニア　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#425175", S: "#6c86a6", A: "#9ec6db",
    C: "#d5f5ff", W: "#fffcf5", M: "#7e1933", E: "#be1833", R: "#f44231",
    P: "#ff837f", G: "#ffbd32", F: "#fff1ca", a: "#222640"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const dy=Math.round(1.5*Math.sin(a));
    const bite=pulse(t,3,12,14,17)+.45*pulse(t,18,23,24,27);
    const p=(...q)=>q.map((v,i)=>i%2?v+dy:v);
    const tail=(...q)=>p(...turn(17,27,.24*Math.sin(4*a),...q));
    rim("B","a",...tail(20,25,7,11,3,10,6,24,1,34,8,33,19,30));
    poly("a",...tail(3,11,10,20,9,25,4,32,7,23));
    line("S",1,...tail(7,17,15,25,7,29));
    line("E",2,...tail(8,24,17,27));
    // 下あごと内側の歯列
    const jaw=(...q)=>p(...turn(43,41,.29*bite,...q));
    rim("M","a",...jaw(40,38,61,43,61,47,55,52,43,53,39,49));
    poly("K",...jaw(42,36,61,42,60,46,46,48));
    poly("R",...jaw(47,48,60,45,58,49,48,51));
    for(let j=0;j<3;j++){
      const x=51+j*4,v=47-Math.floor(j*.4);
      poly("F",...jaw(x-1,v,x,v-3,x+1,v));
    }
    line("F",1,...jaw(60,42,61,46,60,47));
    // 厚みのある背と朱色の腹
    rim("B","a",...p(20,24,16,8,24,9,43,19,48,26));
    poly("a",...p(19,10,32,15,41,21,35,20,24,17));
    oval("a",...p(34,33),20.4,16.55,.3);
    ball("DBSSAAC",...p(35,32),20.05,15.54,.28);
    poly("S",...p(36,20,45,23,54,30,58,39,50,43,39,35));
    poly("A",...p(36,24,47,28,54,33,58,38,47,39,34,31));
    poly("M",...p(16,30,27,31,45,35,50,42,46,48,38,50,29,47,21,40));
    oval("E",...p(34,39),15.07,8.36,.29);
    oval("R",...p(35,38),12.63,6.72,.21);
    oval("P",...p(39,36),6.37,4.35,.29);
    line("B",1,...p(40,27,37,31,37,35,40,39));
    line("C",2,...p(21,26,27,23,37,24,42,26));
    line("W",1,...p(24,24,30,23,34,24));
    for(const [x,y] of [[23,28],[28,27],[33,27],[29,31],[36,24]])oval("B",...p(x,y),1.44);
    oval("E",...p(47,31),6.55,6.43);
    oval("G",...p(47,31),5.71,5.48);
    eye(...p(47,31),4.4);
    line("R",2,...p(45,34,49,34));
    poly("K",...p(50,36,58,37,60,40,56,44,50,43));
    for(let j=0;j<3;j++){
      const x=50+3*j;
      poly("W",...p(x,37,x+3,38,x+2,41+j%2));
    }
    const fin=(...q)=>p(...turn(33,35,.22*Math.cos(2*a),...q));
    rim("B","a",...fin(35,33,31,39,20,42,20,37,25,33,31,32));
    line("A",2,...fin(23,38,29,34,32,34));
    line("D",1,...fin(24,39,31,36));
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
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
return piranha_iso;
},
function(){
const sardine_iso = (() => {
  // イワシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 15;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4", A: "#a4c6df",
    C: "#dfefff", W: "#fffcf5", G: "#ffbd32", Z: "#108398", a: "#192a54",
    b: "#205797", c: "#1e8abc", d: "#52d4e2"
  };
  const ink = new Array(size*size);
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const swish=Math.sin(a*5),dy=Math.round(Math.sin(a));
    const p=(...q)=>q.map((v,i)=>i%2?v+dy:v);
    const tail=(...q)=>q.map((v,i)=>i%2?22+dy+Math.round(swish)+(v-22)*(1-.09*swish):14+(v-14)*(.86+.14*swish));
    rim("b","a",...tail(16,21,9,16,2,8,7,19,1,28,9,24,16,25));
    line("c",2,...tail(6,15,9,20,14,22));
    line("d",1,...tail(4,25,10,22,13,23));
    poly("a",...tail(10,19,14,21,15,25,9,24));
    rim("b","a",...p(22,27,19,12,26,15,42,28));
    line("c",2,...p(22,16,29,21,33,25));
    rim("S","a",...p(24,30,27,40,38,38,42,34));
    line("A",1,...p(29,38,35,36));
    for(let x=12;x<=62;x++){
      const f=(x-12)/50,mid=21+f*20+dy;
      const h=2.14+Math.pow(Math.sin(f*Math.PI),.74)*(4.62+f*6);
      for(let j=Math.round(mid-h);j<=mid+h+.42;j++){
        const v=(j-mid)/h;
        const c=v<-.81?"a":v<-.57?"b":v<-.37?"c":v<-.24?"d":v<-.11?"Z":v<.26?"C":v<.52?"W":v<.74?"A":"S";
        dot(c,x,j);
      }
    }
    line("C",1,...p(18,22,32,25,41,28,48,32));
    line("d",1,...p(20,21,33,24,43,28));
    for(let i=0;i<6;i++){
      const x=20+i*5,y=21+(x-12)*.4;
      oval("a",...p(x,y),i===0?1.26:1.54,1.45,.18);
    }
    poly("A",...p(47,32,54,32,61,38,62,42,53,45,45,42));
    line("B",1,...p(46,33,45,37,48,43));
    line("D",1,...p(57,41,62,41));
    oval("G",...p(54,37),4.53,4.23);
    eye(...p(54,37),3.18);
    rim("A","B",...p(44,37,36,41,37,38,42,35));
    line("C",1,...p(39,38,43,36));
    if(t<20){
      const x=20+Math.round(t*1.14),v=26+(x-12)*.4;
      line("W",2,...p(x,v,x+4,v+1));
      if(t>4)line("C",1,...p(x-3,v,x-2,v+1));
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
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
return sardine_iso;
},
function(){
const oyster_iso = (() => {
  // カキ貝　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#3b3344", B: "#605967", S: "#898494", A: "#b5b7c1",
    C: "#dedfe4", W: "#fffcf5", H: "#783725", I: "#ffdc98", F: "#fff1ca",
    k: "#63515a", y: "#9b7d71", w: "#dec0a1"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function draw(t,a) {
    const open=pulse(t,2,19,34,54);
    // 石灰質の殻。縁のひだに沿って層が積み重なる
    const edge=[5,29,13,25,21,25,28,22,37,24,41,27,50,26,54,30,53,34,60,37,61,43,58,46,58,51,52,54,46,54,41,58,35,58,31,55,24,56,20,51,14,50,8,45,9,41,3,37];
    const shell=(k,dy)=>edge.map((v,i)=>i%2?39+(v-39)*k+dy:31+(v-31)*k);
    poly("D",...shell(.95,6));
    poly("B",...shell(.99,4));
    for(const [x,y] of [[7,35],[13,43],[22,49],[32,53],[44,52],[55,45]]){
      line("D",2,x,y,x+2,y+8);
      line("S",2,x+2,y,x+4,y+6);
    }
    poly("S",...edge);
    poly("A",...shell(.91,-1));
    poly("C",...shell(.84,-2));
    poly("W",...shell(.75,-2));
    line("B",2,9,37,13,43,18,45);
    line("W",2,45,52,50,50,53,46);
    line("C",1,22,50,28,49,34,52);
    oval("k",33,38,20.54,12.08,.26);
    ball("Hyyww",34,37,19.1,11.41,.24);
    oval("w",32,36,15.29,10.33,.36);
    oval("F",32,35,13.09,9.2,.23);
    arc("w",2,33,34,10.2,6.8,.62,1.9,.18);
    oval("I",39,35,7.14,5.62,-.32);
    oval("F",39,34,6.16,5.11,-.24);
    curve("H",1,37,45,41,39,46,38);
    curve("W",2,21,36,24,42,32,42);
    // 薄い上殻を後ろ側の蝶番から起こす
    const lid=(k,offset)=>[7,31,4,20,9,11,14,11,16,6,23,6,28,2,35,3,39,6,47,6,50,12,49,16,53,22,50,28,43,31,34,34,21,34,14,32].map((v,i)=>i%2?30+(v-30)*k*(.54+.29*open)-5*open+Math.round(5*(1-open))+offset:26+(v-26)*k*(1-.06*open)-3*open);
    poly("D",...lid(1,2));
    poly("B",...lid(1,0));
    poly("S",...lid(.87,0));
    poly("A",...lid(.74,0));
    poly("C",...lid(.61,.4));
    poly("W",...lid(.43,0));
    for(let j=0;j<5;j++){
      const u=11+j*8,v=30-5*open+Math.round(5*(1-open))-(.54+.29*open)*(j===2?21:17);
      line(j<3?"k":"B",1,u-2*open,v,u+1-2*open,v+3);
    }
    if(open>.5){
      const x=31+Math.round(7*Math.sin((t-18)*Math.PI/22));
      line("W",2,x-4,37,x-1,37);
      if(t>=25&&t<31)spark("F",43,37,2);
    }
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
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
return oyster_iso;
},
function(){
const hornet_iso = (() => {
  // スズメバチ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#412839", B: "#554148", W: "#fffcf5", j: "#4f232c",
    H: "#783725", J: "#a84e29", O: "#e46c13", T: "#ff9d21", G: "#ffbd32",
    Y: "#fff38b", I: "#ffd977ba", F: "#fff4c2d6"
  };
  const ink = new Array(size*size);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const flap=Math.cos(t*Math.PI/2),y=Math.round(1.8*Math.sin(a));
    const p=(...q)=>q.map((v,i)=>i%2?v+y:v);
    const leg=(...q)=>turn(34,35,.24*Math.sin(a-.7),...q).map((n,i)=>i%2?n+y-Math.round(1.6*(1-Math.cos(a))):n);
    for(const coords of [[34,33,30,40,21,45,17,44],[36,33,42,40,42,45],[38,33,45,38,52,41],[31,34,26,45,16,52,11,51],[35,34,37,43,34,52],[39,36,42,45,49,49]]){
      line("D",2,...leg(...coords));
      line("T",1,...leg(...coords.slice(2,6)));
    }
    function wing(far){
      const f=(...q)=>q.map((v,i)=>i%2?y+(far?30+(v-30)*(.75+.24*flap):v+(1-flap)*.36*Math.max(0,33-q[i-1])):far?34+(v-34)*.82:v);
      const u=far?6:0,h=far?-6:0;
      rim("I","H",...f(34,31,20+u,30+h,9+u,26+h,7+u,21+h,12+u,18+h,29,22,34,28));
      line("T",1,...f(12+u,20+h,18+u,25+h,31,29));
      rim("I","j",...f(35,31,24+u,26+h,10+u,19+h,6+u,13+h,9+u,8+h,17+u,9+h,27+u,16+h,34,26));
      poly("F",...f(9+u,13+h,12+u,10+h,18+u,11+h,27+u*.5,20+h,31,26,23+u,21+h));
      line("O",1,...f(9+u,15+h,21+u,17+h,33,29));
      line("T",1,...f(17+u,16+h,23+u,22+h));
    }
    wing(true);
    tube("KDDH",19,33+y,4.01,29,31+y,2.16,35,30+y,8.14);
    // 円錐形の腹の節
    for(let i=0;i<=26;i++){
      const f=i/26,h=1.16+Math.sin(Math.PI*f)*7.97,x=2+i,mid=30+.09*i+y;
      for(let j=-Math.floor(h);j<=h;j++){
        const u=i-j*.25+3*(1-(j/h)**2),gold=(u>5&&u<10)||(u>15&&u<20);
        dot(gold?(j<-.23*h?"Y":j<h*.58?"G":"O"):(j<-.42*h?"D":"K"),x,mid+j);
      }
    }
    line("K",1,...p(2,32,6,32));
    line("D",2,...p(46,23,43,14,49,10));
    line("D",2,...p(54,25,58,17,63,19));
    rim("D","K",...p(48,39,56,35,61,39,61,45,56,42,56,47,51,45));
    ball("HJOOTTG",...p(49,31),11.67,11.49,.24);
    line("Y",2,...p(42,25,46,23,49,24));
    oval("D",...p(51,30),5.29,6.76,.11);
    oval("K",...p(52,30),4.41,5.99,.09);
    rect("W",49,26+y,3,3);
    line("B",1,...p(52,34,54,32));
    line("H",1,...p(56,37,59,36));
    wing(false);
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
return hornet_iso;
},
function(){
const bagworm_iso = (() => {
  // ミノムシ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", W: "#fffcf5", j: "#3a2227", H: "#6a3525",
    J: "#9c5228", O: "#ca7d3d", T: "#e3aa54", I: "#ffdc98", k: "#63515a",
    y: "#9b7d71", w: "#debb82"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const peek=pulse(t,4,20,36,55),sway=.105*Math.sin(a);
    const p=(...q)=>turn(31,16,sway,...q);
    line("y",2,31,1,31,20);
    // みのの輪郭と折り重なる細い枯れ枝
    rim("H","j",...p(20,18,25,14,37,13,45,22,44,29,48,34,40,44,39,51,32,61,28,61,20,46,17,33,14,26));
    poly("j",...p(29,22,42,23,46,32,39,44,32,60,27,54,31,42));
    for(const [x,v,dx,dy,col] of [[18,20,-2,10,"T"],[19,23,3,14,"J"],[39,17,6,12,"y"],[41,25,6,12,"O"],[44,34,-7,16,"J"],[38,22,-1,15,"w"],[26,18,-5,12,"O"],[19,30,8,15,"w"],[37,36,-5,18,"H"],[25,29,3,23,"J"],[30,23,-1,14,"T"],[24,42,7,16,"y"],[32,43,3,9,"O"],[32,34,4,10,"T"]]){
      line("j",5,...p(x,v,x+dx,v+dy));
      line(col,3,...p(x,v,x+dx,v+dy));
      line(col==="T"||col==="w"?"I":"O",1,...p(x-1,v,x+dx*.6-1,v+dy*.62));
    }
    oval("D",...p(31,17),10.11,5.11,sway);
    oval("K",...p(31,17),8.84,3.56,sway);
    // 幼虫は口からのぞく部分だけ描く
    const x=46-Math.round((1-peek)*15),v=10+Math.round((1-peek)*16);
    if(peek>.12){
      for(let j=19;j>=v-7;j--){
        const f=Math.min(1,(19-j)/Math.max(1,19-v));
        const cx=31+(x-34)*f;
        if(j>=v)line("H",1,cx-5,j,cx+5,j);
        if(j>=v)line("O",1,cx-3,j,cx+2,j);
        for(let i=-7;i<=7;i++){
          if(j>16&&x+i>40&&v>15&&x+i>40-(j-16))continue;
          const u=i/7.2,z=(j-v)/6.74;
          if(u*u+z*z<=1)dot(shade("DDkyy",u,z,Math.sqrt(1-u*u-z*z)),x+i,j);
        }
      }
      if(v<=15){eye(x+2,v,1.74);line("I",1,x+3,v+3,x+5,v+2);}
    }
    rim("J","H",...p(21,17,26,19,35,20,41,16,40,22,33,26,26,23));
    line("T",2,...p(23,18,28,21,31,21));
    line("O",2,...p(37,21,40,18));
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] || (y-oy<12 && x-ox<34 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || ink[n]==="y")) ? ink[i] :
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
return bagworm_iso;
},
function(){
const cherrytree_iso = (() => {
  // 桜の木　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#311b2d", j: "#471e2d", H: "#773434", J: "#aa5840", O: "#d98a61",
    G: "#ffbd32", F: "#fff4dd", m: "#a32753", r: "#e85384", p: "#ff90ac",
    u: "#ffccd0"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function draw(t,a) {
    const branch=(...q)=>tube("jjHHJO",...q);
    branch(32,56,5.83,36,47,5.11,29,35,5.26,30,21,3.8);
    branch(32,54,4.49,25,56,3.06,19,54,1.41);
    branch(32,54,4.27,40,57,3.48,46,60,1.44);
    branch(34,52,4.72,30,59,3.07,25,62,1.12);
    branch(33,42,4.62,22,34,3.52,9,29,1.33);
    branch(36,44,4.21,43,37,3.64,53,33,2.26,56,26,1.16);
    line("H",2,27,39,31,41,34,46,30,54);
    line("O",1,30,45,32,48,30,52);
    curve("J",1,37,44,44,37,47,37);
    // 桜の房に淡い花と日陰の濃い花を散らす
    function cloud(x,v,r,b,side){
      const y=v+Math.round(Math.sin(2*a+(x-32)*.13)*Math.abs(x-32)*.058);
      const col=side?"mrrppu":"mrppuu";
      oval("m",x,y+2,r,b,.1);
      for(const [dx,dy,k] of [[.58,-.1,.52],[.42,.45,.6],[-.31,.42,.68],[-.63,.06,.52],[0,-.23,.87]]){
        ball(col,x+dx*r,y+dy*b,k*r,k*b,.1);
      }
      for(let j=0;j<21;j++){
        const u=Math.round(.83*r*Math.cos(2.4*j)*Math.sqrt((j+1)/21));
        const w=Math.round(.76*b*Math.sin(2.4*j)*Math.sqrt((j+1)/21));
        const lit=w+.19*u<1;
        const c=lit?(j%5===0?"F":j%3?"u":"p"):(j%3?"p":"r");
        line(c,2,x+u-1,y+w,x+u+1,y+w-1);
        dot(lit?"p":"r",x+u+1,y+w+1);
      }
      for(const [u,w] of [[-3,-3],[4,1]]){
        spark("F",x+u,y+w,1);
        dot("G",x+u,y+w);
      }
    }
    cloud(22,16,12.9,9.81,false);
    cloud(40,17,13.75,10.73,true);
    cloud(32,11,12.04,8.75,false);
    cloud(13,27,10.99,8.93,true);
    cloud(24,24,13.16,9.74,false);
    cloud(49,27,12,10.39,true);
    cloud(35,30,11.85,9.07,false);
    for(let j=0;j<2;j++){
      const age=(t+42*j)%84;
      if(age>=51)continue;
      const x=(j?14:46)+Math.round(3*Math.sin(age*.19)+age*.09),y=29+Math.round(.59*age);
      oval("p",x,y,1.42,1.5,Math.sin(.21*age)*.5);
      line("u",1,...turn(x,y,.21*age,x-1,y,x,y-1));
      dot("m",x+1,y+1);
    }
  }
  return function(frame = 0) {
    const t = frame % 84;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/84);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] || (y-oy>40 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || "pum".includes(ink[n]))) ? ink[i] :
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
return cherrytree_iso;
},
function(){
const pinetree_iso = (() => {
  // 松の木　12fps・84コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211b20", j: "#421c20", H: "#733026", J: "#b8542c", O: "#da8336",
    T: "#ef9945", V: "#0d3a38", N: "#13664b", U: "#2e9e54", L: "#8cda50"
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
  function draw(t,a) {
    function branch(...q){tube("jjHHJJO",...q);}
    branch(34,54,5.57,38,46,5.36,29,30,4.42,35,20,3.45,32,10,2.5);
    branch(34,53,4.42,24,58,3.34,18,59,1.54);
    branch(35,55,4.4,42,57,3.02,47,60,1.34);
    branch(34,52,4.04,32,58,2.84,28,62,1.13);
    branch(35,41,3.51,25,40,3.08,14,34,1.68);
    branch(34,40,3.36,48,39,2.56,55,32,1.37);
    branch(29,29,2.98,18,26,2.12,10,20,1.21);
    branch(30,28,2.55,43,25,2.22,48,21,1.08);
    line("j",2,34,34,32,35,31,38);
    line("H",2,38,42,40,46,37,49);
    line("T",1,33,44,36,47,32,53,27,56);
    line("J",1,28,38,21,37,18,34);
    line("O",1,39,39,47,38,51,36);
    oval("j",36,49,2.31,2.51,-.18);
    dot("J",36,49);
    // 枝先を段ごとに少しずつ異なる位相で動かす
    function tuft(cx,cy,r,h,pivot,lag){
      const x=cx+Math.round(.72*Math.cos(a+lag));
      const y=i=>cy+Math.round((i-pivot)*.095*Math.sin(2*a+lag)+(i-cx)*.09);
      for(let i=-r;i<=r;i++){
        const f=i/(r+.34),v=Math.sqrt(1-f*f);
        const top=y(x+i)-Math.round((h+.77*Math.sin(i*1.85))*v),bottom=y(x+i)+Math.round((h*.56+.67*Math.cos(i*2.3))*v);
        for(let j=top;j<=bottom;j++){
          const z=(j-top)/(bottom-top+1)+.14*f+.061*Math.sin(i*.8+j);
          dot(z>.7?"V":z>.34?"N":"U",x+i,j);
        }
      }
      for(let i=-r+2;i<r-1;i+=3){
        const u=x+i,v=y(u)-Math.round(.73*h*Math.sqrt(1-(i/r)**2));
        line(i<r*.15?"L":"U",1,u-1,v+1,u,v-1,u+1,v);
        line("N",1,u,v+4,u+1,v+2);
        dot("V",u-1,v+5);
      }
    }
    tuft(20,21,13,6,26,2);
    tuft(33,11,14,8,32,3);
    tuft(43,20,12,6,38,1);
    tuft(15,35,13,6,22,0);
    tuft(49,31,13,7,41,-1);
  }
  return function(frame = 0) {
    const t = frame % 84;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/84);
    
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
return pinetree_iso;
},
function(){
const moss_iso = (() => {
  // 苔　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#242328", H: "#783725", J: "#a84e29", G: "#ffbd32", Y: "#edff86",
    V: "#0c4036", N: "#258247", U: "#56af35", L: "#b5e949", Q: "#0b6351",
    v: "#8bd03c"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    for(const [x,y,angle] of [[-14,-3,-.4],[-6,-7,-.12],[1,-6,.31],[11,-3,.43]]){
      const u=32+x,v=33+y,theta=angle+.19*Math.sin(2*a-x*.15);
      const p=(...q)=>turn(u,v,theta,...q.map((n,j)=>n+(j%2?v:u)));
      line("H",3,...p(0,7,0,-6,2,-15,5,-17));
      line("J",1,...p(-1,5,-1,-5,1,-15,4,-17));
      oval("H",...p(6,-17),4.34,2.65,theta*.7);
      oval("G",...p(6,-18),3.83,1.84,theta*.7);
      line("Y",1,...p(4,-19,7,-19));
    }
    oval("V",32,45,29.04,12.23,.12);
    oval("Q",31,43,28.04,11.72,.12);
    // 地表を這う丸い房と密集した新芽
    for(const [x,y,r,h,light] of [[18,37,11,10,0],[29,31,12,9,1],[45,37,11,10,0],[53,44,9,7,0],[12,44,10,7,0],[25,42,13,10,1],[40,44,12,10,0],[35,50,11,7,1]]){
      ball(light?"VQNUvvL":"VQQNUUv",x,y,r+.16,h+.33,.12);
      const n=r*3;
      for(let i=1;i<=n;i++){
        const k=Math.sqrt(i/n),u=Math.round(r*k*.85*Math.cos(2.4*i+x)),v=Math.round(h*(k*.72*Math.sin(2.4*i+x)-.19));
        const lit=v+.24*u;
        const c=lit<-2?(i%5||!light?"L":"Y"):lit<1?"v":lit<4?"U":"N";
        line(c,1,x+u,y+v,x+u+(i%3-1),y+v-1-i%2);
        if(i%3===0)dot(lit<-1?"L":"U",x+u+1,y+v);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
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
return moss_iso;
},
function(){
const seaweed_iso = (() => {
  // 海藻　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191d2a", V: "#0e493e", N: "#108159", U: "#3dbe5b", L: "#b1ee55",
    Q: "#0d3942"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function draw(t,a) {
    function blade(phase,stops){
      for(let k=1;k<stops.length;k++){
        const [x0,y0,r0]=stops[k-1],[x1,y1,r1]=stops[k];
        for(let y=y0;y<=y1;y++){
          const v=(y-y0)/(y1-y0),z=y-32;
          const r=Math.round(r0+(r1-r0)*v);
          const x=Math.round(x0+(x1-x0)*v+(22-z)*.095*Math.sin(a+z*.12-phase));
          const q=Math.sin(.22*y+phase);
          for(let i=-r;i<=r;i++){
            const u=i/(r+.3),light=.55+.24*q-.45*u-.56*Math.pow(Math.abs(u),3);
            const c=light>.85?"L":light>.55?"U":light>.22?"N":"V";
            dot(Math.abs(i)===r?"Q":c,x+i,y);
          }
        }
      }
    }
    blade(0,[[10,10,0],[10,13,3],[13,20,7],[18,26,6],[18,32,5],[22,39,7],[27,47,5],[29,56,2]]);
    blade(1.4,[[57,9,0],[53,14,4],[52,19,5],[53,26,6],[50,32,7],[43,38,6],[40,45,5],[33,55,2]]);
    blade(.65,[[37,3,0],[34,9,4],[30,15,6],[30,21,8],[35,28,8],[37,35,6],[33,42,7],[32,50,6],[32,57,3]]);
    blade(2,[[11,37,0],[18,40,5],[23,45,6],[27,52,6],[33,57,5],[33,61,2]]);
    blade(2,[[52,37,0],[48,41,4],[44,47,6],[40,53,7],[35,59,6],[31,61,1]]);
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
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
return seaweed_iso;
},
function(){
const flowerbud_iso = (() => {
  // つぼみ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 6, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", V: "#144832", N: "#1a7c42", U: "#45b547",
    L: "#aced55", m: "#921849", r: "#d72864", p: "#ff69a0", u: "#ffacca"
  };
  const ink = new Array(size*size);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const b=pulse(t,3,24,34,58);
    tube("VVNNU",33,59,2.55,32,46,2.41,32,31,2.9);
    function leaf(...p){
      const [x,y,u,v,m,n,j,k,l,h]=p;
      rim("N","V",...p);
      poly("U",x,y,u,v,m,n,(j+m)/2,(k+n)/2);
      line("L",2,x-1,y-1,u,v,m,n);
      line("N",1,m,n,x,y);
    }
    leaf(31,49,21,38,7,35,14,46,23,50);
    leaf(35,54,43,43,57,39,52,49,43,54);
    ball("mmrrppuu",32,21-b,14.5+b,16.25+b);
    poly("m",20,14,26,8,33,5-2*b,39,9,43,16,31,21);
    poly("p",21,14,27,9,33,6-2*b,38,10,40,13,28,19);
    line("u",2,26,13,31,9-2*b,34,9-2*b);
    function petal(dx,angle){
      const p=(...q)=>turn(dx,34,angle,...q);
      rim("r","m",...p(26,32,28,19,35,12,44,9,48,17,48,24,45,30,39,35,32,37));
      poly("p",...p(31,21,36,14,44,10,46,17,43,22,35,26));
      line("u",1,...p(34,16,40,12,44,10));
    }
    petal(33,.18*b);
    const p=(...q)=>turn(30,35,-.21*b,...q);
    rim("r","m",...p(16,26,17,17,21,10,26,14,34,18,40,26,39,34,29,37,20,33));
    poly("p",...p(17,23,18,17,21,11,25,15,33,19,37,25,32,30,24,28));
    poly("u",...p(19,21,20,15,22,13,25,17,29,19,25,23));
    line("W",2,...p(21,19,22,16,24,18));
    ball("VVNNU",32,34,13.65,7.31);
    rim("N","V",15,24,20,27,28,30,34,39,25,39,19,34);
    poly("U",16,25,21,29,27,31,30,36,22,32);
    line("L",1,18,27,24,31);
    rim("N","V",35,38,39,32,47,27,50,23,48,31,44,36,37,40);
    line("U",2,40,34,46,30,49,25);
    rim("N","V",31,39,28,31,30,22,35,26,39,33,39,39,35,41);
    poly("U",30,24,34,27,36,33,35,38,31,33);
    line("L",1,31,26,31,30,33,33);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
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
return flowerbud_iso;
}
]);
