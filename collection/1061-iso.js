window.pixelBatch("1061-iso",[
function(){
const glasses_iso = (() => {
  // 眼鏡　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", A: "#719bd6", C: "#ddf7ff", W: "#ffffff",
    j: "#49212b", H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147",
    Y: "#fff28a", d: "#93d7fa", n: "#caedff"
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
  function draw(t,a) {
    for(const [c,w] of [["j",4],["J",2]]){
      line(c,w,8,35,3,28,5,24,24,17,35,16,44,20);
      line(c,w,58,14,49,9,44,10,17,25,16,31);
    }
    curve("j",5,29,31,30,24,37,22,40,25);
    curve("J",3,29,30,30,24,37,22,40,24);
    curve("T",1,29,29,31,24,36,22,40,23);
    for(const [x,y] of [[17,38],[47,24]]) {
      for(let i=3;i>0;i--)oval("H",x-i,y-1,12.7,13.75,-.3);
      oval("j",x,y,12.8,14.2,-.33);
      arc("O",2,x,y,11.6,13,2.82,5.61,-.33);
      arc("T",1,x,y,12.6,13.5,3.43,4.83,-.33);
      arc("J",1,x,y,11.9,13.2,.61,2.37,-.33);
      oval("A",x,y,10.45,11.65,-.31);
      oval("d",x,y-1,10,10.45,-.31);
      oval("n",x-1,y-2,8.9,9.7,-.34);
      line("C",3,x-8,y+2,x-1,y-9);
      line("W",2,x-7,y-1,x-3,y-7);
      line("d",2,x-2,y+5,x+7,y-6);
      line("C",1,x+2,y+6,x+8,y-4);
      if(t>=3&&t<=34)for(let i=-10;i<=10;i++)for(let j=-13;j<=13;j++) {
        const k=x+i+Math.round((y+j)/2)-10-2*(t-3);
        if(k>=0&&k<=2&&(i/10.35)**2+((j+.31*i)/11.5)**2<=1)dot(k===2?"C":"W",x+i,y+j);
      }
    }
    for(const [x,y] of [[4,36],[58,16]]) {
      block("T","H","J",x,y-3,3,3,4);
      panel("Y",x,y,3,2);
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
return glasses_iso;
},
function(){
const wristwatch_iso = (() => {
  // 腕時計　12fps・120コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#7e1933", E: "#ee2138", R: "#f43c49",
    j: "#3d2022", H: "#6a3021", J: "#a24c2b", O: "#c06d39", T: "#efab66"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    rim("H","j",30,4,45,1,54,5,33,59,16,63,9,59);
    poly("J",31,6,46,2,51,5,31,57,15,61,11,58);
    poly("O",32,7,43,4,48,5,31,54,26,57,16,58);
    line("T",1,34,6,14,56);
    line("T",1,48,6,28,56);
    line("H",1,40,6,37,14);
    line("H",2,22,53,21,57);
    for(const [x,y] of [[21,46],[42,11]]){
      panel("B",x-10,y+3,20,5,-.25);
      panel("A",x-9,y+3,18,3,-.25);
      for(const i of [-10,6])rect("S",x+i,y-i/4,4,7);
    }
    tube("DBSA",49,34,4.7,54,35,4);
    oval("B",55,35,2.9,4.05,-.24);
    line("S",1,54,34,56,33);
    disk("S","D",31,30,22.6,18.35,6,-.18);
    arc("B",3,31,34,22,18,.16,2.77,-.18);
    arc("A",1,31,34,22,18,1.72,2.86,-.18);
    oval("A",31,29,22,17.6,-.18);
    arc("C",3,31,29,20.7,16.4,2.52,5.37,-.18);
    arc("W",1,31,29,21.9,17.5,3.34,4.59,-.18);
    oval("B",31,29,18.65,14.9,-.18);
    oval("C",31,30,17.65,13.85,-.18);
    oval("W",31,31,17.1,12.9,-.18);
    // ベルトに沿う十二時方向を基準に各針を配置。
    function dial(r,q) {
      const x=r*(.94*Math.sin(q)+.34*Math.cos(q));
      return [31+x,30+r*(.26*Math.sin(q)-.8*Math.cos(q))-.18*x];
    }
    for(let i=0;i<12;i++){
      const k=i*Math.PI/6;
      line(i%3?"B":"D",i%3?1:2,...dial(i%3?14.8:12.8,k),...dial(15.7,k));
    }
    line("B",3,31,30,...dial(8,-.85));
    line("D",2,31,30,...dial(11.9,.84));
    const q=Math.floor(t/2)*Math.PI/30;
    line("E",1,...dial(-4,q),...dial(13.5,q));
    oval("M",31,30,2.65,2.3);
    oval("R",31,30,1.7,1.55);
    dot("W",30,29);
  }
  return function(frame = 0) {
    const t = frame % 120;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/120);
    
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
return wristwatch_iso;
},
function(){
const kettle_iso = (() => {
  // やかん　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2a2637", B: "#474459", S: "#727891", A: "#9fb1d0",
    C: "#dee8fd", W: "#fffef9"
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
    const h=Math.round(3*(pulse(t,7,10,11,15)+.8*pulse(t,15,18,19,23)));
    // 黒い持ち手はふたの後ろで奥側の金具につながる。
    curve("D",8,7,31,6,5,24,-1,37,11);
    curve("D",8,37,11,44,17,45,26,43,33);
    curve("B",5,6,30,6,6,24,0,36,10);
    curve("S",2,6,21,12,2,27,3,34,8);
    line("A",1,15,8,21,6,26,6);
    // 上を向いた注ぎ口
    tube("BBSAACWW",41,41,9.8,52,37,7.45,57,26,5.65);
    oval("B",56,25,7.1,3.7,.23);
    oval("C",56,24,6.9,3.4,.23);
    oval("D",56,24,5,2.2,.23);
    arc("A",1,56,24,4.7,2.1,3.24,5.82,.23);
    disk("S","D",26,49,20.4,9.3,4);
    arc("B",3,26,50,20,9.5,.03,3.11);
    ball("BSSAAACW",26,42,23.75,18.3,.02);
    arc("C",2,25,43,21,13.4,.62,2.4);
    curve("W",4,8,44,8,34,15,32);
    curve("C",3,15,49,24,52,36,41,34,36);
    curve("B",2,44,33,52,45,40,52);
    oval("B",26,29,15.7,7.4);
    oval("D",26,29,13.8,6.25);
    ball("BSACW",8,30,5.4,5.4);
    disk("A","B",26,26-h,15.7,7.35,3);
    ball("SACW",26,26-h,14.8,6.65);
    arc("W",2,26,26-h,14,6,2.41,4.36);
    disk("S","D",26,19-h,5.7,3.3,5);
    oval("B",26,19-h,5.4,2.6);
    line("A",1,23,18-h,27,18-h);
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
return kettle_iso;
},
function(){
const toaster_iso = (() => {
  // トースター　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef5", R: "#f43c49", I: "#edb47c", F: "#ffebbc",
    w: "#bb7251"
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
    const push=pulse(t,4,13,36,40),k=Math.round(12*push-2*pulse(t,40,42,43,47));
    for(const [x,y] of [[9,41],[22,50],[48,37]]) block("B","B","D",x,y,6,5,6);
    const base=[2,21,5,17,33,3,39,3,54,11,56,14,56,17,53,20,25,34,20,34,4,26,2,24];
    function layer(c,z){poly(c,...base.map((n,i)=>i%2?n+z:n));}
    // 台座の縁と丸く折り返す外装
    for(let z=24;z>=0;z--)layer(z>=23?"D":z>=20?"B":z>=18?"S":z>=16?"w":"I",z);
    poly("F",21,33,55,16,55,30,52,34,25,48,21,48);
    poly("w",2,22,6,25,16,30,16,46,5,41,2,37);
    poly("I",4,21,18,29,19,45,6,39,4,36);
    line("A",1,20,52,25,52,52,39);
    line("C",1,8,46,19,51,23,51);
    line("W",2,23,32,23,45);
    poly("W",3,20,6,16,32,3,38,3,53,11,53,16,24,31,19,31,4,24);
    poly("F",5,20,6,17,32,4,38,4,52,11,53,15,25,29,19,29);
    line("W",1,5,20,20,27,24,27,51,14);
    for(const [x,y] of [[9,18],[17,22]]){
      poly("A",x-1,y+1,x+25,y-12,x+31,y-10,x+4,y+3);
      poly("B",x-1,y+1,x+25,y-12,x+30,y-10,x+4,y+3);
      line("K",2,x+1,y+1,x+26,y-11);
      line("S",1,x+4,y+2,x+28,y-10);
    }
    // 赤い表示窓と温度つまみ
    panel("w",27,39,10,4);
    panel("B",27,38,10,4);
    panel(push>.94?"R":"S",28,38.5,8,2);
    oval("w",46,32,4.8,5.6,-.45);
    oval("B",45,31,5,5.4,-.45);
    ball("BSACW",47,31,4.45,4.7,-.45);
    line("D",1,48,30,49,27);
    rect("W",44,29,2,2);
    // 右端のレバー
    rect("D",55,15,3,18);
    rect("K",56,16,1,16);
    rect("S",56,17+k,6,3);
    rect("D",56,20+k,6,1);
    ball("DBSACW",61,18+k,3.8,3.6,-.25);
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
return toaster_iso;
},
function(){
const microwave_iso = (() => {
  // 電子レンジ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#252335", B: "#363950", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", M: "#7e1933", R: "#f43c49", H: "#733828",
    J: "#975124", O: "#bf6822", T: "#e88c29", G: "#ffbf2f", I: "#ffbd4b",
    F: "#ffec9d", Q: "#0e454a", Z: "#007a77", X: "#39e59e", a: "#242b46"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const on=t>=7&&t<53;
    for(const [x,y] of [[9,42],[22,50],[53,34]])block("B","B","D",x,y,6,7,6);
    block("W","S","A",45,1,16,44,29,"C");
    panel("A",2,24,15,25,.5);
    panel("C",2,24,14,2,.5);
    panel("S",3,48,14,2,.5);
    line("C",1,3,23,45,2,59,9);
    panel("W",17,31,45,26);
    panel("C",17,55,45,3);
    panel("B",17,58,45,1);
    line("C",1,17,31,17,54);
    // 扉の黒いガラスと取っ手
    panel("A",18,32.5,31,25);
    panel("B",19,33,29,23);
    panel("D",20,33.5,27,21);
    panel("K",22,35.5,21,16);
    panel("a",23,36,19,14);
    line("S",1,24,38,27,34,30,32);
    line("B",2,25,41,32,32);
    line("B",1,33,43,40,34);
    panel("S",44,24.5,4,17);
    panel("C",45,24,3,16);
    rect("W",46,24,1,14);
    if(on){
      panel("H",23,36,19,14);
      panel("J",24,36.5,17,11);
      panel("T",25,37,15,8);
      panel("G",23,36,19,2);
      panel("F",25,35,9,1);
      panel("I",24,42.5,17,6);
      oval("O",32,41,8.4,3.8,-.34);
      oval("F",32,40,8.1,3.3,-.34);
      const theta=(t-7)*Math.PI/15,dx=5*Math.cos(theta),dy=2*Math.sin(theta)-dx*.34;
      panel("W",30+dx,41+dy,5,1,-.34);
      panel("O",30-dx,41-dy,5,1,-.34);
      dot("T",32-dx,40-dy);
    }
    // 数字のない表示部と操作キー
    panel("S",49,15,1,26);
    panel("B",51,17,9,6);
    panel("Q",52,17.5,7,4);
    panel(on?"G":"X",53,18,5,2);
    for(const x of [52,57])for(const y of [26,31,36]){
      const j=y-(x-52)/2;
      panel("B",x,j,3,3);
      panel(y===36?(x===52?"Z":"M"):"A",x,j-1,3,3);
      panel(y===36?(x===52?"X":"R"):"C",x,j-1,3,1);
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
return microwave_iso;
},
function(){
const ricecooker_iso = (() => {
  // 炊飯器　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#343045", B: "#4a516e", S: "#7d88ab", A: "#a5b9d5",
    C: "#dfecf8", W: "#fffef9", R: "#f43c49", P: "#ff8980", Q: "#334440",
    Z: "#569171", X: "#a4d78d"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const f=pulse(t,6,23,33,53);
    for(const [x,y] of [[15,49],[39,51],[52,43]]) disk("S","D",x,y,5.4,2.5,4);
    // 下端の丸い白い外装
    disk("A","B",31,41,24.7,12,4);
    for(let h=21;h>=0;h--){
      const r=h<16?0:(h-15)**2*.14;
      oval(h>19?"S":h>17?"A":"C",31,22+h,28.6-r,13.6-r/2);
    }
    poly("A",3,21,7,26,7,44,4,40);
    poly("W",9,29,24,33,49,32,54,29,53,40,48,46,36,51,24,51,16,49,10,44);
    line("W",2,7,32,7,39,10,44);
    line("C",2,15,37,15,42,18,45);
    poly("A",54,27,59,23,59,36,56,42,53,45);
    line("S",1,58,29,58,37,55,42);
    // 黒い釜の縁とくぼみ
    disk("S","B",31,22,28.55,13.65,2);
    oval("K",31,22,25.35,12.2);
    oval("D",31,23,22.7,9.15);
    oval("B",32,24,15.3,5.6);
    arc("S",1,31,22,23,10.7,3.47,4.6);
    // 正面のボタンと液晶
    oval("S",40,41,12.1,8.5,-.31);
    oval("A",40,40,11.9,8.4,-.31);
    oval("C",40,40,10.75,7.25,-.31);
    panel("Q",34,39,12,6,-.32);
    panel("Z",35,39.5,10,4,-.32);
    panel("X",36,39.5,8,3,-.32);
    for(let i=0;i<3;i++){
      panel(i===2?"R":"S",35+4*i,46-1.3*i,3,2,-.32);
      panel(i===2?"P":"A",35+4*i,45-1.3*i,3,1,-.32);
    }
    // 後ろを支点に開くふた。持ち上がるほど手前の縁が奥へ移動する。
    const x=31-3*f,y=21-9*f,r=28.8-1.3*f,h=13.7-4*f,s=-f*.13;
    disk("S","K",x,y,r,h,4,s);
    disk("C","B",x,y-1,r,h,4,s);
    arc("A",2,x,y,r-.6,h,.1,3.1,s);
    oval("W",x-.8,y-2,r-1.45,h-1,s);
    arc("C",2,x,y-1,r-4,h-3,.1,1.73,s);
    arc("C",1,x,y-1,r-4,h-3,2.85,4.4,s);
    disk("W","A",x-5,y-4,9.65,4.8-1.45*f,2,s);
    oval("C",x-5,y-4,7.4,3.7-f,s);
    oval("B",x-5,y-4,5.2,2.1-.6*f,s);
    oval("D",x-5,y-3.5,4.3,1.3,s);
    line("C",2,x+8,y-3,x+16,y-7);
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
return ricecooker_iso;
},
function(){
const electricfan_iso = (() => {
  // 扇風機　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#5681ab", A: "#9dbdd8", C: "#cdeafa",
    W: "#fffef9", R: "#f43c49", b: "#1358a4", c: "#158de4", d: "#49d4ff",
    n: "#9ff8ff"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    disk("A","B",29,54,19.8,6.2,2);
    disk("C","S",29,53,19.4,6.3,2);
    oval("W",28,52,17.7,5.7);
    line("C",1,16,56,28,58,39,56);
    for(const [x,y,c] of [[30,56,"B"],[36,54,"c"],[42,52,"R"]])panel(c,x,y,4,2);
    disk("S","B",24,32,6,3,20);
    panel("A",19,36,8,16,.17);
    rect("C",20,36,3,16);
    rect("W",21,40,1,12);
    ball("BSACW",22,23,14.6,12.1,-.3);
    // 奥側の網。二重の枠の間にモーターの軸が通る。
    for(let i=7;i>=0;i--)oval(i>=6?"B":i>=4?"S":i===3?"A":"B",34-i,26-i*.5,21.4,21.9,-.34);
    oval("C",34,26,20.2,20.7,-.34);
    oval("W",34,26,18.65,19.45,-.34);
    const point=(u,v)=>[34+u*.84,26+v*.9-u*.29];
    for(let i=0;i<3;i++){
      const b=a+i*2*Math.PI/3,c=Math.cos(b),s=Math.sin(b);
      function path(color,...p){
        const q=[];
        for(let j=0;j<p.length;j+=2)q.push(...point(p[j]*c-p[j+1]*s,p[j]*s+p[j+1]*c));
        poly(color,...q);
      }
      path("b",-5,-1,-8,-7,-8,-13,-5,-18,1,-20,8,-18,11,-15,10,-11,4,-5,2,1);
      path("c",-5,-2,-7,-8,-7,-12,-4,-17,1,-19,7,-17,10,-15,9,-12,3,-6,1,-3);
      path("d",-5,-6,-6,-12,-3,-16,2,-18,7,-16,4,-12,1,-11,-2,-6);
      path("n",-5,-11,-3,-15,1,-17,3,-16,-2,-14);
    }
    // 回転する三枚羽の手前に固定した放射状の網と中心キャップ
    for(let i=0;i<10;i++){
      const b=i*Math.PI/5,u=Math.cos(b),v=Math.sin(b);
      curve(i<5?"A":"C",1,35,27,...point(12*u+2,12*v+1),...point(23*u,23*v));
    }
    arc("A",1,35,27,14.5,15.7,0,6.29,-.34);
    arc("C",1,35,27,14.5,15.7,2.9,5.4,-.34);
    arc("A",1,34,26,19,20,0,6.29,-.34);
    arc("W",1,34,26,20,21,3.1,5.1,-.34);
    oval("B",35,27,6.5,6.4,-.33);
    ball("ScdnCW",36,27,5.95,5.8,-.33);
    line("W",1,33,26,35,24);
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
return electricfan_iso;
},
function(){
const airconditioner_iso = (() => {
  // エアコン　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", U: "#44f075", L: "#baff73"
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
  function draw(t,a) {
    const f=pulse(t,6,18,48,63),lit=t>=4&&t<=64;
    // 室内機の上面から正面へ回り込む白いカバー
    poly("S",1,24,47,1,59,7,61,10,61,31,57,35,13,57,4,52,1,47);
    poly("A",1,24,47,1,59,7,61,10,59,30,14,53,2,47);
    poly("C",2,24,47,2,57,7,59,10,14,32,11,30);
    poly("W",4,24,47,3,55,7,11,29);
    line("W",1,3,24,12,29,14,33);
    poly("C",12,31,58,8,61,11,61,27,59,32,57,33,14,55,12,51);
    poly("W",13,32,58,10,60,12,60,21,55,29,15,49,13,47);
    panel("A",14,50,46,5);
    line("C",1,17,47,56,27);
    line("A",1,4,30,4,44,7,47);
    line("S",1,3,29,3,44,5,47,10,49);
    panel("B",51,26.5,7,3);
    panel(lit?"U":"D",52,26.5,5,2);
    if(lit)panel("L",52,26.5,4,1);
    // 吹き出し口をふさぐ羽板が下がってから角度を変える
    panel("B",14,50,45,6);
    panel("K",15,51,43,5);
    for(let x=19;x<=56;x+=9)panel("B",x,51-(x-15)/2,1,4);
    if(f<=.45){
      const y=50+Math.round(4*f);
      panel("A",14,y,45,5);
      panel("C",14,y,45,3);
      panel("W",17,y-1.5,37,1);
    }else{
      const s=1.65*pulse(t,21,31,35,47),y=50+Math.round(7*f+s),v=5-Math.round(s);
      poly("S",14,54,57,32.5,57+v,y-21.5,57+v,y-19.5,14+v,y+2,14,56);
      poly("C",14,54,57,32.5,57+v,y-21.5,14+v,y);
      line("W",1,15,54,56,33.5);
      panel("A",14+v,y,44,2);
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
return airconditioner_iso;
},
function(){
const vacuumcleaner_iso = (() => {
  // 掃除機　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478"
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
    const sweep=Math.round(3.5*Math.sin(a)),x=37+sweep,y=12+Math.round(sweep/2);
    // 本体背面から出たホースの上端が持ち手を追う
    const path=[22,31,9,5,x-5,0,x,y+3];
    curve("K",8,...path);
    curve("D",6,...path);
    curve("B",4,21,29,8,5,x-5,-1,x-1,y+2);
    for(let i=1;i<9;i++){
      const u=i/10,v=1-u,px=22*v**3+27*u*v*v+3*(x-5)*u*u*v+x*u**3;
      const py=31*v**3+15*u*v*v+(y+3)*u**3;
      const dx=-13*v*v+2*(x-14)*u*v+5*u*u,dy=-26*v*v-10*u*v+(y+3)*u*u;
      const h=3/Math.hypot(dx,dy);
      line("D",1,px+dy*h,py-dx*h,px-dy*h,py+dx*h);
      line("S",1,px+.72*dy*h,py-.72*dx*h-1,px-.3*dy*h,py+.3*dx*h-1);
    }
    // 赤い集じん部。奥側の足回りを先に描く。
    ball("DBS",23,40,8.1,8.1,-.35);
    ball("DDBS",17,38,16.5,12,.23);
    ball("MMERRP",17,34,16.2,11.4,.2);
    poly("E",9,32,20,34,32,34,32,42,27,45,14,43);
    line("M",2,18,42,24,44,32,40);
    arc("P",2,15,34,10,8,3.54,4.42);
    line("W",1,6,29,9,27,11,27);
    line("D",7,18,21,23,30);
    line("B",5,18,21,23,30);
    line("S",1,17,21,21,27);
    line("D",1,19,25,22,23);
    disk("S","M",23,30,7.25,4,3);
    oval("D",23,30,6.5,3.5);
    oval("S",23,29,5.5,2.7);
    line("A",1,19,28,21,27,24,27);
    for(const [cx,cy,r] of [[25,46,5.1],[10,41,9.85]]){
      oval("K",cx,cy,r,r*1.08,-.23);
      ball("DDBBS",cx,cy,r-.9,r*1.08-.9,-.23);
      oval("D",cx,cy,r*.67,r*.72,-.23);
      ball("BBSACW",cx,cy,r*.52,r*.61,-.23);
    }
    // 銀色の延長管と横長の床用ヘッド
    line("D",6,x+1,y+5,x+11,y+38);
    line("A",4,x+1,y+5,x+11,y+38);
    line("W",1,x,y+5,x+9,y+36);
    line("K",8,x,y+1,x+2,y+12);
    line("B",6,x,y+1,x+2,y+12);
    line("S",2,x-1,y+1,x,y+7);
    line("D",2,x+2,y+1,x+4,y+11);
    line("D",6,x+10,y+33,x+11,y+39);
    block("B","D","D",x+16,y+33,6,18,4,"K");
    panel("R",x+4,y+45,18,2);
    panel("P",x+4,y+45,12,1);
    line("S",2,x+2,y+41,x+15,y+35);
    line("A",1,x+4,y+41,x+8,y+39);
    ball("DBBS",x+10,y+37,4.45,3.6,-.3);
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
return vacuumcleaner_iso;
},
function(){
const iron_iso = (() => {
  // アイロン　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", M: "#7e1933", E: "#bf1c39", Y: "#fff28a",
    a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff",
    o: "#ff6b22"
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
  function draw(t,a) {
    const d=Math.round(2*(1-Math.cos(a))),dy=Math.round(d/2);
    function path(c,...p){poly(c,...p.map((v,i)=>v+(i%2?dy:d)));}
    function edge(c,w,...p){line(c,w,...p.map((v,i)=>v+(i%2?dy:d)));}
    // 磨かれた銀の底板の細い縁
    const sole=[3,30,22,20,43,32,53,41,59,51,59,53,44,54,30,52,20,48,3,40];
    for(let h=6;h>=0;h--)path(h>4?"B":h>2?"S":h>1?"A":"C",...sole.map((v,i)=>i%2?v+h:v));
    edge("W",1,6,42,22,50,35,54,48,55,56,54);
    for(let i=0;i<3;i++)edge("B",1,7+5*i,45+2.5*i,9+5*i,46+2.5*i);
    path("a",3,20,23,10,40,22,52,38,58,51,41,52,24,48,3,39);
    path("b",4,22,26,12,45,29,56,49,40,51,21,45,4,37);
    path("c",6,23,25,22,41,31,52,45,36,47,23,43,6,34);
    path("d",6,22,23,20,38,30,50,42,29,38,7,29);
    edge("n",2,8,25,19,24,34,29);
    path("W",4,35,21,43,35,47,49,48,55,46,58,50,51,52,35,51,22,48,4,39);
    path("S",55,45,58,49,58,51,55,47);
    edge("C",2,4,40,21,48,35,51,50,52,57,51);
    // 白い輪の奥はくり抜いたまま。根元は後端の青いタンクに重なる。
    path("B",5,22,6,9,12,4,21,1,31,5,39,10,48,26,52,39,39,30,32,18,22,14,16,16,15,26);
    path("",15,22,16,15,22,12,31,16,37,26,30,23,20,21);
    path("A",5,22,6,9,12,4,21,1,31,5,39,10,47,26,50,35,39,28,32,16,22,12,14,15,14,25);
    path("C",6,22,7,9,14,5,21,2,36,9,44,22,47,31,39,25,32,14,21,10,13,14,12,24);
    path("W",7,20,8,10,14,5,21,2,33,8,38,14,31,11,21,8,12,13,11,22);
    edge("S",3,34,8,39,11,39,14);
    edge("C",1,34,7,38,9);
    edge("b",2,6,19,11,21);
    path("c",6,21,11,24,11,26,6,25);
    edge("M",4,11,32,17,35);
    edge(t>=7&&t<33?"o":"E",2,11,32,17,35);
    if(t>=7&&t<33){edge("Y",1,11,31,17,34);edge("W",1,12,32,13,32);}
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
return iron_iso;
}
]);
