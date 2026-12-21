window.pixelBatch("1491-iso",[
function(){
const logout_iso = (() => {
  // ログアウト　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ff8a14", G: "#ffb72a", Y: "#ffeb67", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const f=pulse(t,4,16,24,39),travel=Math.round(5*f);
    // 青い出入口の敷居、柱と上枠
    block("d","a","b",30,41,6,27,4,"c");
    line("n",1,4,55,29,42);
    block("b","a","c",30,4,6,5,13,"d");
    block("b","a","c",30,31,6,5,12,"d");
    block("c","a","b",8,15,6,5,39,"c");
    block("d","a","c",30,3,6,27,7,"n");
    line("W",2,6,16,27,5);
    line("b",2,11,25,34,13);
    // 開き加減で扉の厚みと見付け幅を変える
    const x=20+Math.round(4*f),y=20-Math.round(3*f);
    poly("a",6,21,x-3,y-3,x,y,x,y+41,7,60,4,57,4,22);
    poly("b",7,23,x,y,x,y+40,7,59);
    poly("c",7,23,x-2,y+1,x-2,y+36,7,57);
    poly("d",7,23,x-2,y+1,x-2,y+13,7,44);
    line("n",2,8,24,x-3,y+2);
    line("W",1,9,26,x-6,y+4);
    ball("HJOGY",x-5,40-Math.round(2*f),2.65,2.75);
    dot("W",x-6,38-Math.round(2*f));
    // 厚い矢印の先端が右手前へ出る
    const p=(...q)=>q.map((v,i)=>v+(i%2?Math.round(travel*.4):travel));
    const arrow=p(21,25,39,31,39,21,57,42,39,54,39,45,21,39);
    for(let j=4;j>=0;j--)poly(j===4?"K":j>2?"H":j?"J":"O",...arrow.map((v,i)=>v+(i%2?j:-j*.56)));
    poly("G",...p(22,26,40,32,40,23,55,41,40,51,40,43,22,37));
    poly("Y",...p(22,26,40,32,40,23,54,40,40,36,22,30));
    line("W",1,...p(24,27,39,32,40,32,40,26));
    line("T",2,...p(25,37,41,42,42,48,52,42));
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
return logout_iso;
},
function(){
const fullscreenexit_iso = (() => {
  // 全画面を解除　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function draw(t,a) {
    const step=Math.round(3*pulse(t,5,15,22,35)-pulse(t,35,37,38,42));
    // 四つの内向きの角。各パーツの上面と左の側面
    for(const v of [-1,1])for(const u of [-1,1]){
      const x=34+u*(8-step),y=32+v*(8-step)-Math.round((x-34)*.235);
      const p=(i,j)=>[x+u*i,y+v*j-u*Math.floor(i/4)];
      const inside=(i,j)=>!(i>8&&j>8||i+j<2||i-j>16||j-i>15||i>16&&j>6&&i+j>24||j>15&&i>6&&i+j>23);
      for(let z=4;z>0;z--){
        const c=z===4?"a":z>=2?"b":"d";
        for(let i=0;i<=18;i++)for(let j=0;j<=17;j++){
          if(!inside(i,j))continue;
          const [l,h]=p(i,j);
          dot(c,l-z,h-z*.5);
        }
      }
      for(let i=0;i<=18;i++)for(let j=0;j<=17;j++){
        if(!inside(i,j))continue;
        const dx=u>0?i:(j>8?8:18)-i,dy=v>0?j:(i>8?8:17)-j;
        const nearX=u>0?(j>8?8:18)-i:i,nearY=v>0?(i>8?8:17)-j:j;
        const c=dy===0?"W":dy<2||dx===0?"n":nearY===0||nearX===0?"b":dy<4||dx<2?"d":"c";
        dot(c,...p(i,j));
      }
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
return fullscreenexit_iso;
},
function(){
const hidden_iso = (() => {
  // 非表示　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#453049", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", I: "#ffada0", a: "#143478", b: "#1959be", c: "#1f91f4",
    n: "#abefff"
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
    const cover=pulse(t,6,19,33,46);
    const slope=-.235;
    // 青灰色の目の厚い輪郭
    for(let z=5;z>=0;z--)for(let i=-28;i<=28;i++){
      const h=17.35*(1-(Math.abs(i)/30)**1.86),x=34+i-z,y=32+slope*i-.5*z;
      for(let j=Math.round(y-h)-y;j<=Math.round(y+h)-y;j++){
        let c=z===5?"D":z>2?"B":z?"S":j<0?"A":"S";
        if(!z){
          const d=h-Math.abs(j);
          if(d<1.6)c=j>0?"B":"S";
          if(d>4)c="B";
          if(d>6&&Math.abs(i)<23)c=j<0?"C":"W";
          if(j<0&&d>2&&d<3.35)c="C";
        }
        dot(c,x,y+j);
      }
    }
    const dim=cover>.51;
    oval(dim?"D":"a",34,32,13.45,13.3,slope);
    oval(dim?"B":"c",34,32,11.65,11.55,slope);
    arc(dim?"S":"b",3,34,32,10.35,10,3.15,5.84,slope);
    arc(dim?"A":"n",2,34,32,10.55,10.5,.5,1.96,slope);
    oval("K",34,32,7.9,8.14,slope);
    oval(dim?"S":"W",29,27,3.5,3.24,slope);
    dot(dim?"A":"W",40,36);
    // 赤い斜線は両端へ伸びる
    const scale=.76+.24*cover,x=21.85*scale,y=24.6*scale;
    for(const [z,w,c] of [[2,11,"K"],[1,10,"M"],[0,9,"E"],[-1,7,"R"],[-2,4,"P"]]){
      line(c,w,34-x,32+y+z,34+x,32-y+z);
    }
    line("I",2,33-x,30+y,33+x,30-y);
    line("W",2,33+.68*x,30-.68*y,33+x,30-y);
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
return hidden_iso;
},
function(){
const paste_iso = (() => {
  // 貼り付け　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#5a5886", S: "#8189b7", A: "#afbde0",
    C: "#d8e3ff", W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", I: "#fff0a1", b: "#2340a2", c: "#336ad7",
    d: "#6f9fff", n: "#9cdbff"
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
  function draw(t,a) {
    const insert=pulse(t,5,17,35,44),y=-Math.round(5*(1-insert));
    // 厚い黄土色のボードと縁の面取り
    const back=[8,21,11,17,40,4,44,6,44,47,41,50,11,63,8,61];
    for(let z=6;z>=0;z--){
      poly(z===6?"H":z>1?"J":"O",...back.map((n,i)=>n-z*(i%2?.5:1)));
    }
    poly("G",8,22,11,18,39,5,43,7,43,45,41,48,11,61,8,59);
    line("T",2,6,19,11,15,37,4);
    line("I",2,9,19,12,17,24,12);
    line("O",1,5,24,5,57);
    panel("J",13,24,26,33,-.45);
    panel("T",14,25,25,31,-.45);
    // 銀のクリップと丸い穴
    panel("B",13,16,26,10,-.43);
    panel("S",13,14,26,10,-.43);
    panel("C",15,14,23,7,-.43);
    line("W",2,16,14,34,6);
    panel("A",16,19,21,3,-.43);
    oval("S",24,10,6.85,6.85,-.26);
    oval("C",25,10,6.25,6.3,-.24);
    oval("D",25,10,3.35,3.6,-.21);
    oval("A",26,11,2.3,2.4,-.21);
    line("W",2,21,8,24,5);
    // 折り返しが手前の一枚に重なる
    const p=(...q)=>q.map((v,i)=>i%2?v+y:v);
    const page=p(25,31,49,20,60,26,60,49,27,63,25,61);
    for(let z=3;z>=0;z--)poly(z===3?"B":z?"S":"A",...page.map((n,i)=>n-z*(i%2?.5:1)));
    poly("C",...p(26,31,49,21,59,27,59,47,26,61));
    poly("W",...p(27,32,49,22,57,28,57,42,48,50,27,59));
    poly("b",...p(48,20,60,26,48,32));
    poly("d",...p(49,21,59,26,49,30));
    line("n",1,...p(49,23,49,29,56,26));
    for(let i=0;i<4;i++){
      const w=Math.round([13,21,22,16][i]*pulse(t,12+3*i,19+3*i,34+i,40+i));
      if(w){
        panel("b",31,38+5*i+y,w,3,-.435);
        panel("c",31,38+5*i+y,w,2,-.435);
      }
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
return paste_iso;
},
function(){
const zoomin_iso = (() => {
  // 拡大　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 13, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
  function draw(t,a) {
    const pop=pulse(t,3,10,12,19)-.26*pulse(t,19,22,23,27),zoom=pulse(t,9,18,24,34);
    const x=26-Math.round(zoom),y=25-Math.round(zoom),r=21.45*(1+.105*zoom),h=r*.94,s=-.178;
    // 濃紺の柄と金属の付け根
    tube("DBSA",35,37,5.3,47,47,5.77);
    tube("Dabc",41,44,7.35,52,54,6.95);
    line("b",3,42,41,54,52);
    line("d",2,45,43,52,49);
    line("D",3,36,47,46,37);
    line("S",1,36,45,44,37);
    oval("a",54,54,4.55,3.95,-.45);
    line("b",2,52,55,55,52);
    // 奥行きのあるレンズ枠
    for(let j=5;j>=0;j--)oval(j>3?"D":j>1?"a":"b",x-j,y-.5*j,r,h,s);
    arc("c",2,x-3,y-2,r-1.65,h-1.6,3.15,5.12,s);
    oval("c",x,y,r-.6,h-.6,s);
    arc("d",2,x,y,r-1.5,h-1.5,2.86,5.74,s);
    arc("W",2,x,y,r-1.6,h-1.6,3.57,4.38,s);
    arc("a",3,x,y,r-1.8,h-1.6,.1,2.02,s);
    oval("a",x,y,r-4,h-4,s);
    oval("W",x,y+1,r-5,h-5,s);
    oval("n",x+1,y+2,r-6,h-6,s);
    oval("C",x,y+1,r-7.7,h-7,s);
    arc("W",2,x,y,r-7,h-7,3.14,4.42,s);
    arc("A",1,x,y+1,r-6,h-6,.42,1.2,s);
    // 先にプラスが跳ね、少し遅れて外枠も広がる
    const u=x+1,v=y+1-Math.round(2*pop),size=Math.round(9*(1+.18*pop));
    for(const [d,w,c] of [[2,7,"D"],[1,7,"a"],[0,6,"b"],[-1,4,"c"]]){
      line(c,w,u-size,v+d-size*s,u+size,v+d+size*s);
      line(c,w,u,v+d-size,u,v+d+size);
    }
    line("d",1,u-1,v-size-1,u-1,v-3);
    line("d",1,u-size,v,u-3,v-2);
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
return zoomin_iso;
},
function(){
const barcodescan_iso = (() => {
  // バーコード読み取り　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", S: "#7182ad", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    P: "#ff7371", V: "#0a4533", N: "#0b753c", U: "#0faf4a", L: "#80f36b",
    X: "#31d65c", a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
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
  function draw(t,a) {
    const done=t>=31&&t<44,colors=done?"VNUXL":"abcdn";
    const p=(x,y)=>[x,y-Math.round((x-32)*.235)];
    // 四つの角は、読み取りが済んだ少しの間だけ緑
    for(const side of [-1,1])for(const end of [-1,1]){
      const x=33+side*25,y=32+end*20;
      const pts=[...p(x,y-end*10),...p(x,y),...p(x-side*11,y)];
      for(const [z,w,i] of [[3,8,0],[2,8,1],[1,7,2],[0,6,3]]){
        line(colors[i],w,...pts.map((n,j)=>n-z*(j%2?.5:1)));
      }
      line(colors[4],2,...pts.map((n,j)=>n-(j%2?1:2)));
      line("W",1,...p(x-1,y-1),...p(x-side*8-1,y-1));
    }
    // 幅の違う八本のバー
    for(const [u,w] of [[15,2],[20,1],[24,3],[30,1],[34,2],[39,1],[43,1],[47,2]]){
      const [x,y]=p(u,22);
      rect("K",x,y,w,20);
      if(w>1){
        rect("a",x,y,w-1,17);
        if(w===3||u===34)rect("S",x,y,2,3);
      }
    }
    if(t<=30||t>=47){
      const y=t>=47?21:21+Math.round(21*t/30);
      const ray=[...p(6,y),...p(59,y)];
      line("M",7,...ray);
      line("E",5,...ray.map((n,j)=>j%2?n-1:n));
      line("P",2,...p(6,y-2),...p(59,y-2));
      line("W",1,...p(8,y-2),...p(25,y-2));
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
return barcodescan_iso;
},
function(){
const navigation_iso = (() => {
  // 方角ナビ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
    const swing=3*pulse(t,3,12,14,23)-3*pulse(t,23,29,30,38)+1.4*pulse(t,38,44,45,51);
    const p=(...q)=>turn(31,32,Math.round(swing)*.051,...q).map(Math.round);
    const corners=p(5,31,55,6,57,6,57,9,33,58,30,58,24,38,5,34);
    // 立ち上がった稜線と、切れ込みの深い側面
    for(let z=5;z>=0;z--)poly(z>2?"a":"b",...corners.map((n,i)=>n+(i%2?z:-Math.round(z*.42))));
    poly("c",...p(5,31,55,6,57,6,25,36,7,34));
    poly("d",...p(7,31,54,8,48,14,25,33,12,33));
    line("n",2,...p(10,30,52,9));
    line("W",2,...p(12,29,29,21));
    poly("a",...p(25,36,56,7,57,9,33,58,30,57));
    poly("b",...p(26,36,56,7,55,11,31,56));
    poly("c",...p(26,36,54,10,31,50));
    poly("d",...p(26,37,31,44,31,52));
    line("n",1,...p(25,35,55,8));
    line("W",1,...p(29,31,37,24));
    const gleam=Math.round(3*pulse(t,50,54,55,60));
    if(gleam)spark("W",...p(51,12),gleam);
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
return navigation_iso;
},
function(){
const draghandle_iso = (() => {
  // ドラッグハンドル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
    const drag=pulse(t,13,22,28,39);
    for(let i=0;i<6;i++){
      const x=22+(i%2)*21+Math.round(4*drag);
      const y=18+Math.floor(i/2)*18-(i%2)*7-Math.round(3*drag);
      const f=pulse(t,2*i+1,2*i+5,29+i,34+i),lit=f>.42;
      // 丸い頭と、左奥に回る台座の厚み
      for(let z=3;z>=0;z--){
        oval(lit?z>1?"a":"b":z>1?"D":"B",x-z,y-z*.5,7.35,6.54,-.2);
      }
      ball(lit?"abcdnn":"DBSACC",x,y-.5,7.14,6.45,-.22);
      arc(lit?"d":"A",2,x,y,6.3,5.7,3.14,5.35,-.21);
      oval("W",x-2,y-3,2.75,1.44,-.41);
      if(f>0&&f<=.74)spark("W",x-2,y-3,2);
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
return draghandle_iso;
},
function(){
const codebrackets_iso = (() => {
  // コード　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", W: "#fffefd", V: "#0a4533", N: "#0b753c", U: "#0faf4a",
    L: "#80f36b", X: "#31d65c", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
  function draw(t,a) {
    const spread=pulse(t,5,16,25,38),gap=Math.round(2*spread);
    // 山かっこの奥に紺の厚みをつけ、上の稜線を光らせる
    for(const side of [-1,1]){
      const d=side*gap,x=32+side*18+d,u=32+Math.round(side*24.5)+d;
      const y=32-side*4,v=32-side*7;
      const pts=[x,y-13,u,v,x,y+13];
      for(const [z,w,c] of [[3,7,"a"],[2,7,"b"],[1,7,"b"],[0,7,"c"]]){
        line(c,w,...pts.map((n,j)=>n-z*(j%2?.5:1)));
      }
      line("d",4,x-1,y-15,u-1,v-2,x-1,y+11);
      line("n",2,x-2,y-15,u-2,v-2);
      line("W",1,x-2,y-15,x+(u-x)*.58-2,y-15+(v-y+13)*.58);
      line("b",1,u+side*3,v+1,x+side*3,y+14);
    }
    // 中央の線は開く間に上下へ伸びる
    const h=24*(.82+.18*spread),r=7.15*(.69+.11*spread);
    for(const [z,w,c] of [[3,7,"V"],[2,7,"N"],[1,7,"U"],[0,6,"X"]]){
      line(c,w,32-r-z,32+h-.5*z,32+r-z,32-h-.5*z);
    }
    line("L",3,31-r,30+h,31+r,30-h);
    line("W",2,31+r,30-h,30+r,35-h);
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
return codebrackets_iso;
},
function(){
const signaloffline_iso = (() => {
  // 通信切断　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", I: "#ffada0"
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
    const disconnect=pulse(t,5,24,35,49);
    const dim={B:"D",S:"B",A:"B",C:"S",W:"A"};
    // 外から一段ずつ暗くなる三つの波と、手前の丸い受信点
    for(let i=0;i<4;i++){
      const muted=disconnect>.14+i*.23;
      const tone=c=>muted&&dim[c]?dim[c]:c;
      if(i===3){
        for(let z=3;z>0;z--)oval(tone(z<3?"B":"D"),34-z,57-z/2,5.9,5.6,-.24);
        ball(muted?"DDBBSA":"DBSAACW",34,57,5.9,5.6,-.24);
        continue;
      }
      const r=36-i*12,s=-.18;
      const band=(c,w,x,y,lo=3.92,hi=5.50)=>arc(tone(c),w,x+i-2,y+2*i-4,r,r*.98,lo,hi,s);
      band("D",6,32,52.5);
      band("B",6,33,52.5);
      band("S",6,34,53);
      band("B",6,34,54);
      band("A",5,34,53);
      band("C",3,34,51);
      band("W",1,34,50,4.04,4.72);
    }
    // 赤色の斜線を伸ばし、左下から右上へ白い光を通す
    const extent=.68+.32*disconnect,x=22*extent,y=24*extent;
    for(const [z,w,c] of [[0,10,"K"],[1,9,"M"],[0,8,"E"],[-1,7,"R"],[-2,4,"P"]]){
      line(c,w,34-x,32+y+z,34+x,32-y+z);
    }
    line("I",2,33-x,30+y,33+x,30-y);
    line("W",2,33+.6*x,30-.6*y,33+x,30-y);
    if(t>=22&&t<=33){
      const u=(10+3*(t-22)-25)/20;
      spark("I",34+u*x,32-u*y,2);
      spark("W",34+u*x,32-u*y,1);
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
return signaloffline_iso;
}
]);
