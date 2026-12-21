window.pixelBatch("1441-iso",[
function(){
const peeler_iso = (() => {
  // ピーラー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478"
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
    const angle=pulse(t,4,12,14,20)+.69*pulse(t,23,28,30,36);
    const h=6-Math.round(3*angle);
    // 両端の軸とＹ字のアーム
    for(const [x,y,u,v] of [[49,4,51,21],[10,21,13,37]]){
      tube("DBSACW",31,34,5.1,u,v,4.55,x,y,4.65);
      line("W",2,x-1,y,x,v-1);
      ball("DBSAC",x,y,5.35,5.1,-.17);
      oval("B",x+1,y,2.65,2.45);
    }
    tube("DBSA",31,32,4.9,34,44,4.6);
    line("S",3,10,21,49,4);
    // スリットのある刃
    const p=(x,y)=>[x,21-(x-10)*.435+y*h/6];
    for(const [color,z] of [["D",2],["A",0]]){
      poly(color,...p(14,-4+z),...p(16,-6+z),...p(42,-6+z),...p(45,-4+z),...p(45,5+z),...p(14,5+z));
    }
    line("C",2,...p(15,-4),...p(43,-4));
    line("W",1,...p(15,-5),...p(42,-5));
    line("S",3,...p(19,0),...p(40,0));
    line("K",angle>.55?1:2,...p(19,1),...p(40,1));
    line("C",2,...p(15,4),...p(44,4));
    if(t>5&&t<19){
      const x=17+Math.round((t-6)*1.96);
      line("W",2,...p(x,4),...p(x+3,4));
      dot("W",...p(x+1,2));
    }
    // 柄のくびれと穴
    tube("MMERP",33,38,7.45,35,44,5.45,38,53,8.3);
    oval("M",33,37,7.15,4.65,-.3);
    oval("P",32,36,6.15,3.7,-.3);
    oval("R",33,37,5,3,-.3);
    line("P",2,30,39,32,48);
    line("W",1,29,36,32,35);
    oval("M",38,53,4,3.7,-.32);
    oval("D",38,53,2.4,2.1,-.32);
    dot("S",37,54);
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
return peeler_iso;
},
function(){
const measuringcup_iso = (() => {
  // 計量カップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 7, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4", C: "#dbf3ff",
    W: "#fffffc", E: "#db243c", R: "#fa5561", n: "#bce9ff"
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
    const k=Math.round(5*pulse(t,6,23,30,48)),angle=k*.021;
    const p=(...q)=>turn(35,54,angle,...q);
    const loc=(x,y)=>p(x,y);
    // 大きな持ち手は奥に回す
    for(const [w,c] of [[10,"B"],[8,"A"],[5,"C"]]){
      curve(c,w,...p(22,22,2,16,3,43,21,44));
    }
    curve("W",1,...p(18,19,7,16,5,32));
    poly("B",...p(14,14,55,14,52,50,45,56,27,59,18,53));
    poly("A",...p(15,15,54,16,50,50,44,55,27,56,20,52));
    poly("n",...p(18,15,50,17,48,47,38,54,24,51));
    poly("C",...p(19,19,34,21,32,52,23,50));
    const [bx,by]=loc(35,50);
    disk("A","S",bx,by,17.15,6.95,3,angle);
    oval("C",bx,by,15.35,5.85,angle);
    oval("n",bx,by-1,13.6,4.8,angle);
    line("W",2,...p(21,23,23,47));
    line("C",2,...p(51,22,49,44));
    arc("W",1,bx,by,16.15,6.35,.3,2.4,angle);
    line("W",2,...p(24+k*2,51-k*.3,30+k*2,52-k*.3));
    for(let j=0;j<5;j++){
      const x=j%2?41:32,y=31+j*4.35;
      line("E",j%2?1:2,...p(x,y-(x-33)*.31,48,y-4.7));
      dot("R",...p(x,y-(x-33)*.31));
    }
    const [x,y]=loc(35,14);
    disk("W","S",x,y,22.6,10.9,3,angle);
    poly("S",...p(48,8,60,10,60,14,52,24,46,21));
    poly("C",...p(46,6,60,10,53,19,44,20));
    oval("A",x,y,19.6,8.9,angle);
    poly("A",...p(49,9,57,11,49,18));
    arc("S",2,x,y,19,8.4,3.3,5.4,angle);
    oval("n",x,y+2,16.55,6.25,angle);
    arc("C",2,x,y,20.65,10,.21,2.2,angle);
    arc("W",2,x,y,20.85,10.05,2.15,4.25,angle);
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
return measuringcup_iso;
},
function(){
const ovenmitt_iso = (() => {
  // 鍋つかみ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", J: "#9d482b", T: "#ef9c63", I: "#ffd397", F: "#fff0c7"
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
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const grip=pulse(t,5,14,19,28)+.56*pulse(t,29,33,36,42);
    const n=Math.round(grip*3),b=Math.round(grip*1.45);
    // 厚いキルティング生地
    tube("MMERRP",28,43,14.7,24,23+n,18.6-grip,24,21+n,18-grip);
    ball("MERPP",23,20+n,17.85-grip,16.4,-.18);
    tube("MERRR",28,44,13.6,25,25+n,16.25-grip);
    for(let y=2+n;y<=54;y++)for(let x=4;x<44;x++){
      const c=at(x,y);
      if(!c||c==="M")continue;
      const u=x+Math.round((42-y)*.1);
      if((u+y-n)%14===0||(u-y+n+56)%14===0)dot(c==="E"?"M":"E",x,y);
    }
    curve("P",3,11,33,6,16+n,18,8+n);
    line("I",2,12,17+n,18,11+n);
    line("P",2,12,36,13,42);
    // 親指と付け根の縫い目
    const x=52-Math.round(grip*7),y=24+b;
    tube("M",34,43,10.4,42,36,10.1,x,y,9.6);
    tube("MERP",34,42,9.6,42,36,9.3,x,y,8.6);
    curve("M",2,31,45,31,34,38,33);
    line("E",2,37,34,46,41);
    line("E",1,x-6,y+3,x+4,y+10);
    curve("P",2,x-6,y+1,x-2,y-7,x+3,y-5);
    // 吊り輪と生成りの帯
    arc("M",5,8,54,7.4,6.4,0,Math.PI*2,-.4);
    arc("R",2,8,53,7.4,6.4,1.13,4.9,-.4);
    block("T","J","J",36,37,9,26,10);
    block("I","T","F",36,36,9,26,9,"J");
    panel("I",19,54,25,7,-.5);
    panel("F",20,54,23,4,-.5);
    line("W",1,21,54,39,45);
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
return ovenmitt_iso;
},
function(){
const mixingbowl_iso = (() => {
  // ボウル　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
    const wave=Math.sin(a),dx=1.16*wave,s=.04*wave;
    disk("S","D",32,52,15.55,6.85,3);
    // 丸い外側。底を支点に、ふち全体が傾く
    for(let j=28;j>=0;j--){
      const h=j/28,r=15.45+14.45*Math.sqrt(1-h*h),x=32+dx*(1-h);
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,z=Math.sqrt(1-u*u);
        const y=22+j+r*z*.47+i*s;
        const c=u<-.9?"S":u<-.63?"A":u<.02?"C":u<.5?"A":u<.8?"S":"B";
        const d=Math.abs(13+7*wave+.6*(y-30)-x-i);
        const color=h>.935?(u<.2?"S":"B"):h>.78&&u>.32?"B":d<2?"W":d<5?"C":c;
        line(color,1,x+i,y-3,x+i,y+.42);
      }
    }
    // 丸めた縁と金属の内面
    const cx=32+dx;
    disk("W","D",cx,22,30.45,15.1,2,s);
    disk("W","A",cx,22,30.45,15.1,1,s);
    arc("C",2,cx,22,29.1,14.7,4.6,6.4,s);
    for(let i=-27;i<=27;i++)for(let j=-13;j<=13;j++){
      const d=(i/27.45)**2+(j/12.65)**2;
      if(d>1)continue;
      const b=Math.abs(3-10.5*wave-j*.43-i);
      let c=j< -7-.005*i*i||i< -21?"D":i< -14||i>19||j< -3?"B":j<3?"S":"A";
      if(j>5&&d<.91)c=i<7?"A":"C";
      if(c!=="D")c=b<2?"W":b<5?"C":b>8&&b<10?"S":c;
      dot(c,cx+i,22+j+s*i);
    }
    arc("W",1,cx,22,29,14,1.6,3.35,s);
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
return mixingbowl_iso;
},
function(){
const stovetop_iso = (() => {
  // ガスコンロ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", E: "#c21734", Y: "#ffec76", a: "#122545",
    c: "#178ada", n: "#9ceeff"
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
    const fire=pulse(t,4,12,39,49),rot=-1.65+2.3*fire;
    // 銀色の筐体と前面
    for(const [x,y] of [[7,35],[27,46],[52,34]])block("B","D","K",x,y,6,4,5);
    block("S","B","D",32,7,30,30,15);
    block("A","S","A",32,6,30,30,14,"B");
    block("C","A","S",32,4,30,30,4,"W");
    line("C",1,4,26,30,39);
    for(let j=0;j<2;j++)panel("B",7,29+j*3,14,1,.5);
    panel("D",54,32,6,4,-.5);
    panel(fire>.1?"Y":"E",55,32,4,2,-.5);
    for(let j=0;j<3;j++)oval("D",44+j,39+j,5.75,5.35,-.32);
    oval("B",47,41,5.15,4.9,-.32);
    oval("D",48,41,3.85,4.2,-.32);
    line("W",2,47,41,47+4*Math.cos(rot),41+4*Math.sin(rot));
    // バーナーと五徳の後ろの爪
    disk("S","B",32,18,19.7,9.55,2);
    disk("D","D",32,16,16.35,8.45,2);
    oval("S",32,16,13.5,6.4);
    disk("B","K",32,15,10.75,4.85,2);
    for(const d of [-1,1]){
      line("D",5,32+17*d,10,32+10*d,13);
      line("B",2,32+17*d,8,32+10*d,11);
    }
    if(fire>.1)for(let i=0;i<12;i++){
      const b=i*Math.PI/6,x=32+Math.round(Math.cos(b)*12.5),y=17+Math.round(Math.sin(b)*5.7);
      const h=Math.round((1.08+.24*Math.sin(i*2.6+t*Math.PI/3))*fire*8);
      poly("a",x-2,y,x-2,y-h*.43,x+1,y-h,x+2,y-1,x,y+1);
      poly("c",x-1,y,x-1,y-h*.5,x+1,y-h+1,x+1,y);
      line("n",1,x,y,x,y-h*.53);
    }
    arc("K",3,32,16,18.55,9.4,0,3.14);
    arc("B",1,32,15,18.55,9.4,0,3.14);
    for(const d of [-1,1]){
      line("D",5,32+17*d,26,32+10*d,20);
      line("B",2,32+17*d,24,32+10*d,18);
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
return stovetop_iso;
},
function(){
const ovencooker_iso = (() => {
  // オーブン　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    j: "#482333", H: "#733828", J: "#aa5128", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const warm=pulse(t,4,22,43,64),level=Math.floor(4*warm);
    for(const [x,y] of [[10,50],[27,57],[52,44]])block("S","D","B",x,y,5,5,3);
    block("C","B","S",42,3,20,40,30,"W");
    block("A","S","B",42,4,20,40,28);
    poly("C",42,3,62,13,22,33,2,23);
    line("W",2,7,23,41,6);
    panel("A",4,25,14,25,.5);
    panel("S",5,27,2,22,.5);
    // 調節つまみと温度表示
    panel("C",23,32,38,8);
    panel("D",34,27,16,6);
    panel("B",35,27,14,4);
    for(let i=0;i<5;i++)panel(warm*5>i?"G":"D",35+3*i,28-1.5*i,2,2);
    for(const [x,y] of [[28,33],[55,19]]){
      oval("D",x,y,4.15,4.3,-.21);
      ball("BSAW",x+1,y,3.75,3.85,-.2);
      line("B",2,x+1,y-3,x+1,y);
    }
    // 両側のヒーターを網棚の奥に置く
    panel("D",24,40,36,21);
    panel("K",26,41,32,17);
    const heat="BMERG"[level];
    if(warm>.15)for(let j=0;j<15;j++){
      const c=j<5||j>9?"DjMHo"[level]:level>2?"J":"j";
      panel(c,27,41+j,30,1);
    }
    for(const j of [1,12]){
      panel(heat,28,41+j,28,2);
      if(level>=3)panel("R",28,41+(j===1?3:11),28,1);
      if(level>=4)panel("Y",29,41+j,26,1);
    }
    panel("B",27,46,26,1);
    for(let j=0;j<6;j++)line("S",1,27+j*4,46-j*2,32+j*4,49-j*2);
    panel("A",27,50,30,1);
    panel("B",27,51,30,1);
    line("S",2,28,47,33,39);
    line("S",1,49,44,54,36);
    panel("D",26,39,33,4);
    panel("A",27,38,32,3);
    panel("W",27,38,32,1);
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
return ovencooker_iso;
},
function(){
const kitchensink_iso = (() => {
  // 流し台　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", Q: "#174552", Z: "#23858d", X: "#55c5bf",
    z: "#9af9de", c: "#128fea", d: "#48d4fc", n: "#9afaff"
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
    block("Z","Q","Q",40,15,20,37,18);
    block("X","Z","Z",40,11,20,37,20);
    panel("X",5,32,15,16,.5);
    panel("Q",40,31,2,20);
    for(let i=0;i<2;i++){
      const x=24+18*i,y=40-9*i;
      panel("X",x,y,16,16);
      panel("z",x+1,y,1,14);
      panel("D",x+4,y+2,9,3);
      panel("W",x+4,y+2,9,1);
    }
    block("C","A","S",40,7,22,40,5,"W");
    // 角形のシンクと排水口
    poly("B",22,19,38,27,22,35,6,27);
    poly("S",22,20,36,27,22,34,8,27);
    poly("D",22,20,36,27,31,30,21,25,12,29,8,27);
    poly("A",20,25,32,30,22,34,12,29);
    oval("B",22,29,4.16,2.2);
    oval("D",22,29,2.8,1.35);
    for(let i=0;i<4;i++){
      line("S",2,27+i*4,17+i*2,40+i*4,11+i*2);
      line("W",1,28+i*4,18+i*2,40+i*4,12+i*2);
    }
    const run=pulse(t,6,12,26,31);
    if(run>0){
      const top=16+Math.round(12*pulse(t,26,31,32,33)),end=16+Math.round(13*pulse(t,6,12,35,36));
      if(top<=end){
        line("c",3,23,top,22,end);
        line("d",2,23,top,22,end);
        const y=18+t%7;
        if(y<=end&&y>=top)dot("W",22,y);
      }
      if(end===29){
        oval("n",22,29,2+t%3,1.34);
        line("W",1,21,28,23,28);
      }
    }
    // 高く曲がる蛇口
    disk("C","B",10,19,5.3,2.6,4);
    for(const [w,c] of [[7,"D"],[5,"A"],[2,"W"]]){
      curve(c,w,10,18,8,-2,24,0,23,15);
    }
    line("B",2,10,13,5,11);
    line("C",1,10,12,5,10);
    disk("S","D",23,14,4.04,2,3);
    arc("W",1,23,14,3.85,1.75,.8,3.1);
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
return kitchensink_iso;
},
function(){
const mop_iso = (() => {
  // モップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7", A: "#afbde0",
    C: "#d8e3ff", W: "#fffffa", a: "#1c296a", b: "#2340a2", c: "#336ad7",
    d: "#6f9fff", n: "#9cdbff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const tilt=Math.round(3*Math.sin(a)),x=51+tilt*1.65;
    tube("abcdd",25,38,3.55,x,6,3.95);
    tube("aabc",x-5,11,4.4,x,6,4.4);
    oval("d",x,5,3.45,2.25,.45);
    line("n",2,x-4,8,x-1,5);
    line("d",1,31,27,x-9,11);
    // 糸先の列ごとに揺れを遅らせる
    for(let row=0;row<3;row++)for(let i=0;i<8;i++){
      const u=i-3.5,k=i%3,d=u*3.63;
      const path=[];
      for(let j=0;j<=12;j++){
        const drift=-j*.33*Math.sin(a-.105*j-.19*row);
        const v=j/12,y=39-.33*d+row*2.85+j*(.9+.15*k);
        path.push(23+d+row*2+drift+Math.sin(j*.42+i)*1.15+u*v*1.5,y);
      }
      line("B",6,...path);
      line(row?"A":"S",5,...path);
      line("C",3,...path.slice(0,-2));
      if(row)line("W",2,...path.slice(0,-8));
    }
    // 幅のある銀の留め金と青い軸受け
    block("S","D","a",35,26,9,31,6);
    block("C","B","A",35,25,9,31,4,"W");
    panel("b",14,47,29,3);
    panel("d",15,47,26,1);
    tube("DBSAC",24,36,5.65,29,30,5.35);
    line("a",3,25,27,33,33);
    line("d",1,25,26,33,32);
    ball("BSAW",26,35,4.35,3.7,-.22);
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
return mop_iso;
},
function(){
const flowerpot_iso = (() => {
  // 植木鉢　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#461d23", H: "#722b21", J: "#a34125", O: "#c95932",
    T: "#e97a45", I: "#ffa86d", F: "#ffd499"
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
    const motion=Math.sin(a),dx=Math.round(2*motion),s=.042*motion;
    disk("J","H",32,52,19.5,8.45,2);
    // 口の下に落ちる影と素焼きの側面
    for(let j=32;j>=0;j--){
      const r=26.2-j*.21,x=Math.round(32+motion*(32-j)*.056);
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,y=20+j+Math.sqrt(1-u*u)*r*.45+i*s*(32-j)/32;
        let c=u<-.9?"J":u<-.75?"O":u<-.5?"T":u<.28?"O":u<.75?"J":"H";
        if(j<7)c=j<4?"j":u>.3?"H":"J";
        if(j>28)c=j>30?"J":u<.15?"O":"J";
        if(j>=9&&j<=22&&u>-.65&&u<-.53)c="I";
        line(c,1,x+i,y-2,x+i,y+.5);
      }
    }
    for(let y=26;y<=52;y++){
      const r=26.2-(y-20)*.21,cx=32+motion*(52-y)*.056;
      for(let j=-1;j<=1;j+=2){
        const l=Math.round(cx+j*r);
        for(let i=1;i<=3;i++)dot("",l+j*i,y);
        for(let i=0;i<3;i++)if(!at(l-j*i,y))dot(j>0?"H":"J",l-j*i,y);
      }
    }
    const x=32+dx;
    disk("I","H",x,16,28.8,12.98,9,s);
    disk("I","J",x,16,28.8,12.98,7,s);
    arc("O",5,x,20,26.25,12.8,1.25,3,s);
    arc("T",3,x,20,26.25,12.8,1.85,2.8,s);
    oval("T",x,16,28.75,12.9,s);
    oval("j",x,16,24.4,10.2,s);
    oval("H",x+1,17.72,23,8.15,s);
    oval("J",x+2,21,19.6,5,s);
    arc("I",2,x,16,26.65,11.38,2.3,5.3,s);
    arc("F",1,x,16,26.95,11.75,3.53,4.58,s);
    const b=1.78-.36*motion;
    arc("I",2,x,17,27,12.1,b-.2,b+.2,s);
    arc("F",1,x,17,27,12.1,b-.095,b+.095,s);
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
return flowerpot_iso;
},
function(){
const vase_iso = (() => {
  // 花瓶　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", Q: "#11465a", Z: "#027977", X: "#0dbea9",
    z: "#77f3d0", n: "#9af5ff"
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
    disk("Z","Q",32,54,15.45,6.75,3);
    arc("X",1,32,55,15,6.5,.9,3.1);
    ball("QQZXXz",32,39,24.2,21.35);
    // 肩からなだらかに絞る首
    for(let y=39;y>=7;y--){
      const v=(y-17)/22;
      const r=y>17?9.6+14.35*(.5-.5*Math.cos(v*Math.PI)):9.6+(y-17)**2*.043;
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,z=Math.sqrt(1-u*u),d=z*.42*r;
        const c=u<-.97?"Z":u<-.72?"X":u<-.45?"z":u<.22?"X":u<.69?"Z":"Q";
        line(c,1,32+i,y-d*.31,32+i,y+d);
      }
    }
    disk("z","Q",32,7,14.65,6.55,3);
    arc("X",2,32,9,13.8,6.5,.22,3.08);
    oval("Q",32,7,10.7,4.44);
    oval("Z",33,8,9.1,3);
    arc("n",1,32,7,13.45,5.5,3.18,5.22);
    arc("X",2,32,39,21.8,17.25,.2,1.02);
    // 口元から丸い胴へ流れる照り
    const light=1+Math.round(t*.98);
    for(let y=0;y<=63;y++){
      const center=26+2*Math.sin(a)-9*Math.exp(-((y-36)**2)/114);
      for(let x=6;x<=58;x++){
        const c=at(x,y);
        if(!c||c==="Q"||(y<12&&((x-32)/10.95)**2+((y-7)/4.5)**2<1))continue;
        const d=(x-center)**2/7+(y-light)**2/51;
        if(d<3)dot(d<1?"W":"z",x,y);
        if(y>23&&y<49&&Math.abs(x-(43+3*Math.sin(a)))<2&&Math.abs(y+light-82)<7)dot("X",x,y);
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
return vase_iso;
}
]);
