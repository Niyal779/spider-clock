const svg = document.getElementById('clockSVG');
const CX = 310, CY = 200;

function el(tag, attrs) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
  return e;
}

function gearPath(cx, cy, r, teeth, toothH) {
  const step = (2 * Math.PI) / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step - step * 0.3;
    const a1 = i * step - step * 0.1;
    const a2 = i * step + step * 0.1;
    const a3 = i * step + step * 0.3;
    const ro = r + toothH;
    d += `${i === 0 ? 'M' : 'L'} ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} `;
    d += `L ${cx + ro * Math.cos(a1)} ${cy + ro * Math.sin(a1)} `;
    d += `L ${cx + ro * Math.cos(a2)} ${cy + ro * Math.sin(a2)} `;
    d += `L ${cx + r * Math.cos(a3)} ${cy + r * Math.sin(a3)} `;
  }
  return d + 'Z';
}

const gearsConfig = [
  { cx: CX - 70, cy: CY - 10, r: 58, teeth: 20, th: 10, speed: 6 },
  { cx: CX + 70, cy: CY - 10, r: 58, teeth: 20, th: 10, speed: -6 },
  { cx: CX,      cy: CY + 65, r: 46, teeth: 16, th: 8,  speed: 8  },
];

const gearGroups = gearsConfig.map(g => {
  const grp = el('g');
  for (let s = 0; s < 6; s++) {
    const a = s * Math.PI / 3;
    grp.appendChild(el('line', {
      x1: g.cx + 8 * Math.cos(a),
      y1: g.cy + 8 * Math.sin(a),
      x2: g.cx + g.r * 0.52 * Math.cos(a),
      y2: g.cy + g.r * 0.52 * Math.sin(a),
      class: 'gear-spoke'
    }));
  }
  grp.appendChild(el('path', { d: gearPath(g.cx, g.cy, g.r, g.teeth, g.th), class: 'gear' }));
  grp.appendChild(el('circle', { cx: g.cx, cy: g.cy, r: g.r * 0.55, class: 'gear-inner' }));
  grp.appendChild(el('circle', { cx: g.cx, cy: g.cy, r: 6, class: 'gear-hub' }));
  svg.appendChild(grp);
  return { grp, cx: g.cx, cy: g.cy, speed: g.speed };
});

for (let n = 1; n <= 12; n++) {
  const angle = (n / 12) * 2 * Math.PI - Math.PI / 2;
  const x = CX + 175 * Math.cos(angle);
  const y = CY + 175 * Math.sin(angle);
  const t = el('text', {
    x, y,
    'text-anchor': 'middle',
    'dominant-baseline': 'central',
    class: 'clock-number'
  });
  t.textContent = n;
  svg.appendChild(t);
}

const handHour   = el('line', { class: 'hand-hour' });
const handMinute = el('line', { class: 'hand-minute' });
const handSecond = el('line', { class: 'hand-second' });
svg.appendChild(handHour);
svg.appendChild(handMinute);
svg.appendChild(handSecond);

function drawSpider() {
  const g = el('g');

  const legsData = [
    [CX - 6, CY - 8,  CX - 55, CY - 50],
    [CX - 6, CY - 4,  CX - 62, CY - 15],
    [CX - 6, CY + 2,  CX - 60, CY + 20],
    [CX - 6, CY + 8,  CX - 50, CY + 50],
    [CX + 6, CY - 8,  CX + 55, CY - 50],
    [CX + 6, CY - 4,  CX + 62, CY - 15],
    [CX + 6, CY + 2,  CX + 60, CY + 20],
    [CX + 6, CY + 8,  CX + 50, CY + 50],
  ];

  legsData.forEach(([x1, y1, x2, y2]) => {
    const mx = (x1 + x2) / 2 + (x2 > CX ? 15 : -15);
    const my = (y1 + y2) / 2 - 8;
    g.appendChild(el('path', {
      d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`,
      class: 'spider-leg'
    }));
  });

  g.appendChild(el('ellipse', { cx: CX, cy: CY + 8,  rx: 12, ry: 15, class: 'spider-body' }));
  g.appendChild(el('ellipse', { cx: CX, cy: CY - 6,  rx: 9,  ry: 10, class: 'spider-body' }));
  g.appendChild(el('circle',  { cx: CX, cy: CY - 17, r: 6,           class: 'spider-body' }));
  g.appendChild(el('circle',  { cx: CX - 3, cy: CY - 19, r: 1.5, class: 'spider-eye' }));
  g.appendChild(el('circle',  { cx: CX + 3, cy: CY - 19, r: 1.5, class: 'spider-eye' }));

  svg.appendChild(g);
}

drawSpider();
svg.appendChild(el('circle', { cx: CX, cy: CY, r: 5, class: 'center-dot' }));

function polarHand(angleDeg, length, tail) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return {
    x1: CX - tail * Math.cos(rad),
    y1: CY - tail * Math.sin(rad),
    x2: CX + length * Math.cos(rad),
    y2: CY + length * Math.sin(rad),
  };
}

function tick() {
  const now = new Date();
  const s = now.getSeconds() + now.getMilliseconds() / 1000;
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  const hP = polarHand(h * 30,  90, 18);
  const mP = polarHand(m * 6,  130, 22);
  const sP = polarHand(s * 6,  145, 28);

  ['x1','y1','x2','y2'].forEach(attr => {
    handHour.setAttribute(attr, hP[attr]);
    handMinute.setAttribute(attr, mP[attr]);
    handSecond.setAttribute(attr, sP[attr]);
  });

  const ts = Date.now() / 1000;
  gearGroups.forEach(g => {
    const angle = ts * g.speed * 6;
    g.grp.setAttribute('transform', `rotate(${angle}, ${g.cx}, ${g.cy})`);
  });

  requestAnimationFrame(tick);
}

tick();
