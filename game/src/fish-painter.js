// Anatomical multi-layer Canvas 2D fish species illustrator for water rendering, plaques, and ledger thumbnails.

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function drawFinRays(ctx, x0, y0, x1, y1, x2, y2, rays, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.85;
  ctx.globalAlpha *= 0.42;
  for (let i = 1; i < rays; i += 1) {
    const t = i / rays;
    const tx = x1 + (x2 - x1) * t;
    const ty = y1 + (y2 - y1) * t;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }
  ctx.restore();
}

function getBodyDimensions(shape) {
  switch (shape) {
    case 'marlin':
      return { len: 76, halfH: 15, snoutExtra: 26, tailSpread: 20, tailFork: 0.72 };
    case 'barracuda':
      return { len: 68, halfH: 11, snoutExtra: 8, tailSpread: 14, tailFork: 0.56 };
    case 'muskie':
      return { len: 66, halfH: 13, snoutExtra: 7, tailSpread: 15, tailFork: 0.48 };
    case 'sturgeon':
      return { len: 70, halfH: 13, snoutExtra: 10, tailSpread: 17, tailFork: 0.42 };
    case 'eel':
      return { len: 74, halfH: 8.5, snoutExtra: 2, tailSpread: 7, tailFork: 0.05 };
    case 'angler':
      return { len: 50, halfH: 21, snoutExtra: 0, tailSpread: 13, tailFork: 0.14 };
    case 'coelacanth':
      return { len: 66, halfH: 17, snoutExtra: 2, tailSpread: 17, tailFork: 0.1 };
    case 'snapper':
      return { len: 54, halfH: 19, snoutExtra: 2, tailSpread: 15, tailFork: 0.36 };
    case 'perch':
      return { len: 48, halfH: 16, snoutExtra: 1, tailSpread: 13, tailFork: 0.38 };
    case 'mackerel':
      return { len: 54, halfH: 11.5, snoutExtra: 3, tailSpread: 14, tailFork: 0.65 };
    case 'koi':
      return { len: 56, halfH: 15, snoutExtra: 1, tailSpread: 16, tailFork: 0.44 };
    case 'trout':
    default:
      return { len: 54, halfH: 13, snoutExtra: 1, tailSpread: 13, tailFork: 0.3 };
  }
}

function traceBodyPath(ctx, shape, dims, wag, jawOpen) {
  const halfL = dims.len * 0.5;
  const h = dims.halfH;
  const jawDrop = jawOpen * h * 0.34;

  if (shape === 'eel') {
    ctx.beginPath();
    ctx.moveTo(halfL, -1);
    for (let i = 1; i <= 10; i += 1) {
      const t = i / 10;
      const px = halfL - t * dims.len;
      const py = Math.sin(t * 5.4 + wag * 1.4) * (2.6 + t * 3.8);
      const thick = h * (1 - t * 0.68);
      ctx.lineTo(px, py - thick);
    }
    for (let i = 10; i >= 0; i -= 1) {
      const t = i / 10;
      const px = halfL - t * dims.len;
      const py = Math.sin(t * 5.4 + wag * 1.4) * (2.6 + t * 3.8);
      const thick = h * (1 - t * 0.68);
      ctx.lineTo(px, py + thick + (i === 0 ? jawDrop * 0.5 : 0));
    }
    ctx.closePath();
    return;
  }

  if (shape === 'angler') {
    ctx.beginPath();
    ctx.moveTo(halfL - 2, -h * 0.16);
    ctx.bezierCurveTo(halfL * 0.68, -h * 1.04, -halfL * 0.12, -h * 1.02, -halfL + 4, -h * 0.22 + wag * 0.4);
    ctx.lineTo(-halfL + 4, h * 0.24 + wag * 0.4);
    ctx.bezierCurveTo(-halfL * 0.1, h * 0.96, halfL * 0.52, h * 1.02, halfL + 4, h * 0.24 + jawDrop);
    ctx.quadraticCurveTo(halfL - 2, h * 0.05 + jawDrop * 0.4, halfL - 2, -h * 0.16);
    ctx.closePath();
    return;
  }

  const snoutX = halfL + dims.snoutExtra;
  const headX = halfL * 0.72;
  const tailX = -halfL;
  const tailY = wag * 0.45;
  const peduncle = h * (shape === 'mackerel' || shape === 'marlin' ? 0.22 : 0.29);

  ctx.beginPath();
  if (shape === 'marlin') {
    ctx.moveTo(snoutX, -1.2);
    ctx.lineTo(headX + 4, -h * 0.42);
    ctx.bezierCurveTo(halfL * 0.28, -h * 1.06, -halfL * 0.35, -h * 0.84, tailX, tailY - peduncle);
    ctx.lineTo(tailX, tailY + peduncle);
    ctx.bezierCurveTo(-halfL * 0.35, h * 0.82, halfL * 0.28, h * 0.96, headX, h * 0.45 + jawDrop);
    ctx.lineTo(halfL + 4, h * 0.16 + jawDrop * 0.6);
    ctx.lineTo(headX + 6, 1.5);
    ctx.lineTo(snoutX, 1.0);
  } else {
    ctx.moveTo(snoutX, -h * 0.08);
    ctx.bezierCurveTo(halfL * 0.62, -h * 0.98, -halfL * 0.24, -h * 1.04, tailX, tailY - peduncle);
    ctx.lineTo(tailX, tailY + peduncle);
    ctx.bezierCurveTo(-halfL * 0.24, h * 1.02, halfL * 0.62, h * 0.98, snoutX - 2, h * 0.22 + jawDrop);
    if (jawOpen > 0.05) {
      ctx.lineTo(halfL * 0.72, h * 0.08);
    }
  }
  ctx.closePath();
}

function drawTailFin(ctx, species, dims, wag) {
  const { bodyShape, palette } = species;
  const tailX = -dims.len * 0.5 + 2;
  const tailY = wag * 0.45;
  const spread = dims.tailSpread;
  const tailLen = spread * (bodyShape === 'marlin' || bodyShape === 'mackerel' ? 1.18 : 1.05);

  ctx.save();
  ctx.fillStyle = palette.fin;
  ctx.strokeStyle = palette.finEdge;
  ctx.lineWidth = 1.05;

  ctx.beginPath();
  if (bodyShape === 'sturgeon') {
    ctx.moveTo(tailX, tailY - 4);
    ctx.quadraticCurveTo(tailX - tailLen * 0.55, tailY - spread * 0.95, tailX - tailLen * 1.25, tailY - spread * 1.15);
    ctx.quadraticCurveTo(tailX - tailLen * 0.55, tailY - 2, tailX - tailLen * 0.72, tailY + spread * 0.65);
    ctx.quadraticCurveTo(tailX - tailLen * 0.25, tailY + spread * 0.48, tailX, tailY + 4);
  } else if (bodyShape === 'coelacanth') {
    ctx.moveTo(tailX + 2, tailY - 5);
    ctx.quadraticCurveTo(tailX - tailLen * 0.75, tailY - spread * 1.08, tailX - tailLen * 0.92, tailY - 3);
    ctx.quadraticCurveTo(tailX - tailLen * 1.25, tailY, tailX - tailLen * 0.92, tailY + 3);
    ctx.quadraticCurveTo(tailX - tailLen * 0.75, tailY + spread * 1.08, tailX + 2, tailY + 5);
  } else if (bodyShape === 'eel') {
    ctx.moveTo(tailX + 6, tailY - 4);
    ctx.quadraticCurveTo(tailX - 10, tailY, tailX + 6, tailY + 4);
  } else {
    const notch = tailLen * (1 - dims.tailFork);
    ctx.moveTo(tailX, tailY - 3.5);
    ctx.quadraticCurveTo(tailX - tailLen * 0.45, tailY - spread * 0.75, tailX - tailLen, tailY - spread);
    ctx.quadraticCurveTo(tailX - notch, tailY, tailX - tailLen, tailY + spread);
    ctx.quadraticCurveTo(tailX - tailLen * 0.45, tailY + spread * 0.75, tailX, tailY + 3.5);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (bodyShape !== 'eel') {
    drawFinRays(ctx, tailX, tailY, tailX - tailLen * 0.85, tailY - spread * 0.72, tailX - tailLen * 0.85, tailY + spread * 0.72, 6, palette.finEdge);
  }
  ctx.restore();
}

function drawDorsalAndVentralFins(ctx, species, dims, wag) {
  const { bodyShape, palette } = species;
  const halfL = dims.len * 0.5;
  const h = dims.halfH;

  ctx.save();
  ctx.fillStyle = palette.fin;
  ctx.strokeStyle = palette.finEdge;
  ctx.lineWidth = 1.0;

  // Dorsal fin(s)
  if (bodyShape === 'marlin') {
    ctx.beginPath();
    ctx.moveTo(halfL * 0.42, -h * 0.76);
    ctx.bezierCurveTo(halfL * 0.36, -h * 2.25, halfL * 0.14, -h * 2.15, -halfL * 0.04, -h * 0.92);
    ctx.quadraticCurveTo(-halfL * 0.25, -h * 0.76, -halfL * 0.36, -h * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFinRays(ctx, halfL * 0.16, -h * 0.85, halfL * 0.32, -h * 1.9, -halfL * 0.04, -h * 1.1, 6, palette.finEdge);
  } else if (bodyShape === 'perch' || bodyShape === 'snapper') {
    ctx.beginPath();
    ctx.moveTo(halfL * 0.32, -h * 0.86);
    ctx.lineTo(halfL * 0.18, -h * 1.48);
    ctx.lineTo(halfL * 0.02, -h * 1.42);
    ctx.lineTo(-halfL * 0.12, -h * 1.38);
    ctx.lineTo(-halfL * 0.38, -h * 1.24);
    ctx.lineTo(-halfL * 0.48, -h * 0.74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFinRays(ctx, halfL * 0.02, -h * 0.85, halfL * 0.18, -h * 1.4, -halfL * 0.38, -h * 1.2, 7, palette.finEdge);
  } else if (bodyShape === 'barracuda' || bodyShape === 'muskie') {
    ctx.beginPath();
    ctx.moveTo(-halfL * 0.18, -h * 0.72);
    ctx.quadraticCurveTo(-halfL * 0.36, -h * 1.56, -halfL * 0.56, -h * 1.35);
    ctx.lineTo(-halfL * 0.54, -h * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (bodyShape === 'eel') {
    ctx.beginPath();
    ctx.moveTo(halfL * 0.35, -h * 0.6);
    for (let i = 1; i <= 7; i += 1) {
      const t = i / 7;
      const px = halfL * 0.35 - t * halfL * 1.25;
      const py = Math.sin(t * 4.4 + wag * 1.4) * 3.5 - h * (0.95 - t * 0.35);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(-halfL * 0.9, 0);
    ctx.closePath();
    ctx.globalAlpha *= 0.68;
    ctx.fill();
  } else if (bodyShape === 'coelacanth') {
    for (const dx of [0.16, -0.34]) {
      ctx.beginPath();
      ctx.moveTo(halfL * dx, -h * 0.82);
      ctx.quadraticCurveTo(halfL * (dx - 0.18), -h * 1.65, halfL * (dx - 0.32), -h * 1.38);
      ctx.quadraticCurveTo(halfL * (dx - 0.18), -h * 0.9, halfL * (dx - 0.2), -h * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(halfL * 0.18, -h * 0.88);
    ctx.quadraticCurveTo(-halfL * 0.04, -h * 1.58, -halfL * 0.34, -h * 1.34);
    ctx.lineTo(-halfL * 0.36, -h * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFinRays(ctx, -halfL * 0.06, -h * 0.85, halfL * 0.1, -h * 1.32, -halfL * 0.32, -h * 1.25, 5, palette.finEdge);

    if (bodyShape === 'trout') {
      // Adipose fin
      ctx.beginPath();
      ctx.moveTo(-halfL * 0.58, -h * 0.56);
      ctx.quadraticCurveTo(-halfL * 0.68, -h * 0.96, -halfL * 0.76, -h * 0.45);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Anal & Pelvic fins
  if (bodyShape !== 'eel') {
    ctx.beginPath();
    ctx.moveTo(-halfL * 0.26, h * 0.72);
    ctx.quadraticCurveTo(-halfL * 0.44, h * 1.42, -halfL * 0.6, h * 1.12);
    ctx.lineTo(-halfL * 0.58, h * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(halfL * 0.12, h * 0.82);
    ctx.quadraticCurveTo(-halfL * 0.04, h * 1.38, -halfL * 0.2, h * 1.18);
    ctx.lineTo(-halfL * 0.1, h * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawSpeciesMarkings(ctx, species, dims) {
  const { bodyShape, palette } = species;
  const halfL = dims.len * 0.5;
  const h = dims.halfH;

  ctx.save();
  if (bodyShape === 'trout') {
    // Crimson speckles inside cream halos + subtle olive dorsal vermiculations
    const spots = [
      [0.24, -0.25], [0.08, -0.1], [-0.08, -0.3], [-0.24, -0.08],
      [-0.4, -0.22], [0.16, 0.16], [-0.15, 0.15], [-0.36, 0.12],
    ];
    for (const [sx, sy] of spots) {
      ctx.fillStyle = 'rgba(252, 240, 212, 0.72)';
      ctx.beginPath();
      ctx.arc(halfL * sx, h * sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(halfL * sx, h * sy, 1.45, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (bodyShape === 'perch' || bodyShape === 'muskie' || bodyShape === 'barracuda') {
    ctx.fillStyle = palette.accent;
    ctx.globalAlpha *= 0.48;
    const count = bodyShape === 'perch' ? 6 : 8;
    for (let i = 0; i < count; i += 1) {
      const bx = halfL * (0.42 - (i / count) * 1.08);
      ctx.beginPath();
      ctx.moveTo(bx, -h * 0.95);
      ctx.lineTo(bx + 3.2, -h * 0.95);
      ctx.lineTo(bx - 1.5, h * 0.45);
      ctx.lineTo(bx - 4.2, h * 0.42);
      ctx.closePath();
      ctx.fill();
    }
  } else if (bodyShape === 'mackerel') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 10; i += 1) {
      const bx = halfL * (0.48 - i * 0.12);
      ctx.beginPath();
      ctx.moveTo(bx, -h * 0.92);
      ctx.quadraticCurveTo(bx - 3.5, -h * 0.45, bx + 2, -h * 0.14);
      ctx.stroke();
    }
  } else if (bodyShape === 'koi') {
    const patches = [
      [0.34, -0.32, 9, 6, '#d93818'],
      [-0.08, -0.22, 11, 7, '#df4822'],
      [-0.44, -0.1, 7, 5, '#d93818'],
      [0.06, 0.12, 6, 4, '#1b2029'],
      [-0.28, -0.35, 5, 4, '#1b2029'],
    ];
    for (const [px, py, rx, ry, col] of patches) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(halfL * px, h * py, rx, ry, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (bodyShape === 'marlin') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.8;
    ctx.globalAlpha *= 0.72;
    for (let i = 0; i < 6; i += 1) {
      const bx = halfL * (0.35 - i * 0.16);
      ctx.beginPath();
      ctx.moveTo(bx, -h * 0.6);
      ctx.lineTo(bx - 3, h * 0.25);
      ctx.stroke();
    }
  } else if (bodyShape === 'sturgeon') {
    ctx.fillStyle = palette.accent;
    for (let i = 0; i < 7; i += 1) {
      const sx = halfL * (0.42 - i * 0.16);
      ctx.beginPath();
      ctx.moveTo(sx, -h * 0.68);
      ctx.lineTo(sx - 4, -h * 0.55);
      ctx.lineTo(sx - 7, -h * 0.68);
      ctx.lineTo(sx - 4, -h * 0.82);
      ctx.closePath();
      ctx.fill();
    }
  } else if (bodyShape === 'snapper' || bodyShape === 'coelacanth') {
    ctx.strokeStyle = palette.finEdge;
    ctx.lineWidth = 0.85;
    ctx.globalAlpha *= 0.42;
    for (let col = -3; col <= 3; col += 1) {
      for (let row = -1; row <= 1; row += 1) {
        const sx = col * 6.5;
        const sy = row * 5.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.6, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }
    }
  } else if (bodyShape === 'angler') {
    ctx.fillStyle = palette.accent;
    ctx.globalAlpha *= 0.78;
    for (const [bx, by, r] of [[0.1, -0.35, 1.8], [-0.22, -0.1, 2.2], [-0.4, 0.22, 1.6], [0.22, 0.3, 1.5]]) {
      ctx.beginPath();
      ctx.arc(halfL * bx, h * by, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (bodyShape === 'eel') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha *= 0.65;
    ctx.beginPath();
    ctx.moveTo(halfL * 0.7, 0);
    ctx.lineTo(-halfL * 0.82, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFishSpecies(ctx, species, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    angle = 0,
    facingLeft = false,
    swimPhase = 0,
    jawOpen = 0,
    alpha = 1,
    silhouetteOnly = false,
    glowIntensity = 0,
    isSurging = false,
  } = opts;

  const dims = getBodyDimensions(species.bodyShape);
  const wag = Math.sin(swimPhase) * (isSurging ? 4.8 : 2.6);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (facingLeft) {
    ctx.scale(-scale, scale);
  } else {
    ctx.scale(scale, scale);
  }
  ctx.globalAlpha = clamp(alpha, 0, 1);

  if (silhouetteOnly) {
    ctx.fillStyle = '#3c3024';
    traceBodyPath(ctx, species.bodyShape, dims, 0, 0);
    ctx.fill();
    drawTailFin(ctx, species, dims, 0);
    ctx.restore();
    return;
  }

  // Soft surge aura or bioluminescent sheen
  if (isSurging || glowIntensity > 0) {
    ctx.save();
    const glowCol = isSurging ? 'rgba(255, 130, 74, 0.28)' : 'rgba(95, 245, 255, 0.24)';
    ctx.fillStyle = glowCol;
    ctx.beginPath();
    ctx.ellipse(0, 0, dims.len * 0.62, dims.halfH * 1.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fins behind torso
  drawTailFin(ctx, species, dims, wag);
  drawDorsalAndVentralFins(ctx, species, dims, wag);

  // Main body gradient
  const grad = ctx.createLinearGradient(0, -dims.halfH, 0, dims.halfH);
  grad.addColorStop(0, species.palette.back);
  grad.addColorStop(0.54, species.palette.mid);
  grad.addColorStop(1, species.palette.belly);

  ctx.save();
  traceBodyPath(ctx, species.bodyShape, dims, wag, jawOpen);
  ctx.fillStyle = grad;
  ctx.fill();

  // Clip markings cleanly inside torso
  ctx.save();
  ctx.clip();
  drawSpeciesMarkings(ctx, species, dims);
  ctx.restore();

  // Crisp painterly rim outline
  ctx.strokeStyle = 'rgba(12, 20, 30, 0.55)';
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.restore();

  const halfL = dims.len * 0.5;
  const h = dims.halfH;

  // Gill plate curve
  if (species.bodyShape !== 'eel') {
    ctx.save();
    ctx.strokeStyle = 'rgba(16, 24, 34, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(halfL * 0.44, h * 0.06, h * 0.56, -Math.PI * 0.36, Math.PI * 0.44);
    ctx.stroke();
    ctx.restore();
  }

  // Pectoral fin (in front of gill)
  ctx.save();
  ctx.fillStyle = species.palette.fin;
  ctx.strokeStyle = species.palette.finEdge;
  ctx.lineWidth = 0.9;
  const px = halfL * 0.34;
  const py = h * 0.28;
  const pSwing = Math.sin(swimPhase * 0.9) * 1.8;
  ctx.beginPath();
  if (species.bodyShape === 'coelacanth') {
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - 6, py + 11, px - 14, py + 10 + pSwing);
    ctx.quadraticCurveTo(px - 8, py + 2, px, py);
  } else {
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px - 10, py + 11 + pSwing, px - 15, py + 4 + pSwing);
    ctx.quadraticCurveTo(px - 7, py + 1, px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Special species anatomical features
  if (species.bodyShape === 'angler') {
    // Glowing esca stalk & needle teeth
    ctx.save();
    ctx.strokeStyle = '#d8b7ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(halfL * 0.42, -h * 0.72);
    ctx.quadraticCurveTo(halfL * 1.06, -h * 1.38, halfL * 1.26, -h * 0.56);
    ctx.stroke();

    const bulbX = halfL * 1.26;
    const bulbY = -h * 0.56;
    const glow = ctx.createRadialGradient(bulbX, bulbY, 1, bulbX, bulbY, 14);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.32, '#73fbff');
    glow.addColorStop(1, 'rgba(95, 245, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e8ffff';
    for (let t = 0; t < 4; t += 1) {
      const tx = halfL * (0.64 + t * 0.08);
      ctx.beginPath();
      ctx.moveTo(tx, h * 0.12 + jawOpen * 3);
      ctx.lineTo(tx + 1.4, h * 0.01);
      ctx.lineTo(tx + 2.8, h * 0.14 + jawOpen * 3);
      ctx.fill();
    }
    ctx.restore();
  } else if (species.bodyShape === 'koi' || species.bodyShape === 'sturgeon') {
    // Tactile barbels
    ctx.save();
    ctx.strokeStyle = species.palette.finEdge;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(halfL * 0.88, h * 0.2);
    ctx.quadraticCurveTo(halfL * 1.02, h * 0.48, halfL * 0.94, h * 0.62);
    ctx.stroke();
    ctx.restore();
  }

  // Layered glossy eye
  const eyeX = species.bodyShape === 'marlin' ? halfL * 0.76 : halfL * 0.68;
  const eyeY = -h * 0.24;
  const eyeR = clamp(h * 0.19, 2.3, 4.4);
  ctx.fillStyle = species.palette.eye;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0c1118';
  ctx.beginPath();
  ctx.arc(eyeX + eyeR * 0.12, eyeY, eyeR * 0.56, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(eyeX - eyeR * 0.22, eyeY - eyeR * 0.24, eyeR * 0.26, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function paintSpeciesThumbnail(canvas, species, opts = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (opts.backdrop) {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.6);
    bg.addColorStop(0, 'rgba(235, 224, 198, 0.8)');
    bg.addColorStop(1, 'rgba(210, 192, 158, 0.4)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }

  const dims = getBodyDimensions(species.bodyShape);
  const span = dims.len + dims.snoutExtra + dims.tailSpread * 1.4;
  const fitScale = Math.min((w * 0.84) / span, (h * 0.78) / (dims.halfH * 2.9));

  drawFishSpecies(ctx, species, {
    x: w * 0.49 - (dims.snoutExtra * fitScale) * 0.24,
    y: h * 0.52,
    scale: opts.scale ?? fitScale,
    swimPhase: opts.swimPhase ?? 0.6,
    silhouetteOnly: Boolean(opts.silhouetteOnly),
    glowIntensity: species.bodyShape === 'angler' ? 0.45 : 0,
  });
}
