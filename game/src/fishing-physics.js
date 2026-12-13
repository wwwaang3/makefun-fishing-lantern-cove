// Interactive fishing state machine: cast charging, lure sink/drift, fish inspection AI, bite window, and surge/rest tension fight.

import {
  MAX_SCENE_DEPTH_M,
  WATERLINE_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  depthMetersToY,
  getSpotById,
  getTimeById,
  yToDepthMeters,
} from './world-spots.js';
import { computeSpeciesWeight, pickWeightedSpecies } from './fish-species.js';
import { computeTackleStats } from './gear-shop.js';

export const BOAT_X = 165;
export const ROD_BUTT_X = 202;
export const ROD_BUTT_BASE_Y = WATERLINE_Y - 24;

export function computeRodPose(state) {
  const bobY = Math.sin(state.elapsed * 1.55) * 2.2;
  const buttX = ROD_BUTT_X;
  const buttY = ROD_BUTT_BASE_Y + bobY;
  const rodColor = state.tackle?.rod?.color ?? '#9c7848';
  const flexFactor = state.tackle?.rod?.flex ?? 1.0;

  let tipX = buttX + 82 + state.leanDir * 18;
  let tipY = buttY - 62;
  let ctrlX = buttX + 44 + state.leanDir * 8;
  let ctrlY = buttY - 46;

  if (state.phase === 'CHARGING') {
    const back = state.castPower * 54;
    tipX = buttX - 24 - back * 0.55;
    tipY = buttY - 66 + back * 0.16;
    ctrlX = buttX - 6 - back * 0.3;
    ctrlY = buttY - 44;
  } else if (state.phase === 'CASTING') {
    const swing = Math.min(1, state.castFlightT * 2.4);
    tipX = buttX + 20 + swing * 74;
    tipY = buttY - 68 + swing * 12;
    ctrlX = buttX + 32;
    ctrlY = buttY - 52;
  } else if (state.phase === 'BITING') {
    const jerk = Math.sin(state.elapsed * 32) * 5;
    tipX = buttX + 94;
    tipY = buttY - 38 + jerk;
    ctrlX = buttX + 54;
    ctrlY = buttY - 48;
  } else if (state.phase === 'FIGHTING') {
    const bend = (0.28 + state.tension * 0.72) * flexFactor;
    const pullY = Math.min(48, bend * 38);
    tipX = buttX + 86 + state.leanDir * 16 + bend * 14;
    tipY = buttY - 58 + pullY;
    ctrlX = buttX + 52 + state.leanDir * 6;
    ctrlY = buttY - 56 + pullY * 0.22;
  }

  return { buttX, buttY, ctrlX, ctrlY, tipX, tipY, bobY, rodColor };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export class FishingEngine {
  constructor(rng) {
    this.rng = rng;
    this.state = {
      elapsed: 0,
      day: 1,
      spotId: 'shallows',
      timeId: 'dawn',
      phase: 'IDLE', // IDLE | CHARGING | CASTING | DRIFTING | BITING | FIGHTING | LANDED
      castPower: 0.25,
      castPowerDir: 1,
      castStartX: 280,
      castStartY: 185,
      castTargetX: 620,
      castFlightT: 0,
      castFlightDuration: 0.65,
      lurePos: { x: 286, y: WATERLINE_Y - 12, depthM: 0 },
      lureVel: { x: 0, y: 0 },
      driftWaitSeconds: 0,
      biteTimer: 0,
      biteDuration: 1.65,
      biteTargetFish: null,
      tension: 0,
      overTensionTimer: 0,
      slackTimer: 0,
      fightPhase: 'RESTING', // RESTING | SURGING
      fightPhaseTimer: 2.0,
      fishStamina: 0,
      fishMaxStamina: 100,
      hookedFish: null,
      lastLandedCatch: null,
      leanDir: 0,
      holdingCast: false,
      ambientFish: [],
      ripples: [],
      splashes: [],
      bubbles: [],
      toastMessage: '',
      toastTimer: 0,
      tackle: null,
    };
  }

  syncTackle(inventory) {
    this.state.tackle = computeTackleStats(inventory);
  }

  setToast(msg, duration = 2.4) {
    this.state.toastMessage = msg;
    this.state.toastTimer = duration;
  }

  spawnRipple(x, maxRadius = 46, intensity = 1) {
    this.state.ripples.push({
      x,
      y: WATERLINE_Y,
      radius: 4,
      maxRadius,
      alpha: 0.85 * intensity,
      speed: 38 + intensity * 24,
    });
  }

  spawnSplash(x, count = 10, power = 1) {
    for (let i = 0; i < count; i += 1) {
      const spread = (this.rng() - 0.5) * 150 * power;
      const up = -(75 + this.rng() * 115) * power;
      this.state.splashes.push({
        x,
        y: WATERLINE_Y - 2,
        vx: spread,
        vy: up,
        radius: 2 + this.rng() * 2.4,
        alpha: 0.92,
      });
    }
  }

  spawnBubble(x, y, size = 2.2, vx = 0) {
    this.state.bubbles.push({
      x: x + (this.rng() - 0.5) * 10,
      y: y + (this.rng() - 0.5) * 8,
      vx,
      vy: -(24 + this.rng() * 32),
      r: size,
      alpha: 0.72,
    });
  }

  populateAmbientFish(forceFresh = false) {
    const spot = getSpotById(this.state.spotId);
    const timeId = this.state.timeId;
    if (forceFresh) {
      this.state.ambientFish = [];
    }

    const desiredCount = spot.id === 'shallows' ? 7 : spot.id === 'trench' ? 8 : 9;
    while (this.state.ambientFish.length < desiredCount) {
      const x = 310 + this.rng() * (WORLD_WIDTH - 410);
      const localMaxD = Math.min(spot.maxDepthM, spot.contour(x)) - 0.9;
      const depthM = clamp(1.2 + this.rng() * Math.max(2, localMaxD - 1.2), 1.0, spot.maxDepthM - 0.6);
      const sp = pickWeightedSpecies(spot.id, timeId, this.state.tackle?.lure?.id, depthM, this.rng);
      const scale = 0.68 + this.rng() * 0.42;
      const facingLeft = this.rng() > 0.45;
      this.state.ambientFish.push({
        species: sp,
        x,
        y: depthMetersToY(depthM, spot.maxDepthM),
        baseY: depthMetersToY(depthM, spot.maxDepthM),
        vx: (facingLeft ? -1 : 1) * (20 + this.rng() * 24),
        facingLeft,
        scale,
        swimPhase: this.rng() * Math.PI * 2,
        aiState: 'cruising', // cruising | inspecting | biting
        interest: 0,
      });
    }
  }

  resetFishingPhase() {
    this.state.phase = 'IDLE';
    this.state.tension = 0;
    this.state.overTensionTimer = 0;
    this.state.slackTimer = 0;
    this.state.hookedFish = null;
    this.state.biteTargetFish = null;
    this.state.driftWaitSeconds = 0;
    const pose = computeRodPose(this.state);
    this.state.lurePos = { x: pose.tipX + 4, y: pose.tipY + 24, depthM: 0 };
  }

  handleCastPress(sound) {
    const st = this.state;
    if (st.phase === 'IDLE') {
      st.phase = 'CHARGING';
      st.castPower = 0.2;
      st.castPowerDir = 1;
      return;
    }

    if (st.phase === 'BITING') {
      this.triggerHookSet(sound);
    }
  }

  handleCastRelease(sound) {
    const st = this.state;
    if (st.phase !== 'CHARGING') return;

    const pose = computeRodPose(st);
    const minDist = st.tackle.minCastDistancePx;
    const maxDist = st.tackle.maxCastDistancePx;
    const dist = minDist + (maxDist - minDist) * st.castPower;

    st.phase = 'CASTING';
    st.castStartX = pose.tipX;
    st.castStartY = pose.tipY;
    st.castTargetX = clamp(BOAT_X + 130 + dist, 320, WORLD_WIDTH - 105);
    st.castFlightT = 0;
    st.castFlightDuration = 0.48 + st.castPower * 0.28;
    sound?.playCast();
  }

  triggerHookSet(sound) {
    const st = this.state;
    const target = st.biteTargetFish;
    if (!target) return;

    const spot = getSpotById(st.spotId);
    const sp = target.species;

    // Remove biting fish from ambient pool and make it the active hooked fish
    st.ambientFish = st.ambientFish.filter((f) => f !== target);

    const fishX = clamp(Math.max(target.x, 420), 420, WORLD_WIDTH - 135);
    const maxFishY = depthMetersToY(Math.min(spot.maxDepthM - 0.8, spot.contour(fishX) - 0.7), spot.maxDepthM);
    const fishY = clamp(target.y, WATERLINE_Y + 46, maxFishY);

    st.phase = 'FIGHTING';
    st.biteTargetFish = null;
    st.tension = 0.34;
    st.overTensionTimer = 0;
    st.slackTimer = 0;
    st.fightPhase = 'SURGING';
    st.fightPhaseTimer = 1.15;
    st.fishMaxStamina = sp.stamina;
    st.fishStamina = sp.stamina;
    st.hookedFish = {
      species: sp,
      x: fishX,
      y: fishY,
      vx: 38,
      vy: 14,
      facingLeft: false,
      angle: 0.12,
      scale: clamp(target.scale * 1.15, 0.85, 1.32),
      swimPhase: target.swimPhase,
      jawOpen: 0.45,
      targetY: fishY,
    };
    st.lurePos = {
      x: fishX,
      y: fishY,
      depthM: yToDepthMeters(fishY, spot.maxDepthM),
    };

    this.spawnRipple(fishX, 64, 1.2);
    this.spawnSplash(fishX, 14, 1.15);
    sound?.playHookSet();
  }

  computeLandingRoll(species, scale) {
    const spot = getSpotById(this.state.spotId);
    const time = getTimeById(this.state.timeId);
    const lure = this.state.tackle.lure;
    const sizeNorm = clamp((scale - 0.68) / 0.65 + (this.rng() - 0.35) * 0.3, 0.08, 1.0);
    const weightLb = Number((species.minWeightLb + (species.maxWeightLb - species.minWeightLb) * sizeNorm).toFixed(1));
    const lengthIn = Number((species.minLengthIn + (species.maxLengthIn - species.minLengthIn) * (0.2 + sizeNorm * 0.8)).toFixed(1));
    const valueGold = Math.round(species.baseValue * (0.78 + sizeNorm * 0.56));

    return {
      speciesId: species.id,
      speciesName: species.name,
      species,
      weightLb,
      lengthIn,
      valueGold,
      spotId: spot.id,
      spotName: spot.name,
      timeId: time.id,
      timeName: time.name,
      timeClock: time.clock,
      lureName: lure.name,
      day: this.state.day,
      isTrophy: sizeNorm >= 0.78,
      isNewRecord: false,
    };
  }

  step(dt, input, sound, callbacks) {
    const st = this.state;
    st.elapsed += dt;
    st.leanDir = input.leanDir;
    st.holdingCast = input.holdingCast;

    if (st.toastTimer > 0) {
      st.toastTimer = Math.max(0, st.toastTimer - dt);
      if (st.toastTimer === 0) st.toastMessage = '';
    }

    // Update water surface ripples & splash droplets
    for (let i = st.ripples.length - 1; i >= 0; i -= 1) {
      const r = st.ripples[i];
      r.radius += r.speed * dt;
      r.alpha -= 0.72 * dt;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        st.ripples.splice(i, 1);
      }
    }

    for (let i = st.splashes.length - 1; i >= 0; i -= 1) {
      const p = st.splashes[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 380 * dt;
      p.alpha -= 1.55 * dt;
      if (p.alpha <= 0 || p.y > WATERLINE_Y + 6) {
        st.splashes.splice(i, 1);
      }
    }

    for (let i = st.bubbles.length - 1; i >= 0; i -= 1) {
      const b = st.bubbles[i];
      b.x += (b.vx + Math.sin(st.elapsed * 4 + i) * 7) * dt;
      b.y += b.vy * dt;
      b.alpha -= 0.32 * dt;
      if (b.alpha <= 0 || b.y <= WATERLINE_Y + 4) {
        st.bubbles.splice(i, 1);
      }
    }

    const spot = getSpotById(st.spotId);
    const timeObj = getTimeById(st.timeId);

    // Maintain & animate ambient swimming fish
    if (st.ambientFish.length < 7) {
      this.populateAmbientFish(false);
    }

    for (const f of st.ambientFish) {
      f.swimPhase += dt * (f.aiState === 'inspecting' ? 7.5 : 4.2);
      if (f.aiState === 'cruising') {
        f.x += f.vx * dt;
        f.y = f.baseY + Math.sin(st.elapsed * 1.4 + f.swimPhase * 0.2) * 5;
        if (f.x < 260) {
          f.x = 260;
          f.vx = Math.abs(f.vx);
          f.facingLeft = false;
        } else if (f.x > WORLD_WIDTH - 105) {
          f.x = WORLD_WIDTH - 105;
          f.vx = -Math.abs(f.vx);
          f.facingLeft = true;
        }
        const seabedY = depthMetersToY(spot.contour(f.x) - 0.7, spot.maxDepthM);
        if (f.y > seabedY) f.y = seabedY;
      }
    }

    // State machine step
    if (st.phase === 'IDLE') {
      const pose = computeRodPose(st);
      st.lurePos = {
        x: pose.tipX + 4 + Math.sin(st.elapsed * 2.1) * 2,
        y: pose.tipY + 26,
        depthM: 0,
      };
      return;
    }

    if (st.phase === 'CHARGING') {
      st.castPower += st.castPowerDir * 0.92 * dt;
      if (st.castPower >= 1) {
        st.castPower = 1;
        st.castPowerDir = -1;
      } else if (st.castPower <= 0.18) {
        st.castPower = 0.18;
        st.castPowerDir = 1;
      }
      const pose = computeRodPose(st);
      st.lurePos = { x: pose.tipX - 4, y: pose.tipY + 18, depthM: 0 };
      return;
    }

    if (st.phase === 'CASTING') {
      st.castFlightT += dt / st.castFlightDuration;
      const t = clamp(st.castFlightT, 0, 1);
      const x = st.castStartX + (st.castTargetX - st.castStartX) * t;
      const arcLift = Math.sin(t * Math.PI) * (95 + st.castPower * 75);
      const linearY = st.castStartY + (WATERLINE_Y - st.castStartY) * t;
      const y = linearY - arcLift;
      st.lurePos = { x, y, depthM: 0 };

      if (t >= 1) {
        st.phase = 'DRIFTING';
        st.driftWaitSeconds = 0;
        st.lurePos = { x: st.castTargetX, y: WATERLINE_Y + 8, depthM: 0.3 };
        this.spawnRipple(st.castTargetX, 54, 1.0);
        this.spawnSplash(st.castTargetX, 11, 0.9);
        this.spawnBubble(st.castTargetX, WATERLINE_Y + 14, 2.5);
        sound?.playSplash(false);
      }
      return;
    }

    if (st.phase === 'DRIFTING') {
      st.driftWaitSeconds += dt;
      const maxSpotY = depthMetersToY(spot.contour(st.lurePos.x) - 0.7, spot.maxDepthM);
      const maxLureY = depthMetersToY(Math.min(spot.maxDepthM - 0.6, st.tackle.maxTargetDepthM), spot.maxDepthM);
      const targetMaxY = Math.min(maxSpotY, maxLureY);

      if (st.holdingCast) {
        // Gentle reel retrieval pulls lure diagonally up/left and draws fish
        st.lurePos.x -= st.tackle.reelSpeedPx * 0.42 * dt;
        st.lurePos.y = Math.max(WATERLINE_Y + 10, st.lurePos.y - 26 * dt);
        sound?.playReelTick(0.15);
        if (st.lurePos.x <= BOAT_X + 95) {
          this.resetFishingPhase();
          return;
        }
      } else {
        // Sink toward lure's natural depth
        const sinkPxPerSec = (st.tackle.sinkRateMps / Math.max(10, spot.maxDepthM)) * (WORLD_HEIGHT - WATERLINE_Y - 22);
        st.lurePos.y = Math.min(targetMaxY, st.lurePos.y + sinkPxPerSec * dt);
        st.lurePos.x += Math.sin(st.elapsed * 1.4) * 4 * dt;
      }

      st.lurePos.depthM = yToDepthMeters(st.lurePos.y, spot.maxDepthM);

      // Fish attraction AI (deep lures sink past top layer before drawing deep species)
      const targetDepthM = yToDepthMeters(targetMaxY, spot.maxDepthM);
      const settledForDeep = st.tackle.maxTargetDepthM <= 16 || st.lurePos.depthM >= targetDepthM * 0.58 || st.holdingCast;
      const attractR = st.tackle.attractRadius * (st.holdingCast ? 1.25 : 1.0);
      let inspectingCount = 0;
      for (const f of st.ambientFish) {
        const dx = st.lurePos.x - f.x;
        const dy = st.lurePos.y - f.y;
        const dist = Math.hypot(dx, dy);
        if (f.aiState === 'inspecting') inspectingCount += 1;

        const affinity = computeSpeciesWeight(f.species, spot.id, timeObj.id, st.tackle.lure.id, st.lurePos.depthM);
        const autoLureNudge = settledForDeep && st.driftWaitSeconds > 3.6 && inspectingCount === 0 && affinity >= 1.2;
        if (f.aiState === 'cruising' && settledForDeep && ((dist < attractR && affinity > 0.35) || autoLureNudge)) {
          if (inspectingCount < 2) {
            f.aiState = 'inspecting';
            inspectingCount += 1;
          }
        }

        if (f.aiState === 'inspecting') {
          const speed = (68 + f.species.surgeTempo * 18) * timeObj.biteGlobalBonus;
          const angle = Math.atan2(dy, dx);
          f.x += Math.cos(angle) * speed * dt;
          f.y += Math.sin(angle) * speed * dt;
          f.facingLeft = dx < 0;

          if (dist < 22) {
            st.phase = 'BITING';
            st.biteTimer = st.biteDuration;
            st.biteTargetFish = f;
            f.aiState = 'biting';
            this.spawnRipple(st.lurePos.x, 72, 1.35);
            this.spawnSplash(st.lurePos.x, 12, 1.0);
            this.spawnBubble(st.lurePos.x, st.lurePos.y, 3.0);
            sound?.playBiteAlert();
            return;
          }
        }
      }
      return;
    }

    if (st.phase === 'BITING') {
      st.biteTimer -= dt;
      const f = st.biteTargetFish;
      if (f) {
        f.swimPhase += dt * 15;
        f.x = st.lurePos.x + (f.facingLeft ? 14 : -14) + Math.sin(st.elapsed * 28) * 3;
        f.y = st.lurePos.y + Math.cos(st.elapsed * 24) * 3;
      }
      if (Math.floor((st.biteTimer + dt) * 4) !== Math.floor(st.biteTimer * 4)) {
        this.spawnRipple(st.lurePos.x, 58, 1.0);
      }

      if (st.biteTimer <= 0) {
        if (f) {
          f.aiState = 'cruising';
          f.vx = f.facingLeft ? -45 : 45;
        }
        st.biteTargetFish = null;
        st.phase = 'DRIFTING';
        st.driftWaitSeconds = 0;
        this.setToast('Bite slipped away — watch the ripple & strike sooner!', 2.0);
      }
      return;
    }

    if (st.phase === 'FIGHTING') {
      const fish = st.hookedFish;
      if (!fish) {
        this.resetFishingPhase();
        return;
      }

      const sp = fish.species;
      st.fightPhaseTimer -= dt;
      if (st.fightPhaseTimer <= 0) {
        if (st.fightPhase === 'RESTING') {
          st.fightPhase = 'SURGING';
          st.fightPhaseTimer = clamp(1.15 + this.rng() * 0.75, 1.0, 1.95);
        } else {
          st.fightPhase = 'RESTING';
          st.fightPhaseTimer = clamp(1.65 + this.rng() * 0.85, 1.5, 2.55);
        }
      }

      const surging = st.fightPhase === 'SURGING';
      fish.swimPhase += dt * (surging ? 18 : 7.5);
      fish.jawOpen = surging ? 0.55 : 0.18;

      const breakCap = st.tackle.breakMargin;
      const pullFactor = sp.surgeStrength / breakCap;

      if (surging) {
        const surgeOut = (92 + sp.surgeStrength * 110) * dt;
        fish.x += surgeOut * (st.holdingCast ? 0.52 : 0.88);
        fish.y += Math.sin(st.elapsed * 5.2) * 58 * dt + 14 * dt;
        fish.facingLeft = false;

        if (st.holdingCast) {
          st.tension += (0.48 + pullFactor * 0.34) * dt;
          sound?.playLineCreak(st.tension);
        } else {
          const leanHelp = st.leanDir === -1 ? 0.34 : 0.19;
          st.tension -= leanHelp * dt;
          st.fishStamina -= (12 + (st.leanDir === -1 ? 9 : 0)) * dt;
        }
        if (this.rng() < 0.48) {
          this.spawnBubble(fish.x - 16, fish.y, 2.8, -28);
        }
      } else {
        // Resting / tired phase: reeling pulls the fish cleanly toward the boat
        if (st.holdingCast) {
          const pullIn = st.tackle.reelSpeedPx * (0.78 + (st.leanDir === -1 ? 0.14 : 0));
          fish.x -= pullIn * dt;
          fish.y -= (fish.y - (WATERLINE_Y + 92)) * 0.9 * dt;
          fish.facingLeft = true;
          st.tension += (0.14 + pullFactor * 0.12) * dt;
          st.fishStamina -= (24 + st.tackle.rod.reelPower * 12) * dt;
          sound?.playReelTick(st.tension);
          if (this.rng() < 0.25) {
            this.spawnBubble(fish.x, fish.y, 2.2, 16);
          }
        } else {
          fish.x += 16 * dt;
          fish.facingLeft = false;
          st.tension -= 0.26 * dt;
        }
      }

      // Clamp fish inside playable cutaway water arena
      const minX = BOAT_X + 120;
      const maxX = WORLD_WIDTH - 105;
      fish.x = clamp(fish.x, minX, maxX);
      const seabedY = depthMetersToY(spot.contour(fish.x) - 0.75, spot.maxDepthM);
      fish.y = clamp(fish.y, WATERLINE_Y + 26, Math.min(WORLD_HEIGHT - 34, seabedY));
      fish.angle = surging ? Math.sin(st.elapsed * 9) * 0.14 : -0.14;

      st.lurePos = {
        x: fish.x + (fish.facingLeft ? -26 * fish.scale : 28 * fish.scale),
        y: fish.y,
        depthM: yToDepthMeters(fish.y, spot.maxDepthM),
      };

      st.tension = clamp(st.tension, 0, 1);

      if (st.tension >= 0.985) {
        st.overTensionTimer += dt;
        sound?.playLineCreak(1.0);
        if (st.overTensionTimer >= 0.42) {
          sound?.playLineSnap();
          this.setToast('Line snapped! Ease off reeling during red SURGES.', 3.2);
          this.resetFishingPhase();
          return;
        }
      } else {
        st.overTensionTimer = Math.max(0, st.overTensionTimer - dt * 1.5);
      }

      if (st.tension <= 0.02) {
        st.slackTimer += dt;
        if (st.slackTimer >= 3.6) {
          this.setToast('Hook threw loose on slack line — keep gentle pressure!', 3.0);
          this.resetFishingPhase();
          return;
        }
      } else {
        st.slackTimer = 0;
      }

      // Check landing condition
      const distPx = fish.x - BOAT_X;
      if (st.fishStamina <= 0 || distPx <= 128) {
        const landed = this.computeLandingRoll(sp, fish.scale);
        st.lastLandedCatch = landed;
        st.phase = 'LANDED';
        this.spawnRipple(BOAT_X + 115, 76, 1.3);
        this.spawnSplash(BOAT_X + 115, 18, 1.25);
        sound?.playCatchLanded();
        callbacks?.onLanded?.(landed);
      }
    }
  }
}
