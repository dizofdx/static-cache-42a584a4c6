(function () {
  const G = (window.OurGame = window.OurGame || {});

  const STORAGE_KEY = 'our_year_2026_viewed_v1';
  const STICKER_KEY = 'our_year_2026_stickers_v1';
  const INTERACT_RADIUS = 96;
  const WALK_SPEED = 225;

  class GameApp {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.renderer = new G.WorldRenderer(this.canvas);
      this.audio = new G.AudioManager();

      this.isTitle = true;
      this.chapterIdx = 0;
      this.leadChar = 'alena';
      this.outfitMode = 'hoodie';
      this.viewedSet = this._loadSet(STORAGE_KEY);
      this.stickersSet = this._loadSet(STICKER_KEY);

      this.player = { x: 425, y: 505, dir: 'down', moving: false, animTime: 0, jumpY: 0 };
      this.partner = { x: 478, y: 505, dir: 'down', moving: false, animTime: 0, jumpY: 0 };
      this.hugTimer = 0;
      this.dustTimer = 0;

      this.melissa = null;
      this.ambientNpcs = [];
      this.girlGreetCooldown = 0;

      this.moveTarget = null;
      this.keys = new Set();
      this.joyVec = { x: 0, y: 0 };
      this.nearbyTarget = null;
      this.time = 0;
      this.lastTs = 0;

      this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth <= 820;

      this.minigames = new G.MiniGameController(
        this.audio,
        (stickerId) => this._earnSticker(stickerId),
        () => this._refreshHUD()
      );

      this.ui = new G.UIController({
        onStartGame: () => this.startGame(),
        onToggleMute: () => {
          this.audio.playSfx('click');
          this.audio.toggleMute();
        },
        onClickSfx: () => this.audio.playSfx('click'),
        onHug: () => this.triggerHug(),
        onToggleOutfit: () => this.toggleOutfit(),
        onSwapHero: () => this.swapHero(),
        onOpenCalendar: () => this.openChapterCalendar(),
        onSelectChapter: (idx) => {
          this.audio.playSfx('click');
          this.loadChapter(idx, true);
        },
        onAdvanceChapter: () => this.advanceChapter(),
        onInteractNearby: () => {
          if (this.nearbyTarget) this._activateTarget(this.nearbyTarget);
        },
        onOpenMemoryNode: (node, chapter) => this._openMemory(node, chapter),
        onCloseMinigame: () => this.minigames.close(),
        onResetProgress: () => this.resetProgress(),
        onPrevTrack: () => this.audio.prevTrack(),
        onPlayPauseTrack: () => this.audio.toggleMusicPlayPause(),
        onNextTrack: () => this.audio.nextTrack(),
        onSelectTrack: (id) => {
          this.audio.unlockAndStart();
          this.audio.switchTrackSmooth(id);
        },
        onToggleVoice: (vid) => this.audio.toggleVoice(vid),
        onSeekVoice: (vid, ratio) => this.audio.seekVoice(vid, ratio),
        onStopVoice: () => this.audio.stopVoice(),
        onHeartChime: () => this.audio.playSfx('chime')
      });

      this.audio.onMusicChange((track, playing, muted) => {
        this.ui.updateAudioUI(track, playing, muted);
      });
      this.audio.onVoiceChange((state) => {
        this.ui.updateVoicePlaybackUI(state);
      });

      this._bindInputs();
      this._bindJoystick();
      this.loadChapter(0, false);

      this.renderer.resize();
      window.addEventListener('resize', () => {
        this.renderer.resize();
        if (!this.ui.heartFinale.classList.contains('hidden')) {
          this.ui.openHeartFinale();
        }
      });

      this.ui.updateAudioUI(this.audio.getCurrentTrack(), false, this.audio.muted);
      this._preloadAllAssets();
      requestAnimationFrame((ts) => this._loop(ts));
    }

    _loadSet(key) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return new Set(parsed);
        }
      } catch (_) {}
      return new Set();
    }

    _saveSet(key, setObj) {
      try {
        localStorage.setItem(key, JSON.stringify([...setObj]));
      } catch (_) {}
    }

    resetProgress() {
      this.viewedSet.clear();
      this.stickersSet.clear();
      this._saveSet(STORAGE_KEY, this.viewedSet);
      this._saveSet(STICKER_KEY, this.stickersSet);
      this.audio.playSfx('click');
      this._refreshHUD();
    }

    get currentChapter() {
      return G.CHAPTERS[this.chapterIdx];
    }

    startGame() {
      this.isTitle = false;
      this.audio.unlockAndStart();
      this.audio.playSfx('open');
      this.ui.showGameHUD(this.isTouchDevice);
      this._refreshHUD();
      this.renderer.addFloatingBubble(this.player.x, this.player.y - 78, 'А где весь чат?! 📱');
    }

    _preloadAllAssets() {
      const sprites = [
        './assets/sprites/alena_sheet.png',
        './assets/sprites/artyom_sheet.png',
        './assets/sprites/alena_summer_sheet.png',
        './assets/sprites/boy_summer_sheet.png',
        './assets/sprites/melissa_sheet.png',
        './assets/sprites/portrait_alena.png',
        './assets/sprites/portrait_boy.png',
        './assets/sprites/portrait_melissa.png'
      ];
      const photos = G.getAllPhotos().map((p) => p.src);
      const urls = [...new Set([...sprites, ...photos])];
      const total = urls.length;
      let loaded = 0;
      let nextIdx = 0;
      let completed = false;
      this._preloadedImages = [];

      const finish = () => {
        if (completed) return;
        completed = true;
        this.ui.updatePreloader(total, total);
        setTimeout(() => this.ui.hidePreloader(), 200);
      };

      this.ui.updatePreloader(0, total);

      const safetyTimer = setTimeout(finish, 12000);
      const workers = Math.min(4, total);

      const step = () => {
        if (nextIdx >= total) {
          if (loaded >= total) {
            clearTimeout(safetyTimer);
            finish();
          }
          return;
        }
        const url = urls[nextIdx++];
        const img = new Image();
        const onDone = () => {
          loaded += 1;
          this.ui.updatePreloader(loaded, total);
          if (loaded >= total) {
            clearTimeout(safetyTimer);
            finish();
          } else {
            step();
          }
        };
        img.onload = onDone;
        img.onerror = onDone;
        img.src = url;
        this._preloadedImages.push(img);
      };

      for (let i = 0; i < workers; i += 1) {
        step();
      }
    }

    loadChapter(index, switchMusic = true) {
      const clamped = Math.max(0, Math.min(G.CHAPTERS.length - 1, index));
      this.chapterIdx = clamped;
      const ch = this.currentChapter;

      this.outfitMode = ch.defaultOutfit || 'hoodie';
      this.player.x = ch.spawn.x;
      this.player.y = ch.spawn.y;
      this.player.dir = 'down';
      this.player.moving = false;
      this.player.jumpY = 0;

      this.partner.x = ch.spawn.x + 48;
      this.partner.y = ch.spawn.y;
      this.partner.dir = 'down';
      this.partner.moving = false;
      this.partner.jumpY = 0;

      this.hugTimer = 0;
      this.girlGreetCooldown = 0;

      // Living Melissa setup for June & September
      if (ch.melissaRoom) {
        this.melissa = {
          x: ch.melissaRoom.x,
          y: ch.melissaRoom.y,
          mode: 'sit',
          dir: 'right',
          animTime: 0,
          timer: 3.5,
          targetX: ch.melissaRoom.x,
          targetY: ch.melissaRoom.y,
          bounds: ch.melissaRoom
        };
      } else {
        this.melissa = null;
      }

      // Ambient villagers state copies
      this.ambientNpcs = (ch.ambientNpcs || []).map((n, idx) => ({
        ...n,
        originX: n.x,
        phase: idx * 1.4,
        walkDir: n.dir === 'left' ? -1 : 1
      }));

      this.moveTarget = null;
      this.nearbyTarget = null;
      this.renderer.setChapterTheme(ch);
      this.renderer.camX = Math.max(0, Math.min(ch.worldW - this.renderer.viewW, this.player.x - this.renderer.viewW / 2));
      this.renderer.camY = Math.max(0, Math.min(ch.worldH - this.renderer.viewH, this.player.y - this.renderer.viewH / 2));

      this.audio.setChapterPlaylist(ch.playlist, switchMusic);
      this._refreshHUD();
    }

    advanceChapter() {
      this.audio.unlockAndStart();
      if (this.chapterIdx < G.CHAPTERS.length - 1) {
        this.audio.playSfx('open');
        this.loadChapter(this.chapterIdx + 1, true);
      } else {
        this.openFinale();
      }
    }

    openFinale() {
      this.audio.unlockAndStart();
      this.audio.playSfx('chest');
      if (this.audio.unlocked && !this.audio.muted) {
        this.audio.switchTrackSmooth('t02');
      }
      this.ui.openHeartFinale();
    }

    toggleOutfit() {
      this.outfitMode = this.outfitMode === 'summer' ? 'hoodie' : 'summer';
      this.audio.playSfx('click');
      const label = this.outfitMode === 'summer' ? 'Летний образ 👕' : 'Уютные худи 🧥';
      this.renderer.addFloatingBubble(this.player.x, this.player.y - 84, label);
      this._refreshHUD();
    }

    triggerHug() {
      if (this.isTitle || this.ui.hasOpenModal()) return;
      this.audio.unlockAndStart();
      this.audio.playSfx('hug');
      this.hugTimer = 0.65;

      // Turn heroes toward each other
      if (this.player.x <= this.partner.x) {
        this.player.dir = 'right';
        this.partner.dir = 'left';
      } else {
        this.player.dir = 'left';
        this.partner.dir = 'right';
      }

      const midX = (this.player.x + this.partner.x) / 2;
      const midY = (this.player.y + this.partner.y) / 2;
      this.renderer.spawnHugHearts(midX, midY);
      const line = G.HUG_LINES[Math.floor(Math.random() * G.HUG_LINES.length)];
      this.renderer.addFloatingBubble(midX, midY - 92, line);
    }

    swapHero() {
      this.leadChar = this.leadChar === 'alena' ? 'artyom' : 'alena';
      const oldPx = this.player.x;
      const oldPy = this.player.y;
      this.player.x = this.partner.x;
      this.player.y = this.partner.y;
      this.partner.x = oldPx;
      this.partner.y = oldPy;
      this.audio.playSfx('heart');
      this._refreshHUD();
    }

    openChapterCalendar() {
      this.audio.playSfx('chest');
      this.ui.openCalendar(this.currentChapter, this.viewedSet, this.outfitMode);
    }

    _earnSticker(stickerId) {
      const wasNew = !this.stickersSet.has(stickerId);
      this.stickersSet.add(stickerId);
      this._saveSet(STICKER_KEY, this.stickersSet);
      const ch = this.currentChapter;
      const mgNode = ch.nodes.find((n) => n.minigameId === stickerId);
      if (mgNode) {
        this.viewedSet.add(mgNode.id);
        this._saveSet(STORAGE_KEY, this.viewedSet);
      }
      this._refreshHUD();
      const st = G.STICKERS.find((s) => s.id === stickerId);
      if (st) {
        this.renderer.addFloatingBubble(this.player.x, this.player.y - 84, `Стикер: ${st.title}`);
      }
      if (wasNew && this.stickersSet.size >= G.STICKERS.length) {
        this.ui.celebrateSSRank();
      }
    }

    _openMemory(node, chapter) {
      if (node.kind === 'finale') {
        this.openFinale();
        return;
      }
      if (node.kind === 'minigame') {
        this.audio.playSfx('open');
        this.minigames.open(node.minigameId);
        return;
      }
      this.viewedSet.add(node.id);
      this._saveSet(STORAGE_KEY, this.viewedSet);

      if (node.kind === 'cat') {
        this.audio.playSfx('meow');
        if (this.melissa) {
          this.melissa.mode = 'sit';
          this.melissa.timer = 4;
          this.renderer.spawnHugHearts(this.melissa.x, this.melissa.y);
          this.renderer.addFloatingBubble(this.melissa.x, this.melissa.y - 54, 'Мурр… 🐾');
        }
      } else {
        this.audio.playSfx('open');
      }
      this.ui.openMemory(node, chapter || this.currentChapter);
      this._refreshHUD();
    }

    _activateTarget(target) {
      if (!target) return;
      this.audio.unlockAndStart();
      if (target.kind === 'chest') {
        this.openChapterCalendar();
      } else if (target.kind === 'npc') {
        this.audio.playSfx(target.npc.giftFlower ? 'heart' : 'click');
        if (target.npc.giftFlower) {
          this.renderer.spawnHugHearts(target.npc.x, target.npc.y);
        }
        this.renderer.addFloatingBubble(target.npc.x, target.npc.y - 68, target.npc.say);
      } else {
        this._openMemory(target.node, this.currentChapter);
      }
    }

    _refreshHUD() {
      this.ui.updateHUD(
        G.CHAPTERS,
        this.currentChapter,
        this.viewedSet,
        this.stickersSet,
        this.leadChar,
        this.outfitMode
      );
      this.ui.updateNearbyPrompt(this.nearbyTarget);
    }

    _bindInputs() {
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (this.ui.closeTopModal()) e.preventDefault();
          return;
        }
        if (!this.ui.memoryModal.classList.contains('hidden')) {
          if (e.key === 'ArrowLeft') this.ui.stepPhoto(-1);
          if (e.key === 'ArrowRight') this.ui.stepPhoto(1);
          return;
        }
        if (this.isTitle) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (this.ui.hasOpenModal()) return;

        const code = e.code;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
          this.keys.add(code);
          this.moveTarget = null;
          e.preventDefault();
        } else if (code === 'KeyE' || code === 'Space' || code === 'Enter') {
          if (this.nearbyTarget) {
            e.preventDefault();
            this._activateTarget(this.nearbyTarget);
          }
        } else if (code === 'KeyH') {
          e.preventDefault();
          this.triggerHug();
        } else if (code === 'KeyO') {
          e.preventDefault();
          this.toggleOutfit();
        } else if (code === 'Tab') {
          e.preventDefault();
          this.swapHero();
        } else if (code === 'KeyC') {
          this.openChapterCalendar();
        } else if (code === 'KeyM') {
          this.audio.toggleMute();
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys.delete(e.code);
      });

      window.addEventListener('blur', () => {
        this.keys.clear();
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.isTitle || this.ui.hasOpenModal()) return;
        this.audio.unlockAndStart();

        if (e.pointerType === 'touch' && !this.isTouchDevice) {
          this.isTouchDevice = true;
          this.ui.touchControls.classList.remove('hidden');
        }

        const rect = this.canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const w = this.renderer.screenToWorld(sx, sy);

        // 1. Click directly on Alena or Artyom
        if (Math.hypot(w.x - this.player.x, w.y - (this.player.y - 38)) < 36) {
          this._popCharacterJoke(this.leadChar, this.player);
          return;
        }
        const partnerChar = this.leadChar === 'alena' ? 'artyom' : 'alena';
        if (Math.hypot(w.x - this.partner.x, w.y - (this.partner.y - 38)) < 36) {
          this._popCharacterJoke(partnerChar, this.partner);
          return;
        }

        // 2. Click on Living Melissa
        const ch = this.currentChapter;
        if (this.melissa && Math.hypot(w.x - this.melissa.x, w.y - (this.melissa.y - 20)) < 46) {
          const catNode = ch.nodes.find((n) => n.kind === 'cat');
          if (catNode) {
            const d = Math.hypot(this.player.x - this.melissa.x, this.player.y - this.melissa.y);
            const t = { id: catNode.id, kind: 'cat', label: catNode.label, x: this.melissa.x, y: this.melissa.y, node: catNode };
            if (d <= INTERACT_RADIUS + 18) this._activateTarget(t);
            else this.moveTarget = { x: this.melissa.x, y: this.melissa.y + 18, onArriveTarget: t };
            return;
          }
        }

        // 3. Click on Meme NPCs
        for (const npc of (ch.memeNpcs || [])) {
          if (Math.hypot(w.x - npc.x, w.y - (npc.y - 22)) < 42) {
            const npcTarget = { id: npc.id, kind: 'npc', label: npc.label, x: npc.x, y: npc.y, npc };
            const d = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
            if (d <= INTERACT_RADIUS + 16) this._activateTarget(npcTarget);
            else this.moveTarget = { x: npc.x, y: npc.y + 22, onArriveTarget: npcTarget };
            return;
          }
        }

        // 4. Click on Chest or Memory/Minigame Node
        let clickedTarget = null;
        if (Math.hypot(w.x - ch.chestPos.x, w.y - (ch.chestPos.y - 16)) < 54) {
          clickedTarget = { id: `chest_${ch.id}`, kind: 'chest', label: ch.monthTitle, x: ch.chestPos.x, y: ch.chestPos.y };
        } else {
          for (const node of ch.nodes) {
            if (Math.hypot(w.x - node.x, w.y - (node.y - 20)) < 50) {
              clickedTarget = { id: node.id, kind: node.kind, label: node.label, x: node.x, y: node.y, node };
              break;
            }
          }
        }

        if (clickedTarget) {
          const dist = Math.hypot(this.player.x - clickedTarget.x, this.player.y - clickedTarget.y);
          if (dist <= INTERACT_RADIUS + 12) {
            this._activateTarget(clickedTarget);
          } else {
            this.moveTarget = { x: clickedTarget.x, y: clickedTarget.y + 18, onArriveTarget: clickedTarget };
            this.renderer.addClickMarker(clickedTarget.x, clickedTarget.y);
          }
          return;
        }

        // 5. Walk to clicked spot
        const clampedX = Math.max(40, Math.min(ch.worldW - 40, w.x));
        const clampedY = Math.max(70, Math.min(ch.worldH - 40, w.y));
        this.moveTarget = { x: clampedX, y: clampedY, onArriveTarget: null };
        this.renderer.addClickMarker(clampedX, clampedY);
      });
    }

    _popCharacterJoke(charKey, entity) {
      const pool = charKey === 'alena'
        ? G.ALENA_LINES.concat(G.MEME_BUBBLES)
        : G.ARTYOM_LINES.concat(G.MEME_BUBBLES);
      const line = pool[Math.floor(Math.random() * pool.length)];
      this.audio.playSfx('heart');
      this.renderer.addFloatingBubble(entity.x, entity.y - 82, line);
    }

    _bindJoystick() {
      const zone = document.getElementById('joystickZone');
      const knob = document.getElementById('joystickKnob');
      if (!zone || !knob) return;

      let activePointerId = null;
      const maxR = 32;

      const updateJoy = (clientX, clientY) => {
        const rect = zone.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.joyVec.x = Math.abs(dx) < 5 ? 0 : dx / maxR;
        this.joyVec.y = Math.abs(dy) < 5 ? 0 : dy / maxR;
        if (this.joyVec.x !== 0 || this.joyVec.y !== 0) {
          this.moveTarget = null;
        }
      };

      const resetJoy = () => {
        activePointerId = null;
        this.joyVec.x = 0;
        this.joyVec.y = 0;
        knob.style.transform = 'translate(0px, 0px)';
      };

      zone.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.audio.unlockAndStart();
        activePointerId = e.pointerId;
        zone.setPointerCapture(e.pointerId);
        updateJoy(e.clientX, e.clientY);
      });

      zone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== activePointerId) return;
        e.preventDefault();
        updateJoy(e.clientX, e.clientY);
      });

      zone.addEventListener('pointerup', (e) => {
        if (e.pointerId === activePointerId) resetJoy();
      });
      zone.addEventListener('pointercancel', (e) => {
        if (e.pointerId === activePointerId) resetJoy();
      });
    }

    _loop(ts) {
      const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;
      this.time += dt;

      const ch = this.currentChapter;

      this._updateMelissa(dt);
      this._updateAmbientNpcs(dt);

      if (!this.isTitle && !this.ui.hasOpenModal()) {
        this._updateMovement(dt, ch);
        this._updateNearby(ch);
      }

      if (this.hugTimer > 0) {
        this.hugTimer = Math.max(0, this.hugTimer - dt);
        const arc = Math.sin((this.hugTimer / 0.65) * Math.PI) * 14;
        this.player.jumpY = arc;
        this.partner.jumpY = arc;
      } else {
        this.player.jumpY = 0;
        this.partner.jumpY = 0;
      }

      this.renderer.updateEffects(dt, ch, this.player, this.partner);
      const camTargetX = this.isTitle ? this.player.x + 125 : this.player.x;
      const camTargetY = this.isTitle ? this.player.y - 30 : this.player.y;
      this.renderer.updateCamera(camTargetX, camTargetY, ch.worldW, ch.worldH, dt);

      this.renderer.render({
        chapter: ch,
        player: this.player,
        partner: this.partner,
        leadChar: this.leadChar,
        outfitMode: this.outfitMode,
        melissa: this.melissa,
        ambientNpcs: this.ambientNpcs,
        time: this.time,
        viewedSet: this.viewedSet,
        nearbyTarget: this.nearbyTarget,
        isTitle: this.isTitle
      });

      requestAnimationFrame((nextTs) => this._loop(nextTs));
    }

    _updateMelissa(dt) {
      if (!this.melissa) return;
      const m = this.melissa;
      m.animTime += dt;
      m.timer -= dt;

      if (m.mode === 'walk') {
        const dx = m.targetX - m.x;
        const dy = m.targetY - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 4 || m.timer <= 0) {
          m.mode = Math.random() < 0.45 ? 'sleep' : 'sit';
          m.timer = m.mode === 'sleep' ? 5.5 + Math.random() * 3 : 3.5 + Math.random() * 2.5;
        } else {
          const step = Math.min(dist, 24 * dt);
          m.x += (dx / dist) * step;
          m.y += (dy / dist) * step;
          m.dir = dx < 0 ? 'left' : 'right';
        }
      } else if (m.timer <= 0) {
        if (m.mode === 'sit' && Math.random() < 0.65) {
          m.mode = 'walk';
          m.targetX = m.bounds.minX + Math.random() * (m.bounds.maxX - m.bounds.minX);
          m.targetY = m.bounds.minY + Math.random() * (m.bounds.maxY - m.bounds.minY);
          m.timer = 4.5;
        } else {
          m.mode = m.mode === 'sleep' ? 'sit' : 'sleep';
          m.timer = m.mode === 'sleep' ? 5.5 + Math.random() * 3 : 3.5 + Math.random() * 2.5;
        }
      }
    }

    _updateAmbientNpcs(dt) {
      for (const npc of this.ambientNpcs) {
        if (npc.mode !== 'walk') continue;
        npc.x += npc.walkDir * (npc.speed || 22) * dt;
        if (npc.x > npc.originX + (npc.range || 90)) npc.walkDir = -1;
        if (npc.x < npc.originX - (npc.range || 90)) npc.walkDir = 1;
      }

      if (this.girlGreetCooldown > 0) this.girlGreetCooldown -= dt;
      if (!this.isTitle && !this.ui.hasOpenModal() && this.girlGreetCooldown <= 0) {
        for (const npc of (this.currentChapter.memeNpcs || [])) {
          if (npc.giftFlower && Math.hypot(this.player.x - npc.x, this.player.y - npc.y) < 70) {
            this.girlGreetCooldown = 8;
            this.audio.playSfx('heart');
            this.renderer.spawnHugHearts(npc.x, npc.y);
            this.renderer.addFloatingBubble(npc.x, npc.y - 68, npc.say);
          }
        }
      }
    }

    _updateMovement(dt, ch) {
      let vx = 0;
      let vy = 0;

      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) vy -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) vy += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) vx -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) vx += 1;

      if (vx === 0 && vy === 0 && (this.joyVec.x !== 0 || this.joyVec.y !== 0)) {
        vx = this.joyVec.x;
        vy = this.joyVec.y;
      }

      if (vx === 0 && vy === 0 && this.moveTarget) {
        const dx = this.moveTarget.x - this.player.x;
        const dy = this.moveTarget.y - this.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          const target = this.moveTarget.onArriveTarget;
          this.moveTarget = null;
          if (target) this._activateTarget(target);
        } else {
          vx = dx / dist;
          vy = dy / dist;
        }
      }

      const mag = Math.hypot(vx, vy);
      if (mag > 0.05) {
        const nx = mag > 1 ? vx / mag : vx;
        const ny = mag > 1 ? vy / mag : vy;
        this.player.x = Math.max(42, Math.min(ch.worldW - 42, this.player.x + nx * WALK_SPEED * dt));
        this.player.y = Math.max(76, Math.min(ch.worldH - 42, this.player.y + ny * WALK_SPEED * dt));
        this.player.moving = true;
        this.player.animTime += dt;

        this.dustTimer -= dt;
        if (this.dustTimer <= 0) {
          this.dustTimer = 0.14;
          this.renderer.spawnDust(this.player.x, this.player.y);
          this.audio.playStep();
        }

        if (Math.abs(nx) > Math.abs(ny)) {
          this.player.dir = nx < 0 ? 'left' : 'right';
        } else {
          this.player.dir = ny < 0 ? 'up' : 'down';
        }
      } else {
        this.player.moving = false;
      }

      // Partner follows closely when walking and steps closer when stopped
      const followDist = this.player.moving ? 48 : 37;
      const dxP = this.player.x - this.partner.x;
      const dyP = this.player.y - this.partner.y;
      const distP = Math.hypot(dxP, dyP);
      if (distP > followDist) {
        const step = Math.min(distP - followDist, WALK_SPEED * 0.96 * dt);
        this.partner.x += (dxP / distP) * step;
        this.partner.y += (dyP / distP) * step;
        this.partner.moving = true;
        this.partner.animTime += dt;
        if (Math.abs(dxP) > Math.abs(dyP)) {
          this.partner.dir = dxP < 0 ? 'left' : 'right';
        } else {
          this.partner.dir = dyP < 0 ? 'up' : 'down';
        }
      } else {
        this.partner.moving = false;
        if (!this.player.moving && this.hugTimer <= 0) {
          this.partner.dir = this.player.dir;
        }
      }
    }

    _updateNearby(ch) {
      let best = null;
      let bestDist = INTERACT_RADIUS;

      ch.nodes.forEach((node) => {
        const nx = node.kind === 'cat' && this.melissa ? this.melissa.x : node.x;
        const ny = node.kind === 'cat' && this.melissa ? this.melissa.y : node.y;
        const d = Math.hypot(this.player.x - nx, this.player.y - ny);
        if (d < bestDist) {
          bestDist = d;
          best = { id: node.id, kind: node.kind, label: node.label, x: nx, y: ny, node };
        }
      });

      (ch.memeNpcs || []).forEach((npc) => {
        const d = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
        if (d < bestDist) {
          bestDist = d;
          best = { id: npc.id, kind: 'npc', label: npc.label, x: npc.x, y: npc.y, npc };
        }
      });

      const dChest = Math.hypot(this.player.x - ch.chestPos.x, this.player.y - ch.chestPos.y);
      if (dChest < bestDist) {
        best = {
          id: `chest_${ch.id}`,
          kind: 'chest',
          label: ch.monthTitle,
          x: ch.chestPos.x,
          y: ch.chestPos.y
        };
      }

      const prevId = this.nearbyTarget ? this.nearbyTarget.id : null;
      const nextId = best ? best.id : null;
      this.nearbyTarget = best;
      if (prevId !== nextId) {
        this.ui.updateNearbyPrompt(this.nearbyTarget);
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.__gameApp = new GameApp();
  });
})();
