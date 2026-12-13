// Painterly coastal sky, sun/moon reflection, pine cove ridge, glowing lighthouse pier, cedar skiff, and flexing rod.

import { BOAT_X, computeRodPose } from './fishing-physics.js';
import { getTimeById, WATERLINE_Y, WORLD_WIDTH } from './world-spots.js';

function drawCloudBank(ctx, cx, cy, scale, lightCol, shadeCol, alpha = 0.78) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const traceSilhouette = (dy) => {
    ctx.beginPath();
    ctx.moveTo(-64, 16 + dy);
    ctx.quadraticCurveTo(-72, 2 + dy, -52, -2 + dy);
    ctx.quadraticCurveTo(-46, -24 + dy, -20, -22 + dy);
    ctx.quadraticCurveTo(-6, -34 + dy, 16, -24 + dy);
    ctx.quadraticCurveTo(42, -22 + dy, 48, -3 + dy);
    ctx.quadraticCurveTo(68, 0 + dy, 62, 16 + dy);
    ctx.closePath();
  };

  ctx.fillStyle = shadeCol;
  traceSilhouette(5);
  ctx.fill();

  ctx.fillStyle = lightCol;
  traceSilhouette(0);
  ctx.fill();
  ctx.restore();
}

function drawRidgeWithPines(ctx, baseY, color, seedOffset, pineDensity) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATERLINE_Y + 4);
  for (let x = 0; x <= WORLD_WIDTH; x += 16) {
    const h = Math.sin(x * 0.0055 + seedOffset) * 26 + Math.cos(x * 0.013 + seedOffset * 1.8) * 12;
    ctx.lineTo(x, baseY - Math.max(0, h));
  }
  ctx.lineTo(WORLD_WIDTH, WATERLINE_Y + 4);
  ctx.closePath();
  ctx.fill();

  if (pineDensity > 0) {
    for (let x = 14; x < WORLD_WIDTH - 14; x += pineDensity) {
      const h = Math.sin(x * 0.0055 + seedOffset) * 26 + Math.cos(x * 0.013 + seedOffset * 1.8) * 12;
      const py = baseY - Math.max(0, h);
      const treeH = 11 + ((x * 23) % 15);
      const treeW = 4.5 + ((x * 7) % 4);
      ctx.beginPath();
      ctx.moveTo(x, py - treeH);
      ctx.lineTo(x - treeW * 0.65, py - treeH * 0.42);
      ctx.lineTo(x - treeW * 0.35, py - treeH * 0.45);
      ctx.lineTo(x - treeW, py + 3);
      ctx.lineTo(x + treeW, py + 3);
      ctx.lineTo(x + treeW * 0.35, py - treeH * 0.45);
      ctx.lineTo(x + treeW * 0.65, py - treeH * 0.42);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawLighthouseAndPier(ctx, timeObj, elapsed) {
  const pierX = 1045;
  const pierY = WATERLINE_Y - 12;

  ctx.save();
  // Headland rock under lighthouse
  ctx.fillStyle = timeObj.hillNear;
  ctx.beginPath();
  ctx.moveTo(1080, WATERLINE_Y + 3);
  ctx.quadraticCurveTo(1165, WATERLINE_Y - 38, 1280, WATERLINE_Y - 26);
  ctx.lineTo(1280, WATERLINE_Y + 3);
  ctx.closePath();
  ctx.fill();

  // Weathered timber pier
  ctx.fillStyle = '#2c221d';
  ctx.fillRect(pierX, pierY, 130, 5);
  for (let px = pierX + 8; px <= pierX + 115; px += 26) {
    ctx.fillRect(px, pierY + 4, 5, 13);
  }
  // Small pier bollard lantern
  const postX = pierX + 18;
  ctx.fillRect(postX, pierY - 18, 3, 18);
  if (timeObj.lanternStrength > 0.2) {
    const pulse = 0.85 + Math.sin(elapsed * 3.1) * 0.15;
    const g = ctx.createRadialGradient(postX + 1, pierY - 20, 1, postX + 1, pierY - 20, 26 * pulse);
    g.addColorStop(0, 'rgba(255, 240, 175, 0.95)');
    g.addColorStop(0.45, `rgba(255, 186, 86, ${0.42 * timeObj.lanternStrength})`);
    g.addColorStop(1, 'rgba(255, 160, 64, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(postX + 1, pierY - 20, 26 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stone lighthouse tower
  const lx = 1192;
  const ly = WATERLINE_Y - 26;
  ctx.fillStyle = timeObj.id === 'night' ? '#364154' : '#d6cbb8';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly);
  ctx.lineTo(lx - 8, ly - 58);
  ctx.lineTo(lx + 8, ly - 58);
  ctx.lineTo(lx + 13, ly);
  ctx.closePath();
  ctx.fill();

  // Crimson lighthouse band
  ctx.fillStyle = timeObj.id === 'night' ? '#522933' : '#a84438';
  ctx.beginPath();
  ctx.moveTo(lx - 10.6, ly - 26);
  ctx.lineTo(lx - 9.2, ly - 42);
  ctx.lineTo(lx + 9.2, ly - 42);
  ctx.lineTo(lx + 10.6, ly - 26);
  ctx.closePath();
  ctx.fill();

  // Lantern gallery & cap
  ctx.fillStyle = '#1f2630';
  ctx.fillRect(lx - 10, ly - 61, 20, 4);
  ctx.fillStyle = '#ffe59c';
  ctx.fillRect(lx - 6, ly - 71, 12, 10);
  ctx.fillStyle = '#27313d';
  ctx.beginPath();
  ctx.moveTo(lx - 10, ly - 71);
  ctx.lineTo(lx, ly - 82);
  ctx.lineTo(lx + 10, ly - 71);
  ctx.closePath();
  ctx.fill();

  // Rotating warm lighthouse beam
  if (timeObj.lanternStrength > 0.25) {
    const lanternY = ly - 66;
    const beamAngle = Math.sin(elapsed * 0.55) * 0.14 + Math.PI * 0.96;
    ctx.save();
    ctx.translate(lx, lanternY);
    ctx.rotate(beamAngle);
    const beamGrad = ctx.createLinearGradient(0, 0, 260, 0);
    beamGrad.addColorStop(0, `rgba(255, 234, 152, ${0.38 * timeObj.lanternStrength})`);
    beamGrad.addColorStop(1, 'rgba(255, 214, 118, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(260, -28);
    ctx.lineTo(260, 28);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const halo = ctx.createRadialGradient(lx, lanternY, 2, lx, lanternY, 34);
    halo.addColorStop(0, 'rgba(255, 248, 200, 0.92)');
    halo.addColorStop(0.4, `rgba(255, 200, 96, ${0.42 * timeObj.lanternStrength})`);
    halo.addColorStop(1, 'rgba(255, 180, 72, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, lanternY, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCedarBoatAndAngler(ctx, state, timeObj) {
  const pose = computeRodPose(state);
  const tilt = Math.cos(state.elapsed * 1.25) * 0.02 + (state.phase === 'FIGHTING' ? state.tension * 0.032 : 0);

  ctx.save();
  ctx.translate(BOAT_X, WATERLINE_Y + pose.bobY);
  ctx.rotate(tilt);

  // Subtle submerged keel shadow
  ctx.fillStyle = 'rgba(8, 16, 24, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 76, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Angler silhouette in oilskin coat & brimmed hat
  ctx.save();
  ctx.translate(22, -16);
  ctx.rotate(state.leanDir * 0.09);
  ctx.fillStyle = timeObj.id === 'night' ? '#273b4f' : '#c87e3b';
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.quadraticCurveTo(-8, -16, 6, -18);
  ctx.lineTo(13, 8);
  ctx.closePath();
  ctx.fill();

  // Head & brimmed fisherman hat
  ctx.fillStyle = '#d9b08c';
  ctx.beginPath();
  ctx.arc(2, -23, 6.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2b3440';
  ctx.beginPath();
  ctx.ellipse(3, -27.5, 11.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -29.5, 6.5, Math.PI, 0);
  ctx.fill();
  ctx.restore();

  // Cedar skiff hull planks
  const hullGrad = ctx.createLinearGradient(0, -14, 0, 12);
  hullGrad.addColorStop(0, '#9c6638');
  hullGrad.addColorStop(0.55, '#734522');
  hullGrad.addColorStop(1, '#472a14');
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(-78, -8);
  ctx.quadraticCurveTo(-72, 10, -48, 12);
  ctx.lineTo(54, 12);
  ctx.quadraticCurveTo(78, 8, 86, -12);
  ctx.lineTo(44, -8);
  ctx.lineTo(-78, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2b180b';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Gunwale trim & cedar plank line
  ctx.strokeStyle = '#d49d62';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-77, -8);
  ctx.lineTo(84, -12);
  ctx.stroke();

  // Bow lantern
  const bx = 66;
  const by = -22;
  ctx.fillStyle = '#2c221b';
  ctx.fillRect(bx - 1, by, 2.5, 12);
  ctx.fillStyle = '#ffe294';
  ctx.beginPath();
  ctx.arc(bx, by - 2, 3.6, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(bx, by - 2, 1, bx, by - 2, 26);
  glow.addColorStop(0, 'rgba(255, 224, 128, 0.72)');
  glow.addColorStop(1, 'rgba(255, 175, 64, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bx, by - 2, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Flexing fishing rod in world coordinates
  ctx.save();
  ctx.strokeStyle = '#211912';
  ctx.lineWidth = 5.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pose.buttX - 6, pose.buttY + 4);
  ctx.lineTo(pose.buttX + 4, pose.buttY - 3);
  ctx.stroke();

  ctx.strokeStyle = pose.rodColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(pose.buttX, pose.buttY);
  ctx.quadraticCurveTo(pose.ctrlX, pose.ctrlY, pose.tipX, pose.tipY);
  ctx.stroke();

  // Bright tip guide eyelet
  ctx.fillStyle = '#f8e6b8';
  ctx.beginPath();
  ctx.arc(pose.tipX, pose.tipY, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCastPreviewAndBiteBanner(ctx, state) {
  if (state.phase === 'CHARGING') {
    const pose = computeRodPose(state);
    const minDist = state.tackle.minCastDistancePx;
    const maxDist = state.tackle.maxCastDistancePx;
    const targetX = Math.min(WORLD_WIDTH - 105, BOAT_X + 130 + minDist + (maxDist - minDist) * state.castPower);

    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = 'rgba(255, 240, 185, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 18;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = pose.tipX + (targetX - pose.tipX) * t;
      const y = pose.tipY + (WATERLINE_Y - pose.tipY) * t - Math.sin(t * Math.PI) * (95 + state.castPower * 75);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Landing target marker on waterline
    ctx.strokeStyle = '#ffe594';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(targetX, WATERLINE_Y, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Small compact power gauge right above boat in the sky
    const gx = BOAT_X - 48;
    const gy = WATERLINE_Y - 126;
    ctx.fillStyle = 'rgba(14, 22, 34, 0.78)';
    ctx.beginPath();
    ctx.roundRect(gx, gy, 118, 22, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 212, 138, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const fillGrad = ctx.createLinearGradient(gx + 6, 0, gx + 112, 0);
    fillGrad.addColorStop(0, '#62c496');
    fillGrad.addColorStop(0.65, '#f0be52');
    fillGrad.addColorStop(1, '#e86843');
    ctx.fillStyle = fillGrad;
    ctx.fillRect(gx + 6, gy + 6, 106 * state.castPower, 10);
    ctx.restore();
  }

  if (state.phase === 'BITING') {
    const bx = Math.max(290, Math.min(WORLD_WIDTH - 250, state.lurePos.x));
    const by = WATERLINE_Y - 64 + Math.sin(state.elapsed * 22) * 3;
    const urgent = Math.ceil(state.biteTimer * 10) % 2 === 0;
    const msg = 'BITE!  [SPACE / CLICK] SET HOOK!';

    ctx.save();
    ctx.font = '700 15px Georgia, serif';
    const boxW = Math.max(286, ctx.measureText(msg).width + 38);
    // Floating callout cleanly inside the SKY above the splash
    ctx.fillStyle = urgent ? 'rgba(182, 54, 34, 0.94)' : 'rgba(22, 33, 48, 0.94)';
    ctx.strokeStyle = '#ffe394';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(bx - boxW * 0.5, by - 22, boxW, 40, 10);
    ctx.fill();
    ctx.stroke();

    // Downward pointer arrow toward the splash ring
    ctx.fillStyle = '#ffe394';
    ctx.beginPath();
    ctx.moveTo(bx - 8, by + 18);
    ctx.lineTo(bx + 8, by + 18);
    ctx.lineTo(bx, by + 31);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff9eb';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(msg, bx, by - 1);
    ctx.restore();
  }
}

export function drawSkyAndBoat(ctx, state) {
  const timeObj = getTimeById(state.timeId);

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, WATERLINE_Y);
  const stops = timeObj.skyStops;
  skyGrad.addColorStop(0, stops[0]);
  skyGrad.addColorStop(0.42, stops[1]);
  skyGrad.addColorStop(0.76, stops[2]);
  skyGrad.addColorStop(1, stops[3]);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WATERLINE_Y + 2);

  // Stars (night & dawn)
  if (timeObj.starAlpha > 0) {
    ctx.save();
    for (let i = 0; i < 42; i += 1) {
      const sx = (i * 197 + 43) % WORLD_WIDTH;
      const sy = 48 + ((i * 89 + 19) % (WATERLINE_Y - 95));
      const twinkle = 0.55 + Math.sin(state.elapsed * 2.2 + i) * 0.45;
      ctx.fillStyle = `rgba(235, 244, 255, ${timeObj.starAlpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 1.7 : 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Sun or Moon disc + atmospheric halo
  const { x: sx, y: sy, radius: sr, isMoon } = timeObj.sunPos;
  const sunHalo = ctx.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 3.8);
  sunHalo.addColorStop(0, timeObj.sunGlow);
  sunHalo.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sx, sy, sr * 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = timeObj.sunColor;
  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fill();
  if (isMoon) {
    ctx.fillStyle = 'rgba(130, 152, 192, 0.25)';
    ctx.beginPath();
    ctx.arc(sx - 8, sy - 6, 6, 0, Math.PI * 2);
    ctx.arc(sx + 10, sy + 7, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drifting painted clouds
  const drift = (state.elapsed * 6) % (WORLD_WIDTH + 280);
  drawCloudBank(ctx, ((220 + drift) % (WORLD_WIDTH + 220)) - 110, 92, 1.05, timeObj.cloudTint, timeObj.cloudShade, 0.72);
  drawCloudBank(ctx, ((640 + drift * 0.7) % (WORLD_WIDTH + 220)) - 110, 74, 0.85, timeObj.cloudTint, timeObj.cloudShade, 0.65);
  drawCloudBank(ctx, ((1010 + drift * 0.5) % (WORLD_WIDTH + 220)) - 110, 114, 1.12, timeObj.cloudTint, timeObj.cloudShade, 0.58);

  // Layered misty cove ridges & pine silhouettes
  drawRidgeWithPines(ctx, WATERLINE_Y - 12, timeObj.hillFar, 0.4, 0);
  drawRidgeWithPines(ctx, WATERLINE_Y - 4, timeObj.hillMid, 1.9, 26);
  drawRidgeWithPines(ctx, WATERLINE_Y + 1, timeObj.hillNear, 3.2, 16);

  // Soft coastal horizon mist ribbon
  const mistGrad = ctx.createLinearGradient(0, WATERLINE_Y - 24, 0, WATERLINE_Y + 2);
  mistGrad.addColorStop(0, 'rgba(255, 244, 224, 0)');
  mistGrad.addColorStop(1, timeObj.id === 'night' ? 'rgba(130, 165, 210, 0.16)' : 'rgba(255, 232, 198, 0.22)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, WATERLINE_Y - 24, WORLD_WIDTH, 26);

  // Lighthouse headland & timber pier
  drawLighthouseAndPier(ctx, timeObj, state.elapsed);

  // Gulls or fireflies
  ctx.save();
  if (timeObj.ambientType === 'gulls') {
    ctx.strokeStyle = timeObj.id === 'golden' ? '#3d2a38' : '#2d4559';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i += 1) {
      const gx = ((340 + i * 210 + state.elapsed * (16 + i * 3)) % (WORLD_WIDTH + 80)) - 40;
      const gy = 88 + Math.sin(state.elapsed * 1.3 + i * 2) * 14 + i * 11;
      const flap = Math.sin(state.elapsed * 6 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(gx - 9, gy - flap);
      ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 9, gy - flap);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 12; i += 1) {
      const fx = 120 + i * 94 + Math.sin(state.elapsed * 0.9 + i) * 26;
      const fy = WATERLINE_Y - 18 - (i % 4) * 14 + Math.cos(state.elapsed * 1.4 + i * 2) * 8;
      const pulse = 0.35 + Math.sin(state.elapsed * 4.2 + i * 1.7) * 0.45;
      ctx.fillStyle = `rgba(255, 232, 128, ${Math.max(0.1, pulse)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Boat, fisherman, flexing rod, and sky-only cast/bite cues
  drawCedarBoatAndAngler(ctx, state, timeObj);
  drawCastPreviewAndBiteBanner(ctx, state);
}
