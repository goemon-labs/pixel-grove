window.pixelBatch("1481-iso",[
function(){
const turnip_iso = (() => {
  // かぶ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#a49484", A: "#cbc5a6", C: "#eceaCE", W: "#fffef3",
    Y: "#def36c", V: "#12482e", N: "#18733a", U: "#39ad32", L: "#97d638",
    z: "#f3ffb1"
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
  function draw(t,a) {
    const tip=Math.round(3*Math.sin(a+1));
    tube("SACW",30,48,6,34,56,3.6,43+tip,61,2.25,48+tip,60,1.5);
    ball("SACCCW",31,39,24.3,17.65,-.09);
    oval("W",29,36,20.55,13.4,-.11);
    oval("z",30,29,12.7,5.7,-.05);
    oval("A",31,27,7.25,3.6,-.05);
    arc("C",2,30,39,18,10.75,.22,2.33);
    line("C",1,15,36,20,36);
    line("C",1,20,42,26,43);
    line("A",1,44,45,47,43);
    // 白い肩から三本の葉柄が立ち上がる
    for(const [d,off] of [[1,-.92],[-1,.92],[0,0]]){
      const angle=(d?.124:.10)*Math.sin(a+off);
      const p=(...q)=>turn(31,28,angle,...q);
      if(d){
        const points=(...q)=>p(...q.map((x,i)=>i%2?x:31+d*x));
        poly("V",...points(1,28,5,12,11,6,21,5,26,8,24,14,27,17,21,20,15,19,5,29));
        poly("N",...points(4,25,7,12,14,7,22,7,25,11,20,14,24,17,16,17));
        poly("U",...points(6,21,10,9,18,7,21,10,15,14,20,16,13,17));
        poly("L",...points(8,19,10,13,15,10,15,13,12,17));
        line("L",3,...points(2,26,10,17,20,11));
        line("Y",1,...points(3,26,11,16,16,14));
      }else{
        line("V",7,...p(31,28,31,12));
        poly("N",...p(28,21,24,17,22,12,24,7,23,4,28,1,35,1,39,5,39,12,35,18,34,23));
        poly("U",...p(29,18,25,13,26,7,31,3,37,5,35,13,32,18));
        poly("L",...p(26,12,28,5,34,5,36,8,33,10,33,15,31,18));
        line("L",3,...p(31,27,31,12));
        line("Y",1,...p(30,25,30,11,28,8));
        line("Y",2,...p(28,7,31,6,33,7));
      }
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
return turnip_iso;
},
function(){
const chinesecabbage_iso = (() => {
  // 白菜　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#a49484", A: "#cbc5a6", C: "#eceaCE", W: "#fffef3",
    Y: "#def36c", F: "#fff9dd", V: "#12482e", N: "#18733a", U: "#39ad32",
    L: "#97d638", z: "#f3ffb1"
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
    // 奥の葉はひだを重ね、黄緑の芯を包む
    ball("VNULY",31,26,21.8,23.4,-.22);
    for(const [x,y,r] of [[19,15,9],[29,10,9.55],[39,12,10],[46,17,7.6],[15,23,7]]){
      ball("NNUULY",x,y,r,r*.9,.1);
    }
    poly("Y",17,18,23,13,29,16,30,10,40,16,38,21,45,17,39,32,25,38);
    line("z",3,29,35,27,23,20,16);
    line("L",2,27,27,31,22,31,16);
    line("z",3,29,17,37,21,42,16);
    line("L",1,33,25,37,22,40,20);
    ball("SACW",32,44,18.4,17.5);
    for(const side of [-1,1]){
      const d=side===-1?.0525*(1-Math.cos(a)):.057*(1-Math.cos(a-.8));
      const p=(...q)=>turn(32,52,side*d,...q.map((v,i)=>i%2?v:32+v*side));
      poly("N",...p(3,54,6,32,13,22,14,14,19,14,24,20,24,26,26,32,21,44,13,54));
      for(const [x,y,r] of [[17,19,5],[21,24,4.7],[19,30,6],[15,35,7]]){
        ball(side===1?"VNUL":"NULY",...p(x,y),r,r+1.2);
      }
      poly("L",...p(5,49,9,34,16,28,18,21,20,27,18,34,22,32,16,43));
      poly(side===1?"A":"C",...p(4,54,8,38,11,34,13,45,18,39,14,52,8,58));
      curve(side===1?"C":"W",3,...p(10,52,17,41,16,28));
      line("C",2,...p(16,39,22,31));
    }
    // 手前の外葉、白い太い葉脈
    ball("SACWF",32,51,13.8,10.7,-.08);
    poly("A",19,49,21,29,30,24,40,28,44,35,44,49,40,57,27,59);
    poly("F",20,48,22,34,35,28,41,31,41,50,36,58,23,55);
    for(const [x,y,r] of [[25,28,5.25],[33,24,6.85],[40,25,5.5],[27,32,5.6],[35,31,6.8]]){
      ball("ULLYYz",x,y,r,r-.55);
    }
    poly("C",21,48,24,37,31,42,36,34,41,33,40,50,35,55,25,54);
    curve("W",6,29,53,31,41,31,31);
    curve("F",3,31,42,35,33,42,29);
    line("W",2,30,39,25,36,23,31);
    line("z",2,31,34,30,28,27,26);
    line("Y",1,33,30,36,27,37,23);
    curve("W",2,25,51,23,44,24,40);
    curve("F",2,35,48,35,41,39,36);
    line("F",2,22,50,24,54,32,56);
    arc("A",1,32,52,12,7.4,.24,2.3);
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
return chinesecabbage_iso;
},
function(){
const cauliflower_iso = (() => {
  // カリフラワー　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#a49484", A: "#cbc5a6", C: "#eceaCE", W: "#fffef3",
    J: "#c29554", T: "#e4b561", Y: "#def36c", I: "#ffd894", F: "#fff9dd",
    V: "#12482e", N: "#18733a", U: "#39ad32", L: "#97d638"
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
    disk("A","S",32,52,11.35,5.55,5);
    disk("W","C",31,51,10.35,5.7,5);
    line("W",2,26,53,26,58);
    ball("JTIF",32,27,26.55,22.55,.04);
    // 大きな花蕾の上に小さな粒を重ねる
    for(const [x,y,r] of [[22,15,10.35],[34,11,9.65],[45,17,9.5],[14,26,9.4],[27,23,11.35],[40,26,10.85],[51,28,7.75],[20,35,8.95],[32,37,11.6],[44,36,8.95]]){
      ball("JJTIFF",x,y,r,r*.92,.12);
      for(let i=0;i<6;i++){
        const b=i*1.047+.22,dx=r*.58*Math.cos(b),dy=r*.5*Math.sin(b);
        ball(i>2?"TIFFW":"JTIFW",x+dx,y+dy,r*.405,r*.38,.1);
      }
      ball("TIFFW",x-1,y-1,r*.54,r*.49);
      line("W",2,x-3,y-2,x,y-3);
    }
    for(const [x,y] of [[15,27],[22,15],[19,10],[33,9],[42,12],[44,18],[49,25],[38,23],[30,21],[24,23],[32,34],[39,32],[26,39]]){
      arc("I",1,x,y,3,2.6,.3,2.3,.1);
      oval("W",x-1,y-1,1.85,1.5);
    }
    for(const side of [1,-1]){
      const open=side===1?pulse(t,5,23,31,53):pulse(t,11,29,37,59);
      const p=(...q)=>turn(32,52,side*.13*open+(side>0?-.062:-.025),...q.map((v,i)=>i%2?v:32+v*side));
      poly("V",...p(-1,56,0,43,7,39,10,33,16,31,23,23,27,24,28,33,24,37,25,43,17,51,8,55));
      poly("N",...p(0,54,3,46,10,39,18,32,25,25,26,31,21,38,23,42,16,49));
      poly("U",...p(3,50,6,44,13,39,18,33,23,31,20,38,15,41,18,44,10,48));
      curve("L",2,...p(3,51,17,40,21,34));
      line("Y",1,...p(10,45,14,41,16,36));
      line("L",2,...p(12,44,19,42));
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
return cauliflower_iso;
},
function(){
const bittermelon_iso = (() => {
  // ゴーヤ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#bfec65", V: "#0d4826", N: "#0b7838", U: "#2fa442",
    L: "#72d43c", z: "#cfffb6"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    const bend=Math.round(2*Math.sin(a)),lift=Math.round(Math.cos(a));
    tube("VNUL",46,17,3.65,54,12,2.7,59+bend,8+lift,2.1,59+bend,3+lift,1.8);
    line("L",1,52,12,57+bend,7+lift,59+bend,3+lift);
    // 湾曲した果肉。左下は細く、へた側は丸くする
    tube("VVNUL",4,56,1.55,16,44,9.6,25,30,13.45,36,22,14.6,44,18,10.9);
    const atRow=(s,v)=>{
      const w=Math.sin(Math.PI*s),q=Math.sin(s*Math.PI*.87);
      const x=5+42*s-3*w+v*(1.4+8.5*q),y=55-39*s-6*w+v*(1.65+9.9*q);
      return [x,y];
    };
    // 長さに沿って、列が交互にずれるようにこぶを置く
    for(let j=0;j<6;j++){
      const v=(j-2.5)*.39;
      const full=[];
      for(let i=0;i<12;i++){
        const s=(i+.5*(j%2))/12;
        const [x,y]=atRow(s,v);
        full.push(x,y);
      }
      line(j>3?"V":"N",3,...full);
      for(let i=0;i<11;i++){
        const s=(i+.3+.55*(j%2))/11;
        const [x,y]=atRow(s,v);
        const r=(1.85+.97*Math.sin(s*2.75)+.55*Math.cos(2.41*i+j*5));
        const c=j<1?"VNUL":j<3?"VNULY":j<5?"VNNUL":"VVNU";
        ball(c,x,y,r,r*1.15,.08);
      }
    }
    for(let y=5;y<=58;y++)for(let x=2;x<=54;x++){
      const c=at(x,y),d=Math.abs(x-y+53-t*2.09);
      if(d<5&&c==="L")dot("Y",x,y);
      if(d<2.5&&c==="Y")dot("z",x,y);
    }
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
return bittermelon_iso;
},
function(){
const enoki_iso = (() => {
  // えのき　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", H: "#773a21", J: "#9c5525", O: "#c47e3b",
    T: "#e9a656", I: "#ffda92", F: "#fff6da", y: "#b48a5d"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    // 奥から六つの束をずらして重ねる
    const bunches=[
     [[13,13,5.6],[20,9,5.25],[23,19,5.6]],
     [[43,9,5.55],[50,15,5.25],[40,17,5]],
     [[30,5,5.8],[33,14,5.6],[30,23,5.5]],
     [[10,25,5.65],[18,22,5.35],[20,31,5.5]],
     [[51,25,5.5],[44,21,4.85],[43,32,5.45]],
     [[27,27,5.4],[36,26,5.5],[32,35,5.75]]
    ];
    for(let i=0;i<6;i++){
      const bend=Math.sin(a-i*.52);
      for(const [x,Y,R] of bunches[i]){
        const y=Y-Math.floor(Y*.13),r=R*.84;
        const u=x+Math.round(Math.max(0,48-y)*bend*.066);
        const f=31+(x-31)*.36,h=53+Math.round((x-30)*.08);
        const stem=[f,h,(u+f)/2,38,u,y];
        curve("y",5,...stem);
        curve("I",4,...stem);
        curve("W",2,...stem.map((v,j)=>j%2?v:v-.65));
        oval("y",u,y+1,r+.45,r*.78,-.21);
        ball("yIFW",u,y,r,r*.75,-.21);
        arc("I",1,u,y,r-.45,r*.65,.22,2.84,-.21);
        line("W",2,u-2,y-1,u+1,y-2);
      }
    }
    // 重なった繊維が石突きへ集まる
    disk("T","H",32,54,13.75,5.85,4);
    disk("I","J",32,50,13.05,5.7,6);
    disk("F","T",30,49,10.85,5.5,5);
    for(let j=0;j<7;j++){
      const x=21+3.4*j,h=45+Math.round(Math.sin(j*3.22+1)*2+j*.18);
      tube(j>4?"OIT":"TIF",x,h,1.85,x+1,51,2.5);
    }
    oval("T",32,54,11.75,4.9,-.14);
    oval("I",30,53,10.15,4.32,-.13);
    line("F",2,24,50,25,53,29,55);
    arc("O",2,32,55,12.5,5.25,.38,2.57,-.13);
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
return enoki_iso;
},
function(){
const raspberry_iso = (() => {
  // ラズベリー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#8a1035", E: "#bc0b3c", R: "#f2184b",
    P: "#ff6789", j: "#690f30", I: "#ffb5b6"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    const spring=pulse(t,5,11,12,20)-.5*pulse(t,20,25,26,32);
    const s=1-.065*spring;
    const h=y=>55+Math.round((y-55)*s);
    function bead(x,y,r,shadow=false){
      oval("M",x,y,r+.5,r*.97+.45,.06);
      ball(shadow?"jMERP":"MERP",x,y-.45,r,r*.947,.06);
      oval(shadow?"R":"P",x-r*.2,y-r*.32,r*.56,r*.4,-.11);
      oval("I",x-r*.32,y-r*.44,r*.23,r*.15,-.2);
      if(!shadow)dot("W",x-1,y-4);
    }
    // 奥の粒から円すい状に重ねる
    ball("jMMER",32,h(30),26.45,25.5*s);
    for(const [x,y,r] of [[17,14,8.35],[29,11,8.1],[41,11,8.25],[51,17,7.9],[53,27,7.25],[11,24,7.85]]){
      bead(x,h(y),r*s,x>46);
    }
    oval("M",32,h(20),14.85,6.45,-.15);
    oval("j",31,h(21),12.65,6.45,-.15);
    for(const [x,y,r] of [[13,32,7.7],[49,36,8.45],[20,43,8.2],[43,46,8.2],[26,51,7],[37,52,7.6],[30,44,8.35],[42,34,8.1],[21,34,7.25],[32,35,7.55],[46,21,7.5],[16,23,6.9],[25,27,6.95],[36,26,6.85]]){
      bead(x,h(y),r*s,x>38||y>44);
    }
    // 下の一粒だけが遅れて弾む
    const v=55+Math.round(1.3*pulse(t,9,13,14,19));
    bead(31,v,6.95);
    const glow=54-t*1.49;
    for(let y=Math.round(glow)-3;y<=glow+3;y++)for(let x=2;x<62;x++){
      if(y>0&&at(x,y)==="P")dot("I",x,y);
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
return raspberry_iso;
},
function(){
const dragonfruit_iso = (() => {
  // ドラゴンフルーツ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", M: "#87133a", E: "#ce214d", N: "#18733a", U: "#39ad32",
    L: "#91df38", m: "#a90d42", r: "#f82364", p: "#ff6994", u: "#ffbbc9"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    ball("MMmrrp",32,37,24.65,24.98,-.1);
    oval("r",31,34,21.15,20.95,.18);
    oval("p",22,27,10.85,10.1,-.38);
    line("u",3,14,28,17,23,21,21);
    line("p",2,14,39,19,46);
    arc("E",3,32,35,20.8,23,.36,1.47);
    // 皮の先を下から順に反らせる
    function scale(x,y,i,side,r){
      const flick=.17*pulse(t-6*i,3,12,15,26)*side;
      const p=(...a)=>turn(x,y,flick,...a.map((n,j)=>Math.round((j%2?y:x)+n*r*(j%2?1:side))));
      poly("M",...p(-9,-7,-7,-13,0,-10,9,-13,14,-20,13,-9,9,-3,2,1,-3,0));
      poly(i===0?"m":"r",...p(-8,-8,-6,-11,2,-9,10,-12,8,-6,4,-2,0,-2));
      line("p",2,...p(-6,-10,0,-8,5,-9));
      poly("N",...p(0,-9,8,-14,14,-21,14,-14,11,-8,7,-6));
      poly("U",...p(2,-9,9,-13,13,-18,12,-13,8,-8));
      line("L",2,...p(4,-9,9,-12,12,-16));
    }
    scale(40,56,0,1,1.17);
    scale(24,56,0,-1,.7);
    scale(16,43,1,-1,.935);
    scale(43,35,2,1,1.01);
    scale(32,41,3,-1,.87);
    line("u",2,26,36,30,38);
    // 長く伸びた冠の三片
    const s=.17*pulse(t-24,3,12,15,26),p=(...q)=>turn(32,24,s,...q);
    poly("N",...p(24,19,23,12,28,2,32,0,38,8,36,17));
    poly("U",...p(26,13,31,3,33,10,31,17));
    line("L",2,...p(29,9,31,4));
    poly("m",...p(14,6,27,10,33,15,45,6,46,17,40,24,31,28,21,22));
    poly("r",...p(16,8,29,16,34,17,44,12,42,19,33,24,27,22));
    poly("N",...p(13,5,21,7,29,16,23,14,20,11));
    poly("U",...p(34,16,41,10,46,5,45,13,40,18));
    line("L",1,...p(37,15,44,9));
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
return dragonfruit_iso;
},
function(){
const pistachio_iso = (() => {
  // ピスタチオ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", H: "#724130", J: "#9d5c39", T: "#c68c5e",
    Y: "#f1fb80", I: "#efbd7c", F: "#ffe3a6", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#91df38"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const k=Math.round(6*pulse(t,6,22,32,52)),p=(...q)=>turn(9,47,-.028*k,...q);
    // 下側の殻の厚み
    oval("H",32,35,28.5,18.05,-.55);
    oval("J",32,34,28.5,17.45,-.55);
    oval("T",31,32,27.6,17.45,-.55);
    oval("H",31,30,26,16,-.55);
    oval("J",31,30,24.55,15,-.55);
    ball("VNUUL",32,32,21.55,11.95,-.61);
    oval("L",32,29,16.35,7.25,-.64);
    curve("Y",3,21,34,30,25,40,21);
    line("U",1,33,35,42,29,49,22);
    // 手前の割れ口から黄緑の実をのぞかせる
    poly("T",6,46,13,49,23,48,35,42,46,33,53,24,53,17,58,17,59,27,53,36,40,46,23,55,11,54);
    poly("I",9,48,17,49,30,45,43,36,52,27,55,20,57,26,52,34,39,45,22,53,15,53);
    curve("F",4,12,49,29,54,55,27,54,20);
    curve("W",2,28,46,38,40,47,32);
    // 蝶番から上殻を持ち上げる
    poly("H",...p(6,48,3,36,10,20,24,11,37,7,49,8,55,13,55,18,44,19,25,30,15,41,11,49));
    poly("T",...p(5,44,4,34,10,22,25,12,39,8,51,11,54,16,39,19,22,31,9,47));
    poly("I",...p(6,42,5,33,12,21,29,11,42,10,50,13,40,16,24,25,13,38));
    poly("F",...p(7,40,8,29,15,20,27,14,39,12,30,17,17,28,9,42));
    line("W",2,...p(9,32,14,24,24,17,30,15));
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
return pistachio_iso;
},
function(){
const soysauce_iso = (() => {
  // しょうゆ差し　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df", C: "#daefff",
    W: "#fffef9", M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    j: "#381923", H: "#581d1a", J: "#792411", O: "#ad401c"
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
    const pour=pulse(t,6,22,34,53),theta=Math.round(pour*6)*.04;
    const p=(...q)=>turn(26,50,theta,...q);
    disk("A","B",26,49,23.9,9.55,3,theta);
    oval("C",26,49,21.5,9.34,theta);
    poly("S",...p(14,15,38,15,50,48,48,51,4,51,2,48));
    poly("A",...p(15,16,36,16,47,48,42,53,10,53,4,47));
    poly("C",...p(15,17,23,17,18,49,8,48));
    // 傾く器の内側で水平を保つ液面
    for(let y=18;y<=60;y++)for(let x=2;x<=54;x++){
      const [u,v]=turn(26,50,-theta,x,y);
      const r=10.1+Math.min(31,v-17)*.32,w=(u-26)/19.65;
      if(Math.abs(u-26)>r||Math.abs(w)>1||v>48+8.65*Math.sqrt(1-w*w))continue;
      const d=y-30+Math.round(pour*(2.4+1.25*Math.sin(t*.5+x*.36)));
      const h=5.9*Math.sqrt(Math.max(0,1-((u-26)/13.6)**2));
      if(d< -h)continue;
      const c=w>.25||v>54?"j":w<-.65?"J":"H";
      dot(d<=h?d>h-1.3?"O":"J":c,x,y);
    }
    line("W",2,...p(13,23,7,42));
    line("C",1,...p(15,25,11,39));
    line("A",1,...p(41,30,45,43));
    line("O",2,...p(35,46,37,49));
    arc("W",1,26,49,22.65,9.3,.91,2.45,theta);
    // 赤いふたと右下へ向けた注ぎ口
    const [x,y]=p(26,10);
    disk("E","M",x,y+2,14.8,6.6,6,theta);
    ball("MERP",x,y,15.85,9.4,theta);
    arc("P",2,x,y,13,6.54,3.25,5.09,theta);
    line("W",2,...p(16,8,20,5));
    poly("M",...p(30,7,38,7,51,13,50,17,39,19,30,15));
    poly("R",...p(29,6,38,7,50,13,41,15,31,13));
    line("P",1,...p(37,8,46,12));
    oval("H",...p(48,15),3.45,1.9,-.24+theta);
    if(pour>.8){
      const h=Math.round(3*pulse(t,21,29,32,37));
      if(h){
        const [u,v]=p(49,16);
        line("j",2,u,v,u,v+h+2);
        oval("j",u,v+h+2,h>1?2.45:1.45);
        dot("O",u-1,v+h+1);
      }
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
return soysauce_iso;
},
function(){
const mayonnaise_iso = (() => {
  // マヨネーズ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", H: "#875036", T: "#cf9455", I: "#ffdb8c", F: "#fff2bd"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const squeeze=pulse(t,6,16,19,29)+.52*pulse(t,30,36,38,45);
    const off=Math.round(squeeze);
    // 柔らかくへこむ胴の両側と、つやのある白い帯
    for(let y=9;y<=62;y++){
      const pinch=Math.exp(-(((y-33)/8.3)**2));
      let r=10+7.25*Math.sin(Math.PI*Math.min(1,(y-9)/32));
      if(y>25)r=17.25-2.95*Math.sin((y-25)*.157);
      if(y>35)r=14.25+6.75*Math.sin(Math.PI*(y-35)/31);
      if(y>51)r=21*Math.sqrt(1-((y-51)/11.3)**2);
      r*=1+squeeze*(.07-.36*pinch);
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,z=Math.sqrt(1-u*u);
        const d=.51*z-u*.24+Math.max(-.45,(52-y)*.041)-pinch*squeeze*.18;
        let c=d<.02?"H":d<.24?"T":d<.48?"I":"F";
        if(u<-.88)c=y>55?"H":"T";
        else if(u<-.72)c=y>55?"T":"I";
        if(u>.56&&y<51)c=u>.84?"T":"I";
        if(u>-.68&&u<-.42&&y<54)c=y>31&&y<37?"F":"W";
        if(y<14)c=u>.1?"T":"I";
        dot(c,32+i,y);
      }
    }
    arc("I",1,32,53,16,5,.69,2.16);
    arc("T",1,32,53,18,6.5,.34,1.52);
    line("W",2,24,53,28,55,32,55);
    if(squeeze>.35){
      const x=43-Math.round(4*squeeze);
      line("I",1,x+3,30,x,33,x+3,36);
    }
    // 小さな赤いキャップの縦溝
    const h=5-off;
    disk("R","M",32,h,10.3,4.65,9);
    disk("P","E",31,h,9.3,4.35,8);
    for(let i=-8;i<9;i+=3){
      const y=h+Math.round(4*Math.sqrt(1-(i/10)**2));
      rect(i<1?"R":"E",32+i,y,2,7);
      rect(i<1?"P":"M",32+i,y,1,6);
    }
    oval("P",32,h,10.2,4.5);
    oval("R",33,h,8.55,3.72);
    arc("W",1,32,h,9.05,4.16,3.21,4.47);
    line("W",1,25,h+4,25,h+8);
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
return mayonnaise_iso;
}
]);
