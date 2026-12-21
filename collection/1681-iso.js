window.pixelBatch("1681-iso",[
function(){
const orangejuice_iso = (() => {
  // オレンジジュース　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", S: "#818db3", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", J: "#bf4f19", O: "#f6750b", T: "#ff9511", G: "#ffbc29",
    Y: "#ffe355", I: "#ffcf78", F: "#fff2c8"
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
    const slosh=.095*Math.sin(a);
    // 厚手の底からわずかに開くタンブラー
    disk("C","B",31,52,17.52,8.48,2);
    oval("A",31,53,17.03,7.68);
    arc("W",2,31,52,14.75,6.9,.94,2.84);
    for(let y=51;y>=10;y--){
      const r=17.54+(52-y)*.065;
      oval("S",31,y,r,r*.455);
      oval("C",31-.96,y,r-1.56,r*.455-.63);
    }
    oval("S",31,10,20.46,9.66);
    oval("W",31,9,20.14,9.25);
    oval("A",31,10,18.92,7.68);
    oval("C",31,11,18.46,6.78);
    arc("S",1,31,12,16.15,6.24,3.66,5.87);
    oval("C",31,50,15.82,8.82);
    oval("J",31,49,14.83,8.2);
    for(let i=-16;i<=16;i++){
      const f=i/16.68,h=Math.sqrt(1-f*f),top=19+7.53*h+slosh*i;
      const x=31+i,bottom=48+7.85*h;
      const c=i<-14?"J":i<-11?"O":i<-9?"T":i<7?"G":i<11?"T":i<14?"O":"J";
      line("J",2,x,top-1,x-i*.117,bottom+1);
      line(c,2,x,top-1,x-i*.117,bottom-2);
      if(c==="G")line("T",2,x-i*.09,bottom-4-Math.max(0,i),x-i*.117,bottom-2);
    }
    oval("J",31,20,17.1,7.52,slosh);
    oval("G",31,19,17.16,7.31,slosh);
    oval("Y",29,18,14.55,6.2,slosh);
    arc("F",2,30,19,14.07,5.7,3.36,4.54,slosh);
    arc("I",1,31,18,14,6.07,-.32,.63,slosh);
    line("W",2,14,8,17,6,21,5);
    arc("W",1,31,10,19.2,8.27,.52,1.74);
    line("W",2,14,15,15,28,16,33);
    line("F",2,18,21,19,36);
    line("I",1,19,39,20,46);
    line("I",1,45,24,44,34);
    line("I",1,45,37,45,39);
    line("C",2,46,41,46,48,44,52);
    for(const [x,y,k] of [[-5,38,1],[0,30,2],[6,45,3],[1,42,4],[7,31,5],[-4,47,6]]){
      const px=31+x+Math.round(Math.sin(a+k)),py=y+Math.round(2.48*Math.cos(a+k));
      line("Y",1,px,py,px+1,py);
      dot("I",px,py+1);
    }
    if(t>6&&t<28)spark("W",18+Math.round((t-7)/16),Math.round(15+(t-7)*1.35),2);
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
return orangejuice_iso;
},
function(){
const beer_iso = (() => {
  // ビール　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", J: "#ad531d", O: "#db6b0b", T: "#f2900d",
    G: "#ffbf1b", Y: "#ffed76", I: "#ffe1ab", F: "#fffbd0"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const lift=pulse(t,1,18,24,49),h=Math.round(lift*2);
    // 大きな角形の取っ手
    line("D",9,39,21,52,26,58,32,58,46,53,51,40,50);
    line("S",7,39,20,52,25,57,31,57,45,52,50,40,49);
    line("A",5,39,19,52,24,56,30,56,44,51,49,40,48);
    line("C",3,40,19,52,25,56,30,56,43);
    line("W",1,45,20,53,24,57,30,57,38);
    line("C",1,44,47,51,47,54,44);
    // ジョッキの底と縦に走る面取り
    disk("C","B",24,51,20.81,9.66,3);
    oval("A",24,52,20.38,9.43);
    arc("C",2,23,51,18.34,8.63,.51,2.9);
    arc("W",1,22,51,17.47,9.12,1.56,2.73);
    for(let i=-20;i<=20;i++){
      const x=24+i,v=50+Math.round(9.54*Math.sqrt(1-(i/20.9)**2));
      rect(i<-17?"W":i<7?"C":i<20?"A":"S",x,17,1,v-16);
      if(Math.abs(i)>17)continue;
      const j=i+17, band=j%11;
      const c=j===0||j>31?"J":band===0?"O":band<=2?"T":band===3?"Y":j>24?"T":"G";
      rect("J",x,20,1,v-22);
      rect(c,x,20,1,v-24);
      if(band===1)line("I",1,x,v,x,v-2);
    }
    line("W",2,7,31,7,45);
    line("I",2,10,34,10,46);
    line("I",1,35,28,35,36);
    for(let j=0;j<7;j++){
      const y=50-Math.round(((t+j*11)%20)*1.43);
      const x=11+4*j+Math.round(Math.sin((t+j)*Math.PI/10));
      oval("Y",x,y,j%2?1.24:.49);
      dot("F",x,y-1);
    }
    // 泡の房。左端がグラスの外まで垂れる
    oval("B",24,21,21.57,10.07);
    oval("C",24,19-h,22.54,10.13+h);
    for(const [x,y,r,v] of [[34,15,10.12,9.14],[23,13,11.75,9.25],[12,16,10.28,8.85],[7,23,6.14,6.81],[8,30,4.72,7.51],[38,22,8.16,8.13],[20,22,11.78,8.98],[30,21,8.48,6.76]]){
      const shift=h*(y<18?1:y<25?.45:0);
      ball("AACCCFWWWW",x,y-shift,r,v+lift*.72);
    }
    oval("W",23,16-h,9.45,6.99);
    arc("C",2,12,14-h,7.67,6.1,1.22,2.47);
    arc("F",2,24,14-h,8.26,5.36,.05,1.59);
    arc("C",2,39,16-h,5.73,5.61,3.51,5.75);
    oval("W",38,16-h,5.14,5.13);
    oval("W",14,22-h*.4,5.65,4.17);
    arc("A",1,9,27-h*.4,4.5,4.96,-.47,1.19);
    arc("C",2,19,22-h*.4,6.45,6.05,1.77,2.95);
    oval("F",31,12-h,2.74,2.01);
    oval("C",36,17-h,2.41,1.72);
    oval("F",15,14-h,2.41,1.86);
    dot("W",16,14-h);
    line("W",2,4,32,4,45);
    line("C",1,6,37,6,49);
    arc("C",2,24,51,18.52,8.67,.87,1.84);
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
return beer_iso;
},
function(){
const redwine_iso = (() => {
  // ワイン　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#43152f", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#720027", E: "#a30033", R: "#da1545",
    P: "#ff7f7d", F: "#fffbd0", m: "#690c32", r: "#bd1540"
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
    const slosh=Math.sin(a)*.123;
    // 円盤形の台と透明な脚
    disk("A","B",32,56,17.88,6.23,1);
    oval("C",31,56,16.34,5.57);
    arc("W",2,30,55,13.8,4.08,2.12,4.48);
    arc("S",1,33,56,13.86,4.33,-.55,1.59);
    oval("A",32,55,8.52,3.14);
    tube("BSACW",32,38,4.7,32,46,3.23,32,53,3.31,32,55,5.16);
    line("W",2,31,42,31,53,28,55);
    line("C",1,29,56,36,56);
    // 薄いガラスのボウル
    ball("BSACCCW",32,22,23.69,19.84);
    for(let i=0;i<9;i++)oval("A",32,9+i,19.14+.45*i,8.54);
    oval("C",32,16,21.71,10.58);
    oval("W",32,9,19.63,8.86);
    oval("A",32,10,17.98,7.65);
    oval("C",32,11,17.85,6.77);
    arc("S",1,32,12,17.06,6.92,3.76,5.87);
    ball("DMMEER",32,23,20.75,15.32);
    oval("C",32,15,20.26,7.78,slosh);
    oval("m",32,22,20.48,8.53,slosh);
    oval("r",32,21,20.43,8.42,slosh);
    oval("E",31,20,18.51,7.72,slosh);
    arc("R",2,32,21,18.62,7.56,.35,1.37,slosh);
    arc("M",2,33,22,18.26,6.38,3.14,5.37,slosh);
    arc("P",1,32,21,19,7.82,-.54,.41,slosh);
    arc("C",1,32,10,19,8.48,.69,2.49);
    arc("W",1,32,10,19,8.48,1.68,2.49);
    curve("W",3,17,8,12,12,12,22);
    line("F",2,15,18,14,23,16,27);
    line("P",1,17,25,19,29);
    line("C",2,50,11,52,16);
    arc("P",2,33,22,16.72,12.77,.23,.95);
    line("R",2,20,31,25,34);
    arc("A",1,31,24,21.33,15,1.1,2.32);
    const x=32+Math.round(15*Math.sin(a)),y=21+Math.round(3.04*Math.cos(a));
    line("P",1,x-2,y,x+2,y);
    rect("W",x-1,y-1,2,2);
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
return redwine_iso;
},
function(){
const blackcoffee_iso = (() => {
  // ブラックコーヒー　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#532637", A: "#acbfdf", C: "#deeeff", W: "#fffefa",
    j: "#5e2223", H: "#8e3920", J: "#b2501e", O: "#d9711a", I: "#ffcf78",
    Q: "#0a4155", Z: "#007889", X: "#18bab6", z: "#8decd1"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const ripple=Math.round(5*Math.sin(a));
    // 右手前に張り出す陶器の持ち手
    arc("D",8,48,39,10.44,12.2,-2,2.15,.17);
    arc("Q",7,49,38,10.31,12.2,-2,2.15,.17);
    arc("Z",5,49,37,10.41,12.04,-2,1.74,.17);
    arc("X",3,49,36,10.11,11.69,-2,-.04,.17);
    arc("z",1,49,35,10.07,11.62,-1.53,-.45,.17);
    line("Q",4,44,48,50,51);
    disk("Q","D",25,51,14.46,6.58,3);
    arc("Z",1,25,53,14.1,6.33,1.08,2.45);
    for(let i=-23;i<=23;i++){
      const f=i/23.8,h=Math.sqrt(1-f*f),low=30+Math.round(h*27);
      for(let y=29;y<=low;y++){
        const v=(y-29)/28,z=Math.sqrt(Math.max(0,1-f*f-v*v));
        const lit=.75*z-.35*f-.45*v;
        const c=lit<.018?"Q":lit<.23?"Z":lit<.65?"X":"z";
        dot(c,25+i,y);
      }
    }
    curve("z",3,6,39,7,44,12,47);
    line("W",2,7,40,8,43);
    oval("Q",25,30,23.69,12.35);
    oval("W",25,28,23.54,11.37);
    oval("C",26,29,21.26,10.34);
    oval("H",25,29,20.33,9.51);
    oval("j",25,30,19.44,8.16);
    oval("K",26,30,17.39,7.32);
    arc("H",1,27,29,16,6.21,3.46,5.77);
    arc("J",2,25,30,17.95,7.38,2.94,3.76);
    line("I",1,10,28,13,26,15,26);
    arc("W",1,24,28,22.65,10.21,.8,2.47);
    curve("H",1,16+ripple,31,21+ripple,34,26+ripple,32);
    line("J",1,15+ripple,30,18+ripple,31,21+ripple,31);
    for(let i=0;i<2;i++){
      const f=(t+13*i)%30;
      for(let j=Math.max(0,f-14);j<=Math.min(13,f);j++){
        const x=20+i*11+Math.round(1.88*Math.sin(2*a-.53*j+i)),y=24-Math.round(1.42*j);
        rect(j>10?"W":"C",x,y,2,2);
        if(j<=10)rect("A",x-1,y,1,2);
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
        const color = x===size ? "" : ink[i] || (y-oy<16 || y-oy<20 && [i-1,i+1,i-size,i+size].some(n=>ink[n]==="A" || ink[n]==="C")) ? ink[i] :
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
return blackcoffee_iso;
},
function(){
const miso_iso = (() => {
  // みそ汁　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#2d1f37", B: "#46314f", S: "#745064", C: "#deeeff",
    W: "#fffefa", M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d",
    H: "#8e3920", J: "#ae542b", O: "#ce753b", T: "#e69c56", I: "#ffcf78",
    F: "#fff2c8", V: "#124135", N: "#167341", U: "#43b746", w: "#ffd49b"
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
    const motion=Math.round(1.52*Math.sin(a)),bob=Math.round(Math.cos(a));
    disk("D","M",32,53,16.84,7.67,3);
    arc("D",3,32,53,16.72,7.48,0,3.14);
    arc("R",1,32,55,16.46,7.35,1.89,2.49);
    // 黒漆の丸い胴。赤の反射を底の近くに残す
    for(let x=2;x<=62;x++){
      const f=(x-32)/30.4,h=Math.sqrt(1-f*f);
      const y=28+Math.round(30*h);
      rect("K",x,28,1,y-27);
      rect("D",x,28,1,y-29);
    }
    arc("M",2,32,42,25.74,12.44,.41,2.8);
    arc("E",1,32,42,25.94,12.66,1.96,2.81);
    poly("B",5,33,15,39,23,42,21,50,14,47,9,43);
    line("S",2,8,37,12,43,17,46);
    line("C",2,10,40,11,42);
    arc("B",2,32,38,25.93,11.8,.13,.82);
    oval("M",32,29,30.36,15.72);
    oval("R",32,28,30.27,14.64);
    oval("H",32,28,28.36,13.18);
    oval("J",32,30,27.35,11.88);
    oval("O",32,30,26.66,11.21);
    oval("T",31,29,24.76,9.18);
    arc("P",2,32,28,29.67,13.84,4.65,5.47);
    arc("F",1,32,28,29.14,13.8,3.7,4.25);
    arc("I",1,30,30,23.8,9.36,3.39,4.38);
    arc("P",1,32,28,29.69,14.25,1.34,2.08);
    // 半分沈んだ二切れの豆腐
    block("F","I","w",21+motion,20,7,8,5);
    line("W",2,15+motion,24,20+motion,21,23+motion,22);
    block("W","w","I",43,21+bob,7,5,4);
    line("F",1,40,28+bob,45,30+bob);
    line("I",2,17+motion,31,22+motion,33,25+motion,32);
    function leaf(...q){return q.map((n,j)=>j%2?n:n-motion);}
    poly("V",...leaf(10,27,15,28,16,32,13,31));
    poly("V",...leaf(25,31,32,24,37,26,35,30,34,31,38,33,35,36,30,37,27,35));
    poly("N",...leaf(27,32,31,26,36,26,31,31,35,34,30,35));
    line("U",1,...leaf(29,30,31,27,34,27));
    poly("V",...leaf(40,34,43,29,47,31,51,27,50,33,43,36));
    line("N",2,...leaf(43,33,46,33,49,30));
    dot("U",44-motion,32);
    for(let k=0;k<2;k++){
      const u=(Math.floor(t*28/32)+k*12)%28;
      for(let j=0;j<14;j++){
        const rise=u-j;
        if(rise<0||rise>13)continue;
        const x=22+18*k+Math.round(2*Math.sin(.44*rise-2*a)),y=22-Math.round(1.51*rise);
        rect(j>6?"W":"F",x,y,2,2);
        if(j<=6)rect("w",x+2,y,1,2);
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
        const color = x===size ? "" : ink[i] || (y-oy<12 || y-oy<18 && x-ox>16 && x-ox<47 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || "wWF".includes(ink[n]))) ? ink[i] :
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
return miso_iso;
},
function(){
const udon_iso = (() => {
  // うどん　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", A: "#acc2e4", C: "#daeafa", W: "#fffefa",
    H: "#8e3920", J: "#b2501e", O: "#d9711a", I: "#ffcf78", F: "#fff2c8",
    Q: "#0b255b", b: "#1347b2", c: "#319afd"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    disk("A","Q",32,54,15.21,6.77,3);
    arc("A",2,32,54,15.3,6.16,.83,2.69);
    // 白磁の高台と青い二重のふち
    for(let x=2;x<=62;x++){
      const f=(x-32)/30.75,h=Math.sqrt(1-f*f),bottom=28+Math.round(31.4*h);
      for(let y=28;y<=bottom;y++){
        const v=(y-28)/31.4,z=Math.sqrt(Math.max(0,1-v*v-f*f));
        let col=z<.165?"B":z-.43*f<.36?"A":z-.43*f<.59?"C":"W";
        if(y>=bottom-1)col="B";
        dot(col,x,y);
      }
    }
    arc("b",1,32,41,24.45,12.35,1.23,2.37);
    arc("b",4,32,33,28.29,14.65,.03,3.1);
    arc("c",1,32,33,28.88,14.08,.72,2.72);
    arc("Q",2,32,29,29.84,14.65,.01,3.14);
    oval("W",32,28,30.6,14.58);
    oval("b",32,28,28.92,13.21);
    oval("C",32,28,26.39,11.21);
    oval("H",32,29,26.04,10.47);
    oval("J",32,29,24.46,9.51);
    oval("O",32,30,22.91,8.42);
    // 麺の交点ごとに上側の一本を描き、つゆに沿ってゆっくりほどく
    const bob=Math.round(.85*Math.cos(a));
    function strand(...p){
      const q=p.map((v,j)=>j%2?v+bob:v+1.52*Math.sin(a+.43*(p[j+1]-28)));
      curve("J",5,...q.map((v,i)=>i%2?v+1:v));
      curve("I",4,...q);
      curve("F",2,...q.map((v,i)=>i%2?v-1:v));
    }
    strand(12,30,18,18,45,18,51,28);
    strand(18,32,18,23,48,19,46,32);
    strand(16,26,19,33,46,21,51,30);
    strand(14,31,16,20,27,20,30,23);
    strand(36,26,49,18,54,24,51,29);
    strand(24,32,24,22,37,22,43,32);
    strand(33,31,28,24,26,36,38,34);
    strand(14,28,9,35,21,35,24,32);
    strand(21,31,21,24,27,21,34,22);
    curve("W",2,15,27+bob,17,23+bob,20,22+bob);
    line("W",1,27,25+bob,30,24+bob,34,24+bob);
    arc("b",2,32,28,27.04,12.03,.23,2.89);
    arc("b",1,32,28,27.31,12.09,3.35,6.13);
    arc("W",1,32,28,29.42,14.13,.14,3);
    for(let k=0;k<3;k++){
      const beat=(t+k*8)%27;
      for(let j=0;j<=8;j++){
        const v=beat-j;
        if(v>12||v<0)continue;
        const x=19+13*k+Math.round(1.84*Math.cos(.54*v-2*a+k)),y=22-Math.round(1.62*v);
        rect("W",x,y,2,2);
        if(j>2)rect("A",x-1,y,1,2);
      }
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
        const color = x===size ? "" : ink[i] || (y-oy<13 || y-oy<19 && [i-1,i+1,i-size,i+size].some(n=>ink[n]==="A")) ? ink[i] :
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
return udon_iso;
},
function(){
const tonkatsu_iso = (() => {
  // とんかつ　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", j: "#5e2223", H: "#8e3920", J: "#b2501e", O: "#db6715",
    T: "#ef8f26", G: "#ffb838", Y: "#ffdb83", I: "#ffca66", F: "#fff2c8",
    t: "#ffdab7"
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
  function draw(t,a) {
    const split=.36+.64*pulse(t,5,20,26,44);
    const cuts=[-24,-15,-5,5,15,24];
    // 五切れ。断面は切り口のすぐ下に残し、衣は細かい起伏を付ける
    for(let piece=0;piece<5;piece++){
      const lo=cuts[piece],hi=cuts[piece+1],shift=piece===4?Math.round(5.42*split):0;
      for(let u=lo;u<=hi;u++){
        const m=(u-lo)/(hi-lo),w=14.53*Math.sqrt(1-((u+.35)/24.73)**2);
        for(let v=-Math.floor(w);v<=w;v++){
          const x=30+u-v+shift,y=26+(u+v)*.5+shift*.5;
          const crust=w-Math.abs(v),d=Math.min(hi-u,u-lo);
          const noise=Math.sin(u*97+v*77)*Math.cos(11*v-3*u);
          const round=1.57*Math.sin(m*Math.PI)+Math.min(2,crust*.53);
          const top=Math.round(y-round+noise*.44),base=Math.round(y+10+Math.min(0,crust-3)*.98);
          const edge=d===0||crust<1.01;
          rect("H",x,top,1,base-top+1);
          rect("j",x,base-1,1,2);
          rect(edge?"H":"J",x,top,1,base-top-2);
          if(v>0&&crust<1.01&&d>0)rect("J",x,top,1,Math.min(6,base-top-3));
          rect(edge?"J":"O",x,top,1,2);
          if(piece===3&&u===hi&&crust>1.7){
            const start=Math.round(y)-1+Math.max(0,Math.round(3.5-crust));
            rect(v<4?"F":"t",x,start,1,base-2-start);
            if((v+11)%6===0)dot("t",x,start+2);
          }
          if(edge)continue;
          const lit=crust<2||v>10?"O":v<0?"G":"T";
          dot(noise<-.79?"J":noise>.82?"I":lit,x,top);
          if(noise>.51)dot("G",x,top+1);
          if(noise<-.67&&crust>1)dot("O",x,top+1);
        }
      }
      for(const [u,v] of [[3,-6],[5,-2],[2,6],[6,7],[4,-10],[5,12]]){
        const s=u+lo,z=v+piece%3-1;
        if(Math.abs(z)+3>=14.53*Math.sqrt(1-(s/24.3)**2))continue;
        const x=30+s-z+shift,y=22+(s+z)*.5+shift*.5;
        line(z<1?"Y":"G",1,x-1,y,x+1,y-1);
        line(z<0?"I":"O",1,x+1,y,x+2,y);
      }
      if(piece===3){
        const w=Math.round(14.53*Math.sqrt(1-(hi/24.4)**2)),x=30+hi-w,y=26+(hi+w)*.5;
        line("H",2,x,y-1,x+2*w,y-1-w);
        line("J",1,x,y-2,x+2*w-1,y-2-w);
        line("j",1,x,y+1,x,y+8);
      }
    }
    for(const u of [-15,-5,5]){
      const w=Math.floor(14.53*Math.sqrt(1-(u/24.73)**2));
      const x=30+u-w,y=26+(u+w)*.5;
      line("H",2,x,y-2,x+2*w,y-2-w);
      line("J",1,x,y-3,x+2*w-1,y-3-w);
      line("j",1,x,y-1,x-1,y+6);
      line("H",1,x+1,y,x,y+5);
    }
    for(let x=1;x<=65;x++){
      for(let y=53;y>21;y--)if(at(x,y)){
        if(!at(x+1,y)&&!at(x-1,y))dot("",x,y);
        break;
      }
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
return tonkatsu_iso;
},
function(){
const meatball_iso = (() => {
  // ミートボール　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", M: "#681c20", E: "#972221", R: "#be351f",
    P: "#fa7541", H: "#68211e", J: "#9d3f20", O: "#d26025", T: "#e58b3d",
    I: "#ffcf78", F: "#fff2c8"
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
    const hop=Math.round(5*pulse(t,6,13,14,20)),squash=pulse(t,15,22,23,29);
    const run=pulse(t,11,24,27,40);
    const rx=28.33*(1+.06*squash),ry=27.41*(1-.12*squash),cy=59-ry-hop;
    // ひき肉の粗い粒とところどころくぼんだ輪郭
    for(let j=-28;j<=28;j++){
      for(let i=-31;i<=31;i++){
        const u=i/rx,v=j/ry,p=Math.atan2(v,u);
        const l=1+.021*Math.sin(13*p)+.017*Math.cos(19*p+2)+.009*Math.sin(32*p);
        if(u*u+v*v>l*l)continue;
        const z=Math.sqrt(Math.max(0,1-u*u-v*v));
        const noise=.082*Math.sin(.8*i+.23*j)*Math.cos(j*.76)+.105*Math.sin(.38*j-.59*i);
        const c=.58*z-.18*u-.39*v+noise;
        dot(c<.02?"H":c<.34?"J":c<.61?"O":"T",32+i,cy+j);
      }
    }
    for(const [x,y,r] of [[-19,7,4.1],[-12,13,3.4],[-6,17,3.8],[7,15,3.64],[13,10,5.29],[20,6,3.15],[2,20,2.45]]){
      const u=32+x*(1+.06*squash),v=cy+y*(1-.1*squash);
      ball(y>13?"HHJJO":"HJJOOT",u,v,r,r*.82,.24);
      line(y>13?"J":"T",1,u-1,v-1,u+1,v-2);
    }
    // 赤褐色のソースが三筋になってゆっくり垂れる
    const top=cy-ry+2;
    for(let i=-24;i<=24;i++){
      const u=i/24.62,h=Math.sqrt(1-u*u),y0=top+20*(1-h);
      const drip=6.81*Math.exp(-(((i+15)/3.8)**2))+9.64*Math.exp(-(((i-1)/4.67)**2))+7.21*Math.exp(-(((i-18)/3.75)**2));
      const y1=top+(20+5.46*h+drip)*(1+.13*run-.11*squash);
      for(let y=Math.round(y0);y<=y1;y++){
        const s=(y-y0)/(y1-y0),shade=.73*h-.23*u-.54*s+.12*Math.cos(i*.28+s*5);
        const c=y>y1-2||Math.abs(u)>.91?"M":shade<.11?"M":shade<.42?"E":"R";
        dot(c,32+i,y);
      }
    }
    const q=top+11+run*2;
    oval("P",19,q,6.42,3.95,-.54);
    oval("I",18,q,4.03,2.34,-.49);
    line("F",2,15,q,19,q-3,21,q-3);
    line("P",2,27,top+5,32,top+5);
    line("I",1,28,top+5,30,top+5);
    line("O",2,38,top+6,45,top+9,48,top+12);
    line("P",1,40,top+6,44,top+8);
    line("R",2,30,cy+1+run*2,33,cy+4+run*2);
    line("T",2,31,cy+3+run*2,33,cy+4+run*2);
    line("R",2,48,cy-5+run*2,49,cy-2+run*2);
    line("O",1,15,cy-4+run*2,17,cy-2+run*2);
    if(run>.22)spark("I",18+Math.round(run*6),q,3);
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
return meatball_iso;
},
function(){
const rollcake_iso = (() => {
  // ロールケーキ　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e", O: "#db6d20",
    T: "#f19a41", G: "#ffb12c", Y: "#ffe579", I: "#ffdb84", F: "#fff2d2"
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
    const spring=pulse(t,5,16,17,27)-.27*pulse(t,25,31,33,42);
    const rx=21.25*(1+.043*spring),ry=22.65*(1-.104*spring),cy=59-ry;
    const s=.213;
    // 奥の焼き面。切り口と奥で少しずつ弾み方が変わる
    for(let j=18;j>=0;j--){
      const x=21+j,y=cy-j*.5-spring*j*.052;
      const r=rx-.55*j/18+Math.sin(j*.33)*.32;
      for(let h=Math.ceil(-r);h<=r;h++){
        const f=h/r,d=ry*Math.sqrt(1-f*f),mid=y+h*s;
        for(let k=Math.ceil(mid-d);k<=mid+d;k++){
          const v=(k-mid)/ry,light=-.41*f-.78*v-.08*j/18;
          const c=light<-.29?"H":light<.05?"J":light<.32?"O":light<.59?"T":light<.78?"G":"I";
          dot(j>16&&c==="I"?"T":c,x+h,k);
        }
      }
    }
    line("Y",2,25,cy-24,31,cy-27,34,cy-27);
    line("T",1,35,cy-22,40,cy-24);
    line("J",2,48,cy-9,50,cy-10);
    line("O",2,48,cy+3,52,cy+1);
    line("J",1,52,cy+5,54,cy+3);
    line("T",1,45,cy-2,48,cy-4);
    line("I",2,37,cy-23,40,cy-22);
    line("G",1,32,cy-20,34,cy-19);
    line("G",1,42,cy-19,46,cy-17);
    // 海綿状のスポンジと白い渦
    oval("H",21,cy,rx+.12,ry+.36,s);
    oval("T",20,cy-.35,rx-1.3,ry-1.32,s);
    oval("I",20,cy-1,rx-2.11,ry-2.12,s);
    arc("Y",2,20,cy-1,rx-3.32,ry-3,2.42,5.12,s);
    arc("G",2,20,cy,rx-2.6,ry-2.5,.1,1.24,s);
    const spiral=[];
    for(let i=0;i<=88;i++){
      const theta=1.04+i*.115,r=15.52-i*.164;
      const u=Math.cos(theta)*r*rx/21;
      spiral.push(20+u,cy+Math.sin(theta)*r*ry/21+u*s);
    }
    line("G",8,...spiral);
    line("O",5,...spiral.map((n,i)=>n+(i%2?.68:0)));
    line("F",5,...spiral);
    line("W",3,...spiral.map((n,i)=>n-(i%2?1.48:.42)));
    oval("W",20,cy,3.07,2.75);
    for(const [x,y] of [[-16,-4],[-10,-12],[0,-16],[13,-7],[12,10],[4,15],[-9,13],[-4,6],[6,-5]]){
      const py=cy+y*ry/22+s*x;
      if(at(20+x,py)==="I"||at(20+x,py)==="G")dot("T",20+x,py);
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
return rollcake_iso;
},
function(){
const daifuku_iso = (() => {
  // 大福　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#482d50", B: "#826182", S: "#a37da6", A: "#c4abc9",
    C: "#e5d3e3", W: "#fffdf4", F: "#fff0ed"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const press=pulse(t,5,18,20,33)-.28*pulse(t,32,38,41,48);
    const rx=28.84*(1+.075*press),ry=21.32*(1-.16*press),cy=54-ry;
    for(let j=Math.ceil(-rx);j<=rx;j++){
      const u=j/(Math.floor(rx)+.56),h=Math.sqrt(1-u*u),dent=Math.exp(-((u/.38)**2));
      const crown=ry*(1.065-.15*press*dent)*Math.pow(h,.91);
      const base=ry*Math.pow(h,1.08);
      const top=Math.round(cy-crown);
      for(let k=top-cy;k<=base+.5;k++){
        const v=k/(k<0?crown:base),z=Math.sqrt(Math.max(0,1-v*v))*h;
        const scatter=.019*Math.cos(j*.81+k*.22)+.018*Math.cos(j*.45-k*.69);
        const light=.16+.45*z-.21*u-.55*v+scatter-.083*press*dent;
        const c=light<-.12?"D":light<.03?"B":light<.19?"S":light<.46?"A":light<.61?"C":light<.71?"F":"W";
        dot(c,31+j,cy+k);
      }
    }
    // 打ち粉のまだらと横に伸びた柔らかい折れ目
    const point=(x,y)=>[31+x*rx/29,cy+y*ry/21+press*.84*Math.exp(-((x/10)**2))];
    for(const [x,y,r] of [[-16,-7,1.4],[-12,-13,.83],[-7,-5,1.65],[-11,-3,2.71],[-17,1,2.15],[9,-8,1.58],[15,-1,2.48],[4,-13,1.82],[1,-3,1.1],[-21,-3,.96]]){
      oval("F",...point(x,y),r*1.12,r*.82,.13);
    }
    for(const [x,y,c] of [[-16,-8,"C"],[-12,-10,"C"],[-6,-11,"C"],[4,-6,"C"],[-13,1,"W"],[0,-4,"A"],[-9,-2,"W"],[-21,1,"W"],[14,6,"F"],[19,4,"C"],[-16,7,"C"],[11,-6,"W"]]){
      line(c,1,...point(x,y),...point(x+1,y));
    }
    curve("C",2,...point(-21,4),...point(-17,7),...point(-13,7));
    line("A",1,...point(-17,8),...point(-12,10));
    if(press>.25){
      const w=8*Math.sqrt(press);
      curve("F",3,...point(-w,-12),...point(0,-7+press*2),...point(w,-12));
      curve("C",1,...point(-w*.72,-11),...point(0,-7+press*2),...point(w*.62,-10));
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
return daifuku_iso;
}
]);
