// Split-horizon cutaway underwater renderer: light shafts, seabed contours, kelp, bubbles, taut line, and fish species.

import { computeRodPose } from './fishing-physics.js';
import { drawFishSpecies } from './fish-painter.js';
import { depthMetersToY, getSpotById, getTimeById, WATERLINE_Y, WORLD_HEIGHT, WORLD_WIDTH } from './world-spots.js';

function drawSunPathReflection(ctx, timeObj, elapsed) {
  const sx = timeObj.sunPos.x;
  ctx.save();
  for (let i = 0; i < 9; i += 1) {
    const wy = WATERLINE_Y + 6 + i * 9;
    const width = (48 - i * 3.5) + Math.sin(elapsed * 2.5 + i) * 8;
    const alpha = (0.34 - i * 0.032) * (timeObj.id === 'midday' ? 0.65 : 1);
    ctx.fillStyle = timeObj.sunPos.isMoon
      ? `rgba(220, 236, 255, ${alpha})`
      : `rgba(255, 222, 152, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(sx + Math.sin(elapsed * 1.8 + i * 0.9) * 8, wy, Math.max(8, width), 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLightShafts(ctx, timeObj, elapsed) {
  ctx.save();
  const shafts = [
    { x: 260, w: 92, skew: 130 },
    { x: 520, w: 120, skew: 165 },
    { x: 790, w: 145, skew: 150 },
    { x: 1020, w: 96, skew: 115 },
  ];
  for (let i = 0; i < shafts.length; i += 1) {
    const s = shafts[i];
    const shimmer = 0.72 + Math.sin(elapsed * 0.9 + i * 1.4) * 0.28;
    const grad = ctx.createLinearGradient(s.x, WATERLINE_Y, s.x + s.skew, WORLD_HEIGHT);
    grad.addColorStop(0, timeObj.beamColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = shimmer;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(s.x, WATERLINE_Y);
    ctx.lineTo(s.x + s.w, WATERLINE_Y);
    ctx.lineTo(s.x + s.w + s.skew + 40, WORLD_HEIGHT);
    ctx.lineTo(s.x + s.skew - 25, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSeabedAndProps(ctx, spot, timeObj, elapsed) {
  // Seabed terrain contour
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, WORLD_HEIGHT);
  for (let x = 0; x <= WORLD_WIDTH; x += 20) {
    const sy = depthMetersToY(spot.contour(x), spot.maxDepthM);
    ctx.lineTo(x, sy);
  }
  ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
  ctx.closePath();

  const bedGrad = ctx.createLinearGradient(0, WATERLINE_Y + 120, 0, WORLD_HEIGHT);
  bedGrad.addColorStop(0, spot.seabedHighlight);
  bedGrad.addColorStop(1, '#09121a');
  ctx.fillStyle = bedGrad;
  ctx.fill();

  // Seabed rim highlight
  ctx.strokeStyle = 'rgba(205, 228, 224, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= WORLD_WIDTH; x += 20) {
    const sy = depthMetersToY(spot.contour(x), spot.maxDepthM);
    if (x === 0) ctx.moveTo(x, sy);
    else ctx.lineTo(x, sy);
  }
  ctx.stroke();

  // Pier pilings (Spot 2)
  if (spot.hasPierPilings) {
    ctx.fillStyle = 'rgba(28, 24, 22, 0.72)';
    for (const px of [1052, 1078, 1104, 1130]) {
      const sy = depthMetersToY(spot.contour(px), spot.maxDepthM);
      ctx.fillRect(px, WATERLINE_Y, 8, sy - WATERLINE_Y + 10);
    }
  }

  // Sunken shrine lantern ruin (Spot 4)
  if (spot.hasRuins) {
    const rx = 890;
    const ry = depthMetersToY(spot.contour(rx), spot.maxDepthM);
    ctx.fillStyle = '#1b263d';
    ctx.fillRect(rx - 18, ry - 48, 36, 52);
    ctx.fillRect(rx - 26, ry - 54, 52, 9);
    const lanternGlow = ctx.createRadialGradient(rx, ry - 32, 2, rx, ry - 32, 36);
    lanternGlow.addColorStop(0, 'rgba(92, 248, 255, 0.72)');
    lanternGlow.addColorStop(1, 'rgba(92, 248, 255, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(rx, ry - 32, 36, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rocks & mossy boulders
  for (let i = 0; i < spot.rockCount; i += 1) {
    const rx = 140 + ((i * 119 + 55) % (WORLD_WIDTH - 220));
    const ry = depthMetersToY(spot.contour(rx), spot.maxDepthM) + 4;
    const rw = 22 + (i % 4) * 9;
    const rh = 11 + (i % 3) * 5;
    ctx.fillStyle = timeObj.id === 'night' ? '#162033' : '#2c3d42';
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, rh, 0, Math.PI, 0);
    ctx.fill();
  }

  // Swaying organic kelp ribbons & fronds
  for (let i = 0; i < spot.kelpCount; i += 1) {
    const kx = 290 + ((i * 73 + (i % 3) * 29) % (WORLD_WIDTH - 360));
    const baseY = depthMetersToY(spot.contour(kx), spot.maxDepthM) + 5;
    const stalkH = spot.kelpHeight * (0.68 + (i % 4) * 0.13);
    const sway = Math.sin(elapsed * 1.45 + i * 0.9) * 18;
    const midSway = Math.cos(elapsed * 1.2 + i * 1.3) * 11;

    ctx.strokeStyle = spot.id === 'kelp' ? 'rgba(72, 142, 86, 0.65)' : 'rgba(52, 118, 98, 0.55)';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx, baseY);
    ctx.bezierCurveTo(kx + midSway, baseY - stalkH * 0.35, kx - midSway * 0.5 + sway * 0.6, baseY - stalkH * 0.72, kx + sway, baseY - stalkH);
    ctx.stroke();

    // Wavy tapered kelp fronds alternating along S-curve
    ctx.fillStyle = spot.id === 'kelp' ? 'rgba(94, 174, 98, 0.52)' : 'rgba(64, 144, 118, 0.44)';
    for (let s = 1; s <= 5; s += 1) {
      const t = s / 6;
      const lx = kx + sway * (t * 0.9) + midSway * Math.sin(t * Math.PI) * 0.4;
      const ly = baseY - stalkH * t;
      const dir = s % 2 === 0 ? 1 : -1;
      const frondLen = 14 + (1 - t) * 10;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + dir * frondLen * 0.6, ly - 8, lx + dir * frondLen, ly - 3 + Math.sin(elapsed * 2.2 + s) * 2.5);
      ctx.quadraticCurveTo(lx + dir * frondLen * 0.5, ly + 4, lx, ly + 2);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawDepthScaleTicks(ctx, spot) {
  ctx.save();
  ctx.fillStyle = 'rgba(218, 236, 246, 0.42)';
  ctx.strokeStyle = 'rgba(218, 236, 246, 0.25)';
  ctx.font = '600 10px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'right';
  const stepM = spot.maxDepthM <= 10 ? 2 : spot.maxDepthM <= 18 ? 5 : 10;
  for (let d = stepM; d < spot.maxDepthM; d += stepM) {
    const y = depthMetersToY(d, spot.maxDepthM);
    ctx.beginPath();
    ctx.moveTo(WORLD_WIDTH - 10, y);
    ctx.lineTo(WORLD_WIDTH - 2, y);
    ctx.stroke();
    ctx.fillText(`${d}m`, WORLD_WIDTH - 14, y + 3);
  }
  ctx.restore();
}

function drawLureSprite(ctx, state) {
  const { x, y } = state.lurePos;
  const lure = state.tackle.lure;
  ctx.save();
  ctx.translate(x, y);

  if (lure.id === 'glow_squid' || state.timeId === 'night') {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    g.addColorStop(0, lure.id === 'glow_squid' ? 'rgba(102, 248, 255, 0.72)' : 'rgba(255, 225, 160, 0.32)');
    g.addColorStop(1, 'rgba(102, 248, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Painted lure body + hook barb
  ctx.fillStyle = lure.color;
  ctx.strokeStyle = '#182430';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 3.6, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#d9e3ec';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(2, 4, 3.8, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawFishingLine(ctx, state) {
  if (state.phase === 'IDLE' || state.phase === 'CHARGING') {
    const pose = computeRodPose(state);
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 242, 248, 0.7)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pose.tipX, pose.tipY);
    ctx.lineTo(state.lurePos.x, state.lurePos.y);
    ctx.stroke();
    ctx.restore();
    drawLureSprite(ctx, state);
    return;
  }

  const pose = computeRodPose(state);
  const lx = state.lurePos.x;
  const ly = state.lurePos.y;
  const lineWidth = state.tackle?.line?.lineWidth ?? 1.8;

  // Color reflects live tension (ivory -> warm amber -> bright pulsing crimson!)
  let strokeCol = 'rgba(236, 245, 250, 0.86)';
  if (state.phase === 'FIGHTING') {
    if (state.tension >= 0.72) {
      const pulse = Math.sin(state.elapsed * 26) > 0;
      strokeCol = pulse ? '#ff4a38' : '#ff8a47';
    } else if (state.tension >= 0.42) {
      strokeCol = '#f7be4a';
    } else {
      strokeCol = '#72e3c2';
    }
  } else if (state.phase === 'BITING') {
    strokeCol = '#ffe275';
  }

  ctx.save();
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = state.phase === 'FIGHTING' ? lineWidth + 0.6 : lineWidth;
  ctx.lineCap = 'round';

  if (ly <= WATERLINE_Y + 2) {
    ctx.beginPath();
    ctx.moveTo(pose.tipX, pose.tipY);
    ctx.quadraticCurveTo((pose.tipX + lx) * 0.5, Math.max(pose.tipY, ly) + 12, lx, ly);
    ctx.stroke();
  } else {
    // Compute exact surface pierce point along line to underwater target
    const tSurface = clamp01((WATERLINE_Y - pose.tipY) / Math.max(1, ly - pose.tipY));
    const entryX = pose.tipX + (lx - pose.tipX) * (0.72 * tSurface + 0.14);
    const vib = state.phase === 'FIGHTING' && state.tension > 0.7 ? Math.sin(state.elapsed * 55) * 2.2 : 0;

    // Above-water taut line
    ctx.beginPath();
    ctx.moveTo(pose.tipX, pose.tipY);
    ctx.quadraticCurveTo((pose.tipX + entryX) * 0.5, (pose.tipY + WATERLINE_Y) * 0.5 + (state.phase === 'FIGHTING' ? 2 : 16), entryX, WATERLINE_Y);
    ctx.stroke();

    // Subtle surface pierce ring
    ctx.strokeStyle = 'rgba(235, 248, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(entryX, WATERLINE_Y, 7, 2.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Underwater taut catenary line
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = state.phase === 'FIGHTING' ? lineWidth + 0.6 : lineWidth;
    ctx.beginPath();
    ctx.moveTo(entryX, WATERLINE_Y);
    const midX = (entryX + lx) * 0.5 + vib;
    const midY = (WATERLINE_Y + ly) * 0.5 + (state.phase === 'FIGHTING' ? (1 - state.tension) * 18 : 14);
    ctx.quadraticCurveTo(midX, midY, lx, ly);
    ctx.stroke();
  }
  ctx.restore();

  if (state.phase !== 'FIGHTING') {
    drawLureSprite(ctx, state);
  }
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function drawWaterScene(ctx, state) {
  const spot = getSpotById(state.spotId);
  const timeObj = getTimeById(state.timeId);

  // Main cutaway water gradient
  const waterGrad = ctx.createLinearGradient(0, WATERLINE_Y, 0, WORLD_HEIGHT);
  waterGrad.addColorStop(0, timeObj.waterSurface);
  waterGrad.addColorStop(0.45, timeObj.waterMid);
  waterGrad.addColorStop(1, timeObj.waterDeep);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, WATERLINE_Y, WORLD_WIDTH, WORLD_HEIGHT - WATERLINE_Y);

  // Spot atmospheric tint
  ctx.fillStyle = spot.waterTint;
  ctx.fillRect(0, WATERLINE_Y, WORLD_WIDTH, WORLD_HEIGHT - WATERLINE_Y);

  drawLightShafts(ctx, timeObj, state.elapsed);
  drawSunPathReflection(ctx, timeObj, state.elapsed);
  drawSeabedAndProps(ctx, spot, timeObj, state.elapsed);

  // Suspended plankton / dust motes
  ctx.save();
  for (let i = 0; i < 24; i += 1) {
    const px = ((i * 157 + state.elapsed * (8 + (i % 3) * 4)) % WORLD_WIDTH);
    const py = WATERLINE_Y + 34 + ((i * 93) % (WORLD_HEIGHT - WATERLINE_Y - 60)) + Math.sin(state.elapsed + i) * 6;
    ctx.fillStyle = spot.id === 'trench' || timeObj.id === 'night'
      ? 'rgba(128, 245, 255, 0.34)'
      : 'rgba(235, 248, 242, 0.24)';
    ctx.beginPath();
    ctx.arc(px, py, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Ambient swimming fish
  for (const f of state.ambientFish) {
    const isBiting = f.aiState === 'biting';
    drawFishSpecies(ctx, f.species, {
      x: f.x,
      y: isBiting ? Math.max(WATERLINE_Y + 18, f.y + 8) : f.y,
      scale: isBiting ? Math.max(0.95, f.scale * 1.15) : f.scale,
      angle: isBiting ? (f.facingLeft ? 0.32 : -0.32) : 0,
      facingLeft: f.facingLeft,
      swimPhase: f.swimPhase,
      jawOpen: isBiting ? 0.85 : 0,
      alpha: isBiting ? 1 : 0.94,
      isSurging: isBiting,
      glowIntensity: f.species.id === 'lantern_angler' || f.species.id === 'glass_eel' ? 0.7 : 0,
    });
  }

  // Rising oxygen bubbles
  ctx.save();
  for (const b of state.bubbles) {
    ctx.strokeStyle = `rgba(225, 248, 255, ${b.alpha})`;
    ctx.fillStyle = `rgba(225, 248, 255, ${b.alpha * 0.32})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Hooked fighting fish + surging wake streaks
  if (state.phase === 'FIGHTING' && state.hookedFish) {
    const hf = state.hookedFish;
    const isSurging = state.fightPhase === 'SURGING';
    if (isSurging) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 166, 108, 0.55)';
      ctx.lineWidth = 2.0;
      for (let w = 0; w < 3; w += 1) {
        const wy = hf.y - 10 + w * 10;
        ctx.beginPath();
        ctx.moveTo(hf.x - 42, wy);
        ctx.lineTo(hf.x - 78 - (w % 2) * 18, wy + (w - 1) * 3);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawFishSpecies(ctx, hf.species, {
      x: hf.x,
      y: hf.y,
      scale: hf.scale,
      angle: hf.angle,
      facingLeft: hf.facingLeft,
      swimPhase: hf.swimPhase,
      jawOpen: hf.jawOpen,
      alpha: 1,
      isSurging,
      glowIntensity: hf.species.id === 'lantern_angler' ? 0.9 : 0.25,
    });
  }

  // Fishing line & lure on top of water backdrop
  drawFishingLine(ctx, state);

  // Animated water surface wave ribbon + foam crest
  ctx.save();
  ctx.strokeStyle = 'rgba(228, 248, 255, 0.56)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = 0; x <= WORLD_WIDTH; x += 18) {
    const wy = WATERLINE_Y + Math.sin(x * 0.022 + state.elapsed * 2.4) * 2.2 + Math.cos(x * 0.045 - state.elapsed * 1.7) * 1.1;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Expanding concentric surface ripples
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(244, 252, 255, ${r.alpha})`;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Splash droplets above waterline
  for (const p of state.splashes) {
    ctx.fillStyle = `rgba(235, 248, 255, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawDepthScaleTicks(ctx, spot);
}
