// Entry point: LanternCoveApp fixed-timestep loop, deterministic seeded PRNG, modal state machine, and scene renderer.

import { SoundEngine } from './audio-synth.js';
import { FishingEngine } from './fishing-physics.js';
import { buyOrEquipGear, createInitialInventory } from './gear-shop.js';
import { HudLogbookController } from './hud-logbook.js';
import { InputController } from './input-controller.js';
import { drawSkyAndBoat } from './sky-scenery.js';
import { drawWaterScene } from './water-renderer.js';
import { SPOTS, TIMES_OF_DAY, WORLD_HEIGHT, WORLD_WIDTH, getSpotById, getTimeById } from './world-spots.js';

const FIXED_DT = 1 / 60;
const MAX_FRAME_DT = 0.1;

function createSeededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class LanternCoveApp {
  constructor() {
    const params = new URLSearchParams(window.location.search);
    const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
    this.seed = Number.isInteger(seedParam) ? seedParam : 2026;
    this.rng = createSeededRandom(this.seed);

    this.canvas = document.getElementById('sceneCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.sound = new SoundEngine();
    this.engine = new FishingEngine(this.rng);

    this.inventory = createInitialInventory();
    this.engine.syncTackle(this.inventory);
    this.engine.populateAmbientFish(true);

    this.mode = 'fishing'; // fishing | catch_card | logbook_shop
    this.gold = 0;
    this.catchLog = [];
    this.discoveredIds = new Set();
    this.recordsBySpecies = new Map();
    this.pendingCatch = null;

    this.input = new InputController(this.canvas, {
      onCastPress: () => this.handleCastPress(),
      onCastRelease: () => this.handleCastRelease(),
      onSpotSelect: (idx) => this.selectSpotByIndex(idx),
      onAdvanceTime: () => this.advanceTimeOfDay(),
      onToggleLogbook: (tab) => this.toggleFolio(tab),
      onToggleAudio: () => this.toggleAudio(),
      onResetDay: () => this.resetExpedition(),
      onEscape: () => this.closeOpenModals(),
    });

    this.hud = new HudLogbookController({
      onSpotSelect: (idx) => this.selectSpotByIndex(idx),
      onAdvanceTime: () => this.advanceTimeOfDay(),
      onOpenFolio: (tab) => this.openFolio(tab),
      onCloseFolio: () => this.closeOpenModals(),
      onRefreshFolio: () => this.refreshFolio(),
      onToggleAudio: () => this.toggleAudio(),
      onResolveCatch: (keep) => this.resolvePendingCatch(keep),
      onBuyOrEquipGear: (gearId) => this.purchaseOrEquipGear(gearId),
      onNextDay: () => this.advanceNextDay(),
    });

    this.accumulator = 0;
    this.lastFrameAt = performance.now();
    this.manualStepperMode = false;

    this.syncUi();
  }

  handleCastPress() {
    if (this.mode !== 'fishing') return;
    this.sound.ensureContext();
    this.engine.handleCastPress(this.sound);
  }

  handleCastRelease() {
    if (this.mode !== 'fishing') return;
    this.engine.handleCastRelease(this.sound);
  }

  selectSpotByIndex(idx) {
    if (idx < 0 || idx >= SPOTS.length) return;
    if (this.mode !== 'fishing') this.closeOpenModals();
    const target = SPOTS[idx];
    if (this.engine.state.spotId === target.id) return;
    this.engine.state.spotId = target.id;
    this.engine.resetFishingPhase();
    this.engine.populateAmbientFish(true);
    this.engine.setToast(`Sailed to ${target.name} (max ${target.maxDepthM}m)`, 2.2);
    this.syncUi();
  }

  advanceTimeOfDay() {
    if (this.mode === 'catch_card') return;
    const currentIdx = TIMES_OF_DAY.findIndex((t) => t.id === this.engine.state.timeId);
    const nextIdx = (currentIdx + 1) % TIMES_OF_DAY.length;
    if (nextIdx === 0) {
      this.engine.state.day += 1;
    }
    const nextTime = TIMES_OF_DAY[nextIdx];
    this.engine.state.timeId = nextTime.id;
    this.engine.resetFishingPhase();
    this.engine.populateAmbientFish(true);
    this.engine.setToast(`Day ${this.engine.state.day} · ${nextTime.name} (${nextTime.clock})`, 2.2);
    this.syncUi();
  }

  advanceNextDay() {
    this.engine.state.day += 1;
    this.engine.state.timeId = TIMES_OF_DAY[0].id;
    this.engine.resetFishingPhase();
    this.engine.populateAmbientFish(true);
    this.closeOpenModals();
    this.engine.setToast(`Day ${this.engine.state.day} Dawn — Fresh tide across Lantern Cove!`, 2.6);
    this.syncUi();
  }

  openFolio(tab = 'logbook') {
    if (this.mode === 'catch_card') return;
    this.input.releaseAll();
    if (this.engine.state.phase === 'CHARGING' || this.engine.state.phase === 'CASTING') {
      this.engine.resetFishingPhase();
    }
    this.mode = 'logbook_shop';
    this.hud.logFilter = tab === 'shop' ? 'today' : this.hud.logFilter;
    this.refreshFolio();
    this.syncUi();
  }

  toggleFolio(tab) {
    if (this.mode === 'logbook_shop') {
      this.closeOpenModals();
    } else {
      this.openFolio(tab);
    }
  }

  refreshFolio() {
    if (this.mode !== 'logbook_shop') return;
    this.hud.renderFolio({
      engineState: this.engine.state,
      gold: this.gold,
      catchLog: this.catchLog,
      discoveredIds: this.discoveredIds,
      inventory: this.inventory,
    });
  }

  closeOpenModals() {
    if (this.mode === 'logbook_shop') {
      this.hud.hideFolio();
      this.mode = 'fishing';
      this.syncUi();
    }
  }

  toggleAudio() {
    this.sound.toggle();
    this.syncUi();
  }

  purchaseOrEquipGear(gearId) {
    const res = buyOrEquipGear(this.inventory, gearId, this.gold);
    if (!res.ok) {
      this.engine.setToast(`Need ${res.item?.price ?? 0}g for ${res.item?.name ?? 'gear'}.`, 2.0);
      return;
    }
    this.gold = res.gold;
    this.engine.syncTackle(this.inventory);
    if (res.action === 'bought') {
      this.sound.playCoin();
      this.engine.setToast(`Purchased & equipped ${res.item.name}!`, 2.3);
    } else {
      this.engine.setToast(`Equipped ${res.item.name}`, 1.8);
    }
    this.refreshFolio();
    this.syncUi();
  }

  onFishLanded(landed) {
    this.input.releaseAll();
    const prevBest = this.recordsBySpecies.get(landed.speciesId) ?? 0;
    if (landed.weightLb > prevBest) {
      landed.isNewRecord = true;
      this.recordsBySpecies.set(landed.speciesId, landed.weightLb);
    }
    this.discoveredIds.add(landed.speciesId);
    this.pendingCatch = landed;
    this.mode = 'catch_card';
    this.hud.showCatchPlaquette(landed);
    this.syncUi();
  }

  resolvePendingCatch(keep) {
    if (!this.pendingCatch) return;
    const c = this.pendingCatch;
    const earned = keep ? c.valueGold : Math.max(15, Math.round(c.valueGold * 0.22));
    this.gold += earned;
    this.catchLog.push({
      ...c,
      disposition: keep ? 'Kept' : 'Released',
      earnedGold: earned,
    });
    this.pendingCatch = null;
    this.hud.hideCatchPlaquette();
    this.mode = 'fishing';
    this.engine.resetFishingPhase();
    this.engine.populateAmbientFish(false);
    this.sound.playCoin();
    this.engine.setToast(
      keep ? `Added ${c.speciesName} (${c.weightLb} lb) to Creel (+${earned}g)` : `Released ${c.speciesName} (+${earned}g conservation bonus)`,
      2.6,
    );
    this.syncUi();
  }

  resetExpedition() {
    this.closeOpenModals();
    this.hud.hideCatchPlaquette();
    this.pendingCatch = null;
    this.gold = 0;
    this.catchLog = [];
    this.discoveredIds.clear();
    this.recordsBySpecies.clear();
    this.inventory = createInitialInventory();
    this.rng = createSeededRandom(this.seed);
    this.engine = new FishingEngine(this.rng);
    this.engine.syncTackle(this.inventory);
    this.engine.populateAmbientFish(true);
    this.mode = 'fishing';
    this.syncUi();
  }

  stepOnce(dt = FIXED_DT) {
    if (this.mode === 'fishing') {
      this.engine.step(dt, this.input, this.sound, {
        onLanded: (landed) => this.onFishLanded(landed),
      });
    } else {
      this.engine.state.elapsed += dt * 0.35;
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    drawSkyAndBoat(ctx, this.engine.state);
    drawWaterScene(ctx, this.engine.state);
    this.syncUi();
  }

  syncUi() {
    this.hud.updateTopHud({
      engineState: this.engine.state,
      gold: this.gold,
      totalCatches: this.catchLog.length,
      inventory: this.inventory,
      audioOn: this.sound.enabled,
    });
    this.hud.updateSkyHintAndFightGauge({
      mode: this.mode,
      engineState: this.engine.state,
    });
  }

  getStateSnapshot() {
    const st = this.engine.state;
    const spot = getSpotById(st.spotId);
    const time = getTimeById(st.timeId);
    return {
      mode: this.mode,
      day: st.day,
      spotId: spot.id,
      spotName: spot.name,
      timeId: time.id,
      timeName: time.name,
      phase: st.phase,
      fightPhase: st.fightPhase,
      tension: Number(st.tension.toFixed(3)),
      fishStamina: Number(st.fishStamina.toFixed(1)),
      fishMaxStamina: st.fishMaxStamina,
      hookedSpecies: st.hookedFish ? st.hookedFish.species.name : null,
      lureDepthM: Number(st.lurePos.depthM.toFixed(2)),
      lureX: Math.round(st.lurePos.x),
      gold: this.gold,
      totalCatches: this.catchLog.length,
      discoveredCount: this.discoveredIds.size,
      equipped: { ...this.inventory.equipped },
      owned: [...this.inventory.owned],
      pendingCatch: this.pendingCatch ? {
        speciesName: this.pendingCatch.speciesName,
        weightLb: this.pendingCatch.weightLb,
        lengthIn: this.pendingCatch.lengthIn,
        valueGold: this.pendingCatch.valueGold,
        isNewRecord: this.pendingCatch.isNewRecord,
      } : null,
    };
  }

  start() {
    const tick = (now) => {
      requestAnimationFrame(tick);
      if (this.manualStepperMode) return;
      const frameDt = Math.min((now - this.lastFrameAt) / 1000, MAX_FRAME_DT);
      this.lastFrameAt = now;
      this.accumulator += frameDt;
      while (this.accumulator >= FIXED_DT) {
        this.stepOnce(FIXED_DT);
        this.accumulator -= FIXED_DT;
      }
      this.render();
    };
    requestAnimationFrame(tick);
  }
}

const app = new LanternCoveApp();
window.__lanternCove = app;
app.start();
