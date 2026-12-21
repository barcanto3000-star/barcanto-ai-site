'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('screen');
  const ctx = canvas.getContext('2d', {alpha:false});
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const endpoint = local
    ? (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/heat/play'
    : 'wss://town.barcanto.ai/heat/play';
  const videoConfig = {codec:'avc1.42C01F', optimizeForLatency:true};
  const messages = {
    loading:['Starting your game','The Quarter is loading. Stay on this page while the live game connects.'],
    busy:['Game in use','Another player is on the street. There’s one live session at a time. Try again in a few minutes.'],
    offline:['Off the air','The game station isn’t available right now. Visit the Playground or try again later.'],
    end:['Time’s up','Your session has ended. Start a fresh run or head back to the Playground.'],
    idle:['Session released','Your session ended after a stretch of inactivity. Start again when you’re ready.'],
    disconnected:['Signal lost','Your connection to the game was interrupted. Reconnect to start a fresh run.'],
    unsupported:['Video unavailable','This game needs a browser that can decode live H.264 video. Try the latest Safari, Chrome, or Edge.']
  };
  const title = $('title');
  title.onerror = () => { title.hidden=true; title.nextElementSibling.hidden=false; };
  if (title.complete && !title.naturalWidth) title.onerror();

  let current=null, muted=false;
  const playing=()=>document.body.dataset.state==='playing';
  function report(mode) {
    const intro=mode==='intro', active=mode==='playing';
    document.body.dataset.state=mode;
    $('splash').hidden=active;
    $('intro').hidden=!intro;
    $('notice').hidden=intro || active;
    $('session').hidden=canvas.hidden=!active;
    if (active) {
      canvas.focus({preventScroll:true});
      updateSound();
      return;
    }
    tray(false);
    $('unblock').hidden=true;
    if (intro) return;
    [$('headline').textContent,$('message').textContent]=messages[mode];
    $('retry').hidden=['loading','unsupported'].includes(mode);
    $('retry').textContent=['end','idle'].includes(mode)?'Start again':'Try again';
    $('return').textContent=mode==='loading'?'Cancel':'Back to Playground';
  }
  function tray(open) {
    $('tray').hidden=!open;
    $('tools').setAttribute('aria-expanded',String(open));
    if (playing()) updateSound();
  }
  function tick() {
    const seconds=Math.max(0,Math.ceil((current.deadline-performance.now())/1000));
    $('clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' left';
  }
  function finish(mode) {
    const s=current;
    current=null;
    clearInputs();
    if (s) {
      clearTimeout(s.timeout);
      clearInterval(s.tick);
      s.socket?.close();
      if (s.decoder && s.decoder.state!=='closed') s.decoder.close();
      s.audio?.close().catch(()=>{});
    }
    $('guide').close();
    ctx?.clearRect(0,0,canvas.width,canvas.height);
    report(mode);
  }
  function exit() {
    finish('intro');
    if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    if (window.parent!==window) window.parent.postMessage({type:'barcanto:exit'},location.origin);
    else location.assign('/playground/');
  }
  $('back').onclick=$('leave').onclick=exit;
  $('return').onclick=()=>document.body.dataset.state==='loading'?finish('intro'):exit();
  $('tools').onclick=()=>tray($('tray').hidden);
  $('full').hidden=!document.fullscreenEnabled;
  $('full').onclick=async()=>{
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await $('stage').requestFullscreen();
    } catch { $('full').hidden=true; }
    tray(false);
  };
  document.addEventListener('fullscreenchange',()=>{
    $('full').querySelector('span').textContent=document.fullscreenElement?'Shrink':'Full screen';
  });
  document.querySelectorAll('.guide').forEach(button=>button.onclick=()=>{
    if (playing()) clearInputs(true);
    tray(false);
    $('guide').showModal();
  });
  $('closeGuide').onclick=()=>$('guide').close();
  $('guide').addEventListener('close',()=>{if(playing())canvas.focus({preventScroll:true});});

  // Create and resume the speaker inside the user's gesture. Never request a microphone.
  function audioOn(s) {
    try {
      if (!s.audio) {
        s.audio=new AudioContext({latencyHint:'interactive'});
        s.gain=s.audio.createGain();
        s.gain.connect(s.audio.destination);
        s.audio.onstatechange=()=>{if(current===s)updateSound();};
      }
      s.gain.gain.value=+!muted;
      if (!muted) s.audio.resume().then(updateSound,updateSound);
    } catch { /* Audio is optional. */ }
    updateSound();
  }
  function updateSound() {
    if (!playing() || !current) return;
    const blocked=current.audio?.state!=='running';
    $('unblock').hidden=muted || !blocked || !$('tray').hidden || !current.audio;
    $('audio').querySelector('span').textContent=!current.audio?'No audio':muted||blocked?'Sound on':'Mute';
    $('audio').disabled=!current.audio;
  }
  $('unblock').onclick=$('audio').onclick=()=>{
    if (!current) return;
    muted=!muted && current.audio?.state==='running';
    audioOn(current);
    tray(false);
  };
  function audioPacket(s,packet) {
    const a=s.audio;
    if (muted || !playing() || a?.state!=='running' || packet.byteLength<7 || packet.byteLength%2!==1) return;
    const rate=packet.getUint32(1,true), samples=(packet.byteLength-5)/2;
    if (rate<8000 || rate>96000 || samples>rate/2 || s.audioTime-a.currentTime>.22) return;
    const buffer=a.createBuffer(1,samples,rate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<samples;i++) data[i]=packet.getInt16(5+i*2,true)/32768;
    const source=a.createBufferSource();
    source.buffer=buffer;
    source.connect(s.gain);
    if(s.audioTime<a.currentTime+.002) s.audioTime=a.currentTime+.045;
    source.start(s.audioTime);
    s.audioTime+=buffer.duration;
  }
  function videoPacket(s,packet) {
    if(packet.byteLength<=6) return;
    const key=packet.getUint8(1)===1;
    // Wait for a new sequence header after lag. Dropping a delta and then
    // feeding dependent frames would produce corrupt video on mobile decoders.
    if (s.decoder.decodeQueueSize>6) {
      s.decoder.reset();
      s.decoder.configure(videoConfig);
      s.needKey=true;
    }
    if(s.needKey&&!key) return;
    s.needKey=false;
    s.decoder.decode(new EncodedVideoChunk({
      type:key?'key':'delta', timestamp:packet.getUint32(2,true)*1000, data:new Uint8Array(packet.buffer,6)
    }));
  }
  function frameReady(s,frame) {
    try {
      if (s!==current) return;
      ctx.drawImage(frame,0,0,1280,720);
      s.lastFrame=performance.now();
      if (!playing()) {
        clearTimeout(s.timeout);
        if (!s.deadline) s.deadline=performance.now()+1200000;
        report('playing');
        tick();
        s.tick=setInterval(()=>{
          if (s!==current) return;
          tick();
          if (performance.now()-s.lastFrame>20000 && !document.hidden) finish('disconnected');
        },1000);
      }
    } finally { frame.close(); }
  }
  async function start() {
    if(current) return;
    if(!ctx || !window.VideoDecoder || !window.EncodedVideoChunk) return report('unsupported');
    const s=current={needKey:true,audioTime:0};
    report('loading');
    audioOn(s);
    s.timeout=setTimeout(()=>{if(current===s)finish('offline');},90000);
    try {
      const support=await VideoDecoder.isConfigSupported(videoConfig);
      if (current!==s) return;
      if (!support.supported) return finish('unsupported');
      s.decoder=new VideoDecoder({
        output:frame=>frameReady(s,frame),
        error:()=>{ if (current===s) finish(s.lastFrame?'disconnected':'unsupported'); }
      });
      s.decoder.configure(videoConfig);
    }catch{if(current===s)finish('unsupported');return;}
    connect(s,0);
  }
  // Retry only the initial network handshake. Once a visit has started,
  // never silently replace a lost game with a fresh one.
  function connect(s,attempt){
    if(current!==s)return;
    try {
      const ws=s.socket=new WebSocket(endpoint);
      ws.binaryType='arraybuffer';
      let opened=false;
      const initial=setTimeout(()=>{
        if(current===s&&!opened&&ws===s.socket&&ws.readyState===WebSocket.CONNECTING)ws.close();
      },5000);
      ws.onopen=()=>{opened=true;clearTimeout(initial);};
      ws.onclose=()=>{
        clearTimeout(initial);
        if(current!==s||s.socket!==ws)return;
        if(!opened&&!s.lastFrame&&attempt<3){
          $('headline').textContent='Reconnecting to the game';
          $('message').textContent='Trying the game station again…';
          setTimeout(()=>connect(s,attempt+1),500*(attempt+1));
          return;
        }
        finish(s.lastFrame?'disconnected':'offline');
      };
      ws.onmessage=event=>{
        if(current!==s||s.socket!==ws) return;
        opened=true;clearTimeout(initial);
        try {
          if (typeof event.data==='string') {
            const msg=JSON.parse(event.data);
            if(['end','busy','idle','offline'].includes(msg.type)) return finish(msg.type);
            if(msg.type==='loading')report('loading');
            if(msg.type==='ready') s.deadline=performance.now()+1000*(Number(msg.seconds)||1200);
            return;
          }
          const packet=new DataView(event.data);
          if (packet.getUint8(0)===1) videoPacket(s,packet);
          else if(packet.getUint8(0)===2) audioPacket(s,packet);
        } catch { finish('disconnected'); }
      };
    } catch {finish('offline');}
  }
  $('start').onclick=$('retry').onclick=start;

  // A single, fixed input format for both touch and keyboard. Coordinates are
  // relative to the rendered 16:9 canvas, never the surrounding letterbox.
  const contacts=new Map(), keys=new Set();
  const unit=n=>Math.round(65535*Math.min(1,Math.max(0,n)));
  function send(kind,id,x=0,y=0) {
    const ws=current?.socket;
    if(!playing() || ws?.readyState!==WebSocket.OPEN) return;
    const packet=new DataView(new ArrayBuffer(6));
    packet.setUint8(0,kind);packet.setUint8(1,id);
    packet.setUint16(2,unit(x/1920),true);
    packet.setUint16(4,unit(y/1080),true);
    ws.send(packet.buffer);
  }
  function press(name,x,y) {
    if(contacts.has(name)) return;
    const used=new Set([...contacts.values()].map(c=>c.id));
    let id=0;
    while(used.has(id)) id++;
    if(id>9) return;
    contacts.set(name,{id,x,y});
    send(0,id,x,y);
  }
  function move(name,x,y) {
    const c=contacts.get(name);
    if(!c) return;
    c.x=x;c.y=y;c.pending=true;
    schedule();
  }
  function release(name,x,y) {
    const c=contacts.get(name);
    if(!c) return;
    contacts.delete(name);
    send(2,c.id,x??c.x,y??c.y);
  }
  function clearInputs(interrupt=false) {
    if(interrupt)send(3,0);
    else for(const id of contacts.keys())release(id);
    contacts.clear();keys.clear();
  }
  const coordinate=e=>{
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.x)*1920/r.width,(e.clientY-r.y)*1080/r.height];
  };
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    if(e.button!==0 || !playing())return;
    e.preventDefault();tray(false);
    if(!muted && current.audio?.state==='suspended') audioOn(current);
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    press(e.pointerId,...coordinate(e));
  };
  canvas.onpointermove=e=>{if(contacts.has(e.pointerId))move(e.pointerId,...coordinate(e));};
  canvas.onpointerup=e=>release(e.pointerId,...coordinate(e));
  canvas.onpointercancel=canvas.onlostpointercapture=e=>release(e.pointerId);
  window.addEventListener('blur',()=>{if(playing())clearInputs(true);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing()&&contacts.size)clearInputs(true);});
  window.addEventListener('pagehide',()=>finish('intro'));
  window.addEventListener('resize',()=>{if(contacts.size)clearInputs();});

  // Mirror the 1920x1080 layout used by FTouchLayout in the game.
  const buttons={
    Enter:[476,615],Escape:[1713,117],KeyQ:[1711,520],KeyH:[1711,285],
    KeyE:[1325,616],KeyZ:[1334,859]
  };
  const fire=['KeyF','Space','ShiftLeft','ShiftRight'];
  const moveKeys=['KeyW','KeyA','KeyS','KeyD'];
  const arrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  const allowed=new Set([...Object.keys(buttons),...fire,...moveKeys,...arrows]);
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
  let pending=false,lastAim=0,lastMove=0;
  function schedule() {
    if(pending)return;
    pending=true;
    requestAnimationFrame(time=>{
      pending=false;
      const aim=contacts.get('look');
      if (aim) {
        const dt=Math.max(0,Math.min(48,time-lastAim));
        lastAim=time;
        const x=aim.x+axis('ArrowRight','ArrowLeft')*.96*dt;
        const y=aim.y+axis('ArrowDown','ArrowUp')*.76*dt;
        if (x<860||x>1810||y<80||y>995) {
          release('look');press('look',1090,530);
        } else move('look',x,y);
        schedule();
      }
      // Leave headroom below the station's input limit even on 120 Hz displays.
      // Press and release packets stay immediate. Moves use the latest position.
      if(time-lastMove<Math.max(15,contacts.size*5)) {
        if ([...contacts.values()].some(c=>c.pending)) schedule();
      } else {
        lastMove=time;
        for(const c of contacts.values())if(c.pending){
          send(1,c.id,c.x,c.y);c.pending=false;
        }
      }
    });
  }
  function key(e,down) {
    const k=e.code;
    if(!playing()||!allowed.has(k)||$('guide').open) return;
    if (down && (e.altKey||e.ctrlKey||e.metaKey))return;
    if(e.target.closest('button')&&(k==='Enter'||k==='Space')&&!keys.has(k))return;
    e.preventDefault();
    if(e.repeat||keys.has(k)===down)return;
    if(down)keys.add(k);else keys.delete(k);
    if (moveKeys.includes(k)) {
      if(moveKeys.some(a=>keys.has(a))){
        press('move',331,778);
        move('move',331+129*axis('KeyD','KeyA'),778+129*axis('KeyS','KeyW'));
      }else release('move');
    } else if(arrows.includes(k)) {
      if(arrows.some(a=>keys.has(a))) {
        if(!contacts.has('look')){press('look',1090,530);lastAim=performance.now();}
        schedule();
      }else release('look');
    }else if(fire.includes(k)) {
      if(fire.some(a=>keys.has(a)))press('fire',1589,774);else release('fire');
    }else if(down)press(k,...buttons[k]);
    else release(k);
  }
  window.addEventListener('keydown',e=>key(e,true));
  window.addEventListener('keyup',e=>key(e,false));
})();
