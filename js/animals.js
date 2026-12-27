// The animals that travel around the clock: snake, lion, eagle and badger.
'use strict';

const SNAKE = 0.8; // 1 is the first, larger snake
function drawSnake(part) {
  const headAt = 2 * Math.PI * part;
  const spine = (u) => {
    const a = headAt - LENGTH * SNAKE * (1 - u),
      rad = 177.5; // the middle of the ring
    return [220 + rad * Math.sin(a), 220 - rad * Math.cos(a)];
  };
  // A long thin tail, a full middle and a slimmer neck.
  const half = (u) => 15 * SNAKE * Math.min(1, u / 0.6) ** 0.75 * (1 - 0.3 * Math.max(0, (u - 0.82) / 0.18)) + 0.6;
  // A point beside the spine: side -1 is the inner edge, 1 the outer edge.
  const at = (u, side) => {
    const [x, y] = spine(u),
      [x1, y1] = spine(u - 0.004),
      [x2, y2] = spine(u + 0.004);
    const dx = x2 - x1,
      dy = y2 - y1,
      k = (side * half(u)) / Math.hypot(dx, dy);
    return (x + dy * k).toFixed(2) + ' ' + (y - dx * k).toFixed(2);
  };
  const us = [...Array(STEPS + 1)].map((_, i) => i / STEPS),
    back = [...us].reverse();
  const band = (a, b) => 'M' + us.map((u) => at(u, a)).join('L') + 'L' + back.map((u) => at(u, b)).join('L') + 'Z';
  const diamonds = (long, wide, shift) =>
    [...Array(DIAMONDS)]
      .map((_, i) => {
        const u = 0.1 + (0.82 * i) / (DIAMONDS - 1);
        return `M${at(u - long, shift)}L${at(u, shift + wide)}L${at(u + long, shift)}L${at(u, shift - wide)}Z`;
      })
      .join('');
  const body = band(-1, 1);
  $('coil').setAttribute('d', body);
  $('shadow').setAttribute('d', body);
  $('edges').setAttribute('d', band(-1, -0.68) + band(0.68, 1));
  $('shine').setAttribute('d', band(-0.28, 0.28));
  $('rings').setAttribute(
    'd',
    us
      .filter((_, i) => i > 8 && i % 2)
      .map((u) => `M${at(u - 0.008, -0.95)}L${at(u, 0)}L${at(u - 0.008, 0.95)}`)
      .join(''),
  );
  $('scales').setAttribute('d', diamonds(0.024, 0.62, 0));
  $('glints').setAttribute('d', diamonds(0.009, 0.2, 0.12));
  const [x, y] = spine(1),
    [px, py] = spine(0.97);
  $('head').setAttribute(
    'transform',
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((Math.atan2(y - py, x - px) * 180) / Math.PI + 9).toFixed(2)}) scale(${SNAKE})`,
  );
}

// A two-part leg: the foot follows a running step and the knee is worked out from it.
function leg(hx, hy, step, stride, lift, size, bend) {
  const fx = hx - stride * Math.cos(step),
    fy = (fx * fx) / 294 - lift * Math.max(0, Math.sin(step)) - 3;
  const dx = fx - hx,
    dy = fy - hy,
    far = Math.min(Math.hypot(dx, dy), size * 2 - 0.1),
    up = Math.sqrt(size * size - (far * far) / 4) * bend,
    l = Math.hypot(dx, dy) || 1;
  return `M${f1(hx)} ${f1(hy)}L${f1(hx + dx / 2 + (dy / l) * up)} ${f1(hy + dy / 2 - (dx / l) * up)}L${f1(fx)} ${f1(fy)}h4`;
}
function drawRunner(part) {
  const head = 2 * Math.PI * part,
    deg = part * 360,
    go = Math.min(1, energy * 1.15),
    t = sway;
  let y = 73,
    one = [],
    two = [];
  if (S.house === 'gryffindor') {
    const s = t * 3.2;
    $('lFar').setAttribute(
      'd',
      leg(20, -26, s + Math.PI, 17 * go, 11 * go, 14, 1) + leg(-28, -26, s + 0.5, 17 * go, 10 * go, 14, -1),
    );
    $('lNear').setAttribute(
      'd',
      leg(25, -26, s, 17 * go, 11 * go, 14, 1) + leg(-24, -26, s + Math.PI + 0.5, 17 * go, 10 * go, 14, -1),
    );
    const w = Math.sin(t * 2.2),
      tx = -62 - 3 * w,
      ty = -48 + 10 * w;
    $('lTail').setAttribute('d', `M-36-34Q-52-${f1(26 - 6 * w)} ${f1(tx)} ${f1(ty)}`);
    $('lTuft').setAttribute(
      'd',
      `M${f1(tx + 5)} ${f1(ty + 4)}Q${f1(tx - 2)} ${f1(ty + 8)} ${f1(tx - 11)} ${f1(ty - 3)}Q${f1(tx - 3)} ${f1(ty - 10)} ${f1(tx + 5)} ${f1(ty + 4)}Z`,
    );
    const mane = (cx, cy, rad, n, turn) =>
      'M' +
      [...Array(n * 2)]
        .map((_, i) => {
          const a = (i * Math.PI) / n + turn,
            r = i % 2 ? rad * 0.76 : rad * (1 + 0.1 * Math.sin(t * 3 + i * 1.3));
          return f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a));
        })
        .join('L') +
      'Z';
    $('lMane').setAttribute('d', mane(30, -42, 22, 13, 0.1));
    $('lMane2').setAttribute('d', mane(31, -43, 16, 11, 0.3));
    y += -2.5 * Math.abs(Math.sin(s)) * go;
  } else if (S.house === 'ravenclaw') {
    const beat = go * Math.sin(t * 2.6) + (1 - go) * 0.35;
    y = 45 - 3 * Math.sin(t * 2.6 - 1) * go;
    const wing = (f, x, size) => {
      const P = (a, b, c) => `${f1(x + a * size)} ${f1(b * size - c * f * size)}`;
      return `M${P(15, -4, 0)}Q${P(12, -4, 18)} ${P(0, -4, 25)}Q${P(-14, -4, 34)} ${P(-32, -2, 31)}L${P(-25, -1, 25)}L${P(-33, 1, 21)}L${P(-24, 1, 17)}L${P(-30, 3, 12)}L${P(-20, 3, 10)}L${P(-24, 5, 5)}L${P(-12, 5, 2)}Z`;
    };
    $('eFar').setAttribute('d', wing(beat * 0.9 + 0.1, 9, 0.88));
    $('eNear').setAttribute('d', wing(beat, 0, 1));
    const B = (a, b, c) => `${f1(a)} ${f1(b - c * beat)}`;
    $('eBand').setAttribute(
      'd',
      `M${B(13, -3, 2)}Q${B(8, -2, 14)} ${B(-3, -3, 20)}Q${B(-12, -2, 24)} ${B(-20, -1, 23)}L${B(-13, 1, 15)}L${B(-6, 2, 6)}Z`,
    );
    // Wind and stars stream behind the eagle.
    let wind = '',
      stars = '',
      sparks = '';
    [
      [163, 0.3],
      [178, 0.1],
      [195, 0.25],
    ].forEach(([rad, d], k) => {
      one = [];
      two = [];
      for (let i = 0; i <= 30; i++) {
        const u = i / 30,
          a = head - 0.32 - d - u * 1.2,
          w = 1.7 * Math.sin(Math.PI * u) * (0.3 + 0.7 * go),
          q = rad + 4 * Math.sin(u * 7 + t * 1.5 + k * 2);
        one.push(onRing(a, q + w));
        two.push(onRing(a, q - w));
      }
      wind += ribbon(one, two);
    });
    for (let i = 0; i < 16; i++) {
      const u = (i / 16 + t * 0.02 * (1 + (i % 3))) % 1,
        a = head - 0.4 - u * 1.8,
        rad = 178 + 21 * Math.sin(i * 2.3),
        z = (6.5 * (1 - u) + 1) * (0.65 + 0.35 * Math.sin(t * 2 + i * 1.7)) * Math.min(1, u * 8);
      const x = 220 + rad * Math.sin(a),
        v = 220 - rad * Math.cos(a),
        q = z * 0.28;
      const star = `M${f1(x)} ${f1(v - z)}L${f1(x + q)} ${f1(v - q)}L${f1(x + z)} ${f1(v)}L${f1(x + q)} ${f1(v + q)}L${f1(x)} ${f1(v + z)}L${f1(x - q)} ${f1(v + q)}L${f1(x - z)} ${f1(v)}L${f1(x - q)} ${f1(v - q)}Z`;
      if (i % 3) stars += star;
      else sparks += star;
    }
    $('tr1').setAttribute('d', wind);
    $('tr2').setAttribute('d', stars);
    $('tr3').setAttribute('d', sparks);
  } else {
    const s = t * 3;
    $('bFar').setAttribute(
      'd',
      leg(19, -14, s + Math.PI, 11 * go, 7 * go, 7.5, 1) + leg(-26, -14, s, 11 * go, 7 * go, 7.5, -1),
    );
    $('bNear').setAttribute(
      'd',
      leg(24, -14, s, 11 * go, 7 * go, 7.5, 1) + leg(-20, -14, s + Math.PI, 11 * go, 7 * go, 7.5, -1),
    );
    const w = 5 * Math.sin(t * 3) * (0.3 + 0.7 * go),
      v = 5 * Math.sin(t * 2.4);
    $('bTail').setAttribute('d', `M-34-24Q-46-${f1(32 + w)}-55-${f1(27 + w)}Q-52-${f1(17 + w)}-36-14Z`);
    $('bScarf').setAttribute(
      'd',
      `M17-33Q4-${f1(42 + v)}-8-${f1(38 + v)}L-20-${f1(43 + v * 1.4)}L-18-${f1(35 + v * 1.4)}L-22-${f1(30 + v * 1.4)}L-8-${f1(30 + v)}Q6-${f1(32 + v)} 16-26Z`,
    );
    y += -1.8 * Math.abs(Math.sin(s)) * go;
    // A garland grows along the path the badger has covered.
    const end = 2 * Math.PI * (((part % 1) + 1) % 1),
      n = Math.max(2, Math.ceil(end * 16));
    let vine = '',
      petals = '',
      hearts = '';
    if (end > 0.02) {
      const rad = (a) => 152 + 3 * Math.sin(a * 14);
      for (let i = 0; i <= n; i++) {
        const a = (end * i) / n;
        one.push(onRing(a, rad(a) + 1.6));
        two.push(onRing(a, rad(a) - 1.6));
      }
      vine = ribbon(one, two);
      for (let a = 0.1, i = 0; a < end; a += 0.13, i++) {
        const z = Math.min(1, (end - a) * 5),
          r0 = rad(a),
          out = i % 2 ? 1 : -0.35,
          bob = 1.5 * Math.sin(t + i);
        if (i % 4 === 2) {
          const x = 220 + (r0 + 9) * Math.sin(a),
            v = 220 - (r0 + 9) * Math.cos(a),
            k = 4.2 * z;
          for (let j = 0; j < 5; j++) {
            const q = a + j * 1.257 + 0.1 * Math.sin(t + i),
              cx = x + k * Math.cos(q),
              cy = v + k * Math.sin(q);
            petals += `M${f1(cx - k * 0.8)} ${f1(cy)}a${f1(k * 0.8)} ${f1(k * 0.8)} 0 1 0 ${f1(k * 1.6)} 0a${f1(k * 0.8)} ${f1(k * 0.8)} 0 1 0 ${f1(-k * 1.6)} 0`;
          }
          hearts += `M${f1(x - k * 0.7)} ${f1(v)}a${f1(k * 0.7)} ${f1(k * 0.7)} 0 1 0 ${f1(k * 1.4)} 0a${f1(k * 0.7)} ${f1(k * 0.7)} 0 1 0 ${f1(-k * 1.4)} 0`;
        } else
          vine += `M${onRing(a, r0)}Q${onRing(a + 0.02, r0 + 9 * z * out)} ${onRing(a + 0.07 * z, r0 + (13 + bob) * z * out)}Q${onRing(a + 0.07 * z, r0 + 4 * z * out)} ${onRing(a, r0)}Z`;
      }
    }
    $('tr1').setAttribute('d', vine);
    $('tr2').setAttribute('d', petals);
    $('tr3').setAttribute('d', hearts);
  }
  $('beast').setAttribute('transform', `rotate(${deg.toFixed(3)} 220 220) translate(220 ${y.toFixed(2)})`);
}
