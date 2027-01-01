// ---------- audio: chiptune synth, sound effects, music sequencer ----------
const NOTE={};{const names=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];for(let o=1;o<=7;o++)names.forEach((n,i)=>{NOTE[n+o]=440*Math.pow(2,(o-4)+(i-9)/12);});}
const audio={ctx:null,muted:false,music:{track:null,next:0,step:0,timer:null},sizz:null,
  unlock(){if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=1;this.master.connect(this.ctx.destination);}catch(e){}}
    if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();if(this.ctx&&!this.music.timer)this.music.timer=setInterval(()=>this.tick(),90);},
  setMute(m){this.muted=m;if(this.master)this.master.gain.value=m?0:1;},
  // sounds with a world position are panned by screen position and quieter with distance
  spatial(src){if(!src||typeof G==='undefined'||!G.cam)return null;const sx=src.x+(src.w||10)/2-G.cam.x,sy=src.y+(src.h||10)/2-G.cam.y;const dx=sx-W/2,dy=sy-(H-HUD)/2;const dist=Math.hypot(dx,dy);
    return{pan:Math.max(-0.8,Math.min(0.8,dx/(W/2)*0.8)),gain:Math.max(0.2,Math.min(1,1-dist/340))};},
  out(node,sp){if(sp&&this.ctx.createStereoPanner){const p=this.ctx.createStereoPanner();p.pan.value=sp.pan;node.connect(p);p.connect(this.master);}else node.connect(this.master);},
  tone(f,d,type='square',vol=0.08,slide=0,when=0,src=null){if(!this.ctx)return;const sp=this.spatial(src);if(sp)vol*=sp.gain;const t=this.ctx.currentTime+when;const o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+d);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(g);this.out(g,sp);o.start(t);o.stop(t+d);},
  noise(d,vol=0.05,hp=800,src=null){if(!this.ctx)return;const sp=this.spatial(src);if(sp)vol*=sp.gain;const n=this.ctx.sampleRate*d|0;const b=this.ctx.createBuffer(1,n,this.ctx.sampleRate);const data=b.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);
    const s=this.ctx.createBufferSource();s.buffer=b;const f=this.ctx.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=this.ctx.createGain();g.gain.value=vol;s.connect(f);f.connect(g);this.out(g,sp);s.start();},
  step(surface){if(surface==='stone')this.noise(0.04,0.05,2500);else if(surface==='wood')this.tone(180,0.05,'triangle',0.05,-60);else if(surface==='path')this.noise(0.05,0.035,1200);else this.noise(0.06,0.025,600);},
  drone(level){if(!this.ctx)return;if(!this.dro){const o=this.ctx.createOscillator();o.type='triangle';o.frequency.value=55;const o2=this.ctx.createOscillator();o2.type='sawtooth';o2.frequency.value=55.7;const g=this.ctx.createGain();g.gain.value=0;const f=this.ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=220;o.connect(f);o2.connect(f);f.connect(g);g.connect(this.master);o.start();o2.start();this.dro=g;}
    this.dro.gain.setTargetAtTime(Math.min(0.09,level*0.09),this.ctx.currentTime,0.3);},
  sizzle(level){if(!this.ctx)return;if(!this.sizz){const n=this.ctx.sampleRate*2|0;const b=this.ctx.createBuffer(1,n,this.ctx.sampleRate);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
      const s=this.ctx.createBufferSource();s.buffer=b;s.loop=true;const f=this.ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=3000;f.Q.value=0.8;const g=this.ctx.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(this.master);s.start();this.sizz=g;}
    this.sizz.gain.setTargetAtTime(Math.min(0.12,level*0.12),this.ctx.currentTime,0.08);},
  sfx(n,src){switch(n){
    case 'grow':[659,880,1109,1319,1760].forEach((f,i)=>this.tone(f,0.22,'triangle',0.07,0,i*0.07));this.noise(0.15,0.03,5000);break;
    case 'kill':this.tone(260,0.16,'square',0.09,-180,0,src);this.noise(0.12,0.08,1200,src);this.tone(90,0.2,'triangle',0.08,-40,0.03,src);break;
    case 'sword':this.tone(900,0.08,'square',0.05,-500,0,src);this.noise(0.05,0.03,3000,src);break;
    case 'spear':this.tone(300,0.18,'sawtooth',0.05,900);break;
    case 'hit':this.tone(200,0.1,'square',0.07,-120,0,src);this.noise(0.04,0.05,1500,src);break;
    case 'hurt':this.tone(140,0.25,'sawtooth',0.08,-90);break;
    case 'douse':this.tone(1200,0.3,'triangle',0.07,-900,0,src);this.noise(0.25,0.05,4000,src);break;
    case 'item':[523,659,784,1046].forEach((f,i)=>this.tone(f,0.15,'square',0.06,0,i*0.09));break;
    case 'free':[784,988,1175,1568,1175,1568].forEach((f,i)=>this.tone(f,0.14,'triangle',0.07,0,i*0.08));break;
    case 'glaze':this.tone(660,0.12,'sine',0.06,400);break;
    case 'door':this.tone(220,0.15,'triangle',0.06,-100);break;
    case 'text':this.tone(1500,0.02,'square',0.02);break;
    case 'melt':[400,330,260,180,120].forEach((f,i)=>this.tone(f,0.3,'sawtooth',0.06,-40,i*0.16));break;
    case 'boss':this.tone(90,0.4,'sawtooth',0.1,-40,0,src);break;
    case 'roll':this.noise(0.12,0.04,900);this.tone(300,0.1,'triangle',0.03,200);break;
    case 'cut':this.noise(0.08,0.05,1800);this.tone(500,0.06,'square',0.03,-200);break;
    case 'push':this.noise(0.2,0.05,300);break;
    case 'switch':this.tone(400,0.1,'square',0.05);this.tone(600,0.15,'square',0.05,0,0.1);break;
    case 'menu':this.tone(800,0.05,'square',0.04);break;
    case 'coin':this.tone(1300,0.06,'square',0.04);this.tone(1800,0.1,'square',0.04,0,0.06);break;
    case 'freeze':this.tone(1600,0.4,'sine',0.06,-1200);this.noise(0.3,0.04,5000);break;
    case 'steam':this.noise(0.5,0.06,2000,src);break;
    case 'charge':this.tone(200,0.08,'square',0.03,100);break;
    case 'throw':this.noise(0.1,0.04,1500);this.tone(500,0.15,'triangle',0.04,300);break;
    case 'seal':[659,784,988,1319,1568].forEach((f,i)=>this.tone(f,0.25,'triangle',0.06,0,i*0.1));break;
    case 'splash':this.noise(0.2,0.06,600);this.tone(300,0.2,'sine',0.05,-150);break;
    case 'squeeze':this.tone(250,0.3,'sine',0.05,200);break;
    case 'hop':this.tone(400,0.12,'square',0.04,300);break;
    case 'win':[523,659,784,1046,784,1046,1318].forEach((f,i)=>this.tone(f,0.2,'square',0.06,0,i*0.12));break;
  }},
  // music: each track is a list of patterns played in order; a pattern is [lead,bass] strings of 8th notes ('-' holds, '.' rest)
  tick(){this.ambient();if(!this.ctx||this.muted||!this.music.track)return;const m=this.music,tr=TRACKS[m.track];const beat=60/tr.bpm/2;
    while(m.next<this.ctx.currentTime+0.35){const pat=tr.pat[(m.step/16|0)%tr.pat.length];const i=m.step%16;
      const ln=pat[0][i],bn=pat[1][i];if(ln&&ln!=='.'&&ln!=='-'){this.tone(NOTE[ln],beat*0.9,tr.lead||'square',0.035,0,m.next-this.ctx.currentTime);}
      if(bn&&bn!=='.'&&bn!=='-'){this.tone(NOTE[bn],beat*0.8,'triangle',0.05,0,m.next-this.ctx.currentTime);}
      if(tr.drums&&i%4===0)this.noise(0.03,i%8===0?0.04:0.02,i%8===0?400:3000);
      if(typeof G!=='undefined'&&G.alert&&G.scene==='play'){if(i%2===1)this.noise(0.025,0.035,2600);if(i%4===2)this.tone(70,0.08,'square',0.05,-30,m.next-this.ctx.currentTime);}
      m.next+=beat;m.step++;}},
  thunder(){if(!this.ctx||this.muted)return;this.noise(0.25,0.05,2000);this.noise(1.6,0.045,90,null);},
  // ambient beds: short sounds scheduled by area and time of day
  ambient(){if(!this.ctx||this.muted||typeof G==='undefined'||G.scene!=='play')return;const now=this.ctx.currentTime;if(now<(this.ambNext||0))return;const m=G.mapName;let gap=0.6;
    if(rainHere()){this.noise(0.6,0.022,900);gap=0.45+Math.random()*0.1;}
    else if(blizzardHere()){this.noise(1.0,0.02,250);gap=0.6+Math.random()*0.3;}
    else if(hailHere()){this.noise(0.03,0.02,2600);gap=0.12+Math.random()*0.25;}
    else if(fogHere()){if(Math.random()<0.25)this.tone(m==='coast'?98:147,1.4,'triangle',0.02,-6);gap=2.5+Math.random()*2.5;}
    else if(m==='overworld'&&nightAmount()>0.5){if(Math.random()<0.5){for(let i=0;i<3;i++)this.tone(4200+Math.random()*300,0.03,'sine',0.012,0,i*0.07);}gap=0.5+Math.random()*0.8;}
    else if(m==='cave'){if(Math.random()<0.35)this.tone(1800+Math.random()*900,0.25,'sine',0.02,-600);gap=0.8+Math.random()*1.6;}
    else if(m==='grotto'){if(Math.random()<0.6)this.tone(240+Math.random()*120,0.08,'sine',0.02,160);gap=0.4+Math.random()*0.8;}
    else if(m==='peaks'||m==='glacier'){this.noise(1.2,0.012+Math.random()*0.01,300);gap=1.0+Math.random()*0.6;}
    else if(m==='sky'||m==='loft'){this.noise(1.6,0.016+Math.random()*0.012,240);gap=0.7+Math.random()*0.5;}
    else if(m==='swamp'){if(Math.random()<0.5){const f0=110+Math.random()*40;this.tone(f0,0.12,'square',0.014,-30);this.tone(f0*0.9,0.1,'square',0.012,-20,0.14);}else if(Math.random()<0.4)this.noise(0.08,0.012,2200);gap=0.7+Math.random()*1.2;}
    else if(m==='yard'){if(Math.random()<0.5){this.tone(220,0.04,'square',0.016,0);this.tone(220,0.04,'square',0.012,0,0.09);}else if(Math.random()<0.3)this.tone(660,0.5,'triangle',0.012,-40);gap=1.2+Math.random()*1.6;} // couplings clank and a far whistle
    else if(G.weather==='hail'&&(m==='tower'||m==='glacier')){this.noise(0.02,0.008,3200);gap=0.2+Math.random()*0.5;} // hail on the roof, heard from inside
    else if(m==='dream'){if(Math.random()<0.4)this.tone(330+Math.random()*220,0.6,'sine',0.012,-20);gap=1.5+Math.random()*2;} // a far hum, off key
    else if(m==='tower'){if(Math.random()<0.6)this.tone(900+Math.random()*500,0.05,'sine',0.014,-300);else this.noise(0.3,0.006,600);gap=0.8+Math.random()*1.0;} // toffee ticks and a draught up the shafts
    else if(m==='manor'){if(Math.random()<0.5){this.tone(1800,0.03,'square',0.012,0);this.tone(1500,0.03,'square',0.010,0,0.5);}else if(Math.random()<0.3)this.tone(140+Math.random()*60,0.25,'triangle',0.02,40);gap=1.0+Math.random()*0.4;}
    else if(m==='forest'){if(Math.random()<0.45){const f0=2300+Math.random()*900;this.tone(f0,0.05,'square',0.01,350);this.tone(f0*1.25,0.04,'square',0.008,-200,0.08);}gap=0.6+Math.random()*1.1;}
    else if(m==='coast'){this.noise(1.8,0.014,200);gap=1.6+Math.random()*0.8;}
    else if(m==='castle'||m==='wreck'){if(Math.random()<0.4)this.tone(55+Math.random()*10,0.6,'triangle',0.015,-10);gap=1.5+Math.random()*1.5;}
    else gap=2;this.ambNext=now+gap;},
  play(name){if(this.music.track===name)return;this.music.track=name;this.music.step=0;if(this.ctx)this.music.next=this.ctx.currentTime+0.05;}
};
const TRACKS={
  village:{bpm:132,lead:'square',drums:false,pat:[
    [['E5','-','G5','-','A5','-','G5','E5','D5','-','E5','-','C5','-','-','-'],['C3','.','C3','.','G3','.','G3','.','A3','.','A3','.','E3','.','E3','.']],
    [['E5','-','G5','-','A5','-','C6','-','B5','-','G5','-','A5','-','-','-'],['F3','.','F3','.','C3','.','C3','.','G3','.','G3','.','G3','.','B2','.']],
    [['C6','-','B5','A5','G5','-','E5','-','D5','-','E5','-','G5','-','-','-'],['A3','.','A3','.','E3','.','E3','.','F3','.','F3','.','G3','.','G3','.']],
    [['A5','-','G5','-','E5','-','D5','-','C5','-','-','-','.','.','.','.'],['F3','.','G3','.','C3','.','C3','.','C3','.','G2','.','C3','.','.','.']]]},
  field:{bpm:140,lead:'square',drums:true,pat:[
    [['G4','-','B4','D5','G5','-','D5','B4','A4','-','C5','E5','A5','-','E5','C5'],['G2','.','G2','.','G2','.','D3','.','A2','.','A2','.','A2','.','E3','.']],
    [['B4','-','D5','F#5','B5','-','F#5','D5','E5','-','D5','-','B4','-','-','-'],['B2','.','B2','.','F#3','.','F#3','.','E3','.','E3','.','B2','.','B2','.']],
    [['G4','-','B4','D5','G5','-','D5','B4','C5','-','E5','G5','C6','-','G5','E5'],['G2','.','G2','.','D3','.','D3','.','C3','.','C3','.','G3','.','G3','.']],
    [['D5','-','E5','-','F#5','-','G5','-','A5','-','-','-','G5','-','-','-'],['D3','.','D3','.','D3','.','A2','.','D3','.','D3','.','G2','.','D3','.']]]},
  cave:{bpm:100,lead:'triangle',drums:false,pat:[
    [['A4','-','-','-','C5','-','-','-','B4','-','-','-','G4','-','-','-'],['A2','.','.','E3','.','.','A2','.','G2','.','.','D3','.','.','G2','.']],
    [['F4','-','-','-','A4','-','-','-','E4','-','-','-','-','-','-','-'],['F2','.','.','C3','.','.','F2','.','E2','.','.','B2','.','.','E2','.']],
    [['A4','-','C5','-','E5','-','-','-','D5','-','C5','-','B4','-','-','-'],['A2','.','.','E3','.','.','A2','.','G2','.','.','D3','.','.','G2','.']],
    [['C5','-','-','-','B4','-','-','-','A4','-','-','-','-','-','-','-'],['F2','.','.','C3','.','.','F2','.','E2','.','.','E2','.','.','E2','.']]]},
  keep:{bpm:150,lead:'sawtooth',drums:true,pat:[
    [['D4','D4','.','D4','F4','-','D4','.','G4','-','F4','-','D4','-','.','.'],['D2','.','D2','.','D2','.','D2','.','D2','.','D2','.','C2','.','C2','.']],
    [['D4','D4','.','D4','A4','-','G4','.','F4','-','E4','-','D4','-','.','.'],['A#1','.','A#1','.','A#1','.','A#1','.','A1','.','A1','.','A1','.','A1','.']],
    [['F4','F4','.','F4','A4','-','F4','.','A#4','-','A4','-','F4','-','.','.'],['F2','.','F2','.','F2','.','F2','.','G2','.','G2','.','G2','.','G2','.']],
    [['D5','-','C5','-','A#4','-','A4','-','G4','-','F4','-','E4','-','D4','-'],['A1','.','A1','.','A1','.','A1','.','D2','.','D2','.','A1','.','D2','.']]]},
  boss:{bpm:170,lead:'sawtooth',drums:true,pat:[
    [['E4','E4','E4','.','G4','-','E4','.','A#4','-','A4','-','G4','-','E4','.'],['E2','.','E2','E2','.','E2','E2','.','E2','.','E2','E2','.','E2','E2','.']],
    [['E4','E4','E4','.','B4','-','A#4','.','A4','-','G4','-','F4','-','E4','.'],['C2','.','C2','C2','.','C2','C2','.','D2','.','D2','D2','.','D2','D2','.']],
    [['E5','-','D5','-','C5','-','B4','-','A#4','-','A4','-','G4','-','F4','-'],['E2','.','E2','E2','.','E2','E2','.','E2','.','E2','E2','.','E2','E2','.']],
    [['E4','E4','E4','.','G4','-','A#4','.','E5','-','-','-','.','.','.','.'],['C2','.','C2','C2','.','C2','C2','.','B1','.','B1','B1','.','B1','B1','.']]]},
  ending:{bpm:112,lead:'triangle',drums:false,pat:[
    [['C5','-','E5','-','G5','-','-','-','A5','-','G5','-','E5','-','-','-'],['C3','.','.','G3','.','.','C3','.','F3','.','.','C4','.','.','F3','.']],
    [['D5','-','F5','-','A5','-','-','-','G5','-','E5','-','C5','-','-','-'],['G2','.','.','D3','.','.','G2','.','C3','.','.','G3','.','.','C3','.']]]},
  coast:{bpm:126,lead:'square',drums:true,pat:[
    [['C5','-','E5','-','G5','-','E5','-','A5','-','G5','-','E5','-','D5','-'],['C3','.','G3','.','C3','.','G3','.','F3','.','C4','.','F3','.','G3','.']],
    [['C5','-','E5','-','G5','-','A5','-','G5','-','-','-','E5','-','-','-'],['C3','.','G3','.','C3','.','G3','.','A2','.','E3','.','A2','.','E3','.']],
    [['D5','-','F5','-','A5','-','F5','-','G5','-','E5','-','C5','-','D5','-'],['F3','.','C4','.','F3','.','C4','.','G3','.','D3','.','G3','.','D3','.']],
    [['E5','-','G5','-','C6','-','-','-','G5','-','E5','-','C5','-','-','-'],['C3','.','G3','.','E3','.','G3','.','C3','.','G2','.','C3','.','.','.']]]},
  sky:{bpm:120,lead:'triangle',drums:false,pat:[
    [['C5','E5','G5','C6','G5','E5','C5','-','D5','F5','A5','D6','A5','F5','D5','-'],['C3','.','.','.','G3','.','.','.','D3','.','.','.','A3','.','.','.']],
    [['E5','G5','B5','E6','B5','G5','E5','-','F5','A5','C6','F6','C6','A5','F5','-'],['E3','.','.','.','B3','.','.','.','F3','.','.','.','C3','.','.','.']],
    [['G5','-','A5','-','B5','-','C6','-','D6','-','-','-','B5','-','-','-'],['G3','.','.','.','D3','.','.','.','G3','.','.','.','D3','.','.','.']],
    [['C6','-','-','-','G5','-','-','-','E5','-','-','-','-','-','-','-'],['C3','.','.','.','G2','.','.','.','C3','.','.','.','.','.','.','.']]]},
  peaks:{bpm:96,lead:'triangle',drums:false,pat:[
    [['E5','-','-','-','B4','-','-','-','D5','-','-','-','A4','-','-','-'],['E3','.','.','.','B2','.','.','.','G3','.','.','.','D3','.','.','.']],
    [['G5','-','-','-','F#5','-','-','-','E5','-','-','-','-','-','-','-'],['C3','.','.','.','G2','.','.','.','D3','.','.','.','A2','.','.','.']],
    [['B4','-','-','-','E5','-','-','-','G5','-','-','-','F#5','-','-','-'],['E3','.','.','.','B2','.','.','.','C3','.','.','.','D3','.','.','.']],
    [['E5','-','-','-','-','-','-','-','.','.','.','.','.','.','.','.'],['E2','.','.','.','B2','.','.','.','E3','.','.','.','.','.','.','.']]]},
  grotto:{bpm:118,lead:'triangle',drums:false,pat:[
    [['E5','-','G5','-','B5','-','G5','-','A5','-','F#5','-','D5','-','-','-'],['E3','.','.','B3','.','.','E3','.','D3','.','.','A3','.','.','D3','.']],
    [['C5','-','E5','-','G5','-','E5','-','B4','-','D5','-','F#5','-','-','-'],['C3','.','.','G3','.','.','C3','.','B2','.','.','F#3','.','.','B2','.']],
    [['E5','-','D5','-','B4','-','G4','-','A4','-','B4','-','D5','-','-','-'],['E3','.','.','B3','.','.','E3','.','A2','.','.','E3','.','.','A2','.']],
    [['G5','-','F#5','-','E5','-','-','-','D5','-','E5','-','-','-','.','.'],['G2','.','.','D3','.','.','G2','.','B2','.','.','F#3','.','.','E3','.']]]},
  none:{bpm:120,pat:[[['.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'],['.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.']]]}
};
