// Project cross-sections of a trefoil onto the canvas, painting distant rings first.
(() => {
  const canvas = document.querySelector('#signal');
  const ctx = canvas.getContext('2d');
  const control = document.querySelector('#rotate');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  const rings = [];
  const normalize = vector => {
    const length = Math.hypot(...vector);
    return vector.map(value => value / length);
  };
  const cross = ([a,b,c], [x,y,z]) => [b*z-c*y, c*x-a*z, a*y-b*x];
  function center(t) {
    return [(2 + Math.cos(3*t))*Math.cos(2*t), (2 + Math.cos(3*t))*Math.sin(2*t), Math.sin(3*t)*1.5];
  }
  for (let i = 0; i < 232; i++) {
    const t = tau*i/232;
    const middle = center(t);
    const next = center(t + .001);
    const tangent = normalize(next.map((v,j) => v-middle[j]));
    const normal = normalize(cross(tangent,[0,0,1]));
    const binormal = cross(tangent,normal);
    const points = [];
    for (let j = 0; j < 48; j++) {
      const angle = tau*j/48;
      points.push(middle.map((v,k) => v + .61*(normal[k]*Math.cos(angle) + binormal[k]*Math.sin(angle))));
    }
    rings.push({middle,points});
  }
  let phase = .15, tilt = 0, target = 0, frame = 0, last = 0;
  let spinning = !reduced.matches, visible = true;
  function draw(now) {
    frame = 0;
    const elapsed = last ? Math.min(now-last,64) : 0;
    last = now;
    if (spinning) phase += elapsed*.000085;
    tilt += (target-tilt)*.12;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = Math.min(w*.139,h*.141);
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w*pixelRatio) || canvas.height !== Math.round(h*pixelRatio)) {
      canvas.width = Math.round(w*pixelRatio); canvas.height = Math.round(h*pixelRatio);
    }
    ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    ctx.clearRect(0,0,w,h);
    const a = phase + tilt, c = Math.cos(a), s = Math.sin(a);
    const pitch = .62, cp = Math.cos(pitch), sp = Math.sin(pitch);
    const depth = ([x,y,z]) => (x*s+y*c)*sp + z*cp;
    const sorted = rings.map(ring => ({ring,z:depth(ring.middle)})).sort((a,b)=>a.z-b.z);
    for (const {ring,z} of sorted) {
      const light = Math.max(0,Math.min(1,(z+2.7)/5.4));
      ctx.beginPath();
      ring.points.forEach(([x,y,z],i) => {
        const px = (x*c-y*s)*scale + w/2;
        const py = ((x*s+y*c)*cp-z*sp)*scale + h/2;
        if (i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgb(41,23,19)';
      ctx.fill();
      ctx.strokeStyle = 'rgb('+Math.round(155+100*light)+','+Math.round(51+119*light)+','+Math.round(29+88*light)+')';
      ctx.lineWidth = Math.max(.85,scale*.019);
      ctx.stroke();
    }
    if (spinning || Math.abs(tilt-target)>.001) queue();
  }
  function queue() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function setRotation(value) {
    spinning = value;
    control.textContent = value ? 'Pause rotation' : 'Play rotation';
    control.setAttribute('aria-pressed',String(value));
    queue();
  }
  control.addEventListener('click',()=>setRotation(!spinning));
  reduced.addEventListener('change',()=>setRotation(!reduced.matches));
  canvas.addEventListener('pointermove',event=>{
    if (reduced.matches || !spinning) return;
    const rect = canvas.getBoundingClientRect();
    target = ((event.clientX-rect.left)/rect.width-.5)*.9; queue();
  });
  canvas.addEventListener('pointerleave',()=>{target=0;queue()});
  new ResizeObserver(queue).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;queue()}).observe(canvas);
  document.addEventListener('visibilitychange',queue);
  setRotation(spinning);
  const clock=document.querySelector('#hyd-time');
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
  function updateClock(){clock.textContent=formatter.format(new Date())+' IST'}
  updateClock();
  setInterval(updateClock,30000);
})();
