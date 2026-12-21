window.pixelBatch("1661-iso",[
function(){
const jumprope_iso = (() => {
  // なわとび　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743", P: "#ff7f7d",
    H: "#883b20", J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76"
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
    const wave=Math.sin(a),bounce=Math.round(2*wave);
    const rope=[];
    // ひもの両端はグリップに固定し、たるみを中央へ伝える
    for(let i=0;i<=66;i++){
      const u=i/66,b=Math.sin(u*Math.PI),x=-21*Math.cos(u*Math.PI)+3.6*wave*b;
      const y=30+19*b+2.5*Math.sin(2*Math.PI*u+a)-1.7*wave-.2*x+bounce*(1-2*u);
      rope.push(32+x,y);
    }
    line("H",6,...rope);
    line("O",5,...rope);
    line("G",3,...rope.map((n,j)=>j%2?n-1:n));
    for(let i=0;i<66;i++){
      if(i%9===3)dot("T",rope[2*i],rope[2*i+1]-1);
      if(i%8<4)dot("Y",rope[2*i],rope[2*i+1]-2);
    }
    // 銀のカラーと丸いグリップ
    for(const s of [-1,1]){
      const x=32+s*21,y=30-s*(4+bounce);
      const angle=s<0?.17+.115*wave:-.19-.115*Math.sin(a-1);
      const p=(...v)=>turn(x,y,angle,...v.map((n,i)=>n+(i%2?y:x)));
      tube("HJOTG",...p(0,1),3.45,...p(0,-5),4.2);
      tube("DBSA",...p(0,-4),5.1,...p(0,-8),5.78);
      line("A",2,...p(-5,-4,-1,-3,4,-4));
      tube("MMERRP",...p(0,-8),6.67,...p(0,-21),7.35);
      line("P",2,...p(-4,-11,-4,-22,-2,-25));
      line("W",1,...p(-4,-22,-2,-25));
      line("M",2,...p(-6,-8,-2,-7,5,-8));
      line("R",2,...p(-5,-9,-1,-8,5,-9));
      line("A",2,...p(-5,-4,0,-3,5,-4));
      line("S",1,...p(-5,-3,0,-2,5,-3));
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
return jumprope_iso;
},
function(){
const soccergoal_iso = (() => {
  // サッカーゴール　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#445379", S: "#8ea4c4", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb"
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
    // 長方形の枠から奥へ張ったネット
    const knot=(i,j)=>{
      const time=t-Math.abs(3.5-i)*1.5;
      const tension=pulse(time,3,12,13,24)-.38*pulse(time,21,28,29,36);
      const drift=4*tension*Math.sin(Math.PI*i/7)*Math.sin(Math.PI*j/5);
      return [11+6*i-1.45*j-Math.round(drift),23-3*i+5.6*j-Math.round(.63*drift)];
    };
    line("K",6,4,51,46,30,59,36);
    line("B",4,4,51,46,30,59,36);
    line("A",2,4,50,46,29,59,35);
    line("B",3,5,50,17,56);
    line("S",1,6,49,17,55);
    for(let side of [0,7]){
      const x=17+6*side,y=26-3*side;
      for(let j=0;j<=5;j++)line("S",1,x,y+6*j,...knot(side,j));
      line("D",3,...knot(side,0),...knot(side,5));
      line("B",2,...knot(side,0),...knot(side,5));
    }
    for(let i=0;i<=7;i++)for(let j=0;j<=5;j++){
      const p=knot(i,j);
      if(i<7)line("S",1,...p,...knot(i+1,j));
      if(j<5)line("B",1,...p,...knot(i,j+1));
      if(j===0)line("A",1,...p,17+6*i,26-3*i);
      dot("A",...p);
    }
    // 白い枠を一番手前に
    for(let i=0;i<=7;i+=7){
      const x=17+6*i,y=26-3*i;
      line("K",9,x,y,x,y+31);
      rect("B",x-3,y,7,32);
      rect("A",x-3,y,6,32);
      rect("C",x-3,y,4,32);
      line("W",1,x-1,y,x-1,y+29);
      oval("B",x,y+31,3.4,2.45);
      oval("C",x-1,y+30,2.65,1.8);
    }
    line("K",9,17,26,59,5);
    tube("BSACW",17,26,3.2,59,5,3.25);
    line("W",2,17,25,58,4);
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
        const color = x===size ? "" : ink[i] || (true) ? ink[i] :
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
return soccergoal_iso;
},
function(){
const basketballhoop_iso = (() => {
  // バスケットゴール　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", Q: "#104a64", a: "#15295e", c: "#148cef", d: "#4dcfff",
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
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function draw(t,a) {
    const hit=pulse(t,6,12,14,22),wind=pulse(t,9,17,19,29)-.48*pulse(t,25,31,33,42);
    const s=-.285;
    // 青いバックボードに入った小さな狙い枠
    for(let j=4;j>=0;j--){
      const x=5-j,y=22-2.5-j*.5;
      panel(j>1?"B":"S",x,y,52,29,s);
      panel(j>1?"B":"S",x+2,y-3,48,34,s);
    }
    panel("a",6,19,50,28,s);
    panel("c",8,20,46,25,s);
    poly("d",8,21,52,8,23,40,8,44);
    line("n",2,11,30,21,18);
    line("W",2,12,25,17,19);
    panel("W",18,26,24,2,s);
    rect("W",18,26,2,13);
    rect("W",40,20,2,13);
    panel("W",18,38,24,2,s);
    panel("D",25,33,13,7,s);
    // 取り付け部から手前にせり出すリング
    const y=38+Math.round(2*hit),x=40;
    arc("M",5,x,y,17.25,7.87,3.05,6.44);
    arc("R",3,x,y-1,17,7.87,3.18,6.42);
    arc("P",1,x,y-2,17,7.82,3.7,5.5);
    const row=(j,i)=>{
      const u=(i/5-.5)*(29-j*3);
      return [x+u+Math.round(wind*j*1.28),y+4+j*4+2.6*Math.sqrt(1-(i/2.5-1)**2)];
    };
    for(const [c,w] of [["B",2],["W",1]]){
      for(let j=0;j<4;j++)for(let i=0;i<5;i++){
        line(c,w,...row(j,i),...row(j+1,i+1));
        line(c,w,...row(j,i+1),...row(j+1,i));
      }
      for(let i=0;i<5;i++)line(c,w,...row(4,i),...row(4,i+1));
    }
    arc("M",5,x,y+1,17.28,7.73,-.13,3.3);
    arc("R",3,x,y,17.29,7.95,-.14,3.29);
    arc("P",1,x,y-1,17,7.8,1.33,2.95);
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
return basketballhoop_iso;
},
function(){
const vaultingbox_iso = (() => {
  // 跳び箱　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#594035", S: "#7081a7", A: "#9fb7dc",
    C: "#dbecff", W: "#fffefa", H: "#7e3823", J: "#ab4e27", O: "#cd702f",
    T: "#ec9345", I: "#ffd588"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const recoil=pulse(t,5,14,15,21)-.25*pulse(t,21,25,26,32);
    // 下段ほど幅と奥行きのある木枠
    for(let j=3;j>=0;j--){
      const a=24+2*j,b=18+2*j,y=12+j*5,x=29;
      const u=x+a-b,v=y+(a+b)*.5;
      block("I","J","O",x,y,a,b,7);
      line("H",2,x-b,y+b/2+6,u,v+6,x+a,y+a/2+6);
      line("T",1,x-b+1,y+b/2+1,u,v+1,x+a-1,y+a/2+1);
      line("I",1,u+2,v+1,x+a-3,y+a/2+3);
      panel("H",u+Math.floor(b*.5)-5,v+4-b/4,10,4);
      panel("D",u+Math.floor(b*.5)-4,v+4-b/4,8,3);
      panel("K",u+Math.floor(b*.5)-3,v+4-b/4,6,3);
      for(const [l,h] of [[x-b+2,y+b/2+2],[u,v],[x+a-2,y+a/2+2]]){
        rect("B",l-1,h,3,6);rect("S",l-1,h+1,2,4);
        dot("C",l-1,h+2);
      }
      line("O",1,x-b+5,y+5+b/2,u-7,v-1);
    }
    // 角に丸みを持たせ、はね戻る白い布
    const y=3+Math.round(3*recoil),d=1+Math.round(recoil),p=[29,y,51+d,y+11+d*.5,35,y+19+d,13-d,y+8+d*.5];
    for(let i=6-Math.round(3*recoil);i>=0;i--){
      const c=i===0?"W":i===1?"C":i>4?"S":"A";
      const e=p.map((n,j)=>j%2?n+i:n);
      poly(c,...e);
      line(c,7,...e,e[0],e[1]);
    }
    line("C",1,18-d,y+10,35,y+19,49+d,y+12);
    line("W",1,14-d,y+8,29,y,51,y+11);
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/44);
    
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
return vaultingbox_iso;
},
function(){
const gymrings_iso = (() => {
  // つり輪　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#1c1f3e", B: "#344978", S: "#5376a9", A: "#9bb8e4",
    H: "#7e3823", O: "#cd702f", T: "#ec9345", Y: "#fff393", I: "#ffd588",
    F: "#fff1c0", a: "#1b2b61"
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
  function draw(t,a) {
    // 吊り元を固定してベルトが傾き、左右にわずかな時間差を付ける
    for(const side of [1,-1]){
      const f=Math.sin(a-side*.19),x=32+16*side,y=7-4*side;
      const u=x+Math.round(2.5*f),v=y+38-Math.round(f*f);
      poly("D",x-4,y,x+3,y-2,u+3,v-9,u-4,v-7);
      poly("B",x-3,y,x+1,y-1,u+2,v-10,u-3,v-8);
      line("S",1,x-2,y,u-2,v-11);
      line("A",1,x-3,y,x+2,y-1);
      const s=-.21;
      // 木の輪は奥の縁から手前の光まで重ねる
      arc("H",7,u-1,v,9.1,11.18,0,Math.PI*2,s);
      arc("O",6,u,v-.65,9.1,11.18,0,Math.PI*2,s);
      arc("T",4,u,v-1.3,9.1,11.18,0,Math.PI*2,s);
      arc("I",3,u,v-1.8,9.15,11.2,1.03,5.63,s);
      arc("F",2,u,v-2,9.2,11.4,3.37,4.36,s);
      arc("Y",1,u,v-2,9,11.3,1.34,2.02,s);
      panel("D",u-4,v-16,9,9,-.25);
      panel("B",u-3,v-16,6,7,-.25);
      panel("S",u-3,v-13,7,2,-.25);
      panel("a",u-5,v-17,10,4,-.2);
      panel("S",u-4,v-17,7,1,-.2);
      rect("A",u-3,v-17,2,1);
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
return gymrings_iso;
},
function(){
const startingblock_iso = (() => {
  // スターティングブロック　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", G: "#ffbf24", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const advance=pulse(t,3,18,22,40);
    // 横から見た三角の支えとゴムの踏み面
    function pedal(x,y,theta){
      const p=(...q)=>turn(x,y,theta,...q.map((n,i)=>n+(i%2?y:x)));
      rim("B","D",...p(-10,9,1,-9,14,-3,15,12,5,18));
      poly("S",...p(12,-1,13,11,6,15));
      line("A",1,...p(11,4,9,11));
      poly("A",...p(-11,9,0,-10,14,-3,4,17));
      poly("a",...p(-9,9,0,-8,12,-2,3,15));
      poly("c",...p(-8,8,0,-7,11,-2,3,13));
      for(let i=0;i<4;i++){
        const u=-2*i,v=-4+4*i;
        line("b",2,...p(u-1,v,u+9,v+5));
        line("d",1,...p(u,v-1,u+9,v+3.5));
      }
      line("C",1,...p(-10,9,0,-9,12,-3));
      line("S",2,...p(-10,10,4,17));
    }
    pedal(40,14,0);
    // 銀色のレールと等間隔の切り欠き
    block("C","B","S",53,14,8,51,6,"B");
    line("W",1,3,39,53,14,60,18);
    line("A",3,6,40,54,16);
    line("S",1,7,40,55,16);
    for(let i=0;i<12;i++)line("B",1,11+4*i,43-2*i,11+4*i,46-2*i);
    line("A",1,11,48,59,24);
    const d=Math.round(15*advance),x=18+d,y=43-d*.5;
    pedal(x,y,-.18*advance);
    oval("B",x+2,y-8,4.2,3.66,.2);
    ball("SACW",x+2,y-8,3.2,2.95,.2);
    oval("G",x+2,y-8,1.73,1.66);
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
return startingblock_iso;
},
function(){
const hulahoop_iso = (() => {
  // フラフープ　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", M: "#7a1536", R: "#f33743", P: "#ff7f7d",
    J: "#ad531d", G: "#ffc523", Y: "#ffed76", V: "#124135", U: "#43b746",
    L: "#b1ed58", a: "#1b2b61", c: "#198be8", d: "#55cdff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function draw(t,a) {
    const tilt=.32*Math.sin(a),h=17.2+2.5*Math.cos(a);
    const bands=["MMRRPP","JJGGYY","aaccdd","VVUULL"];
    // 各区間の芯に沿って丸い断面をつなぎ、上側に照りを残す
    const depth=new Map();
    for(let j=0;j<240;j++){
      const v=j*Math.PI/120,x=32+26.25*Math.cos(v),y=32+h*Math.sin(v)+(x-32)*tilt;
      const nx=h*Math.cos(v)-26.25*tilt*Math.sin(v),ny=26.25*Math.sin(v),norm=Math.hypot(nx,ny);
      const band=bands[Math.floor((v-a)*4/Math.PI+16)%4];
      for(let u=Math.floor(x)-4;u<=x+4.1;u++)for(let w=Math.floor(y)-4;w<=y+4.1;w++){
        const p=(u-x)/4.1,q=(w-y)/4.1,r=1-p*p-q*q,index=u+80*w;
        if(r<0||depth.has(index)&&depth.get(index)>=r)continue;
        depth.set(index,r);
        const offset=(p*nx+q*ny)/norm;
        const b=.53*Math.sqrt(r)-offset*(.39*nx+.51*ny)/norm;
        let c=band[Math.max(0,Math.min(5,Math.floor(.76+b*5.5)))];
        if(r<.16)c=band[0];
        if(b>.75&&(u+w<35||u+w>94))c="W";
        dot(c,u,w);
      }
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
return hulahoop_iso;
},
function(){
const kettlebell_iso = (() => {
  // ケトルベル　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#151835", B: "#24335b", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", Q: "#284575", Z: "#3c6999"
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
    const angle=.17*Math.sin(a),p=(...q)=>turn(32,10,angle,...q);
    // 曲がった鋳鉄の持ち手
    const shape=[];
    for(const [x,y,r] of [[14,29,5.74],[15,18,5.3],[19,12,5.6],[26,9,5.4],[38,6,5.43],[44,8,5.4],[49,14,5.39],[50,27,5.65]])
      shape.push(...p(x,y),r);
    tube("DBSSACC",...shape);
    line("C",2,...p(13,25,14,17,20,10,27,7,37,5));
    line("W",2,...p(16,14,20,10,23,9));
    line("A",2,...p(41,6,46,10,49,17,50,24));
    line("S",1,...p(46,7,51,14,52,23));
    // 丸みを削った平らな底と、鉄の重りの正面のくぼみ
    const [x,y]=p(32,42);
    ball("DDDBQQZZS",x,y,23.72,22.2);
    for(let j=0;j<10;j++)line("",2,...p(10,60+j,54,60+j));
    poly("D",...p(15,55,21,57,39,58,48,55,44,61,21,61));
    arc("Q",3,x-1,y-1,20,18,3.35,5.17);
    oval("B",...p(39,43),11.6,12.45,-.21);
    oval("D",...p(39,42),10.56,11.4,-.21);
    oval("Q",...p(39,44),10,10.55,-.21);
    arc("Z",1,...p(39,44),10,10.55,.35,2.42,-.21);
    oval("S",...p(22,31),6.75,4.6,-.49+angle);
    oval("A",...p(23,30),4.5,2.6,-.5+angle);
    line("C",2,...p(22,30,25,28));
    dot("A",...p(15,37));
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
return kettlebell_iso;
},
function(){
const punchingbag_iso = (() => {
  // サンドバッグ　12fps・58コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 5, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", G: "#ffc523"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const hit=pulse(t,3,13,15,25)-.53*pulse(t,23,30,32,40)+.18*pulse(t,39,45,46,52);
    const lag=Math.sin(a)*pulse(t,3,11,29,45),angle=-.22*hit-.028*lag;
    const p=(...q)=>turn(32,16,angle,...q).map((n,i)=>i%2?n:n+Math.round(2.6*hit));
    // 筒の楕円断面に沿う赤い革と上下の黒帯
    
    oval("M",...p(32,55),16.55,7.6,angle);
    oval("E",...p(32,55),14.54,6.5,angle);
    for(let j=0;j<39;j++){
      const [x,y]=p(32,52-j);
      oval(j<4||j>31?"D":"M",x,y,17.27,7.55,angle);
    }
    for(let i=-17;i<=17;i++){
      const h=7.4*Math.sqrt(1-(i/17.55)**2);
      const c=i<-15?"E":i<-12?"R":i<-9?"P":i<4?"R":i<10?"E":"M";
      line(c,2,...p(32+i,20+h,32+i,48+h));
      line(i<-6?"B":"D",2,...p(32+i,49+h,32+i,51+h));
    }
    line("W",2,...p(20,27,20,31));
    line("P",2,...p(21,33,23,35,23,43));
    line("E",1,...p(38,43,39,46,41,47));
    line("S",1,...p(18,54,23,56,28,57));
    oval("B",...p(32,16),17.44,7.55,angle);
    oval("D",...p(32,16),14.8,5.52,angle);
    oval("B",...p(32,15),12.62,4.4,angle);
    line("S",1,...p(24,15,31,17,39,16));
    // 鎖と鋲留めの吊りベルト
    for(const side of [-1,1]){
      const x=32+side*10;
      const [l,k]=p(x,14);
      for(let j=0;j<3;j++){
        const f=(j+1)/3,px=32+(l-32)*f,py=4+(k-4)*f;
        oval("D",px,py,2.57,3.42,-side*.43);
        arc("A",1,px,py,2.4,2.88,2.4,6.36,-side*.43);
        oval("K",px,py,1.23,1.46,-side*.38);dot("W",px-1,py-2);
      }
      line("K",6,...p(x,14,x,23));
      line("B",4,...p(x-1,14,x-1,22));
      oval("G",...p(x,23),1.65,1.65);
    }
    oval("D",32,5,3.8,3.95);
    oval("",32,5,2.1,2.1);
    arc("A",2,32,5,3,3,2.7,5.2);
    dot("W",31,2);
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
return punchingbag_iso;
},
function(){
const golfball_iso = (() => {
  // ゴルフボール　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#52567c", S: "#7e91b0", A: "#a7bdd9", C: "#d2e6ff",
    W: "#fffefb"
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
    const roll=pulse(t,4,18,22,40)-.14*pulse(t,38,43,44,49);
    const x=30+Math.round(3.8*roll),y=31;
    ball("BSACCCWWW",x,y,28.6,28.6);
    arc("A",2,x,y,25.65,25.65,.47,1.66);
    // 球面の緯度ごとに、奥へ回るほどくぼみを細く描く
    for(let band=-4;band<=4;band++){
      const lat=band*.28,r=Math.cos(lat)*25.6,n=Math.round(Math.cos(lat)*19);
      for(let i=0;i<n;i++){
        const angle=(i+band%2*.5)*Math.PI*2/n+roll*.48,z=Math.cos(angle);
        if(z<.2)continue;
        const u=r*Math.sin(angle),v=25.6*Math.sin(lat)-1.5*z;
        const cx=Math.round(x+u),cy=Math.round(y+v);
        const light=u+v,shade=light<-14?"A":light<11?"S":"B";
        const w=z<.58?1.2:1.94,h=Math.abs(band)>3?.93:1.46;
        oval(shade,cx,cy,w,h,-u*v/1500);
        line(light<-9?"C":"A",1,cx-1,cy,cx,cy);
        line(light<5?"W":"C",1,cx,cy+1,cx+(z>.52?1:0),cy+1);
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
return golfball_iso;
}
]);
