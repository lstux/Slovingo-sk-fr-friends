(() => {
  'use strict';
  const wrap = document.getElementById('canvas-wrap');
  const speedEl = document.getElementById('speed');
  const timeEl = document.getElementById('time');
  const noteEl = document.getElementById('note');
  const translationEl = document.getElementById('translation');
  const startScreen = document.getElementById('start-screen');
  const voiceButton = document.getElementById('voice');
  if (!window.THREE) {
    document.getElementById('message').textContent = 'Three.js n’a pas pu être chargé.';
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9eb7bd);
  scene.fog = new THREE.Fog(0x9eb7bd, 90, 430);
  const camera = new THREE.PerspectiveCamera(62, 1, .1, 900);
  const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  wrap.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe4f0ef, 0x526047, 2.0));
  const sun = new THREE.DirectionalLight(0xffedc9, 2.3);
  sun.position.set(-45, 80, 35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.left=-90; sun.shadow.camera.right=90; sun.shadow.camera.top=90; sun.shadow.camera.bottom=-90;
  scene.add(sun);

  const mat = (color, roughness=1) => new THREE.MeshStandardMaterial({color, roughness});
  const roadMat=mat(0x4c4d48), shoulderMat=mat(0x8c8069), grassMat=mat(0x657b52), treeMat=mat(0x315744), treeLight=mat(0x557657), trunkMat=mat(0x594b3b), rockMat=mat(0x777c70), carRed=mat(0xb94732,.65), glass=mat(0x8eb5b6,.35), rubber=mat(0x202323), cream=mat(0xe9dfc5);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600,6000), grassMat);
  ground.rotation.x=-Math.PI/2; ground.position.set(0,-.55,-2600); ground.receiveShadow=true; scene.add(ground);

  // The road is a real 3D ribbon. The centerline is deliberately generated from a smooth curve.
  const roadWidth=12;
  const centerX = z => 19*Math.sin(z*.0022)+8*Math.sin(z*.0051)+4*Math.sin(z*.009);
  const roadGeo = new THREE.BufferGeometry();
  const verts=[], indices=[];
  const step=5, zStart=100, zEnd=-5000;
  for(let z=zStart;z>=zEnd;z-=step){
    const x=centerX(z), dx=(centerX(z-1)-centerX(z+1))/2;
    const norm=Math.sqrt(1+dx*dx), ox=roadWidth*.5/norm, oz=roadWidth*.5*dx/norm;
    verts.push(x-ox,-.35,z-oz, x+ox,-.35,z+oz);
  }
  for(let i=0;i<verts.length/6-1;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roadGeo.setIndex(indices);roadGeo.computeVertexNormals();
  
  const road=new THREE.Mesh(roadGeo,roadMat);road.receiveShadow=true;scene.add(road);
  // Fine edge lines and intermittent centre dashes give the asphalt a more convincing rally-stage scale.
  const paintMat= new THREE.MeshStandardMaterial({color:0xe7e1ce,roughness:.9});
  const edgeMat= new THREE.MeshStandardMaterial({color:0xc9c1aa,roughness:1});
  for(let z=70;z>-5000;z-=34){
    const dash=new THREE.Mesh(new THREE.BoxGeometry(.14,.035,9),paintMat);
    dash.position.set(centerX(z),-.29,z);scene.add(dash);
    for(const side of [-1,1]){
      const edge=new THREE.Mesh(new THREE.BoxGeometry(.12,.03,24),edgeMat);
      edge.position.set(centerX(z)+side*5.72,-.29,z);scene.add(edge);
    }
  }


  // Gravel shoulders and roadside vegetation.
  const rng = n => {const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
  const trees=[];
  for(let i=0;i<300;i++){
    const z=70-i*17;
    for(const side of [-1,1]){
      const x=centerX(z)+side*(10+rng(i*2+(side>0?1:0))*34);
      const h=5+rng(i*7+side)*7, r=1.5+rng(i*9+side)*1.5;
      const group=new THREE.Group();
      const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,h*.38,5),trunkMat);trunk.position.y=h*.19;group.add(trunk);
      const crown=new THREE.Mesh(new THREE.ConeGeometry(r,h*.78,6),rng(i+side*3)>.5?treeMat:treeLight);crown.position.y=h*.66;group.add(crown);
      const crown2=new THREE.Mesh(new THREE.ConeGeometry(r*.72,h*.62,6),treeMat);crown2.position.y=h*.92;group.add(crown2);
      group.position.set(x,-.45,z);group.rotation.y=rng(i*4+side)*.5;
      group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
      scene.add(group);trees.push(group);
    }
  }

  // Distant rounded mountain silhouettes.
  for(let i=0;i<13;i++){
    const h=35+rng(i+90)*55, w=45+rng(i+110)*70;
    const mountain=new THREE.Mesh(new THREE.ConeGeometry(w,h,7),mat(i%3===0?0x718783:0x829995));
    mountain.position.set(-230+i*39,h*.42,-480-rng(i)*120); mountain.rotation.z=(rng(i+5)-.5)*.12;scene.add(mountain);
  }
  // Small roadside rocks and pale grass clumps.
  for(let i=0;i<90;i++){
    const z=20-i*52, side=i%2?1:-1;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.8+rng(i+44)*1.5,0),rockMat);
    rock.position.set(centerX(z)+side*(8+rng(i)*5),-.05,z);rock.scale.y=.5;scene.add(rock);
  }

  // A deliberately simple low-poly rally car: temporary geometry, not final character art.
  const car=new THREE.Group();
  const chassis=new THREE.Mesh(new THREE.BoxGeometry(2.15,.62,3.8),carRed);chassis.position.y=.95;car.add(chassis);
  const bonnet=new THREE.Mesh(new THREE.BoxGeometry(1.95,.28,1.15),carRed);bonnet.position.set(0,1.27,-1.15);car.add(bonnet);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.82,1.65),glass);cabin.position.set(0,1.58,.15);car.add(cabin);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(1.62,.12,1.7),cream);roof.position.set(0,2.02,.15);car.add(roof);
  for(const x of [-1,1])for(const z of [-1.25,1.25]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.28,12),rubber);wheel.rotation.z=Math.PI/2;wheel.position.set(x*1.08,.65,z);car.add(wheel);
  }
  for(const x of [-.72,.72]){
    const lamp=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.08),cream);lamp.position.set(x,1.12,-1.94);car.add(lamp);
  }

  // Rally details: front/rear bumpers, grille, mirrors, roof scoop, spoiler and wheel hubs.
  const dark=mat(0x171d1d,.8), silver=mat(0xb9c2bd,.55), yellow=mat(0xf0c34f,.45);
  const grille=new THREE.Mesh(new THREE.BoxGeometry(.88,.2,.08),dark);grille.position.set(0,.91,-1.98);car.add(grille);
  const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.12,.18,.18),dark);bumper.position.set(0,.69,-1.94);car.add(bumper);
  const rearBumper=new THREE.Mesh(new THREE.BoxGeometry(2.12,.16,.18),dark);rearBumper.position.set(0,.7,1.94);car.add(rearBumper);
  const wingBar=new THREE.Mesh(new THREE.BoxGeometry(1.7,.1,.22),dark);wingBar.position.set(0,2.1,1.62);car.add(wingBar);
  for(const x of [-.7,.7]){
    const support=new THREE.Mesh(new THREE.BoxGeometry(.09,.3,.1),dark);support.position.set(x,2.0,1.58);car.add(support);
    const mirror=new THREE.Mesh(new THREE.BoxGeometry(.22,.13,.22),carRed);mirror.position.set(x*1.22,1.52,-.35);car.add(mirror);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.3,12),silver);hub.rotation.z=Math.PI/2;hub.position.set(x*1.08,.65,-1.25);car.add(hub);
    const tail=new THREE.Mesh(new THREE.BoxGeometry(.28,.12,.08),yellow);tail.position.set(x,1.1,1.97);car.add(tail);
  }
  const scoop=new THREE.Mesh(new THREE.BoxGeometry(.55,.18,.48),dark);scoop.position.set(0,2.13,.05);car.add(scoop);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(.24,.025,3.55),yellow);stripe.position.set(.56,1.28,-.02);car.add(stripe);
  const stripe2=stripe.clone();stripe2.position.x=-.56;car.add(stripe2);
  car.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  scene.add(car);

  const state={running:false, speed:0, offset:0, lateral:0, distance:0, elapsed:0, last:performance.now(), voice:true, lastCall:-99, drift:0};
  const keys={left:false,right:false,gas:false,brake:false,hand:false};
  const calls=[
    {sk:'Pravá 3 !',fr:'Droite moyenne !',kind:1},
    {sk:'Ľavá 2 !',fr:'Gauche serrée !',kind:-1},
    {sk:'Pozor, brzdi !',fr:'Attention, freine !',kind:2},
    {sk:'Pravá 4 !',fr:'Droite rapide !',kind:1},
    {sk:'Ľavá 3 !',fr:'Gauche moyenne !',kind:-1}
  ];
  function say(sk,fr){noteEl.textContent=sk;translationEl.textContent=fr;if(state.voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(sk.replace('!',''));u.lang='sk-SK';u.rate=1.04;u.pitch=1.18;speechSynthesis.speak(u);}}
  voiceButton.addEventListener('click',()=>{state.voice=!state.voice;voiceButton.textContent=state.voice?'🔊':'🔇';if(!state.voice&&'speechSynthesis'in window)speechSynthesis.cancel();});
  function setKey(code,v){if(code==='ArrowLeft'||code==='KeyA')keys.left=v;if(code==='ArrowRight'||code==='KeyD')keys.right=v;if(code==='ArrowUp'||code==='KeyW')keys.gas=v;if(code==='ArrowDown'||code==='KeyS')keys.brake=v;if(code==='Space')keys.hand=v;}
  addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();setKey(e.code,true);});
  addEventListener('keyup',e=>setKey(e.code,false));
  document.querySelectorAll('#touch button').forEach(b=>{
    const k=b.dataset.control, down=e=>{e.preventDefault();keys[k]=true;}, up=e=>{e.preventDefault();keys[k]=false;};
    b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);
  });

  function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
  addEventListener('resize',resize);resize();
  function start(){state.running=true;state.speed=0;state.offset=0;state.distance=0;state.elapsed=0;state.last=performance.now();startScreen.style.display='none';say('Pripravený?','Prêt ?');}
  document.getElementById('start').addEventListener('click',start);

  function update(dt){
    if(!state.running)return;
    state.elapsed+=dt;
    const accel=keys.gas?42:keys.brake?-65:-7;
    state.speed=THREE.MathUtils.clamp(state.speed+accel*dt,0,145);
    if(keys.hand){state.speed=Math.max(0,state.speed-48*dt);state.drift=THREE.MathUtils.damp(state.drift,keys.left?-1:keys.right?1:0,2.5,dt);}
    else state.drift=THREE.MathUtils.damp(state.drift,0,3.5,dt);
    const steer=(keys.left?-1:0)+(keys.right?1:0);
    state.lateral=THREE.MathUtils.damp(state.lateral,steer*(.9+state.speed/95)+state.drift*.9,4.2,dt);
    state.offset+=state.lateral*dt*(2.5+state.speed*.075);
    state.offset*=Math.pow(.985,dt*60);
    state.distance+=state.speed*dt*.29;
    const z=-state.distance, roadX=centerX(z), curve=centerX(z-28)-centerX(z+28);
    car.position.set(roadX+state.offset,0,z);
    car.rotation.y=THREE.MathUtils.clamp(-curve*.022-state.lateral*.055,-.48,.48);
    car.rotation.z=THREE.MathUtils.damp(car.rotation.z,-state.lateral*.025,3,dt);
    const off=Math.abs(state.offset)>roadWidth*.43;
    if(off)state.speed=Math.max(22,state.speed-35*dt);
    const target=new THREE.Vector3(roadX+state.offset*.72,5.1,z+10.5);
    camera.position.lerp(target,.09);
    camera.lookAt(roadX+state.offset*.42,1.0,z-13);
    camera.fov=THREE.MathUtils.damp(camera.fov,62+state.speed*.045,2,dt);camera.updateProjectionMatrix();

    // Read the upcoming curve and call a note before the bend.
    if(state.distance-state.lastCall>100&&state.speed>35){
      const ahead0=centerX(z-35),ahead1=centerX(z-85),ahead2=centerX(z-135);
      const bend=(ahead2-ahead0);
      if(Math.abs(bend)>5){
        const side=bend>0?'Pravá':'Ľavá';
        const severity=Math.abs(bend)>19?2:Math.abs(bend)>11?3:4;
        const sk=severity===2?'Pozor, '+side.toLowerCase()+' 2 !':side+' '+severity+' !';
        const fr=severity===2?'Attention, virage serré !':(bend>0?'Droite ':'Gauche ')+(severity===3?'moyenne !':'rapide !');
        say(sk,fr);state.lastCall=state.distance;
      }
    }
    speedEl.textContent=String(Math.round(state.speed)).padStart(3,'0');
    const m=Math.floor(state.elapsed/60),s=(state.elapsed%60).toFixed(1).padStart(4,'0');
    timeEl.textContent=String(m).padStart(2,'0')+':'+s;
  }
  function frame(now){const dt=Math.min(.04,(now-state.last)/1000);state.last=now;update(dt);renderer.render(scene,camera);requestAnimationFrame(frame);}
  camera.position.set(0,5,12);camera.lookAt(0,1,-10);
  say('Ahoj!','Salut !');
  requestAnimationFrame(frame);
})();