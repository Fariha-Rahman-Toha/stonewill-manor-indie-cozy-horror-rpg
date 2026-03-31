// ══════════════════════════════════════════════════
//  GAME STATE
// ══════════════════════════════════════════════════
const state = {
  day: 1,
  dayPart: 'Dusk',
  location: 'The Long Road In',
  notes: [],
  choices: {},
  nodeIndex: 0,
  typing: false,
  typeTimeout: null,
};

// ══════════════════════════════════════════════════
//  PIXEL SCENE RENDERER
// ══════════════════════════════════════════════════
const scenes = {
  road: drawRoadScene,
  gate: drawGateScene,
  foyer: drawFoyerScene,
  kitchen: drawKitchenScene,
  library: drawLibraryScene,
  orchard: drawOrchardScene,
  portrait: drawPortraitScene,
};

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const panel = document.getElementById('scene-panel');
  const w = panel.clientWidth;
  const h = panel.clientHeight;
  if(canvas.width !== w || canvas.height !== h){
    canvas.width = w;
    canvas.height = h;
  }
}

function px(n) { return Math.round(n); }

function drawSky(c, ctx, dark=false) {
  const g = ctx.createLinearGradient(0,0,0,c.height*0.65);
  if(dark) {
    g.addColorStop(0,'#080614');
    g.addColorStop(1,'#1a1228');
  } else {
    g.addColorStop(0,'#1a2444');
    g.addColorStop(1,'#3a2a4a');
  }
  ctx.fillStyle=g;
  ctx.fillRect(0,0,c.width,c.height);
}

function drawStars(c, ctx) {
  const stars=[[0.05,0.05],[0.15,0.08],[0.3,0.03],[0.45,0.07],[0.6,0.04],[0.75,0.09],[0.9,0.05],[0.1,0.18],[0.55,0.15],[0.85,0.12]];
  ctx.fillStyle='#c8b8e8';
  stars.forEach(([x,y],i)=>{
    ctx.globalAlpha=0.5+Math.sin(Date.now()/1200+i)*0.3;
    ctx.fillRect(px(x*c.width),px(y*c.height),2,2);
  });
  ctx.globalAlpha=1;
}

function drawMoon(c, ctx) {
  const mx=px(c.width*0.82), my=px(c.height*0.12), mr=18;
  ctx.fillStyle='#f2e8c8';
  ctx.beginPath(); ctx.arc(mx,my,mr,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#100c1c';
  ctx.beginPath(); ctx.arc(mx+8,my,mr*0.72,0,Math.PI*2); ctx.fill();
}

function drawHill(c, ctx) {
  ctx.fillStyle='#1a2e1a';
  ctx.fillRect(0,px(c.height*0.72),c.width,c.height);
  ctx.fillStyle='#16261a';
  ctx.beginPath();
  ctx.ellipse(c.width*0.2, c.height*0.74, c.width*0.28, c.height*0.08, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(c.width*0.82, c.height*0.73, c.width*0.25, c.height*0.07, 0, 0, Math.PI*2);
  ctx.fill();
}

function drawTree(c, ctx, x, y, h) {
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(px(x-3),px(y),6,px(h));
  ctx.fillStyle='#1a3a1a';
  ctx.beginPath(); ctx.ellipse(px(x),px(y-h*0.15),px(h*0.25),px(h*0.35),0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#1e421e';
  ctx.beginPath(); ctx.ellipse(px(x),px(y-h*0.4),px(h*0.18),px(h*0.28),0,0,Math.PI*2); ctx.fill();
}

function drawRoadScene(c, ctx) {
  const w=c.width, h=c.height;
  // ── SKY: deep indigo-to-slate, vintage dusk ──
  const sky=ctx.createLinearGradient(0,0,0,h*0.68);
  sky.addColorStop(0,'#0e0c18');
  sky.addColorStop(0.5,'#1c1830');
  sky.addColorStop(1,'#2a2438');
  ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);

  // ── MOON: flat disc, crescent cutout ──
  const mx=px(w*0.78), my=px(h*0.13);
  ctx.fillStyle='#e8dfc0';
  ctx.beginPath(); ctx.arc(mx,my,14,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#141020';
  ctx.beginPath(); ctx.arc(mx+7,my,11,0,Math.PI*2); ctx.fill();

  // ── STARS: sparse, two sizes ──
  const starPos=[[0.08,0.06],[0.18,0.04],[0.33,0.09],[0.48,0.03],[0.62,0.07],
                 [0.88,0.05],[0.95,0.11],[0.14,0.18],[0.56,0.16],[0.72,0.12]];
  starPos.forEach(([sx2,sy2],i)=>{
    const flicker=0.55+Math.sin(Date.now()/900+i*1.7)*0.3;
    ctx.globalAlpha=flicker;
    ctx.fillStyle='#c8c0e0';
    const sz=i%3===0?2:1;
    ctx.fillRect(px(sx2*w),px(sy2*h),sz,sz);
  });
  ctx.globalAlpha=1;

  // ── HORIZON MIST BAND ──
  const haze=ctx.createLinearGradient(0,h*0.60,0,h*0.72);
  haze.addColorStop(0,'rgba(38,34,50,0)');
  haze.addColorStop(1,'rgba(38,34,50,0.6)');
  ctx.fillStyle=haze; ctx.fillRect(0,px(h*0.60),w,px(h*0.12));

  // ── GROUND: three flat bands (vintage layered feel) ──
  ctx.fillStyle='#1a2218'; ctx.fillRect(0,px(h*0.68),w,h);
  ctx.fillStyle='#16201a'; ctx.fillRect(0,px(h*0.76),w,h);
  ctx.fillStyle='#121a14'; ctx.fillRect(0,px(h*0.86),w,h);

  // ── ROAD: converging perspective trapezoid ──
  ctx.fillStyle='#181610';
  ctx.beginPath();
  ctx.moveTo(px(w*0.36),h);
  ctx.lineTo(px(w*0.64),h);
  ctx.lineTo(px(w*0.515),px(h*0.68));
  ctx.lineTo(px(w*0.485),px(h*0.68));
  ctx.closePath(); ctx.fill();
  // Road edge lines (faint)
  ctx.strokeStyle='rgba(100,90,60,0.2)'; ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(px(w*0.36),h); ctx.lineTo(px(w*0.485),px(h*0.68));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px(w*0.64),h); ctx.lineTo(px(w*0.515),px(h*0.68));
  ctx.stroke();

  // ── ROADSIDE GRASS TUFTS ──
  ctx.fillStyle='#1e2c18';
  [[w*0.33,h*0.72],[w*0.28,h*0.78],[w*0.66,h*0.73],[w*0.72,h*0.79]].forEach(([tx,ty])=>{
    ctx.fillRect(px(tx-4),px(ty-6),3,6);
    ctx.fillRect(px(tx),px(ty-4),3,4);
    ctx.fillRect(px(tx+4),px(ty-5),3,5);
  });

  // ── TALL POPLAR TREES lining road ──
  function drawPoplar(x,baseY,treeH) {
    // trunk — thin, dark
    ctx.fillStyle='#241c10';
    ctx.fillRect(px(x-2),px(baseY-treeH*0.28),4,px(treeH*0.28));
    // canopy — tall narrow dark oval
    ctx.fillStyle='#1a2c14';
    ctx.beginPath();
    ctx.ellipse(px(x),px(baseY-treeH*0.55),px(treeH*0.11),px(treeH*0.45),0,0,Math.PI*2);
    ctx.fill();
    // slight highlight edge
    ctx.fillStyle='#203618';
    ctx.beginPath();
    ctx.ellipse(px(x-treeH*0.02),px(baseY-treeH*0.62),px(treeH*0.06),px(treeH*0.28),0,0,Math.PI*2);
    ctx.fill();
  }
  // Left side trees, receding
  [[w*0.06,h*0.73,h*0.42],[w*0.14,h*0.715,h*0.35],[w*0.21,h*0.705,h*0.28]].forEach(([x,y,th])=>drawPoplar(x,y,th));
  // Right side trees, receding
  [[w*0.94,h*0.73,h*0.42],[w*0.86,h*0.715,h*0.35],[w*0.79,h*0.705,h*0.28]].forEach(([x,y,th])=>drawPoplar(x,y,th));

  // ── MANOR SILHOUETTE (far, at vanishing point) ──
  const mx2=px(w*0.5), mby=px(h*0.68);
  const mw=80, mh=58;
  // Main block
  ctx.fillStyle='#100e0c';
  ctx.fillRect(px(w*0.5-mw/2),mby-mh,mw,mh);
  // Pitched roof
  ctx.beginPath();
  ctx.moveTo(px(w*0.5-mw/2),mby-mh);
  ctx.lineTo(px(w*0.5),mby-mh-38);
  ctx.lineTo(px(w*0.5+mw/2),mby-mh);
  ctx.closePath(); ctx.fill();
  // Left wing
  ctx.fillRect(px(w*0.5-mw/2-22),mby-mh+14,22,mh-14);
  ctx.beginPath();
  ctx.moveTo(px(w*0.5-mw/2-22),mby-mh+14);
  ctx.lineTo(px(w*0.5-mw/2-11),mby-mh+14-18);
  ctx.lineTo(px(w*0.5-mw/2),mby-mh+14);
  ctx.closePath(); ctx.fill();
  // Right wing
  ctx.fillRect(px(w*0.5+mw/2),mby-mh+14,22,mh-14);
  ctx.beginPath();
  ctx.moveTo(px(w*0.5+mw/2),mby-mh+14);
  ctx.lineTo(px(w*0.5+mw/2+11),mby-mh+14-18);
  ctx.lineTo(px(w*0.5+mw/2+22),mby-mh+14);
  ctx.closePath(); ctx.fill();
  // Chimney
  ctx.fillRect(px(w*0.5-6),mby-mh-38-18,8,20);
  // Warm windows (tiny glows)
  ctx.fillStyle='rgba(230,150,30,0.65)';
  ctx.fillRect(px(w*0.5-22),mby-mh+20,10,13);
  ctx.fillRect(px(w*0.5+12),mby-mh+20,10,13);
  ctx.fillStyle='rgba(210,130,20,0.5)';
  ctx.fillRect(px(w*0.5-5),mby-mh+8,10,16);

  // ── RAIN: fine diagonal lines, animated ──
  ctx.strokeStyle='rgba(160,180,210,0.12)'; ctx.lineWidth=1;
  for(let i=0;i<45;i++){
    const rx=((i*173.5+Date.now()/90)%w);
    const ry=((i*41+Date.now()/60)%h);
    ctx.beginPath();
    ctx.moveTo(px(rx),px(ry));
    ctx.lineTo(px(rx-3),px(ry+10));
    ctx.stroke();
  }

  // ── GROUND MIST: low soft band ──
  const gm=ctx.createLinearGradient(0,h*0.66,0,h*0.8);
  gm.addColorStop(0,'rgba(28,32,28,0)');
  gm.addColorStop(0.4,'rgba(28,38,30,0.4)');
  gm.addColorStop(1,'rgba(20,28,22,0)');
  ctx.fillStyle=gm; ctx.fillRect(0,px(h*0.66),w,px(h*0.18));
}

function drawGateScene(c, ctx) {
  const w=c.width, h=c.height;

  // ── SKY: deeper, stormier indigo ──
  const sky=ctx.createLinearGradient(0,0,0,h*0.65);
  sky.addColorStop(0,'#080610');
  sky.addColorStop(0.6,'#14102a');
  sky.addColorStop(1,'#1e1c30');
  ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);

  // ── MOON behind thin cloud wisp ──
  const mx=px(w*0.74), my=px(h*0.14);
  ctx.fillStyle='rgba(200,190,160,0.18)';
  ctx.fillRect(px(w*0.64),px(h*0.10),px(w*0.22),px(h*0.10));
  ctx.fillStyle='#ddd4b0';
  ctx.beginPath(); ctx.arc(mx,my,16,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#10081c';
  ctx.beginPath(); ctx.arc(mx+8,my,13,0,Math.PI*2); ctx.fill();

  // ── STARS ──
  [[0.06,0.07],[0.19,0.04],[0.38,0.08],[0.55,0.03],[0.90,0.09],[0.12,0.19],[0.50,0.17]].forEach(([sx2,sy2],i)=>{
    ctx.globalAlpha=0.45+Math.sin(Date.now()/1000+i*2.1)*0.3;
    ctx.fillStyle='#c0b8d8';
    ctx.fillRect(px(sx2*w),px(sy2*h),i%2?1:2,i%2?1:2);
  });
  ctx.globalAlpha=1;

  // ── GROUND bands ──
  ctx.fillStyle='#141c12'; ctx.fillRect(0,px(h*0.68),w,h);
  ctx.fillStyle='#101810'; ctx.fillRect(0,px(h*0.80),w,h);

  // ── IVY HEDGE walls left & right (flat dark blocks) ──
  ctx.fillStyle='#0e180c';
  ctx.fillRect(0,px(h*0.50),px(w*0.28),px(h*0.38));
  ctx.fillRect(px(w*0.72),px(h*0.50),px(w*0.28),px(h*0.38));
  // Hedge top edge, slightly lighter
  ctx.fillStyle='#162014';
  ctx.fillRect(0,px(h*0.48),px(w*0.28),px(h*0.04));
  ctx.fillRect(px(w*0.72),px(h*0.48),px(w*0.28),px(h*0.04));
  // Ivy texture — sparse pixel dabs
  ctx.fillStyle='#1e2e18';
  [[w*0.04,h*0.52],[w*0.09,h*0.56],[w*0.15,h*0.50],[w*0.22,h*0.54],
   [w*0.74,h*0.53],[w*0.80,h*0.50],[w*0.87,h*0.56],[w*0.93,h*0.52]].forEach(([ix,iy])=>{
    ctx.fillRect(px(ix),px(iy),6,5); ctx.fillRect(px(ix+4),px(iy+5),5,5);
  });

  // ── GATE POSTS: tall, flat masonry blocks ──
  const gx=w*0.5, gy=h*0.68;
  // Left post
  ctx.fillStyle='#2a2418';
  ctx.fillRect(px(gx-90),px(gy-100),26,100);
  // Post facing highlight
  ctx.fillStyle='#342e20';
  ctx.fillRect(px(gx-90),px(gy-100),6,100);
  // Post cap
  ctx.fillStyle='#3e3626';
  ctx.fillRect(px(gx-93),px(gy-106),32,10);
  ctx.fillRect(px(gx-91),px(gy-112),28,8);
  // Right post
  ctx.fillStyle='#2a2418';
  ctx.fillRect(px(gx+64),px(gy-100),26,100);
  ctx.fillStyle='#342e20';
  ctx.fillRect(px(gx+84),px(gy-100),6,100);
  ctx.fillStyle='#3e3626';
  ctx.fillRect(px(gx+61),px(gy-106),32,10);
  ctx.fillRect(px(gx+63),px(gy-112),28,8);

  // ── LANTERNS on posts ──
  function drawLantern(lx,ly) {
    ctx.fillStyle='#2e2810'; ctx.fillRect(px(lx-6),py(ly-22),12,20);
    ctx.fillStyle='rgba(230,170,40,0.7)'; ctx.fillRect(px(lx-4),py(ly-20),8,16);
    ctx.fillStyle='rgba(230,170,40,0.15)';
    ctx.beginPath(); ctx.arc(px(lx),py(ly-12),22,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#1e1808'; ctx.fillRect(px(lx-7),py(ly-24),14,4);
    ctx.fillRect(px(lx-5),py(ly-2),10,4);
  }
  function py(n){ return Math.round(n); }
  drawLantern(gx-77, gy-106);
  drawLantern(gx+77, gy-106);

  // ── IRON GATE BARS: clean verticals ──
  ctx.strokeStyle='#1a1610'; ctx.lineWidth=5;
  for(let i=-3;i<=3;i++){
    const bx=gx+i*17;
    ctx.beginPath(); ctx.moveTo(px(bx),py(gy-88)); ctx.lineTo(px(bx),py(gy-4)); ctx.stroke();
    // Spear tip
    ctx.fillStyle='#1a1610';
    ctx.beginPath();
    ctx.moveTo(px(bx-3),py(gy-88));
    ctx.lineTo(px(bx),py(gy-96));
    ctx.lineTo(px(bx+3),py(gy-88));
    ctx.fill();
  }
  // Horizontal crossbar
  ctx.strokeStyle='#1a1610'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(px(gx-88),py(gy-60)); ctx.lineTo(px(gx+88),py(gy-60)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px(gx-88),py(gy-32)); ctx.lineTo(px(gx+88),py(gy-32)); ctx.stroke();

  // ── MANOR SILHOUETTE (behind gate, dark and grand) ──
  const mx2=px(gx), mby=py(gy);
  // Main block
  ctx.fillStyle='#0c0a08';
  ctx.fillRect(mx2-70,mby-90,140,90);
  // Central roof
  ctx.beginPath();
  ctx.moveTo(mx2-70,mby-90); ctx.lineTo(mx2,mby-138); ctx.lineTo(mx2+70,mby-90);
  ctx.closePath(); ctx.fill();
  // Wings
  ctx.fillRect(mx2-92,mby-68,24,68);
  ctx.fillRect(mx2+68,mby-68,24,68);
  ctx.beginPath(); ctx.moveTo(mx2-92,mby-68); ctx.lineTo(mx2-80,mby-88); ctx.lineTo(mx2-68,mby-68); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(mx2+68,mby-68); ctx.lineTo(mx2+80,mby-88); ctx.lineTo(mx2+92,mby-68); ctx.closePath(); ctx.fill();
  // Chimneys
  ctx.fillRect(mx2-22,mby-138-20,8,22); ctx.fillRect(mx2+14,mby-128-14,7,18);
  // Warm windows (soft amber)
  ctx.fillStyle='rgba(220,140,24,0.55)';
  ctx.fillRect(mx2-44,mby-75,14,18); ctx.fillRect(mx2+30,mby-75,14,18);
  ctx.fillStyle='rgba(200,120,18,0.4)';
  ctx.fillRect(mx2-10,mby-85,20,28);
  ctx.fillStyle='rgba(220,140,24,0.35)';
  ctx.fillRect(mx2-44,mby-42,14,14); ctx.fillRect(mx2+30,mby-42,14,14);

  // ── PATH from gate into grounds ──
  ctx.fillStyle='#1c1810';
  ctx.beginPath();
  ctx.moveTo(px(gx-40),py(gy)); ctx.lineTo(px(gx+40),py(gy));
  ctx.lineTo(px(gx+18),py(gy-68)); ctx.lineTo(px(gx-18),py(gy-68));
  ctx.closePath(); ctx.fill();

  // ── GROUND MIST ──
  const gm=ctx.createLinearGradient(0,h*0.64,0,h*0.78);
  gm.addColorStop(0,'rgba(14,20,14,0)');
  gm.addColorStop(0.5,'rgba(14,24,16,0.45)');
  gm.addColorStop(1,'rgba(10,16,12,0)');
  ctx.fillStyle=gm; ctx.fillRect(0,px(h*0.64),w,px(h*0.18));
}

function drawFoyerScene(c, ctx) {
  const w=c.width, h=c.height;
  // walls
  ctx.fillStyle='#1e1610';
  ctx.fillRect(0,0,w,h);
  // floor
  ctx.fillStyle='#2a2018';
  ctx.fillRect(0,px(h*0.72),w,h);
  // floor tiles
  ctx.strokeStyle='#241c12';
  ctx.lineWidth=1;
  for(let i=0;i<8;i++){
    ctx.beginPath();
    ctx.moveTo(px(i*w/7),px(h*0.72));
    ctx.lineTo(px(i*w/7),h);
    ctx.stroke();
  }
  // wainscoting
  ctx.fillStyle='#241e14';
  ctx.fillRect(0,px(h*0.55),w,px(h*0.18));
  ctx.strokeStyle='#1e1810'; ctx.lineWidth=2;
  ctx.strokeRect(8,px(h*0.57),w-16,px(h*0.14));
  // wallpaper
  ctx.fillStyle='#221a12';
  ctx.fillRect(0,0,w,px(h*0.55));
  // wallpaper pattern
  ctx.strokeStyle='rgba(80,60,30,0.2)'; ctx.lineWidth=1;
  for(let x=0;x<w;x+=24){
    for(let y=0;y<h*0.55;y+=28){
      ctx.strokeRect(px(x+4),px(y+4),16,20);
    }
  }
  // grand staircase
  ctx.fillStyle='#2e2418';
  for(let i=0;i<8;i++){
    ctx.fillRect(px(w*0.55+i*18),px(h*0.72-i*14),w*0.45-i*18,px(h*0.04));
  }
  // chandelier
  const cx=w*0.38, cy=h*0.12;
  ctx.fillStyle='#3a2e1a';
  ctx.fillRect(px(cx-2),0,4,px(cy));
  ctx.fillStyle='#4a3a20';
  ctx.fillRect(px(cx-35),px(cy),70,6);
  [cx-28,cx-12,cx+4,cx+20].forEach(lx=>{
    ctx.fillStyle='rgba(240,180,50,0.8)';
    ctx.beginPath(); ctx.arc(px(lx),px(cy+16),5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(240,180,50,0.2)';
    ctx.beginPath(); ctx.arc(px(lx),px(cy+16),12,0,Math.PI*2); ctx.fill();
  });
  // door in background
  ctx.fillStyle='#1a1208';
  ctx.fillRect(px(w*0.08),px(h*0.3),px(w*0.16),px(h*0.42));
  ctx.fillStyle='#221a0e';
  ctx.fillRect(px(w*0.085),px(h*0.32),px(w*0.07),px(h*0.39));
  ctx.fillRect(px(w*0.155),px(h*0.32),px(w*0.07),px(h*0.39));
  // candle on table
  ctx.fillStyle='#3a2e1e';
  ctx.fillRect(px(w*0.26),px(h*0.62),px(w*0.1),6);
  ctx.fillStyle='#d0a838';
  ctx.fillRect(px(w*0.305),px(h*0.50),6,px(h*0.12));
  ctx.fillStyle='rgba(240,180,50,0.9)';
  ctx.beginPath(); ctx.arc(px(w*0.308),px(h*0.50),3,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(240,180,50,0.12)';
  ctx.beginPath(); ctx.arc(px(w*0.308),px(h*0.50),18,0,Math.PI*2); ctx.fill();
  // clock on wall
  ctx.strokeStyle='#3a3020'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(px(w*0.3),px(h*0.22),22,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='#2a2418'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(px(w*0.3),px(h*0.22)); ctx.lineTo(px(w*0.3),px(h*0.12)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px(w*0.3),px(h*0.22)); ctx.lineTo(px(w*0.36),px(h*0.25)); ctx.stroke();
  // portrait on wall (miniature Isolde)
  ctx.fillStyle='#3a2c10';
  ctx.fillRect(px(w*0.618),px(h*0.04),px(w*0.145),px(h*0.32));
  ctx.strokeStyle='#c8a030'; ctx.lineWidth=1;
  ctx.strokeRect(px(w*0.618),px(h*0.04),px(w*0.145),px(h*0.32));
  ctx.fillStyle='#8a6828';
  ctx.fillRect(px(w*0.621),px(h*0.045),px(w*0.139),px(h*0.31));
  // portrait bg
  const pmbg=ctx.createLinearGradient(px(w*0.621),px(h*0.045),px(w*0.621),px(h*0.35));
  pmbg.addColorStop(0,'#1e1528');
  pmbg.addColorStop(1,'#120e18');
  ctx.fillStyle=pmbg;
  ctx.fillRect(px(w*0.624),px(h*0.05),px(w*0.133),px(h*0.295));
  // miniature pixel Isolde (tiny)
  const pmx=px(w*0.69), pmy=px(h*0.19);
  const Q=Math.max(1,Math.round(w*0.005));
  function ppm(lx,ly,pw,ph,col,alpha=1){
    ctx.globalAlpha=alpha; ctx.fillStyle=col;
    ctx.fillRect(pmx+lx*Q,pmy+ly*Q,pw*Q,ph*Q);
    ctx.globalAlpha=1;
  }
  // violet dress
  ppm(-5,0,10,8,'#3a1450',0.9);
  ppm(-4,-2,8,4,'#4a1c60',0.85);
  ppm(-3,-4,6,4,'#c0a47a',0.9); // bodice / face skin
  // Lace collar
  ppm(-4,-5,8,2,'#c8c0d8',0.7);
  // Dark hair
  ppm(-4,-12,8,8,'#180e1e');
  ppm(-3,-14,6,4,'#180e1e');
  // Face
  ppm(-3,-8,6,5,'#c0a47a',0.9);
  // Violet eyes (two tiny dots)
  ppm(-2,-7,1,1,'#4a0e60');
  ppm(1,-7,1,1,'#4a0e60');
  // highlight eyes
  ppm(-2,-7,1,1,'#e0c8f8',0.5);
  ppm(1,-7,1,1,'#e0c8f8',0.5);
  // rose in hand
  ppm(-5,2,2,2,'#8a1e30');
  ppm(-5,4,1,4,'#2a5a1a');
  // candle glow on portrait
  const pcg=ctx.createRadialGradient(px(w*0.69),px(h*0.19),4,px(w*0.69),px(h*0.19),px(w*0.1));
  pcg.addColorStop(0,'rgba(230,160,40,0.12)');
  pcg.addColorStop(1,'rgba(230,160,40,0)');
  ctx.fillStyle=pcg; ctx.fillRect(px(w*0.62),px(h*0.04),px(w*0.145),px(h*0.32));
  // rain on window
  ctx.fillStyle='#242e38';
  ctx.fillRect(px(w*0.78),px(h*0.05),px(w*0.16),px(h*0.35));
  ctx.strokeStyle='rgba(140,180,200,0.2)'; ctx.lineWidth=1;
  for(let i=0;i<12;i++){
    const rx=(Math.sin(i*97+Date.now()/300)*0.5+0.5)*(w*0.14);
    const ry=((i*29+Date.now()/60)%(h*0.3));
    ctx.beginPath();
    ctx.moveTo(px(w*0.785+rx),px(h*0.06+ry));
    ctx.lineTo(px(w*0.785+rx-1),px(h*0.06+ry+6));
    ctx.stroke();
  }
}

function drawKitchenScene(c, ctx) {
  const w=c.width, h=c.height;
  // warm kitchen walls
  ctx.fillStyle='#28200e';
  ctx.fillRect(0,0,w,h);
  // floor
  ctx.fillStyle='#1e180c';
  ctx.fillRect(0,px(h*0.7),w,h);
  ctx.strokeStyle='#241e10'; ctx.lineWidth=1;
  for(let i=0;i<7;i++){
    ctx.beginPath();
    ctx.moveTo(px(i*w/6),px(h*0.7));
    ctx.lineTo(px(i*w/6),h);
    ctx.stroke();
  }
  // warm glow from fireplace
  const fg=ctx.createRadialGradient(w*0.15,h*0.65,10,w*0.15,h*0.65,w*0.4);
  fg.addColorStop(0,'rgba(220,120,30,0.35)');
  fg.addColorStop(1,'rgba(220,120,30,0)');
  ctx.fillStyle=fg;
  ctx.fillRect(0,0,w,h);
  // fireplace
  ctx.fillStyle='#1a1408';
  ctx.fillRect(px(w*0.04),px(h*0.45),px(w*0.22),px(h*0.35));
  ctx.fillStyle='#0e0c08';
  ctx.fillRect(px(w*0.06),px(h*0.5),px(w*0.18),px(h*0.25));
  ctx.fillStyle='rgba(200,80,10,0.7)';
  ctx.fillRect(px(w*0.07),px(h*0.65),px(w*0.16),px(h*0.1));
  ctx.fillStyle='rgba(240,160,20,0.8)';
  ctx.fillRect(px(w*0.09),px(h*0.62),8,px(h*0.08));
  ctx.fillRect(px(w*0.13),px(h*0.6),8,px(h*0.1));
  ctx.fillRect(px(w*0.17),px(h*0.63),8,px(h*0.07));
  // mantle shelf
  ctx.fillStyle='#3a2e14';
  ctx.fillRect(px(w*0.02),px(h*0.43),px(w*0.26),8);
  // table
  ctx.fillStyle='#3a2e14';
  ctx.fillRect(px(w*0.35),px(h*0.58),px(w*0.5),8);
  ctx.fillRect(px(w*0.37),px(h*0.58),6,px(h*0.22));
  ctx.fillRect(px(w*0.83),px(h*0.58),6,px(h*0.22));
  // bread on table
  ctx.fillStyle='#b87820';
  ctx.beginPath(); ctx.ellipse(px(w*0.48),px(h*0.57),30,12,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#c89030';
  ctx.beginPath(); ctx.ellipse(px(w*0.48),px(h*0.54),28,10,0,0,Math.PI*2); ctx.fill();
  // tea cups
  ctx.fillStyle='#ddd0b8';
  ctx.fillRect(px(w*0.58),px(h*0.55),16,12);
  ctx.fillRect(px(w*0.65),px(h*0.55),16,12);
  // saucer
  ctx.fillStyle='#ccc0a8';
  ctx.fillRect(px(w*0.576),px(h*0.565),24,4);
  ctx.fillRect(px(w*0.646),px(h*0.565),24,4);
  // steam
  ctx.strokeStyle='rgba(200,200,180,0.35)'; ctx.lineWidth=1.5;
  [[w*0.586,h*0.54],[w*0.595,h*0.50],[w*0.656,h*0.54],[w*0.665,h*0.50]].forEach(([x,y],i)=>{
    ctx.beginPath();
    ctx.moveTo(px(x),px(y+8));
    ctx.quadraticCurveTo(px(x+4),px(y+4),px(x),px(y));
    ctx.stroke();
  });
  // shelves with jars
  ctx.fillStyle='#2e2410';
  ctx.fillRect(px(w*0.72),px(h*0.18),px(w*0.25),6);
  ctx.fillRect(px(w*0.72),px(h*0.35),px(w*0.25),6);
  [w*0.74,w*0.8,w*0.87,w*0.93].forEach((x,i)=>{
    ctx.fillStyle=`hsl(${30+i*40},50%,${25+i*3}%)`;
    ctx.fillRect(px(x),px(h*0.12+i%2*4),18,px(h*0.06));
  });
  [w*0.74,w*0.81,w*0.88].forEach((x,i)=>{
    ctx.fillStyle=`hsl(${80+i*30},40%,22%)`;
    ctx.fillRect(px(x),px(h*0.28+i%2*3),18,px(h*0.07));
  });
  // ghost/presence near stove (barely visible)
  ctx.fillStyle='rgba(200,200,220,0.06)';
  ctx.fillRect(px(w*0.28),px(h*0.28),28,px(h*0.38));
  ctx.beginPath(); ctx.ellipse(px(w*0.294),px(h*0.26),14,12,0,0,Math.PI*2);
  ctx.fillStyle='rgba(200,200,220,0.05)'; ctx.fill();
}

function drawLibraryScene(c, ctx) {
  const w=c.width, h=c.height;
  ctx.fillStyle='#1a1610';
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#1e1a12';
  ctx.fillRect(0,px(h*0.68),w,h);
  // bookshelves
  function drawShelf(x, y, width, rows) {
    ctx.fillStyle='#2a2010';
    ctx.fillRect(px(x),px(y),px(width),px(rows*38+8));
    ctx.fillStyle='#241c0e';
    for(let r=0;r<rows;r++){
      ctx.fillRect(px(x),px(y+8+r*38),px(width),4);
      let bx=x+4;
      while(bx < x+width-8){
        const bw=8+Math.floor(Math.sin(bx*13.7)*4);
        const hue=20+((bx*7+r*31)%80);
        const lum=15+((bx*11+r*17)%20);
        ctx.fillStyle=`hsl(${hue},45%,${lum}%)`;
        ctx.fillRect(px(bx),px(y+12+r*38),px(bw),30);
        bx+=bw+1;
      }
    }
  }
  drawShelf(0,0,w*0.18,4);
  drawShelf(w*0.82,0,w*0.18,4);
  drawShelf(0,px(h*0.4),w*0.14,2);
  drawShelf(w*0.86,px(h*0.4),w*0.14,2);
  // desk
  ctx.fillStyle='#3a2e16';
  ctx.fillRect(px(w*0.28),px(h*0.58),px(w*0.44),8);
  ctx.fillRect(px(w*0.3),px(h*0.58),6,px(h*0.22));
  ctx.fillRect(px(w*0.7),px(h*0.58),6,px(h*0.22));
  // papers on desk
  ctx.fillStyle='#e8dcc8';
  ctx.fillRect(px(w*0.35),px(h*0.53),px(w*0.12),px(h*0.06));
  ctx.fillStyle='#e0d4c0';
  ctx.fillRect(px(w*0.38),px(h*0.51),px(w*0.12),px(h*0.06));
  ctx.strokeStyle='rgba(60,40,10,0.3)'; ctx.lineWidth=1;
  for(let l=0;l<4;l++){
    ctx.beginPath();
    ctx.moveTo(px(w*0.39),px(h*0.52+l*5));
    ctx.lineTo(px(w*0.49),px(h*0.52+l*5));
    ctx.stroke();
  }
  // ink well
  ctx.fillStyle='#1a1408';
  ctx.beginPath(); ctx.arc(px(w*0.54),px(h*0.56),8,0,Math.PI*2); ctx.fill();
  // lamp
  ctx.fillStyle='#3a2e14';
  ctx.fillRect(px(w*0.62),px(h*0.42),6,px(h*0.17));
  ctx.fillStyle='rgba(240,180,50,0.85)';
  ctx.beginPath(); ctx.arc(px(w*0.623),px(h*0.42),10,0,Math.PI*2); ctx.fill();
  const lg=ctx.createRadialGradient(w*0.623,h*0.42,8,w*0.623,h*0.42,w*0.25);
  lg.addColorStop(0,'rgba(240,180,50,0.25)');
  lg.addColorStop(1,'rgba(240,180,50,0)');
  ctx.fillStyle=lg;
  ctx.fillRect(0,0,w,h);
  // odd note on floor
  ctx.fillStyle='#ddd0b4';
  ctx.save();
  ctx.translate(px(w*0.24),px(h*0.68));
  ctx.rotate(-0.15);
  ctx.fillRect(0,0,px(w*0.09),px(h*0.06));
  ctx.restore();
  // scrawled text hint
  ctx.fillStyle='rgba(80,50,20,0.6)';
  ctx.font=`${px(c.width*0.012)}px monospace`;
  ctx.fillText('do not measure it',px(w*0.245),px(h*0.695));
}

function drawOrchardScene(c, ctx) {
  const w=c.width, h=c.height;

  // ── SKY: amber-bruised dusk, vintage warm ──
  const sky=ctx.createLinearGradient(0,0,0,h*0.64);
  sky.addColorStop(0,'#0c0a10');
  sky.addColorStop(0.35,'#1c1428');
  sky.addColorStop(0.7,'#2e1c28');
  sky.addColorStop(1,'#281820');
  ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);

  // ── FAINT AMBER HORIZON GLOW (remnant of sunset) ──
  const hglow=ctx.createLinearGradient(0,h*0.50,0,h*0.66);
  hglow.addColorStop(0,'rgba(120,60,20,0)');
  hglow.addColorStop(0.5,'rgba(90,40,14,0.22)');
  hglow.addColorStop(1,'rgba(60,24,8,0)');
  ctx.fillStyle=hglow; ctx.fillRect(0,px(h*0.50),w,px(h*0.18));

  // ── MOON: low, larger, warm-tinted ──
  const mx=px(w*0.82), my=px(h*0.18);
  ctx.fillStyle='#e4d8a8';
  ctx.beginPath(); ctx.arc(mx,my,18,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#100c18';
  ctx.beginPath(); ctx.arc(mx+9,my,14,0,Math.PI*2); ctx.fill();

  // ── STARS: a few, dim ──
  [[0.07,0.06],[0.22,0.10],[0.44,0.05],[0.58,0.09],[0.68,0.04]].forEach(([sx2,sy2],i)=>{
    ctx.globalAlpha=0.35+Math.sin(Date.now()/1100+i*1.9)*0.2;
    ctx.fillStyle='#b8b0cc'; ctx.fillRect(px(sx2*w),px(sy2*h),1,1);
  });
  ctx.globalAlpha=1;

  // ── GROUND: three warm-dark flat bands ──
  ctx.fillStyle='#181a10'; ctx.fillRect(0,px(h*0.64),w,h);
  ctx.fillStyle='#141610'; ctx.fillRect(0,px(h*0.76),w,h);
  ctx.fillStyle='#101208'; ctx.fillRect(0,px(h*0.88),w,h);

  // ── PEAR TREES: flat silhouettes, minimal ──
  // Each tree = trunk rect + two flat oval layers (no fine detail)
  function drawPearTree(tx, baseY, sz) {
    // trunk
    ctx.fillStyle='#1e1408';
    ctx.fillRect(px(tx-sz*0.04),px(baseY-sz*0.22),px(sz*0.08),px(sz*0.22));
    // canopy outer (wide, dark)
    ctx.fillStyle='#1a2810';
    ctx.beginPath();
    ctx.ellipse(px(tx),px(baseY-sz*0.32),px(sz*0.26),px(sz*0.34),0,0,Math.PI*2);
    ctx.fill();
    // canopy inner (slightly lighter for depth)
    ctx.fillStyle='#1e3014';
    ctx.beginPath();
    ctx.ellipse(px(tx-sz*0.04),px(baseY-sz*0.4),px(sz*0.16),px(sz*0.22),0.1,0,Math.PI*2);
    ctx.fill();
    // 2–3 pear shapes (tiny flat ovals, warm yellow-green)
    ctx.fillStyle='#6a7c14';
    const pearSpots=[[tx-sz*0.12,baseY-sz*0.22],[tx+sz*0.10,baseY-sz*0.32],[tx-sz*0.02,baseY-sz*0.42]];
    pearSpots.forEach(([px2,py2])=>{
      ctx.beginPath(); ctx.ellipse(px(px2),px(py2),px(sz*0.04),px(sz*0.055),0,0,Math.PI*2); ctx.fill();
    });
  }

  // Trees: varied sizes, spaced for depth — far small, near large
  [
    [w*0.06, h*0.64, h*0.24],
    [w*0.20, h*0.64, h*0.30],
    [w*0.38, h*0.64, h*0.20],
    [w*0.62, h*0.64, h*0.22],
    [w*0.78, h*0.64, h*0.32],
    [w*0.93, h*0.64, h*0.26],
  ].forEach(([x,y,sz])=>drawPearTree(x,y,sz));

  // ── STONE WALL: low, running across mid-ground ──
  ctx.fillStyle='#1c1a14';
  ctx.fillRect(0,px(h*0.60),w,px(h*0.04));
  // Wall stone texture (alternating light seams)
  ctx.fillStyle='#242018';
  for(let wx2=0;wx2<w;wx2+=28){
    ctx.fillRect(px(wx2),px(h*0.60),1,px(h*0.04));
  }
  ctx.fillStyle='#201e14';
  for(let wx2=14;wx2<w;wx2+=28){
    ctx.fillRect(px(wx2),px(h*0.62),1,px(h*0.02));
  }

  // ── CALLUM SILHOUETTE: minimal, blocky, MC-style ──
  const bx=w*0.47, by=h*0.64;
  const P=Math.max(2,Math.round(w/180));
  function sil(lx,ly,bw,bh,col,alpha=1){
    ctx.globalAlpha=alpha; ctx.fillStyle=col;
    ctx.fillRect(px(bx+lx*P),px(by+ly*P),bw*P,bh*P);
    ctx.globalAlpha=1;
  }
  const SC='rgba(100,130,90,0.45)'; // silhouette colour — muted sage
  // Feet (bare)
  sil(-5,0,4,2,SC); sil(2,0,4,2,SC);
  // Legs (two columns)
  sil(-5,-10,4,10,SC); sil(2,-10,4,10,SC);
  // Torso
  sil(-5,-18,10,8,SC);
  // Arms
  sil(-8,-17,3,9,SC); sil(5,-17,3,9,SC);
  // Reaching arm (right, extended toward tree)
  sil(7,-15,8,3,SC);
  // Head (square block)
  sil(-4,-26,8,8,SC);
  // Hair top
  sil(-4,-29,8,4,'rgba(70,90,60,0.4)');

  // ── MIST: two soft bands ──
  const mist1=ctx.createLinearGradient(0,h*0.58,0,h*0.68);
  mist1.addColorStop(0,'rgba(18,24,16,0)');
  mist1.addColorStop(0.5,'rgba(20,28,18,0.38)');
  mist1.addColorStop(1,'rgba(14,20,12,0)');
  ctx.fillStyle=mist1; ctx.fillRect(0,px(h*0.58),w,px(h*0.14));

  const mist2=ctx.createLinearGradient(0,h*0.76,0,h*0.88);
  mist2.addColorStop(0,'rgba(14,18,12,0)');
  mist2.addColorStop(0.5,'rgba(12,16,10,0.25)');
  mist2.addColorStop(1,'rgba(10,14,8,0)');
  ctx.fillStyle=mist2; ctx.fillRect(0,px(h*0.76),w,px(h*0.14));

  // ── FIREFLY: one or two warm dots, animated ──
  const ft=Date.now()/800;
  [[w*0.32,h*0.57],[w*0.61,h*0.55]].forEach(([fx2,fy2],i)=>{
    const alpha=0.3+Math.sin(ft+i*2.4)*0.28;
    ctx.globalAlpha=Math.max(0,alpha);
    ctx.fillStyle='#c8d840';
    ctx.fillRect(px(fx2+Math.sin(ft*0.7+i)*6),px(fy2+Math.cos(ft*0.5+i)*4),2,2);
  });
  ctx.globalAlpha=1;
}

function drawPortraitScene(c, ctx) {
  const w=c.width, h=c.height;
  // Deep dark panelled wall
  ctx.fillStyle='#110d0a';
  ctx.fillRect(0,0,w,h);
  // Panelling detail
  ctx.strokeStyle='#221810'; ctx.lineWidth=1;
  for(let py2=0;py2<h;py2+=h*0.22){
    ctx.strokeRect(12,px(py2+8),w-24,px(h*0.2));
    ctx.strokeRect(18,px(py2+14),w-36,px(h*0.16));
  }
  // Rich dark floor
  ctx.fillStyle='#1c1508';
  ctx.fillRect(0,px(h*0.82),w,h);
  // Parquet lines
  ctx.strokeStyle='#251d0c'; ctx.lineWidth=1;
  for(let fx2=0;fx2<w;fx2+=28){ ctx.beginPath();ctx.moveTo(px(fx2),px(h*0.82));ctx.lineTo(px(fx2),h);ctx.stroke(); }

  // ── ORNATE GILDED FRAME ──
  const fw=px(w*0.48), fh=px(h*0.78);
  const fx=px((w-fw)/2), fy=px(h*0.04);
  // Outer shadow
  ctx.fillStyle='rgba(0,0,0,0.7)';
  ctx.fillRect(fx-16,fy-16,fw+32,fh+32);
  // Outer frame - dark gold
  ctx.fillStyle='#3a2c0e';
  ctx.fillRect(fx-14,fy-14,fw+28,fh+28);
  // Gold border outer
  ctx.strokeStyle='#c8a030'; ctx.lineWidth=2.5;
  ctx.strokeRect(fx-14,fy-14,fw+28,fh+28);
  // Mid frame - richer
  ctx.fillStyle='#4e3a12';
  ctx.fillRect(fx-9,fy-9,fw+18,fh+18);
  // Decorative gold lines
  ctx.strokeStyle='#e8c048'; ctx.lineWidth=1;
  ctx.strokeRect(fx-11,fy-11,fw+22,fh+22);
  ctx.strokeStyle='#a07828'; ctx.lineWidth=1;
  ctx.strokeRect(fx-7,fy-7,fw+14,fh+14);
  // Inner frame
  ctx.fillStyle='#5a4418';
  ctx.fillRect(fx-5,fy-5,fw+10,fh+10);
  ctx.strokeStyle='#d4a830'; ctx.lineWidth=1.5;
  ctx.strokeRect(fx-5,fy-5,fw+10,fh+10);
  // Frame corner ornaments (pixel diamonds)
  const corners=[[fx-14,fy-14],[fx+fw+14,fy-14],[fx-14,fy+fh+14],[fx+fw+14,fy+fh+14]];
  corners.forEach(([cx2,cy2])=>{
    ctx.fillStyle='#e8c048';
    ctx.fillRect(px(cx2-5),px(cy2-2),10,4);
    ctx.fillRect(px(cx2-2),px(cy2-5),4,10);
    ctx.fillStyle='#c8a030';
    ctx.fillRect(px(cx2-3),px(cy2-3),6,6);
  });

  // ── PORTRAIT BACKGROUND ──
  const pbg=ctx.createLinearGradient(fx,fy,fx+fw,fy+fh);
  pbg.addColorStop(0,'#1e1528');
  pbg.addColorStop(0.4,'#2a1a32');
  pbg.addColorStop(1,'#120e18');
  ctx.fillStyle=pbg;
  ctx.fillRect(fx,fy,fw,fh);
  // Vignette inside portrait
  const vg=ctx.createRadialGradient(fx+fw*0.5,fy+fh*0.4,fh*0.05,fx+fw*0.5,fy+fh*0.4,fh*0.75);
  vg.addColorStop(0,'rgba(80,50,100,0.0)');
  vg.addColorStop(1,'rgba(0,0,0,0.6)');
  ctx.fillStyle=vg; ctx.fillRect(fx,fy,fw,fh);

  // ── LADY ISOLDE - PIXEL ART ──
  // Scaled coordinate system: portrait local space
  const ps = fw; // portrait scale
  const ox = fx + fw*0.5; // center x
  const oy = fy;          // top of portrait

  // Pixel size for portrait art
  const P = Math.max(2, Math.round(ps/80));

  function pp(lx,ly,pw,ph,col,alpha=1) {
    ctx.globalAlpha=alpha;
    ctx.fillStyle=col;
    ctx.fillRect(px(ox+lx*P),px(oy+ly*P),pw*P,ph*P);
    ctx.globalAlpha=1;
  }

  // Background rose trellis (subtle)
  ctx.globalAlpha=0.12;
  ctx.strokeStyle='#6a2848'; ctx.lineWidth=1;
  for(let ri=0;ri<6;ri++){
    ctx.beginPath();
    ctx.moveTo(px(fx+ri*fw/5),px(fy));
    ctx.lineTo(px(fx+ri*fw/5),px(fy+fh));
    ctx.stroke();
  }
  ctx.globalAlpha=1;

  // === DRESS / BODY ===
  // Deep violet dress, fills bottom half of portrait
  // Skirt
  const skirtColors=['#2a0e38','#38144a','#4a1c5e','#3a1450','#2a0e3e'];
  skirtColors.forEach((col,i)=>{
    pp(-20+i*4, 52, 4, 36, col);
  });
  pp(-22,52,44,36,'#2a0e3e',0.8);
  // Dress bodice
  pp(-10,32,20,22,'#38144a');
  pp(-8,32,16,20,'#4a1c5e');
  // Bodice highlight
  pp(-6,33,4,16,'#5e2878',0.6);
  // Lace collar
  pp(-9,30,18,4,'#d8ccc0');
  pp(-8,30,2,3,'#e8dcd0'); pp(-4,30,2,3,'#e8dcd0'); pp(0,30,2,3,'#e8dcd0'); pp(4,30,2,3,'#e8dcd0'); pp(8,30,2,3,'#e8dcd0');
  // Dress sleeves
  pp(-16,34,8,16,'#3a144e');
  pp(8,34,8,16,'#3a144e');
  // Sleeve cuffs (lace)
  pp(-16,49,8,3,'#c8bca8');
  pp(8,49,8,3,'#c8bca8');

  // === ARMS & HANDS ===
  // Left arm (holding rose)
  pp(-14,50,6,10,'#c4a07a');
  pp(-12,59,4,6,'#c4a07a'); // hand
  // Right arm (slight angle)
  pp(8,50,6,10,'#c4a07a');
  pp(10,59,4,5,'#c4a07a');

  // === ROSE in left hand ===
  // Stem
  pp(-10,58,2,14,'#2a5a1a');
  pp(-10,66,1,2,'#1e4412'); // leaf
  pp(-12,64,3,2,'#2a5a1a'); // leaf
  // Petals (pixel rose)
  pp(-12,54,3,2,'#8a1e30'); // outer petals
  pp(-9,53,3,2,'#8a1e30');
  pp(-7,54,3,2,'#8a1e30');
  pp(-12,56,2,2,'#a8243c');
  pp(-7,56,2,2,'#a8243c');
  pp(-11,55,5,3,'#c42840'); // inner
  pp(-10,54,3,2,'#d83050'); // center
  pp(-10,55,3,2,'#e03858'); // bright center
  // Rose highlight
  pp(-10,54,1,1,'#f05070',0.8);
  // Thorn
  pp(-10,62,2,1,'#1e4412');

  // === NECK ===
  pp(-3,26,6,6,'#c8a880');
  // Choker (thin black ribbon)
  pp(-4,27,8,2,'#1a0e20');
  pp(-3,27,6,1,'#2a1830');
  // Small pearl/gem on choker
  pp(0,27,2,2,'#e8d8f0');

  // === HEAD ===
  // Hair base (dark, swept up with volume)
  pp(-9,4,18,16,'#1a0e18'); // dark hair mass
  pp(-11,8,22,10,'#1e1020'); // wider hair
  pp(-8,2,16,6,'#241428'); // top volume
  // Hair highlights (deep purple sheen)
  pp(-6,5,4,8,'#2e1838',0.7);
  pp(2,4,4,10,'#2e1838',0.7);
  // Hair ornament - small pearl pin
  pp(-2,3,3,2,'#e8d8f0');
  pp(-1,2,1,1,'#f8f0ff');

  // Face shape
  pp(-6,12,12,14,'#c8a47a'); // base face
  pp(-5,11,10,2,'#c09068',0.5); // forehead shadow (under hair)
  pp(-5,12,10,12,'#d0ac82'); // main face
  // Face shading
  pp(-6,18,2,6,'#b89062',0.5); // left cheek shadow
  pp(4,18,2,6,'#b89062',0.5);  // right cheek shadow
  // Subtle blush
  pp(-5,19,3,2,'#d4906a',0.4);
  pp(2,19,3,2,'#d4906a',0.4);

  // ── EYES (key feature — the ones that move) ──
  // Eye sockets
  pp(-5,16,4,3,'#a07858',0.4);
  pp(1,16,4,3,'#a07858',0.4);
  // Whites
  pp(-5,16,4,3,'#f0e8dc');
  pp(1,16,4,3,'#f0e8dc');
  // Irises - deep violet, piercing
  pp(-4,16,3,3,'#3a1858');
  pp(2,16,3,3,'#3a1858');
  // Pupils
  pp(-4,17,2,2,'#0e060e');
  pp(2,17,2,2,'#0e060e');
  // Eye highlight (looking slightly toward viewer)
  pp(-4,16,1,1,'#d0c0e0',0.9);
  pp(2,16,1,1,'#d0c0e0',0.9);
  // Lashes top
  pp(-5,15,4,1,'#1a0e18');
  pp(1,15,4,1,'#1a0e18');
  pp(-6,15,1,1,'#1a0e18');
  pp(5,15,1,1,'#1a0e18');
  // Eyebrows - elegant arched
  pp(-6,13,5,1,'#1a0e18');
  pp(-5,12,3,1,'#1a0e18');
  pp(1,13,5,1,'#1a0e18');
  pp(2,12,3,1,'#1a0e18');

  // Nose (subtle)
  pp(-1,21,2,3,'#b89062',0.5);
  pp(-2,23,1,1,'#a87850',0.4);
  pp(2,23,1,1,'#a87850',0.4);
  // Lips
  pp(-3,24,6,2,'#8a3848'); // upper lip
  pp(-2,25,4,2,'#a04050'); // lower lip
  pp(-2,24,4,1,'#b04858',0.5); // highlight
  pp(0,24,1,1,'#c05060',0.6); // lip highlight
  // Chin
  pp(-2,26,4,2,'#c09870',0.7);

  // ── ATMOSPHERIC EXTRAS ──
  // Flickering candle glow on portrait (bottom-up warm light)
  const candleGlow=ctx.createRadialGradient(ox,fy+fh,2,ox,fy+fh,fh*0.7);
  candleGlow.addColorStop(0,'rgba(200,130,30,0.18)');
  candleGlow.addColorStop(0.6,'rgba(180,100,20,0.06)');
  candleGlow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=candleGlow; ctx.fillRect(fx,fy,fw,fh);

  // ── CANDLE TABLE BELOW PORTRAIT ──
  // Table surface
  ctx.fillStyle='#2a1e0c';
  ctx.fillRect(px(ox-44),px(fy+fh+14),88,6);
  // Candle holder
  ctx.fillStyle='#6a5020';
  ctx.fillRect(px(ox-5),px(fy+fh+10),10,8);
  ctx.fillStyle='#8a6a28';
  ctx.fillRect(px(ox-7),px(fy+fh+16),14,3);
  // Candle wax
  ctx.fillStyle='#e8dcc8';
  ctx.fillRect(px(ox-3),px(fy+fh-4),6,px(h*0.06));
  // Wick
  ctx.fillStyle='#1a1008';
  ctx.fillRect(px(ox-0.5),px(fy+fh-7),1,4);
  // Flame (animated)
  const flicker=Math.sin(Date.now()/120)*2;
  ctx.fillStyle='rgba(240,200,60,0.95)';
  ctx.beginPath();
  ctx.ellipse(px(ox),px(fy+fh-10+flicker*0.3),2,4+Math.abs(flicker)*0.3,0,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle='rgba(255,160,20,0.8)';
  ctx.beginPath();
  ctx.ellipse(px(ox),px(fy+fh-9+flicker*0.4),1.5,2.5,0,0,Math.PI*2);
  ctx.fill();
  // Candle radial glow beneath
  const cg2=ctx.createRadialGradient(ox,fy+fh-10,3,ox,fy+fh-10,80);
  cg2.addColorStop(0,'rgba(230,160,40,0.3)');
  cg2.addColorStop(1,'rgba(230,160,40,0)');
  ctx.fillStyle=cg2; ctx.fillRect(px(ox-80),px(fy+fh-90),160,120);

  // ── PLAQUE ──
  ctx.fillStyle='#2e2010';
  ctx.fillRect(px(ox-70),px(fy+fh+24),140,30);
  ctx.fillStyle='#5a4018';
  ctx.fillRect(px(ox-68),px(fy+fh+26),136,26);
  ctx.strokeStyle='#8a6828'; ctx.lineWidth=1;
  ctx.strokeRect(px(ox-68),px(fy+fh+26),136,26);
  ctx.font=`bold ${px(w*0.018)}px 'IM Fell English', serif`;
  ctx.fillStyle='#c8a840';
  ctx.textAlign='center';
  ctx.fillText('Lady Isolde Stonewill',px(ox),px(fy+fh+38));
  ctx.font=`${px(w*0.012)}px 'Special Elite', monospace`;
  ctx.fillStyle='#8a6828';
  ctx.fillText('1841  —  ?   ·   Botanist. Collector.',px(ox),px(fy+fh+50));
  ctx.textAlign='left';

  // ── AMBIENT ROOM ELEMENTS ──
  // Dried roses in vase left of portrait
  ctx.fillStyle='#2a1e0c'; ctx.fillRect(px(fx-60),px(fy+fh-30),18,40);
  ctx.fillStyle='#3a2810'; ctx.fillRect(px(fx-58),px(fy+fh-28),14,36);
  ['#5a1020','#6a1828','#4a0e1a'].forEach((col,i)=>{
    ctx.fillStyle=col;
    ctx.beginPath(); ctx.arc(px(fx-52+i*6),px(fy+fh-32-i*4),4,0,Math.PI*2); ctx.fill();
  });
  ctx.strokeStyle='#2a5018'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(px(fx-56),px(fy+fh-28)); ctx.lineTo(px(fx-52),px(fy+fh-32)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px(fx-50),px(fy+fh-28)); ctx.lineTo(px(fx-46),px(fy+fh-36)); ctx.stroke();
}

// ══════════════════════════════════════════════════
//  CHARACTER SPRITE SYSTEM — minimalist RPG style
// ══════════════════════════════════════════════════
// Each character is ~16×24 "pixels" rendered with chunky blocks.
// Palette: 3–4 colors per character, clear silhouette, no gradients.
function drawCharacterSprite(ctx, w, h, speaker) {
  if(!speaker) return;
  // One "pixel" = P canvas pixels. Keep chunky.
  const P = Math.max(3, Math.round(w / 120));
  // Center-bottom anchor
  const sx = Math.round(w * 0.5);
  const sy = Math.round(h * 0.9);
  const b = (lx,ly,pw,ph,col) => {
    ctx.fillStyle = col;
    ctx.fillRect(sx + lx*P, sy + ly*P, pw*P, ph*P);
  };

  if (speaker === 'Old Maren') {
    // MC style: square head, wide dress block, stubby arms
    // Shoes (two flat blocks)
    b(-6,0,5,3,'#2a1e14'); b(2,0,5,3,'#2a1e14');
    // Wide skirt block
    b(-8,-16,16,16,'#5a3a22');
    // Apron block (center, lighter)
    b(-4,-16,8,14,'#d8ccb8');
    // Bodice block
    b(-5,-22,10,8,'#5a3a22');
    // Apron bib
    b(-3,-22,6,6,'#d8ccb8');
    // Arm blocks (stubby)
    b(-8,-21,3,12,'#5a3a22'); b(5,-21,3,12,'#5a3a22');
    // Hands
    b(-8,-10,3,3,'#c8a07a'); b(5,-10,3,3,'#c8a07a');
    // Tea cup
    b(-11,-10,3,3,'#e0d0b8'); b(-12,-8,5,1,'#c8b8a0');
    // Neck
    b(-2,-24,4,3,'#c8a07a');
    // HEAD (big MC square)
    b(-6,-36,12,12,'#c8a07a');
    // White hair block (top + sides)
    b(-6,-40,12,6,'#ddd8d0');
    b(-6,-36,2,4,'#ddd8d0'); b(4,-36,2,4,'#ddd8d0');
    // Eyes (2×2 blocks)
    b(-4,-32,2,2,'#3a2010'); b(2,-32,2,2,'#3a2010');
    // Smile line
    b(-2,-28,4,1,'#8a5838');
    // Glasses (pixel outlines)
    b(-5,-33,4,3,'#8a7050'); b(1,-33,4,3,'#8a7050');
    b(-1,-32,2,1,'#8a7050');

  } else if (speaker === 'Callum') {
    // Minecraft style: blocky square head, flat torso, separate leg columns, bare feet, NO suspenders
    // Bare feet
    b(-5,0,4,3,'#c8a07a'); b(2,0,4,3,'#c8a07a');
    // Legs (two separate MC-style columns)
    b(-5,-12,4,12,'#3a4a28'); b(2,-12,4,12,'#3a4a28');
    // Torso block
    b(-5,-22,10,10,'#8c7050');
    // Arm blocks (flat sides, same colour as torso)
    b(-8,-22,3,10,'#8c7050'); b(5,-22,3,10,'#8c7050');
    // Hands
    b(-8,-13,3,3,'#c8a07a'); b(5,-13,3,3,'#c8a07a');
    // Pear in right hand
    b(7,-14,4,5,'#8aaa20'); b(8,-16,2,2,'#2a3c10');
    // Neck
    b(-2,-24,4,3,'#c8a07a');
    // HEAD — big flat Minecraft square
    b(-6,-36,12,12,'#c8a07a');
    // Hair — flat cap on top + side columns
    b(-6,-40,12,6,'#3a2414');
    b(-6,-36,2,6,'#3a2414'); b(4,-36,2,6,'#3a2414');
    // Eyes (two 2×2 blocks, MC face style)
    b(-4,-33,2,2,'#1a2a08'); b(2,-33,2,2,'#1a2a08');
    // Mouth (one flat line pixel)
    b(-2,-29,4,1,'#7a4828');
    // Freckle
    b(3,-30,1,1,'#a07850');

  } else if (speaker === 'Wren Ashby') {
    // MC style: square head under wide-brim hat, coat block, two arm/leg columns
    // Boots (two flat blocks)
    b(-5,0,4,3,'#2a1e10'); b(2,0,4,3,'#2a1e10');
    // Leg columns
    b(-5,-12,4,12,'#3a3428'); b(2,-12,4,12,'#3a3428');
    // Coat torso block
    b(-6,-26,12,14,'#2e3c36');
    // Lapel V (darker strip each side)
    b(-6,-26,3,10,'#263430'); b(3,-26,3,10,'#263430');
    // Arm columns
    b(-9,-26,3,14,'#2e3c36'); b(6,-26,3,14,'#2e3c36');
    // Hands
    b(-9,-13,3,3,'#c8a07a'); b(6,-13,3,3,'#c8a07a');
    // Pencil in left hand
    b(-12,-22,2,12,'#c8b060'); b(-12,-23,2,2,'#f0d880'); b(-12,-11,2,2,'#1a1008');
    // Satchel block (right side)
    b(8,-22,6,9,'#8a6830'); b(9,-21,4,7,'#9a7840');
    // Neck
    b(-2,-28,4,3,'#c8a07a');
    // HEAD square
    b(-5,-40,10,12,'#c8a07a');
    // Hat brim (wide flat block)
    b(-8,-41,16,2,'#3a2c18');
    // Hat crown block
    b(-4,-49,8,10,'#3a2c18'); b(-3,-48,6,8,'#4a3a24');
    // Hat band
    b(-4,-41,8,2,'#6a5038');
    // Side hair (thin columns)
    b(-5,-40,2,5,'#3a2018'); b(3,-40,2,5,'#3a2018');
    // Eyes (2×2 blocks)
    b(-3,-37,2,2,'#4a2c10'); b(2,-37,2,2,'#4a2c10');
    // Mouth
    b(-2,-33,4,1,'#8a5838');

  } else if (speaker === 'Lady Isolde') {
    // MC style: wide skirt block, bodice, square head, dark hair block
    // Skirt hem
    b(-9,0,18,2,'#1e0a2c');
    // Skirt block (wide)
    b(-9,-20,18,20,'#2e1048');
    // Darker fold strips on skirt
    b(-7,-18,2,18,'#1e0a2c'); b(1,-16,2,18,'#1e0a2c');
    // Bodice block
    b(-5,-30,10,12,'#2e1048');
    // Lace collar strip
    b(-5,-31,10,3,'#ccc4d8');
    // Sleeve blocks (wide, puffy)
    b(-9,-28,4,16,'#2e1048'); b(5,-28,4,16,'#2e1048');
    // Lace cuff strips
    b(-9,-13,4,2,'#ccc4d8'); b(5,-13,4,2,'#ccc4d8');
    // Arms
    b(-8,-12,3,7,'#c0a07a'); b(5,-12,3,7,'#c0a07a');
    // Rose (stem + bloom block)
    b(7,-11,2,8,'#2a4a18'); b(5,-14,4,4,'#8a1828'); b(6,-15,2,2,'#c02030');
    // Neck
    b(-2,-32,4,3,'#c0a07a');
    // Choker block
    b(-4,-33,8,2,'#140818');
    // HEAD square
    b(-5,-45,10,13,'#c0a07a');
    // Hair block (top + side columns)
    b(-5,-50,10,7,'#18091e');
    b(-5,-45,2,7,'#18091e'); b(3,-45,2,7,'#18091e');
    // Hair ornament pixel
    b(1,-50,2,2,'#8a1828');
    // Eyes (violet 2×2 blocks)
    b(-3,-42,2,2,'#4a0e5e'); b(2,-42,2,2,'#4a0e5e');
    // Eye highlight pixel
    b(-3,-42,1,1,'#c8a8e8'); b(2,-42,1,1,'#c8a8e8');
    // Lips line
    b(-2,-38,4,1,'#7a2030');
    // Ethereal tint overlay
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = '#8040c0';
    ctx.fillRect(sx-10*P, sy-52*P, 20*P, 52*P);
    ctx.globalAlpha = 1;
  }
}

// ══════════════════════════════════════════════════
//  STORY SCRIPT
// ══════════════════════════════════════════════════
const script = [
  // === ARRIVAL ===
  {
    id: 'arrival_1',
    scene: 'road',
    location: 'The Long Road In',
    dayTag: 'Day 1 · Dusk',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'Rain has followed you since the village. The road to Stonewill Manor winds through old pear orchards, their branches bare and reaching. You are a cartographer. You catalogue things. You name them.',
    next: 'arrival_2',
  },
  {
    id: 'arrival_2',
    scene: 'road',
    location: 'The Long Road In',
    dayTag: 'Day 1 · Dusk',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You have been hired to document the estate of the late Lord Aldric Stonewill before the property is auctioned. Two weeks of quiet work. You are looking forward to the quiet.',
    next: 'arrival_3',
  },
  {
    id: 'arrival_3',
    scene: 'gate',
    location: 'The Iron Gate',
    dayTag: 'Day 1 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The gate is already open. Ivy has grown into the iron bars so thickly it looks almost deliberate — like arms, held wide. The lanterns are lit. Someone expected you.',
    next: 'maren_1',
  },
  // === MAREN ===
  {
    id: 'maren_1',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'You\'ll be wanting your room, then. Don\'t mind the clock — it\'s always done that. Has a personality, that clock. Comes with the house.',
    next: 'maren_2',
  },
  {
    id: 'maren_2',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: 'The notice I received said the estate has been empty for three years. But the lanterns were lit when I arrived. And something smells of fresh bread.',
    next: 'maren_3',
  },
  {
    id: 'maren_3',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: '"Empty" is a strong word for a house with this much history in it. Come. I\'ve set two cups of tea.',
    next: 'maren_choice',
    addNote: { title: 'Old Maren', text: 'Caretaker. Has tended Stonewill for 61 years. Speaks of the manor as though it is alive. Set two cups of tea though I arrived alone. Has four cats. I have already counted four cats.' }
  },
  {
    id: 'maren_choice',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You notice the clock on the wall. As you watch, the minute hand slides past twelve. Then continues. Thirteen.',
    choices: [
      { text: 'Ask Maren about the clock.', next: 'clock_ask' },
      { text: 'Say nothing. Follow her to the kitchen.', next: 'kitchen_arrive' },
      { text: 'Look more carefully at the portrait on the wall.', next: 'portrait_first' },
    ]
  },
  // CLOCK PATH
  {
    id: 'clock_ask',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"That clock — it just chimed thirteen."',
    next: 'clock_maren',
  },
  {
    id: 'clock_maren',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'Maren doesn\'t look at the clock. She looks at you, with something like fondness. "It chimes what the house needs. Tea\'s getting cold."',
    next: 'kitchen_arrive',
    addNote: { title: 'The Thirteenth Chime', text: 'The clock in the foyer chimes thirteen. Maren does not find this strange. She said: "it chimes what the house needs." I should catalogue this.' }
  },
  // PORTRAIT PATH
  {
    id: 'portrait_first',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The portrait shows a woman in violet silk — serious, dark-eyed, holding a single rose. The plaque reads: Lady Isolde Stonewill, 1841–? The question mark is part of the original brass.',
    next: 'portrait_eyes',
  },
  {
    id: 'portrait_eyes',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 1 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You could swear she was looking to her left when you first glanced at her. Now she faces you directly. You turn away. When you glance back, she is looking to her left again.',
    next: 'kitchen_arrive',
    addNote: { title: 'Lady Isolde (The Portrait)', text: 'Lord Aldric\'s grandmother. Botanist, 1841–? The question mark on the plaque is original. Her eyes move. Or they don\'t, and I am already tired from the road.' }
  },
  // === KITCHEN ===
  {
    id: 'kitchen_arrive',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The kitchen is warm in a way that goes beyond the fireplace. The bread really is fresh. There are, as promised, two cups of tea already poured.',
    next: 'kitchen_2',
  },
  {
    id: 'kitchen_2',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Evening',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"Who baked the bread?"',
    next: 'kitchen_maren',
  },
  {
    id: 'kitchen_maren',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Evening',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'Maren smiles into her tea. "Kitchen makes its own arrangements. Always has. Don\'t leave an empty bowl, mind — it gets ideas."',
    next: 'kitchen_presence',
    addNote: { title: 'The Nameless Cook', text: 'Someone bakes bread in the kitchen. The bread is always fresh. Something moves near the stove when you are not looking directly at it. Maren says: "Don\'t leave an empty bowl." I have left an empty bowl.' }
  },
  {
    id: 'kitchen_presence',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'There is — you are almost certain — a shape near the stove. Tall, indistinct, flour-dusted. It goes still as you look. It feels embarrassed.',
    next: 'kitchen_choice',
  },
  {
    id: 'kitchen_choice',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You become very aware of your empty bowl.',
    choices: [
      { text: 'Put the bowl on the table and say thank you, quietly.', next: 'cook_thankyou' },
      { text: 'Pretend you didn\'t notice. Drink your tea.', next: 'orchard_morning' },
      { text: 'Ask Maren who else lives here.', next: 'who_else' },
    ]
  },
  {
    id: 'cook_thankyou',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Night',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: 'You push the bowl to the centre of the table. Very quietly, you say: "Thank you. The bread was excellent."',
    next: 'cook_response',
  },
  {
    id: 'cook_response',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The shape near the stove goes very still. Then it begins to hum. Low, slow, something without a name. By morning, your bowl has been filled with honey porridge.',
    next: 'orchard_morning',
    addNote: { title: 'The Cook (Note 2)', text: 'It hums when acknowledged. I have been here one night and I have already thanked a ghost for its bread. I do not think this is how cartography is supposed to work.' }
  },
  {
    id: 'who_else',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Night',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"Maren. Who else lives in this house?"',
    next: 'who_else_maren',
  },
  {
    id: 'who_else_maren',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 1 · Night',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: '"Lives" is also a strong word. But the house is well-populated, in its way. You\'ll meet them as they\'re ready. Sleep well, dear. Your room is the blue one on the second floor. Don\'t open the east door.',
    next: 'orchard_morning',
  },
  // === ORCHARD ===
  {
    id: 'orchard_morning',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 2 · Late Afternoon',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The second day. You have begun cataloguing the ground floor. The orchard draws you outside before dinner — there is a figure among the trees.',
    next: 'callum_1',
  },
  {
    id: 'callum_1',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 2 · Late Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: '"I found a pear with a face on it. Do you want to see? It looks like Mr. Pickles, that\'s our dog. Well. He was our dog. He got very old."',
    next: 'callum_2',
    addNote: { title: 'Callum (The Boy)', text: 'A boy, perhaps ten or eleven, barefoot in October. Speaks in present tense about his dog, his mother\'s pies, a fishing spot half a mile east. He has been here a very long time. I believe he does not know.' }
  },
  {
    id: 'callum_2',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 2 · Late Afternoon',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"How long have you lived at Stonewill?"',
    next: 'callum_3',
  },
  {
    id: 'callum_3',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 2 · Late Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: '"Oh, always. Da works in the stables. Or he did before — he\'s been a bit gone lately. Mum says he\'s poorly. Are you the new cartographer? The last one left in a hurry. He forgot his hat."',
    next: 'callum_choice',
  },
  {
    id: 'callum_choice',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 2 · Late Afternoon',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'He is smiling. He is so earnest. He has been barefoot since 1887.',
    choices: [
      { text: 'Ask about the previous cartographer\'s hat.', next: 'hat_ask' },
      { text: '"What\'s your favourite spot in the orchard?"', next: 'callum_favourite' },
      { text: 'Head inside. Examine the library.', next: 'library_visit' },
    ]
  },
  {
    id: 'hat_ask',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 2 · Late Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: '"Brown, wide-brimmed. It\'s still in the library, I think — on the desk. He left his maps too. He was very good at maps. He got scared of the room without a name, though. Most people do."',
    next: 'library_visit',
    addNote: { title: 'The Previous Cartographer', text: 'His hat is still in the library. His maps are still in the library. He left in a hurry. Callum says he got scared of "the room without a name." There is a room without a name.' }
  },
  {
    id: 'callum_favourite',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 2 · Late Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: '"There\'s a pear tree at the east end that leans. If you sit under it at the right time you can see the stars through the branches and it looks like a map of something. I\'ve been trying to draw it. I\'m not very good at drawing."',
    next: 'library_visit',
    addNote: { title: 'Callum (Note 2)', text: 'He is trying to draw the stars through a leaning pear tree because they look like a map. He has been trying for a long time, I think. He said "the right time" without specifying what that means.' }
  },
  // === LIBRARY ===
  {
    id: 'library_visit',
    scene: 'library',
    location: 'The Library',
    dayTag: 'Day 2 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The library smells of old paper and something else — dried roses, perhaps, and the particular cold of rooms that have been undisturbed for years. The previous cartographer\'s maps are here. They are extraordinary.',
    next: 'library_2',
  },
  {
    id: 'library_2',
    scene: 'library',
    location: 'The Library',
    dayTag: 'Day 2 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You find his later maps. Every room is documented. Except one — on the early drafts, there is a room between the east wing and the north corridor. On every subsequent draft, it has been scribbled out.',
    next: 'library_note',
  },
  {
    id: 'library_note',
    scene: 'library',
    location: 'The Library',
    dayTag: 'Day 2 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'A piece of paper has fallen to the floor. The handwriting shakes. It reads: "Do not measure. Do not name. It will think you\'re staying."',
    next: 'library_choice',
    addNote: { title: 'The Room Without a Name', text: '"Do not measure. Do not name. It will think you\'re staying." — note left by the previous cartographer, Thomas Vane, 1922. The room appears on his early maps between the east wing and north corridor. I have not yet found the door.' }
  },
  {
    id: 'library_choice',
    scene: 'library',
    location: 'The Library',
    dayTag: 'Day 2 · Evening',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You look at your own blank map. There is a corridor you haven\'t catalogued yet. Somewhere behind the east wall, something seems to shift, as though settling into a more comfortable position.',
    choices: [
      { text: 'Go find the east corridor. Tonight.', next: 'east_tonight' },
      { text: 'Close the notebook. Read Isolde\'s journals instead.', next: 'isolde_journal' },
      { text: 'Make yourself tea and go to bed. This is a job, not an adventure.', next: 'ending_safe' },
    ]
  },
  {
    id: 'east_tonight',
    scene: 'library',
    location: 'The East Corridor',
    dayTag: 'Day 2 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You find the corridor. The east wall has a door that isn\'t on any map. The wood is warm to the touch. From behind it comes the faint sound of something enormous... breathing slowly. Contentedly.',
    next: 'east_door_choice',
  },
  {
    id: 'east_door_choice',
    scene: 'library',
    location: 'The East Corridor',
    dayTag: 'Day 2 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The door has no handle. But there is a keyhole. You have a feeling the key is in the greenhouse. And Lady Isolde\'s portrait holds the greenhouse key.',
    choices: [
      { text: 'Name it. "The Warm Room." Write it on your map.', next: 'ending_named' },
      { text: 'Walk away. This stays blank.', next: 'day3_morning' },
    ]
  },

  // === DAY 3 ===
  {
    id: 'day3_morning',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 3 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You sleep poorly. Not because of anything frightening — rather because the house makes small sounds all night. Settling sounds. Comfortable ones. Like a cat rearranging itself.',
    next: 'day3_maren_cats',
  },
  {
    id: 'day3_maren_cats',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'Maren is at the table with two of her cats when you come down. One is orange. One is black. Neither existed yesterday. She does not acknowledge this. "Porridge is on. Did you sleep well, dear?"',
    next: 'day3_maren_cats_2',
  },
  {
    id: 'day3_maren_cats_2',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"Maren. The cats. There were four yesterday. Now there are two. Different two."',
    next: 'day3_maren_cats_3',
  },
  {
    id: 'day3_maren_cats_3',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'She looks at you over her spectacles for a long moment. "There are always four cats. Eat your porridge."',
    next: 'day3_cats_choice',
    addNote: { title: 'The Four Cats (Note 2)', text: 'There are always four cats. This morning: two. One orange, one black. Different cats than yesterday. Maren is unconcerned. I counted again at noon: four. I do not know where the other two came from.' }
  },
  {
    id: 'day3_cats_choice',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The porridge has honey in it. It is, despite everything, quite good.',
    choices: [
      { text: 'Ask Maren about the greenhouse.', next: 'greenhouse_ask' },
      { text: 'Go find Callum in the orchard.', next: 'callum_day3' },
      { text: 'Return to your maps. Work is work.', next: 'mapping_day3' },
    ]
  },
  {
    id: 'greenhouse_ask',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"Is there a greenhouse on the grounds? I haven\'t mapped it yet."',
    next: 'greenhouse_maren',
  },
  {
    id: 'greenhouse_maren',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'A long pause. The orange cat leaves the room. "There is. The east greenhouse. Lady Isolde\'s. It\'s been locked since she — since. The key is not findable. I\'ve looked."',
    next: 'greenhouse_maren_2',
  },
  {
    id: 'greenhouse_maren_2',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"The key is in the portrait, isn\'t it."',
    next: 'greenhouse_maren_3',
  },
  {
    id: 'greenhouse_maren_3',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'Maren sets down her cup very carefully. "You are a precise sort of person, aren\'t you. Yes. The key is in the portrait. She holds it in the painting. I have never been able to reach it. Perhaps you can."',
    next: 'greenhouse_decision',
    addNote: { title: 'The Greenhouse Key', text: 'The key to the east greenhouse is held by Lady Isolde — in the portrait itself. Maren has never been able to reach it. I do not know what this means. I intend to find out.' }
  },
  {
    id: 'greenhouse_decision',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 3 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You stand in the kitchen doorway. The portrait is at the end of the hall. You can see it from here. You are almost certain it is looking at you.',
    choices: [
      { text: 'Go to the portrait now.', next: 'portrait_key' },
      { text: 'Check the orchard first. You need air.', next: 'callum_day3' },
    ]
  },
  {
    id: 'portrait_key',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 3 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You stand before Lady Isolde. In the painting, her left hand — the one you always assumed rested at her side — is curled loosely around something. A small iron key. You have looked at this portrait a dozen times. You never noticed the key before.',
    next: 'portrait_key_2',
  },
  {
    id: 'portrait_key_2',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 3 · Morning',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: 'You reach toward the painting. Your fingers brush the canvas. It is cold. Then — just slightly — it isn\'t.',
    next: 'portrait_key_3',
  },
  {
    id: 'portrait_key_3',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 3 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The key is in your hand. It is iron. It is warm. It is very slightly damp, as though someone has been holding it for a long time.',
    next: 'portrait_key_isolde',
    addNote: { title: 'The Key (from Isolde)', text: 'I took the key from the portrait. The canvas was warm. The key was warmer. Isolde\'s eyes did not change. Her expression did not change. But when I stepped back, the painted key was gone. She gave it to me deliberately.' }
  },
  {
    id: 'portrait_key_isolde',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 3 · Morning',
    speaker: 'Lady Isolde',
    speakerClass: 'speaker-isolde',
    text: 'The candle gutters. In the sudden dimness, the portrait\'s lips seem — very slightly — to have moved. Not a smile. Something more careful than a smile. An acknowledgement.',
    next: 'greenhouse_visit',
  },
  {
    id: 'greenhouse_visit',
    scene: 'orchard',
    location: 'The East Greenhouse',
    dayTag: 'Day 3 · Midday',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The east greenhouse is behind the orchard wall, half-hidden by a great climbing rose. The lock opens immediately, as though it has been expecting the key. Inside: warm air, the smell of green things, and roses — seventeen varieties, all in impossible November bloom.',
    next: 'greenhouse_2',
  },
  {
    id: 'greenhouse_2',
    scene: 'orchard',
    location: 'The East Greenhouse',
    dayTag: 'Day 3 · Midday',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'Each rose has a small handwritten label in a brass holder. The handwriting is Isolde\'s. The names: "Aldric, 1863." "Thomas, 1891." "Maren, 1932." "Wren, 2024." The last label is new. The ink is not yet dry.',
    next: 'greenhouse_choice',
    addNote: { title: 'The Seventeen Roses', text: 'Each rose in the greenhouse is named. Seventeen people. The last rose — deepest red, largest bloom — is labelled with my name. The ink is wet. She named a rose for me before I arrived.' }
  },
  {
    id: 'greenhouse_choice',
    scene: 'orchard',
    location: 'The East Greenhouse',
    dayTag: 'Day 3 · Midday',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The rose named for you is the most extraordinary thing you have ever seen. You are a cartographer. You catalogue things. You are finding it very difficult to leave this greenhouse.',
    choices: [
      { text: 'Take a cutting. You want to remember this.', next: 'rose_cutting' },
      { text: 'Leave everything exactly as it is. This is hers.', next: 'callum_day3' },
      { text: 'Look for a door at the back of the greenhouse.', next: 'greenhouse_back_door' },
    ]
  },
  {
    id: 'rose_cutting',
    scene: 'orchard',
    location: 'The East Greenhouse',
    dayTag: 'Day 3 · Midday',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You take a small cutting from your rose. It bleeds red, vivid. By evening, it has rooted itself in a pot of its own choosing on your windowsill. You did not put the pot there.',
    next: 'callum_day3',
    addNote: { title: 'The Rose Cutting', text: 'I took a cutting. By evening it had rooted itself on my windowsill in a terracotta pot I have never seen before. The room smells of roses now. It is not unpleasant.' }
  },
  {
    id: 'greenhouse_back_door',
    scene: 'orchard',
    location: 'The East Greenhouse',
    dayTag: 'Day 3 · Midday',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'There is a door at the back of the greenhouse, behind the tallest roses. It is not on the plans. It is warm. You have felt this before — at the east wall. The breathing, when you press your ear to it, is slow and very content.',
    next: 'greenhouse_back_door_2',
    addNote: { title: 'The Room (Second Door)', text: 'There is a second entrance to the unnamed room. Through the greenhouse. It was waiting for me to find it. I am beginning to understand that everything in this house has been waiting.' }
  },
  {
    id: 'greenhouse_back_door_2',
    scene: 'orchard',
    location: 'The East Greenhouse',
    dayTag: 'Day 3 · Midday',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You put your hand on the door. It is the warmest thing you have ever touched. From somewhere inside comes a sound you can only describe as welcome.',
    choices: [
      { text: 'Open it.', next: 'ending_opened' },
      { text: 'Step back. Not yet.', next: 'callum_day3' },
    ]
  },

  // === CALLUM DAY 3 ===
  {
    id: 'callum_day3',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: '"You look like you\'ve been thinking very hard. Mum always says that\'s what\'s wrong with grown-ups. They think too hard about things that just are."',
    next: 'callum_day3_2',
  },
  {
    id: 'callum_day3_2',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Afternoon',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"Callum. Your mother — is she here? At the manor?"',
    next: 'callum_day3_3',
  },
  {
    id: 'callum_day3_3',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: 'He considers this for a while. A long while, for a boy with a pear. "She\'s nearby," he says finally. "She doesn\'t go far. None of us go very far anymore." He says it without sadness. As if it is simply a fact, like the weather.',
    next: 'callum_day3_choice',
    addNote: { title: 'Callum (Note 3)', text: '"None of us go very far anymore." He said it plainly. I asked if he knew what year it was. He thought about it and said he thought it was probably a Tuesday. He is not unhappy.' }
  },
  {
    id: 'callum_day3_choice',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Afternoon',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The orchard is very still. Even the wind seems to be listening.',
    choices: [
      { text: '"Do you know you\'re a ghost, Callum?"', next: 'callum_ghost_ask' },
      { text: '"Show me the leaning tree. Right now."', next: 'callum_leaning_tree' },
      { text: 'Say nothing. Sit with him a while.', next: 'callum_sit' },
    ]
  },
  {
    id: 'callum_ghost_ask',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: 'A very long silence. He looks at his feet — bare, October, 1887. Then he looks up. "Is that what I am?" He doesn\'t seem frightened. He seems interested. "That explains the not-going-far, I suppose."',
    next: 'callum_ghost_2',
  },
  {
    id: 'callum_ghost_2',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Afternoon',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"I\'m sorry. I didn\'t know how to — I thought you should know."',
    next: 'callum_ghost_3',
  },
  {
    id: 'callum_ghost_3',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Afternoon',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: '"No, it\'s all right. I think I\'ve known for a bit, only not with words. The house is good, isn\'t it? I\'m glad the house kept me." He offers you the pear. "It still tastes like a pear."',
    next: 'mapping_day3',
    addNote: { title: 'Callum (Note 4)', text: 'I told him. He took it well. Better than I would have. He said: "The house is good, isn\'t it." He is glad to be here. I think, very quietly, I understand that.' }
  },
  {
    id: 'callum_leaning_tree',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Dusk',
    speaker: 'Callum',
    speakerClass: 'speaker-callum',
    text: 'He runs ahead, bare feet soundless on the cold grass, and stops under a pear tree that leans east like it\'s listening to something. "Now. Look up." The stars through the branches form a pattern you have never seen in any atlas.',
    next: 'callum_leaning_tree_2',
  },
  {
    id: 'callum_leaning_tree_2',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Dusk',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You take out your notebook and begin to draw. It is the most important map you have ever made. It is of somewhere that does not appear on any chart. Callum watches, satisfied, and eats his pear.',
    next: 'mapping_day3',
    addNote: { title: 'The Star Map (from Callum)', text: 'The stars through the leaning pear tree form a map. I have drawn it. I do not know what it is a map of. Callum says he\'s been trying to draw it for a long time and mine is much better. This is the kindest thing anyone has said to me this week.' }
  },
  {
    id: 'callum_sit',
    scene: 'orchard',
    location: 'The Pear Orchard',
    dayTag: 'Day 3 · Dusk',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You sit under the pear tree. Callum sits beside you, close but not touching — the way children do when they want company but not fuss. The fireflies come. The manor glows in the distance. It is very peaceful.',
    next: 'mapping_day3',
  },

  // === MAPPING — DAY 3–4 ===
  {
    id: 'mapping_day3',
    scene: 'library',
    location: 'The Library',
    dayTag: 'Day 4 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'Day four. You have now mapped every room you have been permitted to enter. Thirty-eight rooms. Two you cannot find. The room in the east, which breathes. And the room Maren calls the Blue Room — your room — which she says does not appear on any plan.',
    next: 'blue_room',
  },
  {
    id: 'blue_room',
    scene: 'library',
    location: 'The Library',
    dayTag: 'Day 4 · Morning',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"Maren. The Blue Room — my room. Why isn\'t it on the original plans?"',
    next: 'blue_room_maren',
  },
  {
    id: 'blue_room_maren',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 4 · Morning',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: 'She doesn\'t look up from the bread she is kneading. "The house makes rooms sometimes. When it needs one. When someone is expected." A long pause. "It made yours the week before the letter went to your agency."',
    next: 'blue_room_maren_2',
    addNote: { title: 'The Blue Room', text: 'My room was made by the house. One week before I was hired. The house made a room for me before I existed, to it, as anything other than a need.' }
  },
  {
    id: 'blue_room_maren_2',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 4 · Morning',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: 'A long silence. "The house made me a room before I was hired."',
    next: 'blue_room_maren_3',
  },
  {
    id: 'blue_room_maren_3',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 4 · Morning',
    speaker: 'Old Maren',
    speakerClass: 'speaker-maren',
    text: '"The house knew it needed a cartographer. It is very patient, this house. It does not hurry. But it does plan." She looks up now, and her eyes behind her spectacles are kind and very old. "You were always going to come here, dear."',
    next: 'day4_night',
  },

  // === NIGHT 4 — THE ATTIC ===
  {
    id: 'day4_night',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 4 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'That night, something walks in the attic. A slow, unhurried pacing. One step. Two. The pause of someone looking out a window. Three. Four. The pause of someone satisfied with what they see.',
    next: 'day4_night_choice',
  },
  {
    id: 'day4_night_choice',
    scene: 'foyer',
    location: 'The Grand Foyer',
    dayTag: 'Day 4 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'There is a pull-down hatch to the attic in the upstairs hall. You are standing at the bottom of the stairs in your nightclothes holding a candle.',
    choices: [
      { text: 'Go up. You need to know.', next: 'attic_visit' },
      { text: 'Go back to bed. Some things are better unknown.', next: 'day5_morning' },
    ]
  },
  {
    id: 'attic_visit',
    scene: 'library',
    location: 'The Attic',
    dayTag: 'Day 4 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The attic is full of trunks, furniture under Holland covers, birdcages with no birds. And in the corner: a writing desk with a candle already lit. On the desk, a letter addressed to you. In handwriting you recognise from three shelves of botanical journals.',
    next: 'attic_letter',
    addNote: { title: 'The Attic', text: 'Someone paces the attic at night. The attic contains: trunks, covered furniture, twelve empty birdcages. And a desk. And a lit candle. And a letter for me in Lady Isolde\'s handwriting.' }
  },
  {
    id: 'attic_letter',
    scene: 'library',
    location: 'The Attic',
    dayTag: 'Day 4 · Night',
    speaker: 'Lady Isolde',
    speakerClass: 'speaker-isolde',
    text: 'The letter reads: "Dear Wren. I have been waiting a considerable time for someone with your particular combination of precision and courage. The house has told me a great deal about you. I hope the porridge was to your liking. There are things I must show you. Come to the portrait at dawn. — I."',
    next: 'attic_letter_2',
    addNote: { title: 'Isolde\'s Letter', text: 'She knows my name. She has been waiting for me specifically. She mentions the porridge. The letter is dated 1912.' }
  },
  {
    id: 'attic_letter_2',
    scene: 'library',
    location: 'The Attic',
    dayTag: 'Day 4 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The letter is dated 1912. The ink is fresh. The candle is warm. The birdcages rattle gently, though there is no wind.',
    next: 'day5_morning',
  },

  // === DAY 5 — ISOLDE SPEAKS ===
  {
    id: 'day5_morning',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 5 · Dawn',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'Dawn light through the foyer windows. Cold and grey and absolutely still. You stand before Isolde\'s portrait. The candle below it has burned to a stub. In the low light, the painting looks different — closer somehow. As though she has stepped toward the frame in the night.',
    next: 'isolde_dawn',
  },
  {
    id: 'isolde_dawn',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 5 · Dawn',
    speaker: 'Lady Isolde',
    speakerClass: 'speaker-isolde',
    text: 'The air in the foyer changes. Not cold — still. The curtains cease their small movements. The clock does not chime. In the silence: a voice. Dry and precise and patient, like old paper. "You found my greenhouse. I\'m glad. The roses wanted company."',
    next: 'isolde_dawn_2',
  },
  {
    id: 'isolde_dawn_2',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 5 · Dawn',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: 'Your voice, when it comes, is steadier than you expect. "Lady Isolde. You named a rose for me before I arrived."',
    next: 'isolde_dawn_3',
  },
  {
    id: 'isolde_dawn_3',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 5 · Dawn',
    speaker: 'Lady Isolde',
    speakerClass: 'speaker-isolde',
    text: '"The house told me you were coming. The house tells me everything, eventually. I named it as soon as I knew your name. A rose wants to know who it belongs to."',
    next: 'isolde_dawn_4',
    addNote: { title: 'Lady Isolde (She Speaks)', text: 'She spoke. Her voice is dry and careful, like someone reading a well-loved book aloud. She said the house told her I was coming. She said a rose wants to know who it belongs to. I am beginning to think I do too.' }
  },
  {
    id: 'isolde_dawn_4',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 5 · Dawn',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: '"Your journal ends mid-sentence. What were you going to say? About the room in the east."',
    next: 'isolde_dawn_5',
  },
  {
    id: 'isolde_dawn_5',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 5 · Dawn',
    speaker: 'Lady Isolde',
    speakerClass: 'speaker-isolde',
    text: '"I was going to say: the new room in the east has begun to feel like home. And then I stopped writing because I walked through the door, and I did not come back, and I found I did not mind at all."',
    next: 'isolde_dawn_6',
  },
  {
    id: 'isolde_dawn_6',
    scene: 'portrait',
    location: 'The Grand Foyer',
    dayTag: 'Day 5 · Dawn',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'A long silence. The clock begins to tick again. The curtains stir. Outside, a rook calls once from the east wing.',
    next: 'isolde_journal',
  },

  // ISOLDE JOURNAL (now leads to final choice)
  {
    id: 'isolde_journal',
    scene: 'portrait',
    location: 'The Library',
    dayTag: 'Day 5 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'Lady Isolde\'s journals fill three shelves. Her handwriting is precise, unhurried. She catalogued seventeen hybrid roses, all named after people she loved. The journals end mid-sentence, in the middle of a description of a new bloom.',
    next: 'isolde_2',
  },
  {
    id: 'isolde_2',
    scene: 'portrait',
    location: 'The Library',
    dayTag: 'Day 5 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The last entry: "The new room in the east has begun to — "\n\nYou already know the rest.',
    next: 'ending_choice_final',
    addNote: { title: 'Lady Isolde (Journal)', text: 'Her journals end mid-sentence. The last words: "The new room in the east has begun to —" She walked through the door and never came back. She is still here. She does not regret it.' }
  },
  // ENDINGS
  {
    id: 'ending_choice_final',
    scene: 'portrait',
    location: 'Stonewill Manor',
    dayTag: 'Day 3 · Morning',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You have been here three days. Your map is half-complete. The manor is warm. Something enormous and patient lives in its east wall. The bread is extraordinary. Callum wants to show you the leaning pear tree at the right time.',
    choices: [
      { text: '"I think I\'ll stay a little longer."', next: 'ending_warm' },
      { text: 'Finish your map. Leave it complete, except for one room.', next: 'ending_honest' },
      { text: 'Find the room. Give it a name. Stay forever.', next: 'ending_opened' },
    ]
  },
  // THE THREE ENDINGS
  {
    id: 'ending_warm',
    scene: 'kitchen',
    location: 'Stonewill Manor',
    dayTag: 'Many Days Later',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: '✦ The Warm Ending ✦\n\nThe auction never happens. The manor seems to lose the paperwork. Maren teaches you to bake honey loaves. Callum shows you the leaning pear tree at exactly the right moment, and you spend an evening drawing the stars through its branches together.',
    next: 'ending_warm_2',
  },
  {
    id: 'ending_warm_2',
    scene: 'kitchen',
    location: 'Stonewill Manor',
    dayTag: 'Many Days Later',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'The thing in the east wall settles. The thirteenth chime softens to twelve. Lady Isolde\'s portrait watches you, and her expression is — you are almost certain — fond.\n\nYour maps of Stonewill are the most precise ever made. One room remains unmarked.\n\nYou are the new cartographer of Stonewill Manor. This is not the job you were hired for. It is the job the house needed done.',
    next: null,
    isEnding: true,
    endingTitle: 'Ending I: The Warm Ending'
  },
  {
    id: 'ending_honest',
    scene: 'road',
    location: 'The Long Road Out',
    dayTag: 'Day 14 · Dawn',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: '✦ The Honest Ending ✦\n\nYou finish the map. It is perfect — every room, every corridor, every stair. One space remains blank. You write along its edge, in small careful letters: "Here there is something I will not name."',
    next: 'ending_honest_2',
  },
  {
    id: 'ending_honest_2',
    scene: 'road',
    location: 'The Long Road Out',
    dayTag: 'Day 14 · Dawn',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'Maren gives you a jar of honey and says nothing, which means a great deal. Callum waves from the orchard. Some nights, you set a second cup of tea without meaning to.\n\nYour map becomes famous. Scholars argue about the blank space for years. They call it "The Ashby Omission." You never explain.',
    next: null,
    isEnding: true,
    endingTitle: 'Ending II: The Honest Ending'
  },
  {
    id: 'ending_opened',
    scene: 'library',
    location: 'The East Corridor',
    dayTag: 'Day 3 · Midnight',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: '✦ The Opened Door ✦\n\nYou write it on your map. "The Warm Room." You press the paper to the door. The wood trembles — not afraid. Eager.\n\nSomething vast and slow turns its attention toward you. It has been in this house for longer than the house. For the first time in two hundred years, it smiles.',
    next: 'ending_opened_2',
  },
  {
    id: 'ending_opened_2',
    scene: 'library',
    location: 'The East Corridor',
    dayTag: 'Day 3 · Midnight',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'It is not a bad smile. It is simply enormous.\n\nMaren finds your hat on the desk the next morning, with your maps. The bread in the kitchen is particularly good that day. Callum says you\'ve gone a bit gone, like his da, but he doesn\'t seem sad.\n\nThe room is named. It has what it wanted. So do you, you think, from somewhere very warm and very deep and no longer afraid.',
    next: null,
    isEnding: true,
    endingTitle: 'Ending III: The Opened Door'
  },
  // SAFE ENDINGS
  {
    id: 'ending_safe',
    scene: 'kitchen',
    location: 'The Old Kitchen',
    dayTag: 'Day 2 · Evening',
    speaker: 'Wren Ashby',
    speakerClass: 'speaker-wren',
    text: 'You make tea and go to bed. This was the sensible choice. You sleep soundly. The bread in the morning is excellent. Your notebooks contain nothing frightening.\n\nYou begin again tomorrow.',
    next: 'library_visit',
  },
  {
    id: 'ending_safe_2',
    scene: 'library',
    location: 'The East Corridor',
    dayTag: 'Day 2 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You walk away. The breathing behind the door does not change — slow, patient, unconcerned. It has waited this long. It will wait.\n\nYou go back to the library and read Isolde\'s journals until you fall asleep in the chair.',
    next: 'isolde_journal',
  },
  {
    id: 'named_confirm',
    scene: 'library',
    location: 'The East Corridor',
    dayTag: 'Day 2 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You write: "The Warm Room." Then you stand very still, listening. The breathing on the other side of the door... pauses. Then resumes. Slower. Deeper. As if something has exhaled after a very long held breath.',
    next: 'ending_opened_2',
    addNote: { title: 'The Warm Room (Named)', text: 'I named it. I should not have named it. I am not sorry. The breathing has changed — it sounds, now, like something that is comfortable. Something that is staying.' }
  },
  {
    id: 'ending_named',
    scene: 'library',
    location: 'The East Corridor',
    dayTag: 'Day 2 · Night',
    speaker: '',
    speakerClass: 'speaker-narration',
    text: 'You write: "The Warm Room." Then you stand very still, listening. The breathing on the other side of the door... pauses. Then resumes. Slower. Deeper.',
    next: 'ending_opened_2',
    addNote: { title: 'The Warm Room (Named)', text: 'I named it. I should not have named it. I am not sorry.' }
  },
];

// Index by id
const scriptMap = {};
script.forEach(node => scriptMap[node.id] = node);

// ══════════════════════════════════════════════════
//  AVATAR SPRITE (28×28 face icon — matches body sprites)
//  Chunky pixels, 3-colour palette per character
// ══════════════════════════════════════════════════
function drawAvatarSprite(ctx, w, h, speaker) {
  const S = 2; // each "pixel" = 2 canvas px (fits 28px canvas on a 14-unit grid)
  const b = (x,y,pw,ph,col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x*S, y*S, pw*S, ph*S);
  };

  if (speaker === 'Old Maren') {
    b(0,0,14,14,'#2a1e10');
    // Hair block (white, top + sides)
    b(2,1,10,4,'#ddd8d0'); b(2,4,2,3,'#ddd8d0'); b(10,4,2,3,'#ddd8d0');
    // Face block
    b(3,4,8,6,'#c8a07a');
    // Eyes (2×2 blocks)
    b(3,6,2,2,'#3a2010'); b(9,6,2,2,'#3a2010');
    // Smile
    b(4,9,6,1,'#8a5838');
    // Glasses (pixel rect outlines)
    b(3,6,3,2,'#8a7050'); b(8,6,3,2,'#8a7050'); b(6,7,2,1,'#8a7050');
    // Dress/apron block
    b(2,10,10,4,'#5a3a22'); b(4,10,5,3,'#d8ccb8');

  } else if (speaker === 'Callum') {
    b(0,0,14,14,'#162210');
    // Hair block (top flat + side columns)
    b(2,1,10,4,'#3a2414'); b(2,4,2,3,'#3a2414'); b(10,4,2,3,'#3a2414');
    // Face block
    b(3,4,8,6,'#c8a07a');
    // Eyes (2×2 dark green blocks)
    b(3,6,2,2,'#1a2a08'); b(9,6,2,2,'#1a2a08');
    // Mouth line
    b(4,9,5,1,'#7a4828');
    // Freckle
    b(10,8,1,1,'#a07850');
    // Shirt block (no suspenders)
    b(2,10,10,4,'#8c7050');

  } else if (speaker === 'Wren Ashby') {
    b(0,0,14,14,'#101820');
    // Hat crown block
    b(3,0,8,5,'#3a2c18'); b(2,3,10,2,'#4a3a24');
    // Hat brim (wide)
    b(0,4,14,2,'#2e2410');
    // Face block
    b(3,6,8,6,'#c8a07a');
    // Side hair columns
    b(2,6,2,4,'#3a2018'); b(10,6,2,4,'#3a2018');
    // Eyes (2×2 blocks)
    b(3,8,2,2,'#4a2c10'); b(9,8,2,2,'#4a2c10');
    // Mouth
    b(5,11,4,1,'#8a5838');
    // Coat block
    b(2,12,10,2,'#2e3c36');

  } else if (speaker === 'Lady Isolde') {
    b(0,0,14,14,'#14081e');
    // Hair block (dark, top + sides)
    b(1,1,12,5,'#18091e'); b(1,5,2,4,'#18091e'); b(11,5,2,4,'#18091e');
    // Hair ornament pixel
    b(10,1,2,2,'#8a1828');
    // Face block
    b(3,5,8,6,'#c0a07a');
    // Violet eyes (2×2 blocks)
    b(3,7,2,2,'#4a0e5e'); b(9,7,2,2,'#4a0e5e');
    b(3,7,1,1,'#c8a8e8'); b(9,7,1,1,'#c8a8e8');
    // Lips
    b(5,10,4,1,'#7a2030');
    // Dress + lace collar block
    b(2,11,10,3,'#2e1048'); b(4,11,5,2,'#ccc4d8');
  }
}


// ══════════════════════════════════════════════════
//  ENGINE
// ══════════════════════════════════════════════════
let currentNode = null;
let animFrame = null;

function startGame() {
  document.getElementById('title-screen').style.display = 'none';
  const vn = document.getElementById('vn-screen');
  vn.style.display = 'flex';
  document.getElementById('notebook-btn').style.display = 'flex';
  document.getElementById('menu-btn').style.display = 'flex';
  resizeCanvas();
  loadNode('arrival_1');
  animLoop();
}

function animLoop() {
  if (currentNode && scenes[currentNode.scene]) {
    resizeCanvas();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    scenes[currentNode.scene](canvas, ctx);
    // Draw character sprite on top of scene
    if(currentNode.speaker && currentNode.speaker !== ''){
      drawCharacterSprite(ctx, canvas.width, canvas.height, currentNode.speaker);
    }
  }
  animFrame = requestAnimationFrame(animLoop);
}

function loadNode(id) {
  const node = scriptMap[id];
  if (!node) return;
  currentNode = node;

  // Update UI tags
  if (node.location) {
    document.getElementById('location-tag').textContent = node.location;
  }
  if (node.dayTag) {
    document.getElementById('day-tag').textContent = node.dayTag;
    // update state
    const parts = node.dayTag.split('·');
    if (parts.length === 2) state.dayPart = parts[1].trim();
  }

  // Fade transition
  const fo = document.getElementById('fade-overlay');
  fo.style.opacity = '1';
  setTimeout(() => { fo.style.opacity = '0'; }, 80);

  // Add note if any
  if (node.addNote) {
    addNote(node.addNote.title, node.addNote.text);
  }

  // Hide choices
  const cp = document.getElementById('choices-panel');
  cp.style.display = 'none';
  cp.innerHTML = '';

  // Show dialogue box
  const db = document.getElementById('dialogue-box');
  db.style.display = 'block';

  // Speaker
  const sn = document.getElementById('speaker-name');
  sn.textContent = node.speaker || '';
  sn.className = node.speakerClass || '';

  // Speaker avatar
  const avatarCanvas = document.getElementById('speaker-avatar');
  if(node.speaker && node.speaker !== '') {
    avatarCanvas.style.display = 'block';
    const ac = avatarCanvas.getContext('2d');
    ac.clearRect(0,0,28,28);
    drawAvatarSprite(ac, 28, 28, node.speaker);
  } else {
    avatarCanvas.style.display = 'none';
  }

  // Handle ending
  if (node.isEnding) {
    typeText(node.text, () => {
      showEnding(node.endingTitle);
    });
    return;
  }

  // Type text
  typeText(node.text, () => {
    if (node.choices) {
      showChoices(node.choices);
    } else {
      document.getElementById('click-hint').classList.add('show');
    }
  });
}

let typeTarget = '';
let typeIndex = 0;
let typeCb = null;
let typeEl = null;
let skipTyping = false;

function typeText(text, cb) {
  typeEl = document.getElementById('dialogue-text');
  typeEl.classList.remove('done');
  typeEl.textContent = '';
  typeTarget = text;
  typeIndex = 0;
  typeCb = cb;
  skipTyping = false;
  document.getElementById('click-hint').classList.remove('show');
  state.typing = true;
  typeNext();
}

function typeNext() {
  if (skipTyping) {
    typeEl.textContent = typeTarget;
    typeEl.classList.add('done');
    state.typing = false;
    if (typeCb) typeCb();
    return;
  }
  if (typeIndex < typeTarget.length) {
    typeEl.textContent = typeTarget.slice(0, typeIndex + 1);
    typeIndex++;
    const delay = typeTarget[typeIndex-1] === '.' || typeTarget[typeIndex-1] === ',' ? 55 : typeTarget[typeIndex-1] === '\n' ? 120 : 18;
    state.typeTimeout = setTimeout(typeNext, delay);
  } else {
    typeEl.classList.add('done');
    state.typing = false;
    if (typeCb) typeCb();
  }
}

function advanceDialogue() {
  if (state.typing) {
    skipTyping = true;
    clearTimeout(state.typeTimeout);
    typeNext();
    return;
  }
  if (currentNode && !currentNode.choices) {
    document.getElementById('click-hint').classList.remove('show');
    if (currentNode.next) {
      loadNode(currentNode.next);
    }
  }
}

function showChoices(choices) {
  const db = document.getElementById('dialogue-box');
  db.style.display = 'block';
  const cp = document.getElementById('choices-panel');
  cp.style.display = 'flex';
  cp.innerHTML = '';
  choices.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = c.text;
    btn.onclick = () => {
      state.choices[currentNode.id] = c.text;
      cp.style.display = 'none';
      loadNode(c.next);
    };
    cp.appendChild(btn);
  });
}

function showEnding(title) {
  const cp = document.getElementById('choices-panel');
  cp.style.display = 'flex';
  cp.innerHTML = `
    <div style="text-align:center;padding:16px 0 8px;">
      <div style="font-family:'Special Elite',monospace;font-size:10px;letter-spacing:0.4em;color:#5a4a30;text-transform:uppercase;margin-bottom:10px;">${title}</div>
      <div style="font-family:'Crimson Text',serif;font-size:15px;color:#4a3a28;font-style:italic;margin-bottom:18px;">Thank you for your stay at Stonewill.</div>
      <button class="choice-btn" onclick="restartGame()" style="display:inline-block;margin:0 auto;">Begin again with different choices</button>
    </div>
  `;
}

function restartGame() {
  state.notes = [];
  state.choices = {};
  document.getElementById('notebook-entries').innerHTML = '';
  document.getElementById('notebook-empty').style.display = 'block';
  loadNode('arrival_1');
}

// ── NOTEBOOK ──
function addNote(title, text) {
  if (state.notes.find(n => n.title === title)) return;
  state.notes.push({ title, text });
  updateNotebook();
}

function updateNotebook() {
  const el = document.getElementById('notebook-entries');
  const empty = document.getElementById('notebook-empty');
  empty.style.display = state.notes.length ? 'none' : 'block';
  el.innerHTML = '';
  state.notes.forEach((n, i) => {
    const div = document.createElement('div');
    div.className = 'note-entry';
    div.style.animationDelay = `${i * 0.05}s`;
    div.innerHTML = `<h3>${n.title}</h3><p>${n.text}</p>`;
    el.appendChild(div);
  });
}

function openNotebook() {
  document.getElementById('notebook-overlay').classList.add('open');
}
function closeNotebook() {
  document.getElementById('notebook-overlay').classList.remove('open');
}

// ── MENU ──
function openMenu() {
  document.getElementById('menu-overlay').classList.add('open');
  updateSavedIndicator();
}
function closeMenu() {
  document.getElementById('menu-overlay').classList.remove('open');
}
function resumeGame() {
  closeMenu();
}
function saveGame() {
  if (!currentNode) return;
  const save = {
    nodeId: currentNode.id,
    notes: state.notes,
    choices: state.choices,
    ts: new Date().toLocaleString()
  };
  try {
    localStorage.setItem('stonewill_save', JSON.stringify(save));
    showMenuMsg('Progress saved · ' + save.ts);
  } catch(e) {
    showMenuMsg('Could not save — storage unavailable');
  }
}
function loadGame() {
  try {
    const raw = localStorage.getItem('stonewill_save');
    if (!raw) { showMenuMsg('No saved progress found'); return; }
    const save = JSON.parse(raw);
    state.notes = save.notes || [];
    state.choices = save.choices || {};
    updateNotebook();
    closeMenu();
    loadNode(save.nodeId);
    showMenuMsg('');
  } catch(e) {
    showMenuMsg('Could not load save data');
  }
}
function quitGame() {
  closeMenu();
  cancelAnimationFrame(animFrame);
  animFrame = null;
  currentNode = null;
  document.getElementById('vn-screen').style.display = 'none';
  document.getElementById('notebook-btn').style.display = 'none';
  document.getElementById('menu-btn').style.display = 'none';
  document.getElementById('title-screen').style.display = 'flex';
}
function updateSavedIndicator() {
  try {
    const raw = localStorage.getItem('stonewill_save');
    const el = document.getElementById('menu-saved-indicator');
    if (raw) {
      const save = JSON.parse(raw);
      el.textContent = 'Last saved · ' + save.ts;
    } else {
      el.textContent = 'No saved progress';
    }
  } catch(e) {}
}
function showMenuMsg(msg) {
  document.getElementById('menu-saved-indicator').textContent = msg;
}

function resumeFromTitle() {
  try {
    const raw = localStorage.getItem('stonewill_save');
    if (!raw) { startGame(); return; }
    const save = JSON.parse(raw);
    document.getElementById('title-screen').style.display = 'none';
    const vn = document.getElementById('vn-screen');
    vn.style.display = 'flex';
    document.getElementById('notebook-btn').style.display = 'flex';
    document.getElementById('menu-btn').style.display = 'flex';
    state.notes = save.notes || [];
    state.choices = save.choices || {};
    updateNotebook();
    resizeCanvas();
    loadNode(save.nodeId);
    animLoop();
  } catch(e) { startGame(); }
}

// Check for existing save on load
window.addEventListener('DOMContentLoaded', () => {
  try {
    if (localStorage.getItem('stonewill_save')) {
      document.getElementById('resume-title-btn').style.display = 'inline-block';
    }
  } catch(e) {}
});

// keyboard support
window.addEventListener('keydown', e => {
  if (e.key === ' ' || e.key === 'Enter') {
    if (!document.getElementById('menu-overlay').classList.contains('open')) advanceDialogue();
  }
  if (e.key === 'n' || e.key === 'N') {
    const nb = document.getElementById('notebook-overlay');
    if (nb.classList.contains('open')) closeNotebook();
    else if (document.getElementById('vn-screen').style.display !== 'none') openNotebook();
  }
  if (e.key === 'Escape') {
    if (document.getElementById('notebook-overlay').classList.contains('open')) { closeNotebook(); return; }
    if (document.getElementById('menu-overlay').classList.contains('open')) { closeMenu(); return; }
    if (document.getElementById('vn-screen').style.display !== 'none') openMenu();
  }
  if (e.key === 'm' || e.key === 'M') {
    if (document.getElementById('vn-screen').style.display !== 'none') {
      const mo = document.getElementById('menu-overlay');
      if (mo.classList.contains('open')) closeMenu(); else openMenu();
    }
  }
});