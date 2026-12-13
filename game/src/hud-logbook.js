// Sky HUD ribbon, boatside fight tension/stamina gauge, Catch Scale Plaquette, and Dual-Page Logbook & Shop controller.

import { paintSpeciesThumbnail } from './fish-painter.js';
import { SPECIES, getSpeciesById } from './fish-species.js';
import { LINES, LURES, RODS, getEquippedGear } from './gear-shop.js';
import { BOAT_X } from './fishing-physics.js';
import { SPOTS, getTimeById } from './world-spots.js';

export class HudLogbookController {
  constructor(handlers) {
    this.handlers = handlers;
    this.logFilter = 'today'; // today | all

    this.spotPillsEl = document.getElementById('spotPills');
    this.timeBtnEl = document.getElementById('timeBtn');
    this.dayBadgeEl = document.getElementById('dayBadge');
    this.catchBadgeEl = document.getElementById('catchBadge');
    this.goldBadgeEl = document.getElementById('goldBadge');
    this.gearSummaryEl = document.getElementById('gearSummary');
    this.logbookBtnEl = document.getElementById('logbookBtn');
    this.shopBtnEl = document.getElementById('shopBtn');
    this.audioBtnEl = document.getElementById('audioBtn');
    this.skyStatusStripEl = document.getElementById('skyStatusStrip');
    this.skyHintTextEl = document.getElementById('skyHintText');

    this.fightPanelEl = document.getElementById('fightPanel');
    this.fightSpeciesNameEl = document.getElementById('fightSpeciesName');
    this.fightDistReadoutEl = document.getElementById('fightDistReadout');
    this.fightStateBannerEl = document.getElementById('fightStateBanner');
    this.tensionFillEl = document.getElementById('tensionFill');
    this.tensionPctEl = document.getElementById('tensionPct');
    this.staminaFillEl = document.getElementById('staminaFill');
    this.staminaPctEl = document.getElementById('staminaPct');

    this.catchModalEl = document.getElementById('catchModal');
    this.catchRarityBadgeEl = document.getElementById('catchRarityBadge');
    this.catchRecordBadgeEl = document.getElementById('catchRecordBadge');
    this.catchTitleEl = document.getElementById('catchTitle');
    this.catchLatinEl = document.getElementById('catchLatin');
    this.catchWeightBigEl = document.getElementById('catchWeightBig');
    this.dialNeedleEl = document.getElementById('dialNeedle');
    this.catchLengthTagEl = document.getElementById('catchLengthTag');
    this.catchValueTagEl = document.getElementById('catchValueTag');
    this.catchFishCanvasEl = document.getElementById('catchFishCanvas');
    this.catchMetaLineEl = document.getElementById('catchMetaLine');
    this.catchDescLineEl = document.getElementById('catchDescLine');
    this.keepCatchBtnEl = document.getElementById('keepCatchBtn');
    this.releaseCatchBtnEl = document.getElementById('releaseCatchBtn');

    this.folioModalEl = document.getElementById('folioModal');
    this.filterTodayBtnEl = document.getElementById('filterTodayBtn');
    this.filterAllBtnEl = document.getElementById('filterAllBtn');
    this.dayWorthLabelEl = document.getElementById('dayWorthLabel');
    this.dayWorthTextEl = document.getElementById('dayWorthText');
    this.totalWorthTextEl = document.getElementById('totalWorthText');
    this.atlasCountTextEl = document.getElementById('atlasCountText');
    this.catchLogListEl = document.getElementById('catchLogList');
    this.speciesAtlasStripEl = document.getElementById('speciesAtlasStrip');
    this.shopPurseTextEl = document.getElementById('shopPurseText');
    this.shopSectionsEl = document.getElementById('shopSections');
    this.nextDayBtnEl = document.getElementById('nextDayBtn');
    this.closeFolioBtnEl = document.getElementById('closeFolioBtn');

    this.buildSpotButtons();
    this.bindEvents();
  }

  buildSpotButtons() {
    const shortLabels = ['Shallows', 'Pier', 'Kelp', 'Trench'];
    this.spotButtons = SPOTS.map((spot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spot-btn';
      btn.textContent = `${spot.index} ${shortLabels[idx]}`;
      btn.title = `${spot.name} (0–${spot.maxDepthM}m) [${spot.index}]`;
      btn.addEventListener('click', () => this.handlers.onSpotSelect(idx));
      this.spotPillsEl.appendChild(btn);
      return btn;
    });
  }

  bindEvents() {
    this.timeBtnEl.addEventListener('click', () => this.handlers.onAdvanceTime());
    this.logbookBtnEl.addEventListener('click', () => this.handlers.onOpenFolio('logbook'));
    this.shopBtnEl.addEventListener('click', () => this.handlers.onOpenFolio('shop'));
    this.audioBtnEl.addEventListener('click', () => this.handlers.onToggleAudio());

    this.keepCatchBtnEl.addEventListener('click', () => this.handlers.onResolveCatch(true));
    this.releaseCatchBtnEl.addEventListener('click', () => this.handlers.onResolveCatch(false));

    this.filterTodayBtnEl.addEventListener('click', () => {
      this.logFilter = 'today';
      this.handlers.onRefreshFolio();
    });
    this.filterAllBtnEl.addEventListener('click', () => {
      this.logFilter = 'all';
      this.handlers.onRefreshFolio();
    });

    this.nextDayBtnEl.addEventListener('click', () => this.handlers.onNextDay());
    this.closeFolioBtnEl.addEventListener('click', () => this.handlers.onCloseFolio());
  }

  updateTopHud(appState) {
    const { engineState, gold, totalCatches, inventory, audioOn } = appState;
    const timeObj = getTimeById(engineState.timeId);

    this.spotButtons.forEach((btn, idx) => {
      btn.classList.toggle('active', SPOTS[idx].id === engineState.spotId);
    });

    this.timeBtnEl.textContent = `${timeObj.badge} [T]`;
    this.dayBadgeEl.textContent = `DAY ${engineState.day}`;
    this.catchBadgeEl.textContent = `${totalCatches} ${totalCatches === 1 ? 'CATCH' : 'CATCHES'}`;
    this.goldBadgeEl.textContent = `${gold}g`;

    const eq = getEquippedGear(inventory);
    const shortRod = eq.rod.name.split(' ')[0];
    const shortLine = eq.line.name.split(' ')[0];
    const lureShortMap = { hopper: 'Hopper', minnow: 'Minnow', jig: 'Jig', glow_squid: 'Glow' };
    this.gearSummaryEl.textContent = `${shortRod} · ${shortLine} · ${lureShortMap[eq.lure.id] ?? 'Lure'}`;
    this.audioBtnEl.textContent = `Sound: ${audioOn ? 'On' : 'Off'}`;
  }

  updateSkyHintAndFightGauge(appState) {
    const { mode, engineState } = appState;
    const isFighting = mode === 'fishing' && engineState.phase === 'FIGHTING' && engineState.hookedFish;

    if (mode !== 'fishing') {
      this.skyStatusStripEl.classList.add('hidden');
      this.fightPanelEl.classList.add('hidden');
      return;
    }

    if (isFighting) {
      this.skyStatusStripEl.classList.add('hidden');
      this.fightPanelEl.classList.remove('hidden');

      const hf = engineState.hookedFish;
      const distM = Math.max(1.0, ((hf.x - BOAT_X) / 42)).toFixed(1);
      const tensionPct = Math.round(engineState.tension * 100);
      const stamPct = Math.max(0, Math.round((engineState.fishStamina / engineState.fishMaxStamina) * 100));
      const surging = engineState.fightPhase === 'SURGING';

      this.fightSpeciesNameEl.textContent = hf.species.name;
      this.fightDistReadoutEl.textContent = `${distM} m`;
      this.fightStateBannerEl.textContent = surging
        ? 'SURGING — EASE OFF! [A/D LEAN]'
        : 'TIRED / RESTING — REEL IN! [HOLD SPACE]';
      this.fightStateBannerEl.className = `fight-cue ${surging ? 'cue-surge' : 'cue-rest'}`;

      this.tensionFillEl.style.width = `${tensionPct}%`;
      this.tensionPctEl.textContent = `${tensionPct}%`;
      this.staminaFillEl.style.width = `${stamPct}%`;
      this.staminaPctEl.textContent = `${stamPct}%`;
      return;
    }

    this.fightPanelEl.classList.add('hidden');

    if (engineState.phase === 'BITING' || engineState.phase === 'CHARGING') {
      this.skyStatusStripEl.classList.add('hidden');
      return;
    }

    this.skyStatusStripEl.classList.remove('hidden');
    if (engineState.toastMessage) {
      this.skyHintTextEl.textContent = engineState.toastMessage;
    } else if (engineState.phase === 'DRIFTING') {
      this.skyHintTextEl.textContent = `Lure sinking (${engineState.lurePos.depthM.toFixed(1)}m) — Hold [Space] to jig/retrieve · Watch for surface bite`;
    } else if (engineState.phase === 'CASTING') {
      this.skyHintTextEl.textContent = 'Casting line over the cove…';
    } else {
      this.skyHintTextEl.textContent = 'Hold [Space] or Click water to Cast · [A/D] Lean Rod · [1–4] Spot · [T] Time · [L/S] Ledger';
    }
  }

  showCatchPlaquette(catchRecord) {
    this.catchModalEl.classList.remove('hidden');
    this.catchRarityBadgeEl.textContent = catchRecord.species.rarity.toUpperCase();
    this.catchRecordBadgeEl.classList.toggle('hidden', !catchRecord.isNewRecord);
    this.catchTitleEl.textContent = catchRecord.speciesName;
    this.catchLatinEl.textContent = catchRecord.species.latin;
    this.catchWeightBigEl.textContent = catchRecord.weightLb.toFixed(1);
    if (this.dialNeedleEl) {
      const deg = -140 + Math.min(1, catchRecord.weightLb / 45) * 260;
      this.dialNeedleEl.style.transform = `translate(-50%, 0) rotate(${Math.round(deg)}deg)`;
    }
    this.catchLengthTagEl.textContent = `${catchRecord.lengthIn.toFixed(1)} in`;
    this.catchValueTagEl.textContent = `+${catchRecord.valueGold}g`;
    this.catchMetaLineEl.textContent = `${catchRecord.spotName} · ${catchRecord.timeName} (${catchRecord.timeClock}) · Lure: ${catchRecord.lureName}`;
    this.catchDescLineEl.textContent = catchRecord.species.description;

    const releaseBonus = Math.max(15, Math.round(catchRecord.valueGold * 0.22));
    this.keepCatchBtnEl.textContent = `Keep in Creel (+${catchRecord.valueGold}g)`;
    this.releaseCatchBtnEl.textContent = `Release (+${releaseBonus}g)`;

    paintSpeciesThumbnail(this.catchFishCanvasEl, catchRecord.species, { backdrop: false, swimPhase: 0.7 });
  }

  hideCatchPlaquette() {
    this.catchModalEl.classList.add('hidden');
  }

  renderFolio(appState) {
    const { engineState, gold, catchLog, discoveredIds, inventory } = appState;
    this.folioModalEl.classList.remove('hidden');
    this.shopPurseTextEl.textContent = `${gold}g`;

    this.filterTodayBtnEl.classList.toggle('active', this.logFilter === 'today');
    this.filterAllBtnEl.classList.toggle('active', this.logFilter === 'all');

    const dayEntries = catchLog.filter((c) => c.day === engineState.day);
    const shownEntries = this.logFilter === 'today' ? dayEntries : catchLog;
    const dayWeight = dayEntries.reduce((acc, c) => acc + c.weightLb, 0);
    const dayGold = dayEntries.reduce((acc, c) => acc + c.earnedGold, 0);
    const totalWeight = catchLog.reduce((acc, c) => acc + c.weightLb, 0);
    const totalGold = catchLog.reduce((acc, c) => acc + c.earnedGold, 0);

    this.dayWorthLabelEl.textContent = `DAY ${engineState.day} WORTH`;
    this.dayWorthTextEl.textContent = `${dayEntries.length} ${dayEntries.length === 1 ? 'catch' : 'catches'} · ${dayWeight.toFixed(1)} lb · +${dayGold}g`;
    this.totalWorthTextEl.textContent = `${catchLog.length} catches · +${totalGold}g`;
    this.atlasCountTextEl.textContent = `${discoveredIds.size} / ${SPECIES.length}`;

    this.catchLogListEl.innerHTML = '';
    if (shownEntries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-ledger';
      empty.textContent = 'No catches logged yet today. Cast into the cove to begin today’s tally!';
      this.catchLogListEl.appendChild(empty);
    } else {
      for (let i = shownEntries.length - 1; i >= 0; i -= 1) {
        const entry = shownEntries[i];
        const sp = getSpeciesById(entry.speciesId);
        const row = document.createElement('div');
        row.className = 'log-row';

        const thumb = document.createElement('canvas');
        thumb.className = 'log-thumb';
        thumb.width = 96;
        thumb.height = 44;
        paintSpeciesThumbnail(thumb, sp, { swimPhase: 0.45 });

        const info = document.createElement('div');
        info.className = 'log-info';
        const nameEl = document.createElement('div');
        nameEl.className = 'log-name';
        nameEl.textContent = `${entry.speciesName}${entry.isNewRecord ? ' ★' : ''}`;
        const metaEl = document.createElement('div');
        metaEl.className = 'log-meta';
        metaEl.textContent = `Day ${entry.day} · ${entry.spotName} · ${entry.timeName} (${entry.disposition})`;
        info.append(nameEl, metaEl);

        const metrics = document.createElement('div');
        metrics.className = 'log-metrics';
        metrics.innerHTML = `<div>${entry.weightLb.toFixed(1)} lb · ${entry.lengthIn.toFixed(1)} in</div><div class="log-gold">+${entry.earnedGold}g</div>`;

        row.append(thumb, info, metrics);
        this.catchLogListEl.appendChild(row);
      }
    }

    // Species Atlas mini grid
    this.speciesAtlasStripEl.innerHTML = '';
    for (const sp of SPECIES) {
      const known = discoveredIds.has(sp.id);
      const cell = document.createElement('div');
      cell.className = `atlas-cell ${known ? '' : 'undiscovered'}`;
      const c = document.createElement('canvas');
      c.width = 76;
      c.height = 30;
      paintSpeciesThumbnail(c, sp, { silhouetteOnly: !known });
      const label = document.createElement('span');
      label.className = 'atlas-cell-name';
      label.textContent = known ? sp.name.split(' ').slice(-1)[0] : '???';
      cell.title = known ? `${sp.name} (${sp.rarity})` : 'Undiscovered Species';
      cell.append(c, label);
      this.speciesAtlasStripEl.appendChild(cell);
    }

    // Right Page: Harbor Outfitter Shop (Rods, Lines, Lures all cleanly visible)
    this.shopSectionsEl.innerHTML = '';
    const groups = [
      { title: 'Rods (Cast Reach & Drag Control)', items: RODS, statKeys: ['cast', 'strength', 'control'], twoCol: false },
      { title: 'Lines (Breaking Tension Margin)', items: LINES, statKeys: ['strength', 'stealth'], twoCol: false },
      { title: 'Lures (Sink Depth & Attraction)', items: LURES, statKeys: ['depth', 'attract'], twoCol: true },
    ];

    for (const grp of groups) {
      const sec = document.createElement('div');
      const h = document.createElement('h3');
      h.className = 'shop-group-title';
      h.textContent = grp.title;
      sec.appendChild(h);

      const grid = document.createElement('div');
      grid.className = `shop-grid ${grp.twoCol ? 'two-col' : ''}`;

      for (const item of grp.items) {
        const owned = inventory.owned.has(item.id);
        const equipped = inventory.equipped[item.category] === item.id;
        const canAfford = gold >= item.price;

        const card = document.createElement('div');
        card.className = `gear-card ${equipped ? 'equipped' : ''}`;

        const details = document.createElement('div');
        details.className = 'gear-details';
        const gName = document.createElement('div');
        gName.className = 'gear-name';
        gName.textContent = item.name;
        const gDesc = document.createElement('div');
        gDesc.className = 'gear-desc';
        gDesc.textContent = item.desc;

        const bars = document.createElement('div');
        bars.className = 'gear-bars';
        for (const sk of grp.statKeys) {
          const val = item.stats[sk] ?? 1;
          const pipRow = document.createElement('div');
          pipRow.className = 'stat-pip-row';
          const lbl = document.createElement('span');
          lbl.textContent = sk.toUpperCase();
          const dots = document.createElement('div');
          dots.className = 'pip-dots';
          for (let p = 1; p <= 5; p += 1) {
            const pip = document.createElement('span');
            pip.className = `pip ${p <= val ? 'on' : ''}`;
            dots.appendChild(pip);
          }
          pipRow.append(lbl, dots);
          bars.appendChild(pipRow);
        }

        details.append(gName, gDesc, bars);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'gear-action-btn';
        if (equipped) {
          btn.textContent = 'EQUIPPED';
          btn.classList.add('is-equipped');
        } else if (owned) {
          btn.textContent = 'EQUIP';
          btn.classList.add('is-equip');
        } else {
          btn.textContent = `BUY ${item.price}g`;
          if (!canAfford) btn.classList.add('is-locked');
        }
        btn.addEventListener('click', () => this.handlers.onBuyOrEquipGear(item.id));

        card.append(details, btn);
        grid.appendChild(card);
      }

      sec.appendChild(grid);
      this.shopSectionsEl.appendChild(sec);
    }
  }

  hideFolio() {
    this.folioModalEl.classList.add('hidden');
  }
}
