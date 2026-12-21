window.pixelBatch("901-iso",[
function(){
const frog_plain_iso = (() => {
  // カエル　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff9688", J: "#aa5128", O: "#ca7026",
    Y: "#daff91", I: "#ffdf9e", F: "#fff2ce", V: "#153931", N: "#1e8044",
    U: "#57bd36", L: "#aff14b"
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
  function draw(t,a) {
    const gulp=pulse(t,4,12,15,22)+.72*pulse(t,28,35,37,45);
    const shut=[25,26,49,50].includes(t);
    // 奥の足と、背中から手前へ折り返す後ろ足
    function foot(x,y){
      oval("V",x,y,6.4,3.4,.28);
      for(const [i,j] of [[6,0],[5,3],[2,5]]){
        line("N",3,x-1,y-1,x+i,y+j);
        ball("VNUUL",x+i,y+j,1.8,1.45);
        line("U",1,x-2,y-1,x+i-1,y+j-1);
      }
    }
    ball("VNNUL",37,16,12.4,9.4,.32);
    foot(55,41);
    tube("VVNNU",51,28,4,54,38,3.5,56,41,3);
    ball("VNNUUUL",26,26,20.4,15.4,.36);
    curve("L",2,12,17,18,10,25,13);
    ball("VOIIFF",31,37,16.4,13.4,.39);
    foot(15,43);
    tube("VNNUL",16,35,6,9,39,4,16,43,3);
    oval("V",14,32,12.4,10.4,.18);
    ball("VNNUUUL",14,31,12.2,10.2,.15);
    curve("N",2,7,34,12,31,18,35);
    oval("N",9,32,1.5,1.3);
    oval("N",18,34,1.6,1.5);
    curve("N",1,5,24,12,17,19,22);
    curve("Y",1,7,25,10,22,14,23);
    // のどの膨らみは顔の奥、手の手前まで
    ball("VOIIFFFW",42+1.6*gulp,41+gulp,12.4+3*gulp,10.5+1.8*gulp);
    tube("VVNNUUL",29,33,4.8,27,44,4.6,31,52,3.4);
    foot(32,52);
    line("V",1,31,42,31,46,34,50);
    line("N",1,24,36,25,39,29,40);
    curve("L",2,27,38,25,44,30,49);
    // 斜めに並ぶ目と、幅の広い上あご
    oval("V",40,29,20.5,12.5,-.16);
    ball("NOIFFF",42,31,18.4,10.5,-.2);
    ball("VNNUUUL",40,26,21.2,13.4,-.18);
    function globe(x,y,r) {
      oval("V",x,y,r+.2,r-.2);
      ball("VNUUUL",x,y-1,r,r-.3);
      if(shut) {
        curve("V",2,x-r+4,y,x,y+5,x+r-1,y-2);
        curve("L",1,x-r+4,y-2,x,y+2,x+r-2,y-4);
      } else {
        oval("F",x+1.4,y+.35,r-2.4,r-2.15);
        const u=x+2;
        oval("K",u,y+1,r-4.45,r-3.6);
        line("J",1,u-2,y+5,u+1,y+5,u+3,y+4);
        rect("W",u,y-3,3,3);
        dot("W",u-2,y-1);
      }
    }
    curve("N",1,19,22,22,11,32,13);
    curve("Y",1,14,16,17,13,21,13);
    globe(49,14,9.4);
    globe(30,22,10.4);
    line("Y",1,23,16,26,14,30,14);
    line("Y",1,44,8,47,7,50,7);
    oval("P",32,32,3.6,1.6);
    oval("P",59,28,1.75,1.5);
    line("V",1,37,34,42,36,48,36,54,33,57,30);
    line("F",1,39,36,43,37,48,37,53,35,56,33);
    rect("V",47,30,2,1);
    rect("V",54,27,1,2);
    curve("L",2,42,26,46,22,51,23);
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    draw(t, 2*Math.PI*t/56);
    
    ctx.clearRect(0, 0, size, size);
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
return frog_plain_iso;
},
function(){
const snake_iso = (() => {
  // ヘビ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    H: "#733828", O: "#ca7026", T: "#ea9647", Y: "#effa91", I: "#ffdf9e",
    F: "#fff2ce", V: "#16482e", N: "#23893c", U: "#6ac13d", L: "#bde84c",
    p: "#ff90b5"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const sway=Math.round(1.5*Math.sin(a));
    const taste=pulse(t,6,10,12,16)+pulse(t,15,18,20,24);
    // 尾、奥の輪、手前の輪
    tube("VNNUULL",5,19,1.3,6,25,3.1,10,30,4.2,25,33,5);
    tube("VVNNUU",16,36,6,24,30,6,37,29,7,48,35,7,50,40,7,48,45,8);
    tube("VNNNUUL",10,48,6,13,41,7,21,37,7,32,37,7,40,37,6);
    curve("V",2,6,38,15,26,29,29);
    curve("L",2,10,40,15,35,21,35);
    tube("VVNNUL",9,44,5,13,49,7,24,53,7,35,53,7,46,48,7,50,43,6);
    curve("V",2,18,49,34,42,45,45);
    curve("V",1,16,49,28,47,34,38);
    curve("N",1,13,47,12,50,18,53);
    curve("U",2,16,52,29,61,45,50);
    curve("L",2,22,49,30,47,39,47);
    for(const [x,y] of [[31,51],[38,50],[44,48]]){
      line("N",2,x-1,y,x+1,y+1,x+2,y);
    }
    // 立ち上がる首。鱗と腹板を同じ中心に沿わせる
    const X=29+sway;
    tube("VNNNUUL",13,47,5,19,44,7,28,40,7,X+1,35,7.4,X-3,26,7.4,X,16,7.5);
    tube("OTIIFFF",21,47,1.7,30,43,3.2,X+5,38,4,X+4,32,4,X+1,24,3);
    line("O",1,X+1,36,X+6,35,X+8,33);
    line("T",1,X,41,X+5,40,X+7,38);
    curve("L",2,17,41,28,38,X-5,31);
    // 頭頂から鼻先へ右下がり
    const x=41+sway;
    oval("V",x+1,19,17.4,11.4,.33);
    ball("OIIFF",x+3,20,15.7,10.4,.3);
    ball("VNNUUUL",x,15,17.6,12.1,.31);
    ball("VNNUUUL",x+10,21,10.2,7.5,.19);
    poly("U",x-3,11,x+4,12,x+9,20,x+6,24,x-5,20);
    curve("Y",2,x-12,8,x-8,3,x-1,5);
    line("L",2,x+4,14,x+8,15,x+11,17);
    oval("p",x-9,19,3.4,1.55);
    eye(x-3,15,3.45);
    line("H",1,x-5,18,x-2,18);
    oval("K",x+13,15,1.9,2.6);
    dot("W",x+13,14);
    rect("V",x+10,23,2,1);
    dot("V",x+17,21);
    curve("V",1,x-3,23,x+8,32,x+18,26);
    curve("I",1,x+1,26,x+9,32,x+17,27);
    curve("V",1,x+1,25,x+10,31,x+17,26);
    if(taste>0) {
      const u=x+14+Math.round(6*taste),v=28+Math.round(4*taste);
      line("M",2,x+13,28,u,v);
      line("R",1,x+13,28,u,v);
      if(taste>.55){
        line("E",1,u,v,u+3,v-1);
        line("E",1,u,v,u+2,v+3);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return snake_iso;
},
function(){
const tortoise_iso = (() => {
  // リクガメ　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", j: "#482333", H: "#713722",
    J: "#9c5225", O: "#c77431", T: "#eca54d", I: "#ffdb87", V: "#54251e",
    N: "#8c4a22", U: "#be722c"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const peek=pulse(t,6,23,41,60);
    const x=49+Math.round(3*peek)-1,y=37-Math.round(2*peek);
    function leg(u,v,far){
      tube(far?"VHNNU":"VNUOOT",u-2,v-9,5,u,v,5.4);
      oval("V",u,v+3,5.9,2.8,.15);
      oval(far?"N":"O",u,v+2,5.9,2.5,.15);
      for(let i=-1;i<=1;i++){
        line(far?"J":"I",2,u+2+i*3,v+2-i,u+3+i*3,v+4-i);
        dot("T",u-2+i*3,v-2-i);
      }
    }
    leg(26,27,true);
    leg(42,42,true);
    oval("j",25,34,19.6,11.6,.36);
    ball("VHJUO",25,33,19,11,.36);
    leg(10,36,false);
    leg(30,47,false);
    // 伸びる首は甲羅の縁の奥
    tube("VNUOOT",34,36,7,x-4,y+1,7);
    ball("HJOOTTI",x,y,11.4,10.3,.24);
    curve("I",2,x-3,y+5,x+3,y+13,x+10,y+6);
    curve("H",1,x-2,y+4,x+5,y+9,x+11,y+3);
    oval("P",x-2,y+2,2.2,1.2);
    eye(x+.25,y-2,2.65,t>=32&&t<=34);
    if(t>=32&&t<=34) line("K",1,x+7,y-3,x+9,y-4);
    else {oval("K",x+7.8,y-3,1.9,2.4);dot("W",x+7,y-4);}
    dot("H",x+6,y+3);
    dot("H",x+9,y+2);
    // 甲羅の側板と丸い背甲
    oval("j",23,28,22.3,14.8,.22);
    oval("H",23,26,22.4,14.8,.22);
    oval("T",23,25,22.4,14.8,.22);
    line("J",1,8,36,17,40,27,42,34,41);
    arc("I",1,23,25,21.4,13.7,.8,2.85,.22);
    for(const b of [.16,.66,1.14,1.63,2.08,2.53,3.0]){
      const u=23+Math.cos(b)*22,v=25+Math.sin(b)*14.7+.22*(u-23);
      line("H",1,u,v+2,u-2*Math.cos(b),v-5);
    }
    ball("jHJJOOT",23,21,20.7,16.5,.16);
    line("H",2,4,21,9,26,18,26,23,33,34,34,39,29,43,28);
    line("H",2,9,26,7,18,12,12,21,14,24,20,18,26);
    line("H",2,12,12,15,6,25,6,31,11,30,18,24,20);
    line("H",2,31,11,37,12,41,18,39,23,30,18);
    line("H",2,39,23,39,29);
    poly("T",15,11,17,7,24,7,28,11,24,11,21,13);
    line("I",2,17,10,20,8,24,8);
    line("T",2,10,20,13,15,18,16);
    line("O",1,21,26,25,22,30,20,35,23);
    line("O",1,11,28,17,28,20,32);
  }
  return function(frame = 0) {
    const t = frame % 68;
    ink.fill("");
    draw(t, 2*Math.PI*t/68);
    
    ctx.clearRect(0, 0, size, size);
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
return tortoise_iso;
},
function(){
const mole_iso = (() => {
  // モグラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#2e1d29", B: "#49313b", A: "#ae8073", W: "#fffefd",
    M: "#7e1933", P: "#ff8980", H: "#733828", I: "#ffdf9e", F: "#fff2ce",
    r: "#ce6868", p: "#ef998e", u: "#ffcedc", s: "#f7baa0", t: "#ffdab3",
    k: "#624448", y: "#865b51", w: "#dec0a1"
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
    const push=pulse(t,14,20,21,27)+pulse(t,25,30,31,36);
    const sniff=Math.sin(t*Math.PI/4);
    const x=57+Math.round(.68*sniff),y=42+Math.round(sniff);
    // 後ろ足と遠い前足
    ball("DBkky",11,36,8.6,7.6,.3);
    for(let i=0;i<3;i++)line("w",2,7+3*i,41,10+3*i,46-i);
    ball("Drps",53,42,8.2,5.4,.5);
    for(let i=0;i<3;i++)line("F",3,51+4*i,45-i,54+4*i,51-i);
    tube("DBkky",2,16,1.5,10,19,4.5);
    ball("DBkkyyA",22,24,20.5,16.3,.33);
    curve("A",2,8,16,15,7,25,12);
    line("y",2,8,22,12,19,10,23,15,20);
    oval("B",37,30,17.5,15.7,.32);
    ball("DBkkkyyA",38,28,18.4,15.6,.38);
    curve("y",2,24,20,30,13,39,16);
    curve("A",1,28,19,33,15,36,16);
    ball("HwFtF",48,40,11.5,7.2,.17);
    poly("k",35,34,39,30,50,32,53,36,44,36,41,39);
    eye(40,32,2.1);
    oval("K",53,31,1.48,1.85);
    dot("W",53,30);
    oval("P",38,36,3.1,1.4);
    curve("H",1,45,42,50,46,54,43);
    tube("Mrrpps",48,36,3.2,x-1,y-1,3.8);
    ball("Mrrps",x,y,4.4,3.35,.05);
    line("p",2,x-4,y-4,x-1,y-4);
    line("M",2,x+1,y+1,x+2,y);
    dot("M",x-2,y+1);
    line("u",1,x-2,y-2,x,y-2);
    // 手前の大きな掘り爪。肘から先を返す
    const u=30+Math.round(3*push),v=48-Math.round(2*push);
    tube("DBkky",18,33,8.1,21,40,7.7,u-3,v-2,6.2);
    curve("B",1,15,28,23,27,u+3,v-4);
    ball("Hrrpss",u,v,9.2,6.4,.08);
    curve("u",2,u-6,v-2,u-2,v-6,u+2,v-4);
    for(let i=3;i>=0;i--){
      const m=u-6+i*4,n=v+2-Math.round((i-1)**2*.75);
      const h=5+(i%3?2:0)-Math.round(push*i*.7);
      rim("F","H",m-2,n,m+1,n-1,m+4,n+h-2,m+4,n+h,m+1,n+h-2);
      line("W",1,m,n,m+2,n+h-2);
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return mole_iso;
},
function(){
const tanuki_iso = (() => {
  // タヌキ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#37232a", B: "#694039", S: "#8893b6", W: "#fffefd",
    P: "#ff8980", H: "#69402e", J: "#975930", O: "#bd7943", T: "#eda75c",
    I: "#ffdf9e", F: "#fff2ce", k: "#995750"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const wave=Math.sin(a),flick=pulse(t,5,9,10,16)+.7*pulse(t,36,39,40,45);
    const s=Math.round(3*wave),r=Math.round(flick*2);
    // 尾の先と四本の足
    tube("DHJJOO",19,22,5.2,11,18+s*.5,7.3,7,13+s,6.7);
    ball("KKDDDB",7,11+s,6.7,7.7,.48);
    line("S",1,4,7+s,6,6+s);
    function foot(x,y){
      tube("KDBBH",x-1,y-10,4.7,x,y,4.2);
      ball("KDDDB",x+2,y+2,5.3,3.3,.22);
      line("B",1,x+1,y+1,x+2,y+2);
    }
    foot(31,33);
    foot(49,43);
    ball("DHJJJOOT",26,26,19.8,16.75,.39);
    curve("T",2,14,17,20,11,27,14);
    line("O",2,11,24,15,21,13,25,17,23);
    foot(15,40);
    foot(31,51);
    tube("DHJJJO",12,30,5.7,15,36,5.7);
    tube("DHJJJO",29,37,5.4,31,44,5.2);
    poly("I",32,39,46,39,44,47,40,49,39,50,37,48,35,49);
    // 丸耳と顔の黒い隈取り
    function ear(x,y){
      oval("D",x,y,7.65,8.35);
      ball("DHJOOT",x,y-1,7.5,7.8);
      oval("B",x+1,y,5.2,5.6);
      oval("k",x+2,y,3.6,4.4);
    }
    ear(49+r,13+Math.round(flick));
    oval("D",42,30,18.9,15.9,.09);
    ball("DHJJOOOT",42,28,19.1,16.7,.09);
    poly("H",26,27,21,33,25,33,23,36,31,37);
    poly("I",28,30,40,29,55,25,61,28,61,35,55,41,47,44,38,42,30,37,26,34);
    poly("F",32,33,45,35,58,29,58,36,52,40,44,42,37,38);
    poly("D",28,27,32,25,31,23,39,23,45,28,49,29,51,23,55,20,59,22,61,30,57,34,51,33,46,33,42,37,34,35,29,32);
    oval("P",35,35,2.5,1.1);
    eye(40,30,3.25);
    eye(56,26,2.4);
    line("B",1,38,33,41,33);
    ball("TIFWW",51,36,7.7,4.9,.07);
    curve("H",1,48,38,52,40,54,37);
    ball("KDDDB",54,34,4.7,3.3,-.2);
    line("S",1,52,33,54,32);
    ear(28-r,17+Math.round(1.5*flick));
    poly("O",28,24,32,19,33,22,38,19,36,24);
    line("T",1,37,17,42,14,46,15);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    draw(t, 2*Math.PI*t/60);
    
    ctx.clearRect(0, 0, size, size);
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
return tanuki_iso;
},
function(){
const duck_iso = (() => {
  // アヒル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#726485", S: "#9289a0", A: "#bdbbd0", C: "#e1e6f2",
    W: "#fffefd", M: "#7e1933", H: "#733828", J: "#aa5128", O: "#f27d21",
    G: "#ffbe2f", p: "#ff90b5"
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
    const quack=pulse(t,7,11,13,19)+pulse(t,19,22,23,30);
    const x=40+Math.round(2*quack),y=19+Math.round(quack);
    function web(u,v){
      line("J",5,u,v-9,u,v);
      line("O",2,u-1,v-8,u-1,v);
      rim("O","H",u-4,v+2,u,v-2,u+7,v-2,u+12,v+1,u+10,v+2,u+11,v+5,u+8,v+5,u+6,v+8,u+2,v+6);
      line("G",2,u,v+1,u+5,v+5);
      line("G",1,u+1,v,u+9,v+2);
    }
    web(38,44);
    web(22,52);
    // 尾の立った丸い胴と翼
    poly("A",1,15,12,21,23,21,17,38,7,32,3,25);
    poly("W",1,15,12,20,18,20,15,28,6,25);
    ball("BSACCCWW",26,31,22.45,16.5,.29);
    tube("BAACCWW",35,35,12,x-3,y+4,9);
    curve("C",3,28,44,38,48,43,41);
    poly("S",5,23,25,26,33,34,29,40,24,42,16,39,9,33);
    ball("SACCCWW",19,30,13.6,9.4,.39);
    poly("W",6,22,14,24,19,23,24,27,19,31,12,29);
    curve("A",1,7,27,15,34,24,34);
    curve("A",1,11,33,21,40,27,37);
    curve("W",2,16,32,20,35,26,33);
    // 顔と開く下のくちばし
    ball("SAACCWW",x,y,13.8,13.2,.06);
    oval("p",x-6,y+6,3.15,1.4);
    eye(x,y+2,3.15);
    eye(x+10,y-2,1.95);
    const gap=Math.round(quack*5);
    if(gap>0){ 
      poly("M",x+5,y+7,x+18,y+9,x+14,y+12+gap,x+6,y+11);
      line("p",2,x+8,y+10,x+13,y+10+gap*.6);
    }
    rim("O","H",x+4,y+7,x+11,y+8+gap*.84,x+17-gap*.5,y+10+gap,x+14-gap*.5,y+13+gap,x+10-gap*.5,y+13+gap,x+5,y+10);
    rim("O","H",x+3,y+6,x+8,y+1,x+12,y+1,x+16,y+5,x+20,y+7,x+19,y+10,x+16,y+11,x+11,y+10);
    poly("G",x+5,y+5,x+10,y+2,x+13,y+4,x+18,y+7,x+16,y+8,x+11,y+8);
    line("J",1,x+10,y+4,x+11,y+4);
    line("W",1,x+7,y+5,x+8,y+4);
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return duck_iso;
},
function(){
const swan_iso = (() => {
  // ハクチョウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#736884", A: "#a6bed9", C: "#dae7f8",
    W: "#fffefd", H: "#733828", O: "#ed6926", T: "#ffab44"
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
    const bow=pulse(t,9,28,33,52),ruffle=pulse(t,24,33,36,49);
    const x=44-Math.round(4*bow),y=11+Math.round(bow),lift=Math.round(4*ruffle);
    // 遠い翼と尾
    rim("C","B",13,31,12,18,21,23,31,23,38,27,44,37,38,41);
    poly("W",14,20,22,24,30,24,37,28,39,33,25,32);
    poly("A",2,23,14,30,30,37,24,53,13,46,6,38);
    poly("C",3,24,22,32,16,40,7,35);
    ball("BAACCCWW",28,43,22.9,13.8,.3);
    // Ｓ字の首の付け根、くびれ、頭頂
    tube("BAACCWW",41,46,9.8,38,39,7.4,38,35,6.3,42,30,5.9,x+6,24,5.8,x+6,21,5.6,x+3,17,6.1,x-2,y+1,7);
    curve("W",3,39,44,29,31,x+16,27,x+1,16);
    curve("A",1,44,42,38,33,x+10,30,x+11,24);
    ball("BACCCWW",x-1,y,10.5,8.7,.17);
    poly("C",x-6,y+6,x+3,y,x+8,y+6,x+7,y+12,x,y+8);
    poly("W",x-6,y+4,x+4,y+3,x+6,y+6,x+4,y+8,x,y+6);
    eye(x+1,y+1,2.35);
    poly("K",x+2,y+1,x+8,y-2,x+11,y,x+12,y+5,x+8,y+8,x+4,y+5);
    rim("O","K",x+7,y+5,x+11,y+1,x+17,y+9,x+18,y+13,x+15,y+14,x+10,y+10);
    line("T",2,x+10,y+4,x+15,y+10);
    line("H",1,x+9,y+8,x+15,y+12);
    // 前の翼は付け根を動かさず風切羽を上げる
    rim("A","B",3,23-lift,16,31-lift,13,20-lift,21,26-lift,31,29,36,36,36,43,31,48,24,49,14,45,6,36);
    poly("C",5,25-lift,19,33-lift,14,22-lift,24,28-lift,31,30,35,36,34,43,27,47,20,46,10,39);
    poly("W",15,23-lift,22,27-lift,30,30,34,35,33,40,27,43,20,41,9,32-lift,22,36-lift);
    curve("A",1,6,31-lift,14,39,21,40);
    curve("A",1,17,30-lift,21,35,27,36);
    curve("C",2,20,28-lift,29,30,31,36);
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    draw(t, 2*Math.PI*t/72);
    
    ctx.clearRect(0, 0, size, size);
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
return swan_iso;
},
function(){
const pigeon_iso = (() => {
  // ハト　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#2b2537", B: "#484866", S: "#7882a4", A: "#acbad2",
    C: "#dae7f7", W: "#fffefd", M: "#7e1933", R: "#f43c49", H: "#733828",
    G: "#ffbf2f", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", g: "#7241b1",
    i: "#cbb7ff"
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
    const step=pulse(t,3,7,9,17)+pulse(t,21,25,27,35);
    const puff=Math.sin(a);
    const x=41+Math.round(3*step),y=15+Math.round(2*step);
    function toes(u,v){
      line("M",4,u,v-9,u,v);
      line("R",2,u-1,v-7,u-1,v);
      for(const [i,j] of [[7,1],[6,4],[2,6],[-4,1]]){
        line("M",3,u,v,u+i,v+j);
        line("R",1,u,v-1,u+i,v+j-1);
      }
    }
    toes(42,49);toes(27,54);
    rim("B","D",1,20,6,15,28,24,25,34,14,34,3,26);
    poly("S",4,20,7,18,18,23,14,28);
    line("D",3,4,24 ,13,31,19,32,8,26);
    ball("DBSSAA",32,34,19+1.2*puff,15.7-.7*puff,.31);
    curve("A",2,30,45,41+puff,50,48+puff,41);
    // 首を包む青緑と紫の羽
    tube("DBQZZ",39,31,11,x,y+3,11.8);
    curve("g",4,30,27,32,40,45,36);
    curve("Z",2,30,23,34,35,46,31);
    line("X",2,34,28,38,31,42,31);
    line("i",1,36,35,40,36,43,35);
    line("B",1,42,38,48,35);
    // 尾に向かって細くなる翼と二本線
    rim("S","D",6,23,12,19,22,17,29,21,34,28,33,36,28,40,20,39,11,34,7,29);
    ball("BSSAACC",23,27,10.6,9.5,.25);
    poly("B",6,24,13,26,21,35,26,39,18,37,11,33);
    curve("D",3,14,20,18,34,29,38);
    curve("D",2,9,22,12,32,21,37);
    curve("A",1,14,22,18,20,22,20);
    curve("C",2,20,22,26,21,29,26);
    line("S",1,9,28,14,33,18,34);
    ball("DBBSSSA",x,y,12.5,12.35,.08);
    curve("A",2,x-8,y-5,x-4,y-10,x+2,y-9);
    oval("G",x+1,y+2,4.4,4.8);
    eye(x+1,y+2,3.3);
    line("H",1,x,y+5,x+3,y+5);
    rim("B","K",x+7,y+3,x+11,y+1,x+15,y+4,x+18,y+9,x+11,y+9,x+6,y+7);
    line("D",2,x+7,y+7,x+17,y+9);
    oval("A",x+9,y+4,3.4,2.6,-.4);
    line("W",2,x+7,y+4,x+9,y+2);
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    draw(t, 2*Math.PI*t/42);
    
    ctx.clearRect(0, 0, size, size);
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
return pigeon_iso;
},
function(){
const sparrow_iso = (() => {
  // スズメ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#683425", J: "#a45127",
    O: "#ca6b2c", T: "#ffad62", I: "#ffd69c", F: "#fff3d8"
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
    const hop=pulse(t,5,9,10,14)+.69*pulse(t,16,19,20,23);
    const y=-Math.round(4*hop),perk=pulse(t,15,24,28,38);
    const rise=y+Math.round(pulse(t,13,14,15,17));
    for(const [u,v] of [[44,50],[30,54]]){
      const f=v+y+Math.round(1.4*hop);
      line("H",3,u-1,f-6,u,f);
      for(const [dx,dy] of [[7,1],[4,4],[-3,-1]]){
        line("H",3,u,f,u+dx,f+dy);
        line("O",1,u,f-1,u+dx,f+dy-1);
      }
    }
    function tail(...p){
      const q=turn(19,32,.33*perk,...p);
      return q.map((v,i)=>i%2?v+y:v);
    }
    rim("H","K",...tail(3,18,24,26,22,37,5,31,1,27,6,27,2,21));
    poly("D",...tail(2,19,19,25,16,29,6,26));
    line("T",1,...tail(4,21,14,25));
    line("O",1,...tail(6,29,15,32));
    const v=34+rise;
    // 茶色の羽とふかふかの胸
    ball("HJOTI",32,v-3,21.4,16.7,.31);
    ball("HOIIFFW",37,v+1,17.4,16.2,.12);
    rim("H","H",12,v-10,22,v-16,34,v-8,30,v+4,22,v+10,14,v+7,10,v);
    poly("J",11,v-7,21,v-14,32,v-7,28,v+3,23,v+6,15,v+4,11,v);
    curve("D",3,13,v-2,18,v+5,25,v+5);
    curve("T",2,15,v-6,19,v,27,v);
    curve("F",2,18,v-9,22,v-4,30,v-4);
    line("O",1,13,v+2,16,v+5,20,v+6);
    const h=19+rise;
    ball("HJJOOT",39,h,17.3,15.5,.04);
    poly("D",23,h+2,34,h,47,h-4,52,h-5,56,h-2,53,h+9,49,h+16,44,h+18,39,h+15,36,h+8);
    poly("K",38,h+10,47,h+5,53,h+8,48,h+17,44,h+18);
    ball("TIFFW",33,h+9,10.5,6.9,.19);
    poly("F",26,h+4,36,h+3,46,h+6,40,h+12,30,h+11);
    oval("D",33,h+9,3.5,3.75);
    eye(44,h+1,3.5);
    oval("K",54,h-2,1.65,2.25);
    dot("W",54,h-3);
    rim("D","K",48,h+5,54,h,58,h+3,61,h+8,56,h+10,51,h+9);
    line("K",1,50,h+7,56,h+8,60,h+8);
    line("H",1,52,h+4,56,h+4) ;
    curve("T",2,28,h-7,33,h-13,39,h-12);
    line("I",1,32,h-10,35,h-11);
    line("I",1,22,v+10,25,v+11,28,v+11);
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return sparrow_iso;
},
function(){
const crow_iso = (() => {
  // カラス　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171423", D: "#2b253e", B: "#423d62", S: "#6b6a9b", A: "#adafda",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980"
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
    const caw=pulse(t,5,9,13,18)+.72*pulse(t,17,22,24,29);
    const y=16-Math.round(1.5*caw);
    const gap=Math.round(6*caw);
    for(const [u,v] of [[42,49],[28,54]]){
      line("D",4,u,v-11,u-1,v-4,u,v);
      line("B",1,u-1,v-6,u-1,v);
      for(const [dx,dy] of [[8,1],[5,5],[1,6],[-5,1]]){
        line("D",3,u,v,u+dx,v+dy);
        line("B",1,u,v-1,u+dx,v+dy-1);
      }
    }
    // 尾羽は長く、手前の翼の下へ
    poly("D",0,12,6,10,27,21,23,34,4,26,0,21,4,21,0,17);
    poly("B",1,13,5,12,25,22,21,26,11,21);
    line("K",1,3,16,18,25);
    line("B",1,3,22,13,26);
    ball("KDDBBB",33,34,17.6,15.4,.36);
    curve("D",2,32,44,42,46,48,37);
    tube("KDDDBB",39,32,11,41,19,12);
    rim("D","K",6,22,17,18,27,20,35,29,31,37,24,40,14,36,8,30);
    poly("B",9,23,18,19,25,21,32,27,27,30,18,30,13,27);
    curve("S",2,15,22,22,19,27,24);
    curve("K",1,11,29,24,37,32,31);
    line("B",2,15,33,23,36,27,35);
    line("D",1,9,25,19,29);
    ball("KDDBBBS",40,y,13.75,13.4,.04);
    poly("D",31,y+6,40,y+4,45,y+8,43,y+16,40,y+13,38,y+16,32,y+9);
    curve("S",2,30,y-6,35,y-12,42,y-10);
    line("A",1,34,y-9,37,y-10);
    if(t===34||t===35){
      curve("K",2,35,y+3,39,y+6,43,y+2);
    } else {
      oval("B",39,y+3,4.9,4.4);
      eye(40,y+2,3.4);
      line("S",1,38,y+6,41,y+6);
    }
    // 口の奥から下くちばし、最後に上くちばし
    if(gap){
      poly("M",44,y+8,58,y+11,56,y+12+gap,48,y+12+gap*.7,44,y+11);
      if(caw>.55){
        line("R",2,47,y+11,55,y+14);
        if(caw>.85) line("P",1,50,y+12,53,y+13);
      }
    }
    rim("D","K",43,y+8,50,y+10+gap,60-gap*.5,y+12+gap,53-gap*.5,y+15+gap,47,y+13+gap*.5);
    rim("D","K",44,y+7,49,y+1,54,y+2,60,y+7,62,y+13,56,y+12,48,y+10);
    poly("B",46,y+6,50,y+2,54,y+3,59,y+7,54,y+6,50,y+7);
    line("S",1,51,y+3,55,y+4);
    line("K",1,48,y+7,51,y+6);
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    draw(t, 2*Math.PI*t/54);
    
    ctx.clearRect(0, 0, size, size);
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
return crow_iso;
}
]);
