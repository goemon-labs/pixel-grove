window.pixelBatch("1651-iso",[
function(){
const carabiner_iso = (() => {
  // カラビナ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", a: "#1b2b61", b: "#1a54b2", c: "#198be8",
    d: "#55cdff"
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
    const open=pulse(t,4,18,25,31)+.105*pulse(t,32,34,35,39);
    // 太さを変えながら一周する鍛造のフレーム
    const loop=[53,20,5.8,53,17,5.9,50,12,6.35,44,9,6.4,36,8,6.5,27,11,6.6,19,16,6.2,
      14,23,6.2,12,30,6.2,10,46,6.4,11,51,6.8,15,55,6.55,21,57,6.35,28,56,6.4,35,51,6.45,41,46,6];
    tube("aabbccdd",...loop);
    line("d",2,8,43,10,29,13,22,20,14,28,10,35,8,41,8);
    line("W",2,10,34,12,25,15,20);
    line("W",1,21,14,27,11,33,9);
    line("d",2,12,50,16,54,22,55);
    line("b",2,32,14,40,13,46,17,49,21);
    line("a",2,48,23,57,21);
    line("S",2,49,24,56,22);
    // 銀のゲートと滑り止め。ばねで小さく跳ね返る
    const gate=(...v)=>turn(41,46,-.84*open,...v);
    const [x,y]=gate(52,26);
    tube("DBSACW",41,46,4.16,x,y,4.48);
    for(const k of [0,6,11]){
      line("S",2,...gate(49-k*.55,27+k,54-k*.55,29+k));
      line("C",1,...gate(48-k*.55,28+k,53-k*.55,30+k));
    }
    line("W",2,...gate(51,25,53,26));
    oval("D",41,46,6.15,6.55,-.31);
    ball("BSAACW",41,45,4.73,5.2,-.28);
    oval("B",41,45,1.7,2,-.3);
    dot("W",40,44);
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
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
return carabiner_iso;
},
function(){
const metalfile_iso = (() => {
  // 金属やすり　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 11, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefd", H: "#691d23", J: "#98291f", O: "#cd4322",
    T: "#ff8650", I: "#ffd588"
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
    const phase=t*Math.PI/10,dx=Math.round(2.25*Math.sin(phase)),dy=-Math.round(1.5*Math.sin(phase));
    const x=dx+48,y=dy+10;
    // 厚みのある平やすりの鋼面
    poly("D",x-30,y+16,x,y,x+9,y+7,x+9,y+12,x-21,y+27,x-30,y+21);
    poly("B",x+9,y+7,x+9,y+10,x-21,y+25,x-21,y+22);
    poly("S",x-30,y+15,x,y,x+9,y+7,x-21,y+22);
    poly("A",x-30,y+15,x,y,x+5,y+4,x-25,y+19);
    line("C",1,x-30,y+15,x,y,x+9,y+7);
    for(let i=0;i<10;i++){
      const u=x-29+3*i,v=y+14.5-1.5*i;
      line("B",1,u+1,v+1,u+7,v+8);
      line("C",1,u+2,v+1,u+6,v+6);
      line("S",1,u+4,v+1,u+6,v+2);
    }
    line("B",1,x-21,y+22,x+9,y+7);
    line("C",1,x-20,y+22,x+8,y+8);
    for(let j=0;j<24;j++)for(let i=-30;i<=9;i++){
      const c=at(x+i,y+j),u=(i-j+36)*.79;
      if(c&&"SAC".includes(c)&&u>-4&&Math.abs(u-(t%20)*2+5)<=2)dot("W",x+i,y+j);
    }
    // 赤茶の握りと金属の口金
    tube("DBSA",x-32,y+21,5.7,x-25,y+18,5.65);
    line("W",1,x-30,y+16,x-27,y+19);
    tube("HHJJOOT",x-40,y+26,7.14,x-36,y+23.5,7.65,x-31,y+22,6.35);
    line("T",2,x-43,y+24,x-36,y+20,x-33,y+19);
    line("I",1,x-41,y+23,x-37,y+21);
    line("J",2,x-39,y+31,x-32,y+28);
  }
  return function(frame = 0) {
    const t = frame % 40;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/40);
    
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
return metalfile_iso;
},
function(){
const woodchisel_iso = (() => {
  // のみ　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", H: "#883b20", J: "#ad531d", O: "#d97a12",
    T: "#f79f2a", I: "#ffe1ab"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const lift=pulse(t,3,17,19,37);
    const p=(...v)=>turn(20,47,.13*lift,...v).map((q,j)=>j%2?q:q-Math.round(lift));
    // 肩から刃先に向かって広がる平のみ
    poly("D",...p(19,35,22,24,39,3,59,13,43,35,30,42));
    poly("B",...p(25,37,38,31,57,11,59,13,42,35,30,42));
    poly("S",...p(20,34,23,24,39,3,58,12,40,32,29,39));
    poly("A",...p(21,32,24,24,39,4,52,11,35,32,27,36));
    poly("C",...p(23,30,26,23,39,5,45,8,30,29));
    line("W",2,...p(26,24,35,12));
    line("B",1,...p(35,10,53,19));
    poly("C",...p(35,9,39,3,58,12,53,18));
    poly("W",...p(36,8,39,3,57,12,55,14,51,14));
    line("A",1,...p(37,10,53,18));
    // 木目、口金と銀色のかつら
    const band=(r,x,y,u,v,w)=>tube(r,...p(x,y),w,...p(u,v),w);
    band("HHJOOT",15,51,23,40,7.18);
    line("T",3,...p(13,47,20,38));
    line("I",1,...p(14,45,18,40));
    line("J",1,...p(17,55,23,47));
    line("J",1,...p(17,47,21,43));
    band("DBSAC",22,34,30,38,4.95);
    line("B",2,...p(18,33,32,41));
    line("W",2,...p(20,32,25,35));
    band("DBSAC",8,53,16,58,4.35);
    line("C",2,...p(6,51,17,57));
    if(t>=12&&t<25){
      const v=t-17;
      spark("W",...p(45+v,12+.55*v),Math.round(4*pulse(t,11,17,19,25)));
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
return woodchisel_iso;
},
function(){
const solderingiron_iso = (() => {
  // はんだごて　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", R: "#f33743", P: "#ff7f7d",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", a: "#1b2b61"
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
    const heat=pulse(t,3,22,28,47);
    // 銅の先端の色は根元側から変わる
    tube("HHOI",43,22,4.72,53,15,3.78,61,9,.85);
    for(let y=7;y<=26;y++)for(let x=40;x<=62;x++){
      const c=at(x,y),u=(x-43)*.96+(22-y)*.38;
      if(c&&"HOI".includes(c)&&u>=0&&u<=2+23*heat)dot(c==="H"?"R":c==="I"?"Y":"G",x,y);
    }
    // 放熱穴を打った金属筒
    tube("DBSAACW",27,33,7.2,44,21,6.27);
    line("C",2,27,27,40,18);
    line("W",1,33,23,40,18);
    for(let k=0;k<3;k++){
      const u=34+4*k,v=27-3*k;
      line("B",3,u,v,u+3,v+4);
      line("D",2,u,v,u+2,v+3);
      dot("A",u+3,v+1);
    }
    line("S",2,43,16,49,23);
    // 紺の絶縁グリップと橙のつば
    tube("KDBB",6,51,4.75,10,48,4.85);
    tube("DaBBS",13,45,8.55,26,35,8.64);
    line("a",3,7,44,15,52);
    line("S",2,9,42,21,33);
    line("A",1,10,41,17,36);
    line("J",2,12,50,24,41);
    tube("HJOOT",21,29,5.42,32,40,5.16);
    line("H",2,18,31,29,42);
    line("G",2,22,26,33,37);
    line("I",1,23,26,27,30);
    line("M",4,15,46,19,43);
    if(t>1&&t<32){
      line("R",3,15,46,19,43);
      line("P",1,15,45,18,43);
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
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
return solderingiron_iso;
},
function(){
const adjustablecaliper_iso = (() => {
  // ノギス　12fps・58コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", Y: "#ffed76", a: "#1b2b61", b: "#1a54b2",
    c: "#198be8"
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
    const open=pulse(t,2,19,23,44),dx=Math.round(18*open),v=open*Math.PI*1.4;
    // 長い測定面と刻み目
    block("C","S","B",56,9,6,52,8,"D");
    panel("A",10,39,52,6);
    for(let j=0;j<16;j++){
      const x=14+3*j,y=37-1.5*j;
      rect("B",x,y,1,j%3?2:4);
    }
    line("W",1,8,36,58,11);
    line("C",1,11,44,60,19);
    // 一体の固定あご
    poly("B",2,18,7,17,16,27,16,59,13,62,3,52);
    poly("A",3,19,12,26,14,30,14,60,4,51);
    poly("C",3,19,11,26,13,31,13,41,4,44);
    line("W",2,4,21,4,44,12,55);
    line("D",1,15,30,15,61);
    line("S",1,6,45,12,51,12,56);
    // 可動側は青いスライダーに固定
    const p=(...q)=>q.map((n,j)=>j%2?n-dx*.5:n+dx);
    poly("B",...p(19,32,21,26,29,16,30,17,29,30,26,32,33,41,31,46,19,61));
    poly("C",...p(20,31,22,26,28,18,27,29));
    poly("A",...p(20,42,32,38,30,44,20,57));
    line("W",1,...p(20,42,20,56));
    block("c","a","b",33+dx,22-dx*.5,5,16,13);
    panel("c",22+dx,34-dx*.5,15,10);
    panel("A",23+dx,34-dx*.5,13,5);
    for(let j=0;j<4;j++)rect("B",25+dx+3*j,33-dx*.5-j*1.5,1,4);
    line("Y",1,...p(24,40,31,37));
    const [x,y]=p(33,39);
    oval("D",x,y,5.48,6.4,-.26);
    ball("BSAAC",x,y-1,4.86,5.55,-.26);
    const u=Math.round(2.6*Math.cos(v)),h=Math.round(2.6*Math.sin(v)-u*.26);
    line("D",2,x-u,y-1-h,x+u,y-1+h);
    dot("W",x+u,y-1+h);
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
return adjustablecaliper_iso;
},
function(){
const screwnut_iso = (() => {
  // 六角ナット　12fps・62コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb"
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
  function draw(t,a) {
    const amount=Math.round(4*pulse(t,6,22,28,48)),angle=Math.PI*amount/24;
    function vertex(j,d=0){
      const v=j*Math.PI/3+angle;
      return [32+(30.7-d)*Math.cos(v),22+(20.2-.65*d)*Math.sin(v)];
    }
    const top=[];
    for(let j=0;j<6;j++)top.push(...vertex(j));
    poly("D",...top.map((n,i)=>i%2?n+18:n));
    // 手前の三面と外周の面取り
    for(let j=0;j<3;j++){
      const [x,y]=vertex(j),[u,v]=vertex(j+1);
      const n=Math.round(2+1.8*Math.sin((j+.5)*Math.PI/3+angle-1.08));
      poly("DBSAC"[n],x,y,u,v,u,v+16,x,y+16);
      line("B",1,x,y+16,u,v+16);
      line("B",2,x,y+1,x,y+15);
      if(x-u>10){
        const k=amount*.13+.18;
        const w=Math.round(x+(u-x)*k),h=y+(v-y)*k;
        line(j===0?"A":"C",3,w,h,w,h+13);
      }
    }
    poly("A",...top);
    const face=[];
    for(let i=0;i<6;i++)face.push(...vertex(i,2));
    poly("C",...face);
    line("W",2,...vertex(2,1),...vertex(3,1),...vertex(4,1),...vertex(5,1));
    line("A",1,...vertex(0),...vertex(1),...vertex(2));
    // 雌ねじの谷、山、貫通した開口
    oval("S",32,22,16.7,11.8);
    oval("B",32,23,15.5,10.8);
    oval("D",32,24,14.6,9.82);
    for(let k=0;k<3;k++){
      arc("K",2,32,25+3*k,14,9.3,3.32,6.14,.03);
      arc("S",1,32,24+3*k,14.1,9.1,3.32,6.14,.03);
      arc("A",1,32,24+3*k,14,9.2,3.5,4.29,.03);
    }
    for(let j=0;j<=11;j++)for(let i=-15;i<=15;i++){
      if((i/15.2)**2+(j/11.47)**2<=1&&(i/14)**2+((j-13)/9.55)**2<=1)dot("",32+i,22+j);
    }
    arc("W",1,32,22,17.3,12.5,.48,2.65);
    line("W",2,45,30,47,28);
    if(t>=7&&t<27)spark("W",17+Math.round((t-7)*1.49),9,Math.round(3*pulse(t,6,12,20,27)));
  }
  return function(frame = 0) {
    const t = frame % 62;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/62);
    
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
return screwnut_iso;
},
function(){
const doorhinge_iso = (() => {
  // 蝶番　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a",
    G: "#ffc523", Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const fold=pulse(t,2,19,23,42),w=Math.round(25*(1-.78*fold));
    // 右の金板を手前へ。小口と穴の内側も同時に見せる
    for(const side of [-1,1]){
      const left=side<0,wide=left?25:w;
      const depth=left?-.35:-.35+1.42*fold;
      const u=left?5:36;
      const y=left?18:10+fold,s=left?-.35:depth;
      const h=42+Math.round(left?0:3*fold);
      const d=left?-3:2+Math.round(3*fold);
      for(let k=Math.abs(d);k>=0;k--){
        const x=u+k*Math.sign(d),t=y+k*.5;
        panel(k===0?"O":k===1?"J":"H",x,t,wide,h,s);
      }
      panel("G",u+1,y+2+s,wide-2,h-5,s);
      panel("T",u+1,y+h-6+s,wide-2,3,s);
      line("Y",1,u+2,y+2+2*s,u+wide-2,y+2+(wide-2)*s);
      rect("Y",u+2,y+4+2*s,1,h-10);
      for(let j=0;j<3;j++){
        const x=u+wide*.52,v=y+(x-u)*s+(j+1)*h*.25+(j-1)*1.55;
        const r=wide*.187;
        oval("Y",x,v+1,r+1.35,5.8,s);
        oval("H",x,v,r+.55,5.55,s);
        oval("J",x,v,r,4.7,s);
        if(left||wide>9)oval("",x+(left?.7:-.3),v+1,r*.78,3.95,s);
      }
    }
    // 芯は五段の巻き金と上下の座金で構成
    for(let i=0;i<5;i++){
      const y=9+9*i;
      disk("J","H",32,y,6.9,2.8,8);
      rect("O",26,y,10,9);
      rect("G",27,y,5,8);
      rect("F",28,y+1,2,5);
      arc("J",2,32,y+6,6.4,2.74,.03,3.12);
      line("Y",1,26,y+1,31,y+2,36,y+1);
    }
    for(const y of [6,54]){
      disk("T","H",32,y,7.7,3.4,3);
      arc("I",1,32,y,7.5,3.3,.6,2.88);
      if(y===6)oval("Y",31,y-1,5.4,2.2);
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
return doorhinge_iso;
},
function(){
const paintcan_iso = (() => {
  // ペンキ缶　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", b: "#1a54b2", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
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
    const swing=Math.sin(a),amount=pulse(t,1,19,27,48);
    disk("B","D",32,48,23.65,11.45,3);
    for(let i=-23;i<=23;i++){
      const h=Math.sqrt(1-(i/23.5)**2);
      const c=i<-21?"B":i<-19?"S":i<-16?"A":i<-13?"W":i<-10?"C":i<8?"A":i<15?"S":i<19?"B":i<21?"S":"B";
      rect(c,i+32,15+11*h,1,34);
    }
    arc("S",2,32,48,22.65,10.9,.05,3.08);
    arc("A",1,32,48,23.2,11.2,.5,2.5);
    disk("C","S",32,15,24.1,11.8,2);
    oval("W",32,14,23.6,10.8);
    oval("B",32,14,21.4,8.9);
    // 水面と縁から伝う二筋のペンキ
    const wave=Math.round(swing);
    oval("c",32,16,19.9,6.6,-swing*.05);
    oval("d",27,17,13.7,4.52,.03*swing);
    line("n",2,29+8*swing,16,36+8*swing,16);
    const h=35+Math.round(6*amount);
    tube("bcdnn",21,24,4.7,21,h,3.65);
    ball("bcdn",21,h,3.93,4.4,-.1);
    rect("W",19,h-2,1,3);
    const spill=(...v)=>v.map((n,i)=>i%2?n+wave:n);
    poly("c",...spill(14,17,21,15,36,18,43,22,43,28,39,31,36,28,35,24,28,25,25,31,19,31,16,25));
    poly("d",...spill(14,17,23,16,35,19,41,23,41,27,38,28,36,23,29,23,24,27,20,26));
    line("n",2,...spill(16,19,20,22,26,23));
    line("W",1,...spill(16,18,19,20,22,21));
    // 前を回る細い針金
    const y=25+Math.round(25*(.87-.29*swing));
    const handle=[8,24,9,y-9,19,y,33,y+1,47,y-2,55,y-10,56,23];
    line("D",3,...handle);line("A",1,...handle);
    for(const x of [8,56]){
      oval("D",x,24,3.52,5.36,.22);
      ball("BSAW",x,23,2.65,3.7,.25);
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
return paintcan_iso;
},
function(){
const pencilcase_iso = (() => {
  // 筆箱　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Q: "#104a64", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff"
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
    const amount=pulse(t,5,23,29,48),pos=48-Math.round(31*amount);
    // 丸みのある布マチと底の縫い目
    for(let j=0;j<=40;j++){
      const x=12+j,y=39-j*.5;
      oval("a",x,y+3,10.5,14.35,.3);
      oval("b",x,y-.5,10.35,13.5,.3);
      oval("c",x,y-4,9.85,9.85,.3);
      oval("d",x-1,y-9,8.65,5.22,.3);
    }
    panel("b",15,32,41,19);
    panel("c",15,30,41,14);
    panel("d",15,29,41,5);
    panel("a",18,51,39,2);
    oval("b",12,40,10.35,13.75,.33);
    oval("c",11,38,9.18,11.85,.33);
    arc("d",2,11,38,7.83,10.6,2.99,4.58,.33);
    line("a",1,19,51,60,31);
    line("b",1,19,44,57,25);
    line("d",1,23,43,55,27);
    // 銀の歯の間が広がり、内側が見える
    for(let x=10;x<=51;x++){
      const y=30-Math.round((x-10)*.5),u=(x-pos)/(52-pos);
      const gap=x>pos?Math.round((52-pos)*.21*Math.sin(Math.PI*u)):0;
      rect("a",x,y-2,1,gap+5);
      rect(x%3?"C":"S",x,y-1,1,2);
      if(gap>0)rect("K",x,y+1,1,Math.min(3,gap));
      dot(x%3?"A":"S",x,y+1+gap);
    }
    const y=30-Math.round((pos-10)*.5),v=.36*Math.sin(2*a);
    const tab=(...p)=>turn(pos,y,v,...p.map((n,i)=>n+(i%2?y:pos)));
    oval("D",pos,y,4.53,3.34,-.4);
    oval("A",pos,y-1,3.57,2.82,-.4);
    rim("S","D",...tab(-2,0,2,-1,11,9,11,13,6,15,3,13));
    poly("C",...tab(-1,0,1,-1,9,10,6,13,4,12));
    line("W",2,...tab(0,1,5,9));
    line("B",2,...tab(5,10,8,9));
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
return pencilcase_iso;
},
function(){
const draftingtriangle_iso = (() => {
  // 三角定規　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 6, oy = 4;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", A: "#abc7ea", W: "#ffffff", Q: "#104a64", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const angle=.07*pulse(t,5,17,20,38);
    const p=(...v)=>turn(9,54,angle,...v);
    // 水色の板の厚みと、斜辺の細い面取り
    const shape=p(6,8,60,36,60,39,7,56,4,54,4,10);
    for(let i=4;i>=0;i--)poly(i>2?"a":i?"b":"c",...shape.map((n,j)=>j%2?n+i:n));
    poly("d",...p(6,11,57,37,6,54));
    line("n",2,...p(6,13,6,53,54,38));
    line("W",1,...p(8,24,8,50,27,44));
    // 抜き穴の内側は上面より濃い青
    poly("b",...p(17,27,39,37,17,45));
    poly("a",...p(18,28,37,37,18,44));
    poly("",...p(19,32,34,38,19,43));
    line("n",1,...p(17,46,39,38));
    for(let j=0;j<12;j++){
      const x=11+4*j,y=8+(x-6)*.52;
      line("b",1,...p(x,y,x-1,y+(j%3===0?5:3)));
    }
    line("Q",1,...p(7,9,58,35));
    line("A",1,...p(8,55,58,39));
    if(t>2&&t<36){
      const u=(t-2)/34;
      spark("W",...p(10+45*u,12+23*u),3);
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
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
return draftingtriangle_iso;
}
]);
