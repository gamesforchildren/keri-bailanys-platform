import Matter from 'matter-js';
const { Engine, Bodies, Body, Composite } = Matter;

export function createJarSimulation(canvas, color, initialTokens = [], onSnapshot = () => {}) {
  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1.15;
  engine.positionIterations = 8;
  engine.velocityIterations = 6;
  engine.constraintIterations = 2;
  const ctx = canvas.getContext('2d');
  let width = 320, height = 440, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let walls = [];
  let bodies = [];
  let raf = 0, last = performance.now(), accumulator = 0, disposed = false;
  const fixedStep = 1000 / 60;
  const radius = 13;

  function rebuildBounds() {
    Composite.remove(engine.world, walls);
    walls = [];
    const t = 22;
    // Rounded-bottom jar approximated by a chain of static segments.
    walls.push(Bodies.rectangle(width / 2, height - 5, width * 0.72, t, { isStatic: true, label: 'floor' }));
    walls.push(Bodies.rectangle(width * 0.13, height * 0.48, t, height * 0.82, { isStatic: true, label: 'left-wall' }));
    walls.push(Bodies.rectangle(width * 0.87, height * 0.48, t, height * 0.82, { isStatic: true, label: 'right-wall' }));
    walls.push(Bodies.rectangle(width / 2, height * 0.075, width * 0.72, 16, { isStatic: true, label: 'neck' }));
    // Slanted shoulder segments guide tokens into the jar body.
    walls.push(Bodies.rectangle(width * 0.245, height * 0.16, width * 0.25, 15, { isStatic: true, angle: -0.38, label: 'shoulder-left' }));
    walls.push(Bodies.rectangle(width * 0.755, height * 0.16, width * 0.25, 15, { isStatic: true, angle: 0.38, label: 'shoulder-right' }));
    Composite.add(engine.world, walls);
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const oldW = width, oldH = height;
    width = rect.width; height = rect.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (bodies.length && oldW && oldH) {
      bodies.forEach(body => Body.setPosition(body, { x: body.position.x * width / oldW, y: body.position.y * height / oldH }));
    }
    rebuildBounds();
  }
  function addToken() {
    if (disposed) return false;
    const x = width * (0.43 + Math.random() * 0.14);
    const body = Bodies.circle(x, 46, radius, {
      restitution: 0.18, friction: 0.42, frictionStatic: 0.72, frictionAir: 0.012,
      density: 0.0018, sleepThreshold: 45, label: 'token',
      render: { fillStyle: color }
    });
    Body.setVelocity(body, { x: (Math.random() - 0.5) * 1.1, y: 0 });
    bodies.push(body); Composite.add(engine.world, body);
    return true;
  }
  function restore(items) {
    items.forEach(item => {
      const body = Bodies.circle(Math.max(radius + 2, Math.min(width - radius - 2, item.x * width)), Math.max(radius + 2, Math.min(height - radius - 2, item.y * height)), radius, {
        restitution: 0.18, friction: 0.42, frictionStatic: 0.72, frictionAir: 0.012,
        density: 0.0018, sleepThreshold: 45, label: 'token', render: { fillStyle: color }
      });
      Body.setAngle(body, item.angle || 0);
      Body.setVelocity(body, { x: 0, y: 0 });
      bodies.push(body); Composite.add(engine.world, body);
    });
  }
  function snapshot() {
    return bodies.map(body => ({ x: body.position.x / width, y: body.position.y / height, angle: body.angle }));
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    // Jar glass body and subtle inner glow.
    ctx.save();
    const jarX = width * 0.16, jarW = width * 0.68, jarY = height * 0.105, jarH = height * 0.86;
    const grad = ctx.createLinearGradient(jarX, 0, jarX + jarW, 0);
    grad.addColorStop(0, 'rgba(255,255,255,.30)'); grad.addColorStop(.18, 'rgba(255,255,255,.08)'); grad.addColorStop(.82, 'rgba(255,255,255,.04)'); grad.addColorStop(1, 'rgba(255,255,255,.28)');
    ctx.beginPath(); ctx.moveTo(width*.34, jarY); ctx.lineTo(width*.66, jarY); ctx.lineTo(width*.79, height*.23); ctx.lineTo(width*.82, height*.88); ctx.quadraticCurveTo(width*.82, height*.97, width*.72, height*.97); ctx.lineTo(width*.28, height*.97); ctx.quadraticCurveTo(width*.18, height*.97, width*.18, height*.88); ctx.lineTo(width*.21, height*.23); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(width/2, jarY, width*.17, 8, 0, 0, Math.PI*2); ctx.strokeStyle='rgba(255,255,255,.72)'; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(width*.25, height*.25); ctx.quadraticCurveTo(width*.22, height*.55, width*.25, height*.82); ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.lineWidth=5; ctx.stroke();
    ctx.restore();
    bodies.forEach(body => {
      const { x, y } = body.position;
      ctx.save(); ctx.translate(x, y); ctx.rotate(body.angle);
      ctx.shadowColor = color; ctx.shadowBlur = 8;
      const tokenGrad = ctx.createRadialGradient(-5, -6, 2, 0, 0, radius * 1.5);
      tokenGrad.addColorStop(0, '#ffffff'); tokenGrad.addColorStop(.22, color); tokenGrad.addColorStop(1, color);
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI*2); ctx.fillStyle = tokenGrad; ctx.fill();
      ctx.shadowBlur = 0; ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.82)'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-4, -6, 5, 2.4, -.5, 0, Math.PI*2); ctx.fillStyle='rgba(255,255,255,.78)'; ctx.fill();
      ctx.restore();
    });
  }
  function loop(now) {
    if (disposed) return;
    const delta = Math.min(now - last, 50); last = now; accumulator += delta;
    let steps = 0;
    while (accumulator >= fixedStep && steps < 3) { Engine.update(engine, fixedStep); accumulator -= fixedStep; steps++; }
    bodies.forEach(body => {
      const speed = Math.hypot(body.velocity.x, body.velocity.y);
      if (speed > 15) Body.setVelocity(body, { x: body.velocity.x * 15 / speed, y: body.velocity.y * 15 / speed });
    });
    draw(); raf = requestAnimationFrame(loop);
  }
  resize(); restore(initialTokens); raf = requestAnimationFrame(loop);
  const observer = new ResizeObserver(resize); observer.observe(canvas);
  const saveTimer = window.setInterval(() => onSnapshot(snapshot()), 1800);
  return {
    addToken,
    getCount: () => bodies.length,
    destroy() { disposed = true; cancelAnimationFrame(raf); clearInterval(saveTimer); observer.disconnect(); onSnapshot(snapshot()); Engine.clear(engine); }
  };
}
