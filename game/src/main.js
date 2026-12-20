// EMBER HARBOR ACE — chase-view sunset seaplane duel.
// You are Mara Vane, seen from behind your red seaplane over a harbor of
// islands at sunset. Dive to trade altitude for speed (84 -> 132 kt), then
// climb through the golden ring before rival ace Silas Crowe cuts it and
// before the sun touches the sea. 12 rival aces, 36 rings, 48 maneuvers,
// 9 island runways, 18 combos. Arrows/WASD fly, SPACE fires, 1-5 play a
// maneuver card, P pause, R restart. Mouse clicks cards and buttons.
// All art is drawn in code on canvas. No network, no libraries.
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = 1280, H = 800;
const q = new URLSearchParams(location.search), shot = q.get('shot');
let seed = 20261220;
function rnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
function rr(x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function circ(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,7); }
function ell(x,y,rx,ry,rot=0){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot,0,7); }
function poly(p){ ctx.beginPath(); p.forEach((a,i)=> i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1])); ctx.closePath(); }
function txt(s,x,y,size,color='#fff',align='center',weight=900){
  ctx.fillStyle=color; ctx.font=`${weight} ${size}px Georgia,serif`;
  ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(s,x,y);
}
function txtS(s,x,y,size,color,align='center'){
  ctx.fillStyle='rgba(20,8,20,.55)'; ctx.font=`900 ${size}px Georgia,serif`;
  ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(s,x+3,y+4);
  txt(s,x,y,size,color,align);
}
function shade(hex,amt){
  const n=parseInt(hex.slice(1),16);
  const c=v=>Math.max(0,Math.min(255,v));
  return `rgb(${c((n>>16)+amt)},${c(((n>>8)&255)+amt)},${c((n&255)+amt)})`;
}
const INK='#241426', CREAM='#fff3d6', GOLD='#ffc93c', RED='#c62f3b', TEAL='#14707a';
const ACES=[
 {name:'SILAS CROWE',title:'the Black Gull',skin:'#e8b08a',hair:'#2b2b33',coat:'#23232e',scarf:'#c62f3b',plane:'#2e3448',accent:'#e8e3d5',mood:'grim',mustache:true},
 {name:'ODILE FERRANT',title:'Madame Mistral',skin:'#f2c9a4',hair:'#7a2e1d',coat:'#5b2340',scarf:'#ffc93c',plane:'#7a2e4a',accent:'#ffd98a',mood:'smile'},
 {name:'JUNIPER HALE',title:'the Lantern Kid',skin:'#c98a5e',hair:'#17301f',coat:'#1d5c46',scarf:'#fff3d6',plane:'#1d7a5c',accent:'#ffe9a8',mood:'grin'},
 {name:'CAPT. RUE',title:'of the Ninth Buoy',skin:'#8a5a3c',hair:'#111111',coat:'#14384f',scarf:'#ff7a2f',plane:'#17557a',accent:'#bfe8ff',mood:'grim'},
 {name:'VERA LARK',title:'the Storm Singer',skin:'#f6d7b8',hair:'#d9a441',coat:'#6b3a8a',scarf:'#7fe0d4',plane:'#6b3a8a',accent:'#ffe9a8',mood:'smile'},
 {name:'OLD TOMAS',title:'keeper of the light',skin:'#d99e72',hair:'#e8e3d5',coat:'#6e4a22',scarf:'#14707a',plane:'#8a5a22',accent:'#fff3d6',mood:'grin'},
];
const MARA={name:'MARA VANE',title:'the Harbor Ace',skin:'#f2c9a4',hair:'#4a2418',coat:'#8a2e2e',scarf:'#ffc93c',plane:'#c62f3b',accent:'#fff3d6',mood:'grin',longHair:true};
const CROWE=ACES[0];
const CARDS=[
 {n:'9',name:'DIVE',sub:'SPEED +48',icon:'dive',col:'#14707a',cost:'ALT −240'},
 {n:'7',name:'LOOP',sub:'RING ×2',icon:'loop',col:'#c62f3b',cost:'SPEED −30'},
 {n:'12',name:'BARREL',sub:'DODGE',icon:'barrel',col:'#6b3a8a',cost:'FUEL −4'},
 {n:'5',name:'FLARE',sub:'BLIND HIM',icon:'flare',col:'#d97706',cost:'1 FLARE'},
 {n:'18',name:'BURST',sub:'HULL −22',icon:'burst',col:'#23232e',cost:'HEAT +40'},
];
function world(dark=0, sunX=500){
  const horizon = 348;
  const g=ctx.createLinearGradient(0,0,0,horizon+40);
  if(dark){ g.addColorStop(0,'#0d1738'); g.addColorStop(.6,'#27356b'); g.addColorStop(1,'#7a3a5e'); }
  else { g.addColorStop(0,'#33255f'); g.addColorStop(.38,'#8e3568'); g.addColorStop(.72,'#f26d3d'); g.addColorStop(1,'#ffc93c'); }
  ctx.fillStyle=g; ctx.fillRect(0,0,W,horizon+40);
  const halo=ctx.createRadialGradient(sunX,horizon-30,10,sunX,horizon-30,420);
  halo.addColorStop(0,'rgba(255,238,175,.95)'); halo.addColorStop(.3,'rgba(255,170,60,.5)'); halo.addColorStop(1,'rgba(255,122,47,0)');
  ctx.fillStyle=halo; ctx.fillRect(0,0,W,horizon+60);
  circ(sunX,horizon-34,86); ctx.fillStyle=dark?'#e8d3a8':'#ffeeb2'; ctx.fill();
  ctx.save(); circ(sunX,horizon-34,86); ctx.clip();
  ctx.fillStyle='rgba(242,109,61,.4)';
  for(let i=0;i<6;i++) ctx.fillRect(sunX-90,horizon-6+i*13,180,4+i);
  ctx.restore();
  seed=42;
  for(let layer=0;layer<3;layer++){
    const yb=52+layer*82, col=['rgba(51,37,95,.8)','rgba(142,53,104,.65)','rgba(255,150,80,.55)'][layer];
    for(let i=0;i<8;i++){
      const cx=rnd()*W, cy=yb+rnd()*38, s=70+rnd()*140;
      ctx.fillStyle=col;
      ell(cx,cy,s,s*.2); ctx.fill(); ell(cx-s*.5,cy+7,s*.55,s*.16); ctx.fill(); ell(cx+s*.5,cy+5,s*.6,s*.16); ctx.fill();
      ctx.fillStyle='rgba(255,220,150,.4)'; ell(cx,cy+s*.12,s*.85,s*.09); ctx.fill();
    }
  }
  ctx.strokeStyle='rgba(36,20,38,.85)'; ctx.lineWidth=3; ctx.lineCap='round'; seed=7;
  for(let i=0;i<14;i++){ const x=50+rnd()*1180,y=70+rnd()*200,s=7+rnd()*8;
    ctx.beginPath(); ctx.moveTo(x-s,y); ctx.quadraticCurveTo(x-s/2,y-s*.7,x,y);
    ctx.quadraticCurveTo(x+s/2,y-s*.7,x+s,y); ctx.stroke(); }
  ridge(horizon,86,'#4a2c5e',11); ridge(horizon,52,'#2e4a52',23);
  const sg=ctx.createLinearGradient(0,horizon,0,H);
  sg.addColorStop(0,dark?'#1b3555':'#2a9db0'); sg.addColorStop(.35,dark?'#142a47':'#177e96'); sg.addColorStop(1,dark?'#0a1a2e':'#0c4a66');
  ctx.fillStyle=sg; ctx.fillRect(0,horizon,W,H-horizon);
  seed=99;
  for(let row=0;row<16;row++){
    const y=horizon+8+Math.pow(row/15,1.7)*(H-horizon-14), sc=.25+row/15*1.5;
    for(let i=0;i<26;i++){
      const x=rnd()*W;
      ctx.strokeStyle=`rgba(220,250,255,${.14+row*.028})`; ctx.lineWidth=1+sc;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+12*sc,y-3*sc,x+26*sc,y); ctx.stroke();
    }
  }
  seed=123;
  for(let i=0;i<240;i++){
    const y=horizon+6+rnd()*(H-horizon-16), spread=26+(y-horizon)*.85;
    const x=sunX+(rnd()-.5)*spread*2;
    ctx.strokeStyle=`rgba(255,${185+rnd()*55|0},90,${.3+rnd()*.55})`; ctx.lineWidth=1.5+rnd()*2.5;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+12+rnd()*36,y); ctx.stroke();
  }
  island(210,392,190,1); island(1090,398,220,-1);
  island(90,520,360,1); island(1210,540,400,-1);
  island(330,452,150,-1); island(940,458,170,1);
  lighthouse(128,512,1.15); lighthouse(1152,528,.95);
  ship(300,478,.8); ship(985,486,-.9); ship(640,408,.45);
  runway(845,470);
  grain();
}
function ridge(base,amp,col,sd){
  seed=sd; ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(0,base);
  let x=0;
  while(x<W){ const w=90+rnd()*150, h=amp*(.45+rnd()*.75);
    ctx.lineTo(x+w/2,base-h); ctx.lineTo(x+w,base); x+=w; }
  ctx.lineTo(W,base); ctx.closePath(); ctx.fill();
  seed=sd+1; ctx.fillStyle='rgba(255,220,170,.75)';
  x=0;
  while(x<W){ const w=90+rnd()*150, h=amp*(.45+rnd()*.75);
    poly([[x+w/2-13,base-h+17],[x+w/2,base-h],[x+w/2+13,base-h+17],[x+w/2+4,base-h+11],[x+w/2-4,base-h+14]]);
    ctx.fill(); x+=w; }
}
function island(cx,cy,w,dir){
  ctx.fillStyle='rgba(10,40,50,.35)'; ell(cx,cy+w*.1,w*.56,w*.13); ctx.fill();
  ctx.fillStyle='#e8c98a'; ell(cx,cy,w/2,w*.15); ctx.fill();
  ctx.fillStyle='#2c6b44'; ell(cx,cy-w*.045,w*.44,w*.14); ctx.fill();
  ctx.fillStyle='#3d8a52'; ell(cx-w*.08,cy-w*.08,w*.3,w*.1); ctx.fill();
  seed=cx|0;
  for(let i=0;i<6;i++){ const x=cx-w/2+24+rnd()*(w-48), y=cy-w*.06-rnd()*w*.05, s=w/190;
    ctx.strokeStyle='#5b3a22'; ctx.lineWidth=4*s;
    ctx.beginPath(); ctx.moveTo(x,y+20*s); ctx.quadraticCurveTo(x+7*dir*s,y,x+14*dir*s,y-16*s); ctx.stroke();
    ctx.strokeStyle='#1d6b3a'; ctx.lineWidth=3.4*s;
    for(let a=0;a<6;a++){ const t=a/6*Math.PI*1.4-.4;
      ctx.beginPath(); ctx.moveTo(x+14*dir*s,y-16*s);
      ctx.quadraticCurveTo(x+14*dir*s+Math.cos(t)*24*s,y-16*s+Math.sin(t)*14*s-9*s,
                           x+14*dir*s+Math.cos(t)*38*s,y-16*s+Math.sin(t)*24*s); ctx.stroke(); } }
  for(let i=0;i<4;i++){ const x=cx-w/3+i*w/5.2, y=cy-w*.05, s=w/210;
    ctx.fillStyle=['#fff3d6','#ffd98a','#ffb59a'][i%3]; ctx.fillRect(x,y-18*s,30*s,20*s);
    poly([[x-4*s,y-18*s],[x+15*s,y-32*s],[x+34*s,y-18*s]]); ctx.fillStyle='#a03a3a'; ctx.fill();
    ctx.fillStyle='#ffe97a'; ctx.fillRect(x+11*s,y-12*s,8*s,9*s); }
}
function ship(x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  poly([[-62,0],[62,0],[44,19],[-44,19]]); ctx.fillStyle='#3a2430'; ctx.fill();
  ctx.fillStyle='#fff3d6'; ctx.fillRect(-34,-23,56,23);
  ctx.fillStyle='#c62f3b'; ctx.fillRect(-34,-23,56,7);
  ctx.fillStyle='#241426'; ctx.fillRect(27,-42,10,42);
  ctx.fillStyle='rgba(255,243,214,.7)';
  ell(43,-56,15,9); ctx.fill(); ell(64,-69,21,12); ctx.fill(); ell(91,-80,27,14); ctx.fill();
  ctx.fillStyle='#ffe97a'; for(let i=0;i<5;i++){ circ(-24+i*14,-11,3.2); ctx.fill(); }
  ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-58,16); ctx.quadraticCurveTo(-110,24,-160,18); ctx.stroke();
  ctx.restore();
}
function lighthouse(x,y,s){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  poly([[8,-128],[240,-178],[240,-58]]); ctx.fillStyle='rgba(255,233,122,.26)'; ctx.fill();
  poly([[-19,0],[-12,-112],[12,-112],[19,0]]); ctx.fillStyle='#fff3d6'; ctx.fill();
  ctx.save(); poly([[-19,0],[-12,-112],[12,-112],[19,0]]); ctx.clip();
  ctx.fillStyle='#c62f3b'; ctx.fillRect(-21,-92,42,23); ctx.fillRect(-21,-46,42,23); ctx.restore();
  ctx.fillStyle='#241426'; ctx.fillRect(-15,-134,30,23);
  circ(0,-122,8.5); ctx.fillStyle='#ffe97a'; ctx.fill();
  poly([[-17,-134],[0,-155],[17,-134]]); ctx.fillStyle='#241426'; ctx.fill();
  ctx.restore();
}
function runway(cx,cy){
  poly([[cx-118,cy+118],[cx+150,cy+118],[cx+34,cy-96],[cx-26,cy-96]]);
  ctx.fillStyle='#33333f'; ctx.fill(); ctx.strokeStyle=CREAM; ctx.lineWidth=4; ctx.stroke();
  ctx.fillStyle='#454554';
  poly([[cx-70,cy+118],[cx+86,cy+118],[cx+20,cy-96],[cx-12,cy-96]]); ctx.fill();
  ctx.fillStyle=CREAM;
  for(let i=0;i<7;i++){ const t=i/7, y=cy+104-t*188, w=15*(1-t*.72), h=17*(1-t*.6), x=cx+8-t*2;
    ctx.fillRect(x-w/2,y-h,w,h); }
  for(let i=-2;i<=2;i++) ctx.fillRect(cx+i*46-13,cy+92,26,22);
  for(let i=0;i<=8;i++){ const t=i/8, y=cy+112-t*202;
    const xl=cx-112+t*82, xr=cx+144-t*108;
    circ(xl,y,5.5-t*2.6); ctx.fillStyle='#ffe97a'; ctx.fill();
    circ(xr,y,5.5-t*2.6); ctx.fill(); }
  txtS('RUNWAY 9 · EMBER HARBOR',cx-52,cy+142,20,CREAM);
}
function grain(){
  seed=2026; ctx.fillStyle='rgba(255,240,210,.05)';
  for(let i=0;i<800;i++) ctx.fillRect(rnd()*W,rnd()*H,2,2);
  seed=777; ctx.fillStyle='rgba(20,8,24,.05)';
  for(let i=0;i<800;i++) ctx.fillRect(rnd()*W,rnd()*H,2,2);
}
function cloudPuff(x,y,s,col='rgba(255,214,170,.92)'){
  ctx.fillStyle=col;
  ell(x,y,s,s*.34); ctx.fill(); ell(x-s*.55,y+8,s*.6,s*.28); ctx.fill(); ell(x+s*.55,y+6,s*.65,s*.28); ctx.fill();
  ctx.fillStyle='rgba(160,58,110,.32)'; ell(x,y+s*.22,s*.9,s*.2); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.6)'; ell(x-s*.15,y-s*.18,s*.6,s*.18); ctx.fill();
}
function ring(x,y,r,label){
  ctx.save();
  ctx.strokeStyle='rgba(255,170,40,.4)'; ctx.lineWidth=r*.36; circ(x,y,r); ctx.stroke();
  ctx.strokeStyle=GOLD; ctx.lineWidth=r*.2; circ(x,y,r); ctx.stroke();
  ctx.strokeStyle='#fff3d6'; ctx.lineWidth=Math.max(2.5,r*.045);
  circ(x,y,r*1.1); ctx.stroke(); circ(x,y,r*.9); ctx.stroke();
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2;
    circ(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.09);
    ctx.fillStyle=i%2?'#fff3d6':RED; ctx.fill(); }
  if(label){ rr(x-92,y+r+14,184,38,19); ctx.fillStyle=INK; ctx.fill();
    ctx.strokeStyle=GOLD; ctx.lineWidth=3; ctx.stroke(); txt(label,x,y+r+34,24,GOLD); }
  ctx.restore();
}
function planeRear(x,y,s,body,accent,tilt=0,pilot=MARA,smoke=0){
  ctx.save(); ctx.translate(x,y); ctx.rotate(tilt);
  if(smoke){ ctx.fillStyle='rgba(60,50,70,.5)';
    for(let i=0;i<6;i++){ ell(-s*.1-i*s*.06,s*.34+i*s*.1,s*(.13+i*.04),s*(.09+i*.03)); ctx.fill(); } }
  ctx.lineCap='round';
  for(const e of [-1,1]){
    ctx.strokeStyle='rgba(255,243,214,.65)'; ctx.lineWidth=s*.022;
    ctx.beginPath(); ctx.moveTo(e*s*.97,-s*.1);
    ctx.quadraticCurveTo(e*s*1.02,s*.28,e*s*.9,s*.62); ctx.stroke();
    ctx.strokeStyle='rgba(255,243,214,.35)';
    ctx.beginPath(); ctx.moveTo(e*s*.8,-s*.02);
    ctx.quadraticCurveTo(e*s*.84,s*.3,e*s*.74,s*.58); ctx.stroke();
  }
  for(const e of [-1,1]){
    poly([[e*s*.06,-s*.16],[e*s*.99,-s*.3],[e*s*1.02,-s*.1],[e*s*.1,s*.1]]);
    const wg=ctx.createLinearGradient(0,-s*.35,0,s*.15);
    wg.addColorStop(0,shade(body,58)); wg.addColorStop(.55,body); wg.addColorStop(1,shade(body,-52));
    ctx.fillStyle=wg; ctx.fill();
    ctx.strokeStyle='rgba(20,8,24,.65)'; ctx.lineWidth=Math.max(2,s*.016); ctx.stroke();
    ctx.save();
    poly([[e*s*.06,-s*.16],[e*s*.99,-s*.3],[e*s*1.02,-s*.1],[e*s*.1,s*.1]]); ctx.clip();
    ctx.strokeStyle='rgba(255,243,214,.45)'; ctx.lineWidth=Math.max(1.6,s*.012);
    for(let i=1;i<7;i++){ ctx.beginPath();
      ctx.moveTo(e*i*s*.15,-s*.4); ctx.lineTo(e*i*s*.15,s*.16); ctx.stroke(); }
    ctx.fillStyle=accent; ctx.fillRect(e>0?0:-s*1.05,-s*.045,s*1.05,s*.075);
    ctx.fillStyle='rgba(255,190,90,.45)'; ctx.fillRect(e>0?0:-s*1.05,-s*.32,s*1.05,s*.07);
    ctx.restore();
    circ(e*s*.72,-s*.13,s*.105); ctx.fillStyle=accent; ctx.fill();
    circ(e*s*.72,-s*.13,s*.075); ctx.fillStyle=body; ctx.fill();
    txt('★',e*s*.72,-s*.12,s*.13,accent);
    circ(e*s*.99,-s*.2,s*.028); ctx.fillStyle=e<0?'#ff5a4a':'#5aff8a'; ctx.fill();
  }
  ctx.strokeStyle='#3a2430'; ctx.lineWidth=Math.max(2.5,s*.026);
  for(const e of [-1,1]){
    ctx.beginPath(); ctx.moveTo(e*s*.3,s*.02); ctx.lineTo(e*s*.42,s*.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(e*s*.55,-s*.06); ctx.lineTo(e*s*.42,s*.42); ctx.stroke();
    ell(e*s*.42,s*.5,s*.1,s*.19,.12*e); ctx.fillStyle=accent; ctx.fill();
    ctx.strokeStyle='rgba(20,8,24,.55)'; ctx.lineWidth=Math.max(2,s*.014); ctx.stroke();
    ctx.fillStyle=body; ell(e*s*.42,s*.56,s*.085,s*.07,.12*e); ctx.fill();
    ctx.strokeStyle='#3a2430'; ctx.lineWidth=Math.max(2.5,s*.026);
  }
  ell(0,-s*.34,s*.3,s*.1); ctx.fillStyle='rgba(255,243,214,.35)'; ctx.fill();
  ell(0,-s*.34,s*.2,s*.07); ctx.fillStyle='rgba(60,40,30,.4)'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s*.17,s*.3); ctx.quadraticCurveTo(-s*.2,-s*.18,-s*.07,-s*.36);
  ctx.quadraticCurveTo(0,-s*.42,s*.07,-s*.36);
  ctx.quadraticCurveTo(s*.2,-s*.18,s*.17,s*.3);
  ctx.quadraticCurveTo(0,s*.4,-s*.17,s*.3); ctx.closePath();
  const fg=ctx.createLinearGradient(-s*.2,0,s*.2,0);
  fg.addColorStop(0,shade(body,-48)); fg.addColorStop(.42,shade(body,42));
  fg.addColorStop(.62,body); fg.addColorStop(1,shade(body,-58));
  ctx.fillStyle=fg; ctx.fill();
  ctx.strokeStyle='rgba(20,8,24,.65)'; ctx.lineWidth=Math.max(2,s*.016); ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle=accent; ctx.fillRect(-s*.2,s*.12,s*.4,s*.09);
  ctx.strokeStyle='rgba(0,0,0,.3)'; ctx.lineWidth=Math.max(1.4,s*.01);
  for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.moveTo(i*s*.07,-s*.42); ctx.lineTo(i*s*.09,s*.4); ctx.stroke(); }
  ctx.fillStyle='rgba(255,255,255,.6)';
  for(let i=0;i<9;i++){ circ(-s*.14+i*s*.035,s*.165,Math.max(1.4,s*.009)); ctx.fill(); }
  ctx.restore();
  ell(0,-s*.1,s*.13,s*.17); ctx.fillStyle='#bfe8ff'; ctx.fill();
  ctx.strokeStyle=accent; ctx.lineWidth=Math.max(2.5,s*.02); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.75)'; ell(-s*.045,-s*.17,s*.045,s*.09,-.4); ctx.fill();
  circ(0,-s*.06,s*.085); ctx.fillStyle=pilot.skin; ctx.fill();
  ctx.fillStyle=pilot.hair;
  ctx.beginPath(); ctx.arc(0,-s*.085,s*.085,Math.PI*.95,Math.PI*2.05); ctx.fill();
  if(pilot.longHair){ ell(-s*.085,s*.03,s*.04,s*.13); ctx.fill(); ell(s*.085,s*.03,s*.04,s*.13); ctx.fill(); }
  ctx.fillStyle=pilot.scarf;
  poly([[-s*.06,s*.02],[-s*.3,s*.22],[-s*.34,s*.34],[-s*.1,s*.16]]); ctx.fill();
  poly([[s*.06,s*.02],[s*.24,s*.26],[s*.2,s*.38],[s*.08,s*.16]]); ctx.fill();
  for(const e of [-1,1]){
    poly([[e*s*.04,s*.3],[e*s*.46,s*.22],[e*s*.48,s*.34],[e*s*.06,s*.42]]);
    ctx.fillStyle=shade(body,18); ctx.fill();
    ctx.strokeStyle='rgba(20,8,24,.6)'; ctx.lineWidth=Math.max(2,s*.014); ctx.stroke();
    txt('★',e*s*.34,s*.315,s*.11,accent);
  }
  poly([[-s*.03,s*.42],[-s*.015,s*.08],[s*.055,s*.04],[s*.06,s*.42]]);
  const tg=ctx.createLinearGradient(0,-s*.05,0,s*.45);
  tg.addColorStop(0,shade(body,50)); tg.addColorStop(1,shade(body,-35));
  ctx.fillStyle=tg; ctx.fill();
  ctx.strokeStyle='rgba(20,8,24,.65)'; ctx.lineWidth=Math.max(2,s*.015); ctx.stroke();
  ctx.save();
  poly([[-s*.03,s*.42],[-s*.015,s*.08],[s*.055,s*.04],[s*.06,s*.42]]); ctx.clip();
  ctx.fillStyle=accent; ctx.fillRect(-s*.06,s*.3,s*.2,s*.07);
  ctx.restore();
  txt('★',s*.016,s*.22,s*.11,accent);
  ctx.restore();
}
function portrait(x,y,s,p,flip=1){
  ctx.save(); ctx.translate(x,y); ctx.scale(flip,1);
  poly([[-s*1.55,s*2.1],[-s*1.25,s*.75],[-s*.45,s*.45],[s*.45,s*.45],[s*1.25,s*.75],[s*1.55,s*2.1]]);
  ctx.fillStyle=p.coat; ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=3; ctx.stroke();
  poly([[-s*.45,s*.45],[0,s*1.5],[s*.45,s*.45],[s*.2,s*.4],[0,s*.95],[-s*.2,s*.4]]);
  ctx.fillStyle='#fff3d6'; ctx.fill();
  ctx.fillStyle=p.scarf;
  poly([[-s*.5,s*.5],[-s*1.45,s*.8],[-s*1.6,s*1.15],[-s*.7,s*1.0]]); ctx.fill();
  ell(0,s*.55,s*.62,s*.3); ctx.fill();
  ctx.fillStyle=p.skin; ctx.fillRect(-s*.24,s*.18,s*.48,s*.5);
  ell(0,-s*.28,s*.72,s*.86); ctx.fillStyle=p.skin; ctx.fill();
  ctx.strokeStyle='rgba(90,40,20,.45)'; ctx.lineWidth=2.5; ctx.stroke();
  circ(-s*.72,-s*.22,s*.16); ctx.fillStyle=p.skin; ctx.fill();
  circ(s*.72,-s*.22,s*.16); ctx.fill();
  ctx.fillStyle='rgba(255,120,90,.45)';
  ell(-s*.42,s*.08,s*.2,s*.13); ctx.fill(); ell(s*.42,s*.08,s*.2,s*.13); ctx.fill();
  ctx.strokeStyle='rgba(120,60,30,.8)'; ctx.lineWidth=3; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(s*.05,-s*.28); ctx.lineTo(-s*.04,s*.02); ctx.lineTo(s*.1,s*.08); ctx.stroke();
  for(const e of [-1,1]){
    ell(e*s*.3,-s*.42,s*.15,s*.17); ctx.fillStyle='#fff'; ctx.fill();
    circ(e*s*.3,-s*.4,s*.075); ctx.fillStyle='#241426'; ctx.fill();
    circ(e*s*.27,-s*.46,s*.028); ctx.fillStyle='#fff'; ctx.fill();
    ctx.strokeStyle=p.hair; ctx.lineWidth=s*.09;
    ctx.beginPath(); ctx.moveTo(e*s*.48,-s*.66);
    ctx.quadraticCurveTo(e*s*.3,-s*.76,e*s*.13,-s*.66); ctx.stroke();
  }
  ctx.strokeStyle='#7a2e2e'; ctx.lineWidth=s*.07; ctx.beginPath();
  if(p.mood==='grin') ctx.arc(0,s*.14,s*.3,.15*Math.PI,.85*Math.PI);
  else if(p.mood==='smile') ctx.arc(0,s*.1,s*.26,.2*Math.PI,.8*Math.PI);
  else { ctx.moveTo(-s*.24,s*.3); ctx.quadraticCurveTo(0,s*.2,s*.26,s*.3); }
  ctx.stroke();
  if(p.mustache){ ctx.fillStyle=p.hair; ell(0,s*.16,s*.42,s*.14); ctx.fill(); }
  ctx.fillStyle=p.hair;
  ctx.beginPath(); ctx.arc(0,-s*.42,s*.78,Math.PI*1.02,Math.PI*1.98);
  ctx.quadraticCurveTo(s*.5,-s*1.25,0,-s*1.28);
  ctx.quadraticCurveTo(-s*.55,-s*1.22,-s*.78,-s*.42); ctx.closePath(); ctx.fill();
  if(p.longHair){ ell(-s*.78,-s*.1,s*.26,s*.85); ctx.fill(); ell(s*.78,-s*.1,s*.26,s*.85); ctx.fill(); }
  ctx.fillStyle='#5b3a22'; ctx.fillRect(-s*.8,-s*.98,s*1.6,s*.2);
  for(const e of [-1,1]){
    circ(e*s*.34,-s*.88,s*.27); ctx.fillStyle='#8a5a22'; ctx.fill();
    circ(e*s*.34,-s*.88,s*.2); ctx.fillStyle='#bfe8ff'; ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(e*s*.34-s*.12,-s*.98); ctx.lineTo(e*s*.34+s*.08,-s*.78); ctx.stroke();
  }
  ctx.restore();
}
function panel(x,y,w,h,fill='rgba(24,12,34,.92)',stroke=GOLD){
  rr(x,y,w,h,15); ctx.fillStyle=fill; ctx.fill();
  ctx.strokeStyle=stroke; ctx.lineWidth=3; ctx.stroke();
}
function gauge(x,y,r,label,val,frac){
  circ(x,y,r); ctx.fillStyle='#241426'; ctx.fill();
  ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.stroke();
  circ(x,y,r-7); ctx.fillStyle='#fff3d6'; ctx.fill();
  for(let i=0;i<=10;i++){ const a=Math.PI*.75+i/10*Math.PI*1.5;
    ctx.strokeStyle=INK; ctx.lineWidth=i%5?2:4;
    ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*(r-16),y+Math.sin(a)*(r-16));
    ctx.lineTo(x+Math.cos(a)*(r-9),y+Math.sin(a)*(r-9)); ctx.stroke(); }
  const a=Math.PI*.75+Math.max(0,Math.min(1,frac))*Math.PI*1.5;
  ctx.strokeStyle=RED; ctx.lineWidth=5; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a)*(r-18),y+Math.sin(a)*(r-18)); ctx.stroke();
  circ(x,y,6); ctx.fillStyle=INK; ctx.fill();
  txt(label,x,y-r*.6,r*.3,'#7a4a22'); txt(val,x,y+r*.54,r*.42,INK);
}
function cardIcon(kind,x,y,s,col){
  ctx.save(); ctx.translate(x,y); ctx.strokeStyle=col; ctx.fillStyle=col;
  ctx.lineWidth=6; ctx.lineCap='round';
  if(kind==='dive'){ ctx.beginPath(); ctx.moveTo(-s,-s*.7);
      ctx.quadraticCurveTo(0,s*.5,s,s*.55); ctx.stroke();
    poly([[s,s*.55],[s*.45,s*.5],[s*.72,s*.05]]); ctx.fill(); }
  else if(kind==='loop'){ circ(0,0,s*.75); ctx.stroke();
    poly([[s*.75,-s*.2],[s*.35,-s*.55],[s*1.05,-s*.75]]); ctx.fill(); }
  else if(kind==='barrel'){ ell(0,0,s,s*.55); ctx.stroke(); ell(0,0,s*.55,s*.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s,0); ctx.lineTo(s,0); ctx.stroke(); }
  else if(kind==='flare'){ circ(0,0,s*.28); ctx.fill();
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; ctx.beginPath();
      ctx.moveTo(Math.cos(a)*s*.45,Math.sin(a)*s*.45);
      ctx.lineTo(Math.cos(a)*s,Math.sin(a)*s); ctx.stroke(); } }
  else for(let i=-1;i<=1;i++){ ctx.beginPath();
      ctx.moveTo(-s,i*s*.45); ctx.lineTo(s*.45,i*s*.45); ctx.stroke();
    poly([[s,i*s*.45],[s*.45,i*s*.45-s*.22],[s*.45,i*s*.45+s*.22]]); ctx.fill(); }
  ctx.restore();
}
function drawCards(y,active,cool){
  const cw=238,gap=12,x0=(W-(cw*5+gap*4))/2;
  CARDS.forEach((c,i)=>{
    const x=x0+i*(cw+gap), lift=i===active?-12:0;
    rr(x,y+lift,cw,112,16); ctx.fillStyle='#fff8e8'; ctx.fill();
    ctx.strokeStyle=i===active?GOLD:INK; ctx.lineWidth=i===active?6:3.5; ctx.stroke();
    rr(x,y+lift,cw,34,16); ctx.fillStyle=c.col; ctx.fill();
    ctx.fillRect(x,y+lift+18,cw,16);
    txt(`${i+1} · ${c.name}`,x+cw/2,y+lift+18,24,CREAM);
    txt(c.n,x+44,y+lift+74,58,c.col);
    cardIcon(c.icon,x+112,y+lift+70,24,c.col);
    txt(c.sub,x+188,y+lift+56,16,INK); txt(c.cost,x+188,y+lift+84,14,'#7a4a22');
    if(cool[i]>0){ rr(x,y+lift,cw,112,16);
      ctx.fillStyle='rgba(28,14,36,.55)'; ctx.fill();
      txt(String(Math.ceil(cool[i])),x+cw/2,y+lift+58,44,CREAM); }
  });
}
function topHud(st,forecast){
  panel(14,12,318,88); portrait(60,52,25,MARA,1);
  txt('MARA VANE',198,36,26,CREAM); txt(String(st.score),198,74,42,GOLD);
  panel(W-332,12,318,88); portrait(W-60,52,25,CROWE,-1);
  txt('SILAS CROWE',W-198,36,26,CREAM); txt(String(st.rival),W-198,74,42,'#ff9a8a');
  panel(346,10,588,92,'rgba(255,243,214,.97)',RED);
  txt(forecast[0],640,34,25,RED);
  txt(forecast[1],640,66,30,INK);
  txt(forecast[2],640,91,17,'#7a4a22');
  panel(346,110,588,44,'rgba(24,12,34,.92)',GOLD);
  txt(`ALT ${st.alt} FT`,452,133,21,CREAM);
  txt(`${st.spd} KT`,580,133,21,GOLD);
  txt(`HDG ${String(st.hdg).padStart(3,'0')}°`,700,133,21,CREAM);
  txt(`RING ${st.ringNo}/36`,800,133,21,CREAM);
  txt(`☀ ${st.clock}`,892,133,18,'#ffd98a');
}
function minimap(x,y){
  panel(x,y,168,150,'rgba(16,34,48,.92)',TEAL);
  txt('HARBOR CHART',x+84,y+18,15,CREAM);
  ctx.save(); rr(x+8,y+30,152,112,10); ctx.clip();
  ctx.fillStyle='#177e96'; ctx.fillRect(x+8,y+30,152,112);
  ctx.fillStyle='#3d8a52';
  ell(x+42,y+62,30,15); ctx.fill(); ell(x+122,y+52,26,13); ctx.fill();
  ell(x+70,y+112,38,17); ctx.fill(); ell(x+132,y+118,24,12); ctx.fill();
  ctx.strokeStyle=GOLD; ctx.lineWidth=3; ctx.setLineDash([5,5]);
  ctx.beginPath(); ctx.moveTo(x+40,y+128);
  ctx.quadraticCurveTo(x+80,y+86,x+84,y+58);
  ctx.quadraticCurveTo(x+88,y+40,x+118,y+44); ctx.stroke(); ctx.setLineDash([]);
  circ(x+84,y+58,9); ctx.strokeStyle=GOLD; ctx.lineWidth=3.4; ctx.stroke();
  poly([[x+40,y+116],[x+32,y+136],[x+48,y+136]]); ctx.fillStyle=RED; ctx.fill();
  circ(x+112,y+66,6); ctx.fillStyle='#2e3448'; ctx.fill();
  ctx.strokeStyle=CREAM; ctx.lineWidth=2; ctx.stroke();
  ctx.restore();
}
function button(x,y,w,h,label,sub,fill){
  rr(x,y,w,h,14); ctx.fillStyle=fill; ctx.fill();
  ctx.strokeStyle=CREAM; ctx.lineWidth=3; ctx.stroke();
  txtS(label,x+w/2,y+h/2-(sub?11:0),27,CREAM);
  if(sub) txt(sub,x+w/2,y+h/2+20,16,'#ffd98a');
}
function drawCover(st){
  world(0,500);
  ring(905,252,34,null); ring(792,272,56,null);
  ring(st.ringX,st.ringY,104,null);
  panel(st.ringX-292,st.ringY-96,184,38,'rgba(20,10,30,.94)',GOLD);
  txt(`RING ${st.ringNo} · +320`,st.ringX-200,st.ringY-76,23,GOLD);
  planeRear(st.rx,st.ry,118,CROWE.plane,CROWE.accent,-.16,CROWE,1);
  panel(st.rx-92,st.ry+72,184,36,'rgba(24,12,34,.92)','#ff9a8a');
  txt('CROWE · 1,140',st.rx,st.ry+91,19,'#ff9a8a');
  panel(884,168,382,92,'rgba(255,243,214,.97)',INK);
  txt('“Dive, Mara. The sea is waiting.”',1075,192,21,INK);
  txt('CROWE INTENDS: CUT THE RING',1075,222,19,RED);
  txt('if he reaches it first: +320 for him',1075,244,15,'#7a4a22');
  ctx.strokeStyle='#fff3d6'; ctx.lineWidth=6; ctx.setLineDash([2,16]); ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(st.px+40,st.py-70);
  ctx.bezierCurveTo(st.px+190,st.py+30,st.ringX+150,st.ringY+170,st.ringX+52,st.ringY+66);
  ctx.stroke(); ctx.setLineDash([]);
  poly([[st.ringX+40,st.ringY+52],[st.ringX+86,st.ringY+78],[st.ringX+38,st.ringY+96]]);
  ctx.fillStyle=CREAM; ctx.fill();
  panel(16,262,368,60,'rgba(20,10,30,.94)',GOLD);
  txt('DIVE ↓  SPEED 84 → 132 KT',200,283,25,GOLD);
  txt('altitude 1,380 → 590 ft · then CLIMB',200,308,16,CREAM);
  planeRear(st.px,st.py,262,MARA.plane,MARA.accent,st.tilt,MARA,0);
  cloudPuff(150,600,105); cloudPuff(1160,612,92,'rgba(255,190,150,.92)');
  cloudPuff(255,238,58,'rgba(255,214,170,.8)');
  minimap(18,408);
  gauge(84,618,50,'ALT',String(st.alt),st.alt/3000);
  gauge(192,618,50,'KT',String(st.spd),st.spd/180);
  gauge(300,618,50,'HDG',st.hdg+'°',st.hdg/360);
  panel(952,592,314,58);
  txt('☀',982,621,32,GOLD);
  txt('SUN SETS IN '+st.clock,1106,612,19,CREAM);
  rr(1012,632,232,13,7); ctx.fillStyle='#4a2a3a'; ctx.fill();
  rr(1012,632,232*Math.max(0,st.fuel),13,7);
  ctx.fillStyle=st.fuel>.3?GOLD:RED; ctx.fill();
  topHud(st,['IF YOU DIVE NOW…','SPEED +48 → THROUGH THE RING','+320 · combo ×3 · Crowe cannot follow']);
  drawCards(680,st.active,st.cool);
}
function drawTitle(){
  world(0,640);
  ring(640,300,96,null); ring(880,262,48,null); ring(420,268,42,null);
  txtS('EMBER HARBOR ACE',640,78,88,CREAM);
  panel(290,122,700,46,'rgba(28,14,36,.92)',GOLD);
  txt('DIVE FOR SPEED · CLIMB THROUGH THE RING · BEAT THE SUNSET',640,146,20,CREAM);
  planeRear(640,478,300,MARA.plane,MARA.accent,-.05,MARA,0);
  portrait(140,318,72,MARA,1);
  panel(20,472,244,62); txt('MARA VANE',142,493,25,CREAM);
  txt('the harbor ace · you',142,519,17,'#ffd98a');
  portrait(1140,318,72,CROWE,-1);
  panel(1016,472,244,62); txt('SILAS CROWE',1138,493,25,CREAM);
  txt('the Black Gull · rival',1138,519,17,'#ff9a8a');
  button(440,566,400,62,'▶  FLY AT SUNSET','ENTER · arrows fly · SPACE fires',RED);
  panel(90,644,1100,50,'rgba(20,10,30,.95)',GOLD);
  txt('12 RIVAL ACES · 36 RINGS · 48 MANEUVERS · 9 RUNWAYS · 18 COMBOS',640,670,27,GOLD);
  ACES.forEach((a,i)=>{
    const x=150+i*196;
    portrait(x,722,27,a,i%2?-1:1);
    txt(a.name,x,776,16,CREAM);
  });
}
function drawEnd(win){
  world(win?0:1,640);
  if(win){ ring(640,318,100,null); ring(300,262,50,null); ring(980,262,50,null); }
  else { ring(640,300,92,null);
    ctx.strokeStyle=RED; ctx.lineWidth=14; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(575,235); ctx.lineTo(705,365);
    ctx.moveTo(705,235); ctx.lineTo(575,365); ctx.stroke(); }
  txtS(win?'HARBOR SAVED!':'NIGHT TOOK THE HARBOR',640,80,win?96:70,win?GOLD:'#bcd2ff');
  txt(win?'Mara beats Crowe home as the sun touches the sea'
         :'Crowe takes the last ring — the harbor lights go dark',640,136,26,CREAM);
  portrait(190,320,80,MARA,1);
  portrait(1090,320,80,CROWE,-1);
  planeRear(430,512,205,MARA.plane,MARA.accent,win?-.12:.2,MARA,win?0:1);
  planeRear(860,512,205,CROWE.plane,CROWE.accent,win?.16:-.1,CROWE,win?1:0);
  txtS(win?'2,480':'1,730',430,222,94,win?GOLD:CREAM);
  txt('MARA',430,274,26,CREAM);
  txtS('—',640,222,70,CREAM);
  txtS(win?'1,910':'2,260',860,222,94,win?CREAM:'#ff9a8a');
  txt('CROWE',860,274,26,CREAM);
  panel(320,600,640,88,'rgba(255,243,214,.97)',win?RED:'#27356b');
  txt('TURNING POINT · RING 29',640,624,20,win?RED:'#27356b');
  txt(win?'THE DIVE THAT WON IT: SPEED 84 → 132, +320'
         :'THE CLIMB THAT COST YOU: +320 FOR CROWE',640,656,27,INK);
  button(360,706,260,60,win?'▶ NEXT ACE':'▶ TRY AGAIN','ENTER',win?RED:'#27356b');
  button(660,706,260,60,'TITLE','ESC',TEAL);
}
const S={mode:'title',px:640,py:540,tilt:0,rx:930,ry:352,alt:1380,spd:84,hdg:87,
  score:1280,rival:1140,fuel:.62,clock:'01:24',active:0,cool:[0,0,0,0,0],
  hull:100,rhull:100,time:84,bullets:[],rbullets:[],ringX:640,ringY:288,ringNo:7,
  msg:'',paused:false,combo:3};
function reset(){
  Object.assign(S,{mode:'play',px:640,py:540,tilt:0,rx:930,ry:352,alt:1380,spd:84,hdg:87,
    score:0,rival:0,fuel:1,clock:'01:30',active:-1,cool:[0,0,0,0,0],hull:100,rhull:100,
    time:90,bullets:[],rbullets:[],ringX:640,ringY:302,ringNo:1,paused:false,combo:1,
    msg:'Dive (↓) for speed, then climb through the ring!'});
}
let AC=null;
function beep(f){ try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain();
  o.frequency.value=f; o.type='triangle';
  g.gain.setValueAtTime(.06,AC.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.18);
  o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime+.2);
}catch(e){} }
function playCard(i){
  if(S.mode!=='play'||S.cool[i]>0) return;
  S.active=i; S.cool[i]=[3,5,6,8,4][i];
  if(i===0){ S.spd=Math.min(180,S.spd+48); S.alt=Math.max(200,S.alt-790);
    S.py=Math.min(590,S.py+46); S.msg='DIVE! Speed '+S.spd+' kt — now climb through the ring!'; }
  if(i===1){ S.spd=Math.max(50,S.spd-30); S.alt=Math.min(3000,S.alt+850);
    S.py=Math.max(430,S.py-56); S.combo++; S.msg='LOOP! Combo ×'+S.combo; }
  if(i===2){ S.rbullets=[]; S.msg='BARREL ROLL — every shot misses!'; }
  if(i===3){ S.rival=Math.max(0,S.rival-120); S.msg='FLARE! Crowe is blinded, −120 for him.'; }
  if(i===4){ S.rhull-=22; S.score+=180; S.msg='BURST hits Crowe! Hull '+Math.max(0,S.rhull); }
  beep(520+i*90);
}
function fire(){
  if(S.mode!=='play') return;
  S.bullets.push({x:S.px-120,y:S.py-30,vx:3,vy:-13});
  S.bullets.push({x:S.px+120,y:S.py-30,vx:-3,vy:-13});
  beep(880);
}
const keys={};
addEventListener('keydown',e=>{
  keys[e.key.toLowerCase()]=true;
  if(e.key===' '){ e.preventDefault(); fire(); }
  if(e.key>='1'&&e.key<='5') playCard(+e.key-1);
  if(e.key==='Enter'&&S.mode!=='play') reset();
  if(e.key==='Escape') S.mode='title';
  if(e.key.toLowerCase()==='p') S.paused=!S.paused;
  if(e.key.toLowerCase()==='r') reset();
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('pointerdown',e=>{
  const r=cv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H;
  if(S.mode==='play'&&y>680){ const i=Math.floor((x-15)/250);
    if(i>=0&&i<5) playCard(i); }
  else if(S.mode!=='play') reset();
  else fire();
});
function newRing(){
  S.ringNo=Math.min(36,S.ringNo+1);
  S.ringX=420+Math.random()*440; S.ringY=250+Math.random()*110;
}
let last=performance.now(), fireT=0;
function step(dt){
  if(S.mode!=='play'||S.paused) return;
  S.time-=dt; S.fuel=Math.max(0,S.time/90);
  S.clock='0'+Math.floor(Math.max(0,S.time)/60)+':'+
    String(Math.max(0,Math.floor(S.time%60))).padStart(2,'0');
  const up=keys['arrowup']||keys['w'], dn=keys['arrowdown']||keys['s'],
        lf=keys['arrowleft']||keys['a'], rt=keys['arrowright']||keys['d'];
  if(dn){ S.py=Math.min(600,S.py+170*dt); S.spd=Math.min(180,S.spd+55*dt);
    S.alt=Math.max(180,S.alt-850*dt); }
  else if(up){ S.py=Math.max(420,S.py-160*dt); S.spd=Math.max(48,S.spd-38*dt);
    S.alt=Math.min(3000,S.alt+800*dt); }
  if(lf){ S.px=Math.max(330,S.px-320*dt); S.tilt=-.3; S.hdg=(S.hdg-42*dt+360)%360; }
  else if(rt){ S.px=Math.min(950,S.px+320*dt); S.tilt=.3; S.hdg=(S.hdg+42*dt)%360; }
  else S.tilt*=.88;
  S.spd=Math.round(S.spd); S.alt=Math.round(S.alt); S.hdg=Math.round(S.hdg)%360;
  S.rx+=Math.sign(S.ringX+180-S.rx)*52*dt;
  S.ry+=Math.sign(S.ringY+40-S.ry)*40*dt+Math.sin(performance.now()/600)*.5;
  fireT-=dt;
  if(fireT<=0){ fireT=1.5;
    S.rbullets.push({x:S.rx,y:S.ry+30,vx:(S.px-S.rx)/70,vy:9}); }
  for(const b of S.bullets){ b.x+=b.vx; b.y+=b.vy;
    if(Math.abs(b.x-S.rx)<105&&Math.abs(b.y-S.ry)<55){
      b.y=-9999; S.rhull-=6; S.score+=60;
      S.msg='Hit! Crowe hull '+Math.max(0,S.rhull); } }
  for(const b of S.rbullets){ b.x+=b.vx; b.y+=b.vy;
    if(Math.abs(b.x-S.px)<190&&Math.abs(b.y-S.py)<70){
      b.y=9999; S.hull-=7;
      S.msg='You are hit! Hull '+Math.max(0,S.hull)+' — barrel roll (3)!'; } }
  S.bullets=S.bullets.filter(b=>b.y>-60);
  S.rbullets=S.rbullets.filter(b=>b.y<H+60);
  if(Math.hypot(S.px-S.ringX,S.py-190-S.ringY)<120){
    if(S.spd>=110){ S.score+=320*S.combo;
      S.msg='THROUGH THE RING! +'+(320*S.combo)+' · combo ×'+S.combo;
      beep(1040); newRing(); }
    else S.msg='Too slow for the ring — DIVE first (↓ or card 1)!';
  }
  if(Math.hypot(S.rx-S.ringX,S.ry-S.ringY)<80){
    S.rival+=320; S.msg='Crowe took the ring! +320 for him.'; newRing(); }
  S.cool=S.cool.map(c=>Math.max(0,c-dt));
  if(S.rhull<=0||S.score>=2480) S.mode='win';
  else if(S.hull<=0||S.time<=0) S.mode=S.score>S.rival?'win':'lose';
}
function drawPlay(){
  drawCover(S);
  ctx.strokeStyle='#ffe97a'; ctx.lineWidth=5; ctx.lineCap='round';
  for(const b of S.bullets){ ctx.beginPath();
    ctx.moveTo(b.x,b.y); ctx.lineTo(b.x-b.vx*2,b.y+26); ctx.stroke(); }
  ctx.strokeStyle='#ff9a8a';
  for(const b of S.rbullets){ ctx.beginPath();
    ctx.moveTo(b.x,b.y); ctx.lineTo(b.x-b.vx*2,b.y-22); ctx.stroke(); }
  panel(330,162,620,42,'rgba(20,10,30,.92)',GOLD);
  txt(S.msg,640,184,21,CREAM);
  txt('HULL '+Math.max(0,S.hull),150,664,20,S.hull>35?CREAM:'#ff9a8a');
  txt('CROWE HULL '+Math.max(0,S.rhull),1130,664,20,CREAM);
  if(S.paused){ panel(490,330,300,90);
    txt('PAUSED',640,362,40,GOLD); txt('P to fly on',640,400,20,CREAM); }
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(shot==='1') drawCover({px:600,py:522,tilt:-.04,rx:930,ry:352,alt:1380,spd:84,
    hdg:87,score:1280,rival:1140,fuel:.62,clock:'01:24',active:0,
    cool:[0,0,0,0,0],ringX:640,ringY:288,ringNo:7});
  else if(shot==='2') drawTitle();
  else if(shot==='3') drawEnd(true);
  else if(shot==='4') drawEnd(false);
  else { step(dt);
    if(S.mode==='title') drawTitle();
    else if(S.mode==='win') drawEnd(true);
    else if(S.mode==='lose') drawEnd(false);
    else drawPlay();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
