const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const noteMessages = [
  'Yukii, even the smallest moments feel brighter when I get to share them with you. You have this lovely way of making an ordinary day feel special. I hope I do that for you too.','Please never feel like you have to be perfect. You are allowed to have quiet days, messy days, and days when you do not feel your best. You are still wonderful, exactly as you are.','Out of all the little things that could make me smile, hearing from you is one of my favourites. If I had to choose again, my answer would still be you.','Whatever today asks of you, I hope you remember that I believe in you. Take your time, be kind to yourself, and know that I am cheering you on.','No special occasion. No big reason. Just wanted to remind you that I am really glad you are in my life. That is all. That is everything.','A little reminder from me to you: you matter more than you know. I hope life gives you a thousand reasons to smile, and I hope I get to be there for some of them.'];

// Lightweight reveal observer: elements animate only as they approach the viewport.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); } });
}, {threshold: 0.12, rootMargin: '0px 0px -35px 0px'});
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Interactive paper notes. Web Animations API avoids a heavyweight animation dependency.
const opened = new Set();
const modal = document.getElementById('note-modal');
const modalMessage = document.getElementById('modal-message');
const modalTitle = document.getElementById('modal-title');
let lastFocused = null;
document.querySelectorAll('.sticky-note').forEach((note, index) => {
  note.addEventListener('click', () => {
    if (!opened.has(index)) {
      opened.add(index);
      document.getElementById('opened-count').textContent = opened.size;
      const rect = note.getBoundingClientRect();
      const dropX = (window.innerWidth / 2 - (rect.left + rect.width / 2)) * .12;
      note.animate([
        { transform: getComputedStyle(note).transform + ' translateZ(0)', offset: 0 },
        { transform: `translate3d(${dropX}px, ${Math.min(190, window.innerHeight * .2)}px, 80px) rotateX(68deg) rotateZ(${index % 2 ? 24 : -22}deg) scale(.92)`, offset: .68 },
        { transform: `translate3d(${dropX}px, ${Math.min(160, window.innerHeight * .17)}px, 0) rotateX(4deg) rotateZ(${index % 2 ? 17 : -15}deg) scale(.96)`, offset: .82 },
        { transform: `translate3d(${dropX}px, ${Math.min(174, window.innerHeight * .18)}px, 0) rotateX(0) rotateZ(${index % 2 ? 18 : -16}deg) scale(.96)`, offset: 1 }
      ], {duration: prefersReduced ? 1 : 1050, easing: 'cubic-bezier(.18,.72,.28,1)', fill: 'forwards'});
      note.classList.add('opened');
    }
    lastFocused = note;
    modalTitle.textContent = ['A little sunshine','A reminder for you','My favourite person','On the busy days','Just because','Always, with love'][index];
    modalMessage.textContent = noteMessages[index];
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal-close').focus();
  });
});
function closeModal(){ modal.hidden = true; document.body.style.overflow = ''; if(lastFocused) lastFocused.focus(); }
modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !modal.hidden) closeModal(); });

// Scroll-linked Three.js heart: one canvas, capped pixel ratio, no continuous render loop when reduced motion is enabled.
async function initHeart(){
  const canvas = document.getElementById('heart-canvas');
  const fallback = document.querySelector('.heart-fallback');
  try {
    const THREE = await import('three');
    const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias: window.devicePixelRatio < 2, powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(canvas.clientWidth || 500, canvas.clientHeight || 500, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
    camera.position.set(0,0,8.5);
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -.72);
    heartShape.bezierCurveTo(-.15,-.48,-1.35,.22,-1.25,1.02);
    heartShape.bezierCurveTo(-1.17,1.82,-.18,1.83,0,1.05);
    heartShape.bezierCurveTo(.18,1.83,1.17,1.82,1.25,1.02);
    heartShape.bezierCurveTo(1.35,.22,.15,-.48,0,-.72);
    const geometry = new THREE.ExtrudeGeometry(heartShape,{depth:.52,bevelEnabled:true,bevelSegments:5,steps:2,bevelSize:.12,bevelThickness:.12,curveSegments:24});
    geometry.center();
    const heart = new THREE.Mesh(geometry,new THREE.MeshPhysicalMaterial({color:0xe98eae,metalness:.08,roughness:.22,clearcoat:1,clearcoatRoughness:.15}));
    heart.rotation.z = Math.PI;
    scene.add(heart);
    const ambient = new THREE.AmbientLight(0xffffff,2.0); scene.add(ambient);
    const key = new THREE.PointLight(0xffc5da,48,30); key.position.set(-3,4,5); scene.add(key);
    const rim = new THREE.PointLight(0xffffff,25,25); rim.position.set(3,-2,4); scene.add(rim);
    const particles = new THREE.Group();
    for(let i=0;i<32;i++){
      const geo = new THREE.SphereGeometry(Math.random()*.025+.008,8,8);
      const mat = new THREE.MeshBasicMaterial({color:i%3===0?0xffffff:0xe9a0ba,transparent:true,opacity:.8});
      const dot = new THREE.Mesh(geo,mat);
      dot.position.set((Math.random()-.5)*5,(Math.random()-.5)*4,(Math.random()-.5)*2);
      particles.add(dot);
    }
    scene.add(particles);
    let targetY=0, targetX=0, scrollProgress=0;
    const onScroll=()=>{const r=document.querySelector('.hero').getBoundingClientRect();scrollProgress=Math.max(0,Math.min(1,-r.top/(r.height*.85)));};
    window.addEventListener('scroll',onScroll,{passive:true});
    const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();};
    const resizeObserver=new ResizeObserver(resize); resizeObserver.observe(canvas);
    let frame=0;
    const render=()=>{
      frame++;
      const pointerX=targetX;
      heart.rotation.y += ((pointerX*.22 + scrollProgress*.9)-heart.rotation.y)*.035;
      heart.rotation.x += ((targetY*.12 + Math.sin(frame*.008)*.045)-heart.rotation.x)*.035;
      heart.rotation.z = Math.PI + Math.sin(frame*.009)*.035 + scrollProgress*.3;
      const scale=1+Math.sin(frame*.012)*.018;
      heart.scale.setScalar(scale);
      particles.rotation.y += .0008; particles.rotation.z -= .00035;
      renderer.render(scene,camera);
      if(!prefersReduced) requestAnimationFrame(render); else renderer.render(scene,camera);
    };
    window.addEventListener('pointermove',e=>{targetX=(e.clientX/window.innerWidth-.5)*2;targetY=(e.clientY/window.innerHeight-.5)*2;},{passive:true});
    onScroll(); resize(); render();
  }catch(err){ canvas.style.display='none'; fallback.style.display='grid'; console.warn('3D scene unavailable; showing accessible fallback.',err); }
}
initHeart();
