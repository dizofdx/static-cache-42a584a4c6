(function () {
  const G = (window.OurGame = window.OurGame || {});

  const PORTRAIT_MAP = {
    alena: { src: './assets/sprites/portrait_alena.png', shortName: 'Алёна', roleClass: 'alena' },
    artyom: { src: './assets/sprites/portrait_boy.png', shortName: 'Артём', roleClass: 'artyom' },
    melissa: { src: './assets/sprites/portrait_melissa.png', shortName: 'Мелисса', roleClass: 'melissa' }
  };

  function getDaysTogether(now = new Date()) {
    const startUtc = Date.UTC(2025, 4, 9);
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(0, Math.round((todayUtc - startUtc) / 86400000));
  }

  function pluralDays(n) {
    const mod100 = n % 100;
    const mod10 = n % 10;
    if (mod10 === 1 && mod100 !== 11) return 'день';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'дня';
    return 'дней';
  }

  function resolveDialoguePortrait(dlg) {
    if (!dlg) return null;
    if (dlg.speaker === 'alena') return PORTRAIT_MAP.alena;
    if (dlg.speaker === 'artyom') return PORTRAIT_MAP.artyom;
    if (dlg.speaker === 'note' && /мелисса/i.test(dlg.name || '')) return PORTRAIT_MAP.melissa;
    return null;
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }

  class UIController {
    constructor(appCallbacks) {
      this.cb = appCallbacks;
      this.activeMemoryNode = null;
      this.activePhotoIdx = 0;
      this.activeCalVoiceId = null;
      this.heartTimers = [];

      this._cacheElements();
      this._bindEvents();
      this._updateDaysBadges();
      this._renderLetterBody();
    }

    _cacheElements() {
      this.preloaderOverlay = document.getElementById('preloaderOverlay');
      this.preloaderBarFill = document.getElementById('preloaderBarFill');
      this.preloaderPercent = document.getElementById('preloaderPercent');
      this.preloaderCount = document.getElementById('preloaderCount');

      this.titleScreen = document.getElementById('titleScreen');
      this.btnStartGame = document.getElementById('btnStartGame');
      this.btnTitleAudio = document.getElementById('btnTitleAudio');
      this.titleDaysBadge = document.getElementById('titleDaysBadge');
      this.titleStats = document.getElementById('titleStats');

      this.hud = document.getElementById('hud');
      this.hudProgress = document.getElementById('hudProgress');
      this.hudChapterTitle = document.getElementById('hudChapterTitle');
      this.chapterTabs = document.getElementById('chapterTabs');
      this.hudStickers = document.getElementById('hudStickers');

      this.btnHugAction = document.getElementById('btnHugAction');
      this.btnToggleOutfit = document.getElementById('btnToggleOutfit');
      this.outfitLabel = document.getElementById('outfitLabel');
      this.btnSwapHero = document.getElementById('btnSwapHero');
      this.swapHeroLabel = document.getElementById('swapHeroLabel');
      this.btnOpenCalendar = document.getElementById('btnOpenCalendar');
      this.btnTogglePlaylist = document.getElementById('btnTogglePlaylist');
      this.btnToggleMute = document.getElementById('btnToggleMute');
      this.muteIcon = document.getElementById('muteIcon');
      this.btnOpenGuide = document.getElementById('btnOpenGuide');

      this.nowPlayingPill = document.getElementById('nowPlayingPill');
      this.nowPlayingText = document.getElementById('nowPlayingText');
      this.playlistDrawer = document.getElementById('playlistDrawer');
      this.btnClosePlaylist = document.getElementById('btnClosePlaylist');
      this.playlistCurrentLabel = document.getElementById('playlistCurrentLabel');
      this.btnPrevTrack = document.getElementById('btnPrevTrack');
      this.btnPlayPauseTrack = document.getElementById('btnPlayPauseTrack');
      this.btnNextTrack = document.getElementById('btnNextTrack');
      this.playlistList = document.getElementById('playlistList');

      this.bottomCtaBar = document.getElementById('bottomCtaBar');
      this.btnNearbyInteract = document.getElementById('btnNearbyInteract');
      this.btnNextChapter = document.getElementById('btnNextChapter');

      this.touchControls = document.getElementById('touchControls');
      this.btnTouchInteract = document.getElementById('btnTouchInteract');
      this.touchActionLabel = document.getElementById('touchActionLabel');

      this.confettiCanvas = document.getElementById('confettiCanvas');
      this.ssToast = document.getElementById('ssToast');

      // Calendar Modal
      this.calendarModal = document.getElementById('calendarModal');
      this.calendarCard = this.calendarModal.querySelector('.calendar-card');
      this.calCornerStickers = document.getElementById('calCornerStickers');
      this.btnCloseCalendar = document.getElementById('btnCloseCalendar');
      this.btnCalBackToMap = document.getElementById('btnCalBackToMap');
      this.calMonthTitle = document.getElementById('calMonthTitle');
      this.calSubtitle = document.getElementById('calSubtitle');
      this.calendarGrid = document.getElementById('calendarGrid');
      this.calViewedCounter = document.getElementById('calViewedCounter');
      this.calVoiceBar = document.getElementById('calVoiceBar');
      this.calVoicePlayBtn = document.getElementById('calVoicePlayBtn');
      this.calVoiceTitle = document.getElementById('calVoiceTitle');
      this.calVoiceSelect = document.getElementById('calVoiceSelect');
      this.calVoiceWave = document.getElementById('calVoiceWave');
      this.calVoiceTime = document.getElementById('calVoiceTime');

      // Memory Modal
      this.memoryModal = document.getElementById('memoryModal');
      this.btnCloseMemory = document.getElementById('btnCloseMemory');
      this.btnMemoryNext = document.getElementById('btnMemoryNext');
      this.memoryLayout = document.getElementById('memoryLayout');
      this.memoryPhotoCol = document.getElementById('memoryPhotoCol');
      this.memoryPhotoImg = document.getElementById('memoryPhotoImg');
      this.photoPager = document.getElementById('photoPager');
      this.btnPrevPhoto = document.getElementById('btnPrevPhoto');
      this.btnNextPhoto = document.getElementById('btnNextPhoto');
      this.photoPagerText = document.getElementById('photoPagerText');
      this.memBadge = document.getElementById('memBadge');
      this.memDate = document.getElementById('memDate');
      this.memTitle = document.getElementById('memTitle');
      this.memCaption = document.getElementById('memCaption');
      this.memDialogues = document.getElementById('memDialogues');
      this.memVoicesBox = document.getElementById('memVoicesBox');

      // Mini-Game Modal
      this.minigameModal = document.getElementById('minigameModal');

      // Guide Modal
      this.guideModal = document.getElementById('guideModal');
      this.btnCloseGuide = document.getElementById('btnCloseGuide');
      this.btnCloseGuideOk = document.getElementById('btnCloseGuideOk');
      this.btnResetProgress = document.getElementById('btnResetProgress');

      // Finale
      this.heartFinale = document.getElementById('heartFinale');
      this.starfieldCanvas = document.getElementById('starfieldCanvas');
      this.heartCollageStage = document.getElementById('heartCollageStage');
      this.btnHeartBack = document.getElementById('btnHeartBack');
      this.btnToLetter = document.getElementById('btnToLetter');

      this.letterFinale = document.getElementById('letterFinale');
      this.letterBody = document.getElementById('letterBody');
      this.letterDaysBadge = document.getElementById('letterDaysBadge');
      this.btnBackToHeart = document.getElementById('btnBackToHeart');
      this.btnBackToWorld = document.getElementById('btnBackToWorld');
    }

    _bindEvents() {
      this.btnStartGame.addEventListener('click', () => this.cb.onStartGame());
      this.btnTitleAudio.addEventListener('click', () => this.cb.onToggleMute());

      this.btnHugAction.addEventListener('click', () => this.cb.onHug());
      this.btnToggleOutfit.addEventListener('click', () => this.cb.onToggleOutfit());
      this.btnSwapHero.addEventListener('click', () => this.cb.onSwapHero());
      this.btnOpenCalendar.addEventListener('click', () => this.cb.onOpenCalendar());
      this.btnTogglePlaylist.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.playlistDrawer.classList.toggle('hidden');
        this.btnTogglePlaylist.classList.toggle('is-active', !this.playlistDrawer.classList.contains('hidden'));
      });
      this.btnClosePlaylist.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.playlistDrawer.classList.add('hidden');
        this.btnTogglePlaylist.classList.remove('is-active');
      });
      this.btnToggleMute.addEventListener('click', () => this.cb.onToggleMute());
      this.btnOpenGuide.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.guideModal.classList.remove('hidden');
      });
      this.btnCloseGuide.addEventListener('click', () => this.guideModal.classList.add('hidden'));
      this.btnCloseGuideOk.addEventListener('click', () => this.guideModal.classList.add('hidden'));
      this.btnResetProgress.addEventListener('click', () => {
        this.cb.onResetProgress();
        this.guideModal.classList.add('hidden');
      });

      this.btnPrevTrack.addEventListener('click', () => this.cb.onPrevTrack());
      this.btnPlayPauseTrack.addEventListener('click', () => this.cb.onPlayPauseTrack());
      this.btnNextTrack.addEventListener('click', () => this.cb.onNextTrack());

      this.btnNearbyInteract.addEventListener('click', () => this.cb.onInteractNearby());
      this.btnTouchInteract.addEventListener('click', () => this.cb.onInteractNearby());
      this.btnNextChapter.addEventListener('click', () => this.cb.onAdvanceChapter());

      this.btnCloseCalendar.addEventListener('click', () => this.closeCalendar());
      this.btnCalBackToMap.addEventListener('click', () => this.closeCalendar());
      this.calendarModal.addEventListener('click', (e) => {
        if (e.target === this.calendarModal) this.closeCalendar();
      });

      this.calVoicePlayBtn.addEventListener('click', () => {
        if (this.activeCalVoiceId) this.cb.onToggleVoice(this.activeCalVoiceId);
      });
      this.calVoiceSelect.addEventListener('change', () => {
        this.activeCalVoiceId = this.calVoiceSelect.value;
        this._renderCalendarVoiceWave();
      });

      this.btnCloseMemory.addEventListener('click', () => this.closeMemory());
      this.btnMemoryNext.addEventListener('click', () => this.closeMemory());
      this.memoryModal.addEventListener('click', (e) => {
        if (e.target === this.memoryModal) this.closeMemory();
      });
      this.btnPrevPhoto.addEventListener('click', () => this.stepPhoto(-1));
      this.btnNextPhoto.addEventListener('click', () => this.stepPhoto(1));

      this.guideModal.addEventListener('click', (e) => {
        if (e.target === this.guideModal) this.guideModal.classList.add('hidden');
      });

      this.btnHeartBack.addEventListener('click', () => this.closeFinale());
      this.btnToLetter.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.openLetterFinale();
      });
      this.btnBackToHeart.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.letterFinale.classList.add('hidden');
        this.openHeartFinale();
      });
      this.btnBackToWorld.addEventListener('click', () => this.closeFinale());
    }

    hasOpenModal() {
      return (
        !this.calendarModal.classList.contains('hidden') ||
        !this.memoryModal.classList.contains('hidden') ||
        !this.minigameModal.classList.contains('hidden') ||
        !this.guideModal.classList.contains('hidden') ||
        !this.heartFinale.classList.contains('hidden') ||
        !this.letterFinale.classList.contains('hidden')
      );
    }

    closeTopModal() {
      if (!this.minigameModal.classList.contains('hidden')) {
        this.cb.onCloseMinigame();
        return true;
      }
      if (!this.memoryModal.classList.contains('hidden')) {
        this.closeMemory();
        return true;
      }
      if (!this.calendarModal.classList.contains('hidden')) {
        this.closeCalendar();
        return true;
      }
      if (!this.guideModal.classList.contains('hidden')) {
        this.guideModal.classList.add('hidden');
        return true;
      }
      if (!this.playlistDrawer.classList.contains('hidden')) {
        this.playlistDrawer.classList.add('hidden');
        this.btnTogglePlaylist.classList.remove('is-active');
        return true;
      }
      return false;
    }

    showGameHUD(showTouch) {
      this.titleScreen.classList.add('hidden');
      this.hud.classList.remove('hidden');
      this.nowPlayingPill.classList.remove('hidden');
      this.bottomCtaBar.classList.remove('hidden');
      if (showTouch) {
        this.touchControls.classList.remove('hidden');
        this.touchControls.setAttribute('aria-hidden', 'false');
      }
    }

    updateAudioUI(track, playing, muted) {
      this.muteIcon.textContent = muted ? '🔇' : '🔊';
      this.btnTitleAudio.textContent = muted ? '♪ МУЗЫКА: ВЫКЛ' : '♪ МУЗЫКА: ВКЛ';
      this.nowPlayingText.textContent = muted
        ? 'Звук выключен'
        : `${track.title}${playing ? '' : ' (пауза)'}`;
      this.playlistCurrentLabel.textContent = `Сейчас: ${track.title}`;

      this.playlistList.innerHTML = '';
      G.MUSIC_TRACKS.forEach((t) => {
        const li = document.createElement('li');
        li.className = 'playlist-item' + (t.id === track.id ? ' is-playing' : '');
        li.innerHTML = `<span>${t.id === track.id && playing ? '▶ ' : ''}${t.title}</span><span class="playlist-item-tag">${t.chapter}</span>`;
        li.addEventListener('click', () => this.cb.onSelectTrack(t.id));
        this.playlistList.appendChild(li);
      });
    }

    updateHUD(chapters, currentChapter, viewedSet, stickersSet, leadChar, outfitMode) {
      this.swapHeroLabel.textContent = leadChar === 'alena' ? 'Алёна' : 'Артём';
      this.outfitLabel.textContent = outfitMode === 'summer' ? 'Лето' : 'Худи';
      this.hudChapterTitle.textContent = `${currentChapter.title}`;

      let totalNodes = 0;
      let totalViewed = 0;
      chapters.forEach((ch) => {
        ch.nodes.forEach((n) => {
          if (n.kind !== 'finale') {
            totalNodes++;
            if (viewedSet.has(n.id)) totalViewed++;
          }
        });
      });
      this.hudProgress.textContent = `${totalViewed}/${totalNodes}`;

      this.chapterTabs.innerHTML = '';
      chapters.forEach((ch) => {
        const storyNodes = ch.nodes.filter((n) => !n.isEasterEgg && n.kind !== 'finale');
        const chComplete = storyNodes.every((n) => viewedSet.has(n.id));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chapter-pill' +
          (ch.id === currentChapter.id ? ' is-current' : '') +
          (chComplete ? ' is-complete' : '');
        btn.textContent = ch.short;
        btn.title = ch.title;
        btn.addEventListener('click', () => this.cb.onSelectChapter(ch.index));
        this.chapterTabs.appendChild(btn);
      });

      // Sticker 4-slot tray
      this.hudStickers.innerHTML = '';
      G.STICKERS.forEach((st) => {
        const earned = stickersSet && stickersSet.has(st.id);
        const slot = document.createElement('div');
        slot.className = 'sticker-slot' + (earned ? ' is-earned' : '');
        slot.textContent = earned ? st.icon : '·';
        slot.title = earned ? `${st.title} (получено)` : `Стикер: ${st.short}`;
        this.hudStickers.appendChild(slot);
      });

      const nextCh = chapters[currentChapter.index + 1];
      this.btnNextChapter.textContent = nextCh
        ? `▶ ДАЛЬШЕ: ${nextCh.name}`
        : '▶ К ФИНАЛУ ♥';
    }

    updateNearbyPrompt(target) {
      if (!target) {
        this.btnNearbyInteract.classList.add('hidden');
        this.btnTouchInteract.classList.add('hidden');
        return;
      }
      const label = target.kind === 'chest'
        ? `📅 Календарь: ${target.label}`
        : target.kind === 'npc'
          ? `💬 Поговорить: ${target.label}`
          : target.kind === 'minigame'
            ? `🎮 Играть: ${target.label}`
            : `✨ ${target.label}`;
      this.btnNearbyInteract.textContent = label;
      this.btnNearbyInteract.classList.remove('hidden');

      this.touchActionLabel.textContent = target.kind === 'chest'
        ? 'Календарь'
        : target.kind === 'minigame'
          ? 'Играть'
          : target.kind === 'npc'
            ? 'Привет'
            : 'Открыть';
      this.btnTouchInteract.classList.remove('hidden');
    }

    celebrateSSRank() {
      this.ssToast.classList.remove('hidden');
      this.confettiCanvas.classList.remove('hidden');
      const c = this.confettiCanvas;
      const rect = c.getBoundingClientRect();
      c.width = rect.width || window.innerWidth;
      c.height = rect.height || window.innerHeight;
      const ctx = c.getContext('2d');
      const pieces = [];
      const colors = ['#f6c445', '#f48fb1', '#9b6fd6', '#489d58', '#ff6b6b', '#7ec8ff'];
      for (let i = 0; i < 110; i++) {
        pieces.push({
          x: Math.random() * c.width,
          y: -20 - Math.random() * 180,
          vx: (Math.random() - 0.5) * 90,
          vy: 120 + Math.random() * 150,
          size: 5 + Math.floor(Math.random() * 6),
          color: colors[i % colors.length]
        });
      }
      let start = performance.now();
      const step = (now) => {
        const dt = 0.016;
        ctx.clearRect(0, 0, c.width, c.height);
        for (const p of pieces) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        if (now - start < 3200) {
          requestAnimationFrame(step);
        } else {
          this.confettiCanvas.classList.add('hidden');
          this.ssToast.classList.add('hidden');
        }
      };
      requestAnimationFrame(step);
    }

    // ==================== SCRAPBOOK CALENDAR MODAL ====================
    openCalendar(chapter, viewedSet, outfitMode) {
      this.calMonthTitle.textContent = chapter.monthTitle;
      this.calSubtitle.textContent = chapter.subtitle;

      if (chapter.calDecor) {
        this.calendarCard.style.setProperty('--tape-a', chapter.calDecor.tapeA);
        this.calendarCard.style.setProperty('--tape-b', chapter.calDecor.tapeB);
        this.calCornerStickers.innerHTML = chapter.calDecor.stickers.map((s) => `<span>${s}</span>`).join('');
      }

      const dayMap = new Map();
      const storyNodes = chapter.nodes.filter((n) => !n.isEasterEgg && n.kind !== 'finale');
      storyNodes.forEach((node) => {
        (node.calendarDays || []).forEach((d) => {
          if (!dayMap.has(d)) dayMap.set(d, []);
          dayMap.get(d).push(node);
        });
      });

      const viewedCount = storyNodes.filter((n) => viewedSet.has(n.id)).length;
      this.calViewedCounter.textContent = `просмотрено ${viewedCount} из ${storyNodes.length}`;

      if (chapter.voiceIds && chapter.voiceIds.length > 0) {
        this.calVoiceBar.classList.remove('hidden');
        if (!this.activeCalVoiceId || !chapter.voiceIds.includes(this.activeCalVoiceId)) {
          this.activeCalVoiceId = chapter.voiceIds[0];
        }
        if (chapter.voiceIds.length > 1) {
          this.calVoiceSelect.classList.remove('hidden');
          this.calVoiceSelect.innerHTML = '';
          chapter.voiceIds.forEach((vid) => {
            const opt = document.createElement('option');
            opt.value = vid;
            opt.textContent = G.VOICES[vid].title;
            if (vid === this.activeCalVoiceId) opt.selected = true;
            this.calVoiceSelect.appendChild(opt);
          });
        } else {
          this.calVoiceSelect.classList.add('hidden');
        }
        this._renderCalendarVoiceWave();
      } else {
        this.calVoiceBar.classList.add('hidden');
        this.activeCalVoiceId = null;
      }

      this.calendarGrid.innerHTML = '';
      for (let i = 0; i < chapter.firstWeekdayOffset; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-day cal-day--empty';
        this.calendarGrid.appendChild(empty);
      }

      const cornerColors = ['#f48fb1', '#9b6fd6', '#f6c445', '#489d58'];
      const boySprite = outfitMode === 'summer' ? 'boy_summer' : 'artyom';
      const alenaSprite = outfitMode === 'summer' ? 'alena_summer' : 'alena';

      for (let d = 1; d <= chapter.daysInMonth; d++) {
        const nodesOnDay = dayMap.get(d) || [];
        const hasEvent = nodesOnDay.length > 0;
        const cell = document.createElement(hasEvent ? 'button' : 'div');
        if (hasEvent) {
          cell.type = 'button';
          cell.style.setProperty('--cal-tilt', `${((d % 5) - 2) * 1.1}deg`);
          cell.style.setProperty('--corner-clr', cornerColors[d % cornerColors.length]);
        }
        cell.className = 'cal-day' + (hasEvent ? ' cal-day--event' : '');

        const top = document.createElement('div');
        top.className = 'cal-day-top';
        top.innerHTML = `<span>${d}</span>${hasEvent ? '<span class="cal-dot"></span>' : ''}`;
        cell.appendChild(top);

        if (hasEvent) {
          const primaryNode = nodesOnDay[0];
          const photoCount = nodesOnDay.reduce((acc, n) => acc + (n.photos ? n.photos.length : 0), 0);
          const allViewed = nodesOnDay.every((n) => viewedSet.has(n.id));

          const badges = document.createElement('div');
          badges.className = 'cal-day-badges';
          if (photoCount > 1) {
            const xBadge = document.createElement('span');
            xBadge.className = 'cal-count-badge';
            xBadge.textContent = `x${photoCount}`;
            badges.appendChild(xBadge);
          } else {
            const iconSpan = document.createElement('span');
            iconSpan.style.fontSize = '12px';
            iconSpan.textContent = primaryNode.icon;
            badges.appendChild(iconSpan);
          }
          if (primaryNode.photos && primaryNode.photos[0]) {
            const thumb = document.createElement('img');
            thumb.className = 'cal-thumb';
            thumb.src = primaryNode.photos[0].src;
            thumb.alt = '';
            badges.appendChild(thumb);
          }
          cell.appendChild(badges);

          if (allViewed) {
            const seal = document.createElement('div');
            seal.className = 'cal-heart-seal';
            seal.textContent = '♥';
            seal.title = 'Просмотрено';
            cell.appendChild(seal);
          }

          cell.addEventListener('click', () => {
            this.cb.onClickSfx();
            this.closeCalendar();
            this.cb.onOpenMemoryNode(primaryNode, chapter);
          });
        }

        if (d === chapter.heroDate) {
          const mini = document.createElement('div');
          mini.className = 'cal-couple-mini';
          mini.innerHTML = `
            <img src="./assets/sprites/${boySprite}/down_0.png" alt="" />
            <img src="./assets/sprites/${alenaSprite}/down_0.png" alt="" />
          `;
          cell.appendChild(mini);
        }

        this.calendarGrid.appendChild(cell);
      }

      this.calendarModal.classList.remove('hidden');
    }

    closeCalendar() {
      this.calendarModal.classList.add('hidden');
    }

    _renderCalendarVoiceWave() {
      const v = G.VOICES[this.activeCalVoiceId];
      if (!v) return;
      this.calVoiceTitle.textContent = v.title;
      this.calVoiceTime.textContent = fmtTime(v.duration);
      this.calVoiceWave.innerHTML = '';
      v.peaks.forEach((p, idx) => {
        const bar = document.createElement('span');
        bar.className = 'voice-wave-bar';
        bar.style.height = `${Math.round(p * 100)}%`;
        bar.addEventListener('click', () => {
          this.cb.onSeekVoice(v.id, idx / v.peaks.length);
        });
        this.calVoiceWave.appendChild(bar);
      });
    }

    // ==================== MEMORY / POLAROID MODAL ====================
    openMemory(node, chapter) {
      this.activeMemoryNode = node;
      this.activePhotoIdx = 0;

      this.memBadge.textContent = node.isEasterEgg ? '✨ Пасхалка' : chapter.title;
      this.memTitle.textContent = node.title;

      const photos = node.photos || [];
      if (photos.length > 0) {
        this.memoryLayout.classList.remove('no-photo');
        this.memoryPhotoCol.classList.remove('hidden');
        this._renderCurrentPhoto();
      } else {
        this.memoryLayout.classList.add('no-photo');
        this.memoryPhotoCol.classList.add('hidden');
        this.memDate.textContent = node.dateLabel;
        this.memCaption.textContent = node.caption;
      }

      this.memDialogues.innerHTML = '';
      (node.dialogues || []).forEach((d, idx) => {
        const portrait = resolveDialoguePortrait(d);
        const roleClass = portrait ? portrait.roleClass : (d.speaker || 'note');

        const row = document.createElement('div');
        row.className = `dlg-row dlg-row--${roleClass}`;

        if (portrait) {
          const tagLabel = d.name === 'Артём-кун' ? 'Артём-кун' : portrait.shortName;
          const wrap = document.createElement('div');
          wrap.className = 'dlg-portrait-wrap';
          wrap.style.setProperty('--dlg-idx', String(idx));

          const frame = document.createElement('div');
          frame.className = 'dlg-portrait-frame';

          const img = document.createElement('img');
          img.className = 'dlg-portrait-img';
          img.src = portrait.src;
          img.alt = tagLabel;
          frame.appendChild(img);

          const tag = document.createElement('span');
          tag.className = 'dlg-portrait-tag';
          tag.textContent = tagLabel;

          wrap.appendChild(frame);
          wrap.appendChild(tag);
          row.appendChild(wrap);
        }

        const bubble = document.createElement('div');
        bubble.className = `dlg-bubble dlg-bubble--${roleClass}`;

        if (!portrait || (d.name && d.name !== portrait.shortName && d.name !== 'Артём-кун')) {
          const sp = document.createElement('span');
          sp.className = 'dlg-speaker';
          sp.textContent = d.name || '';
          bubble.appendChild(sp);
        }

        const txt = document.createElement('span');
        txt.textContent = d.text || '';
        bubble.appendChild(txt);

        row.appendChild(bubble);
        this.memDialogues.appendChild(row);
      });

      const voices = node.voices || [];
      this.memVoicesBox.innerHTML = '';
      if (voices.length > 0) {
        this.memVoicesBox.classList.remove('hidden');
        voices.forEach((vid) => {
          const v = G.VOICES[vid];
          if (!v) return;
          const card = document.createElement('div');
          card.className = 'mem-voice-card';
          card.dataset.voiceId = vid;

          const top = document.createElement('div');
          top.className = 'mem-voice-top';
          const playBtn = document.createElement('button');
          playBtn.type = 'button';
          playBtn.className = 'voice-play-btn';
          playBtn.textContent = '▶';
          playBtn.addEventListener('click', () => this.cb.onToggleVoice(vid));

          const nameSpan = document.createElement('span');
          nameSpan.className = 'mem-voice-name';
          nameSpan.textContent = `${v.title} (${v.date})`;

          const timeSpan = document.createElement('span');
          timeSpan.className = 'voice-time';
          timeSpan.textContent = fmtTime(v.duration);

          top.appendChild(playBtn);
          top.appendChild(nameSpan);
          top.appendChild(timeSpan);

          const wave = document.createElement('div');
          wave.className = 'voice-wave';
          v.peaks.forEach((p, idx) => {
            const bar = document.createElement('span');
            bar.className = 'voice-wave-bar';
            bar.style.height = `${Math.round(p * 100)}%`;
            bar.addEventListener('click', () => this.cb.onSeekVoice(vid, idx / v.peaks.length));
            wave.appendChild(bar);
          });

          card.appendChild(top);
          card.appendChild(wave);
          this.memVoicesBox.appendChild(card);
        });
      } else {
        this.memVoicesBox.classList.add('hidden');
      }

      this.memoryModal.classList.remove('hidden');
    }

    _renderCurrentPhoto() {
      const photos = this.activeMemoryNode?.photos || [];
      if (!photos.length) return;
      const p = photos[this.activePhotoIdx];
      this.memoryPhotoImg.src = p.src;
      this.memoryPhotoImg.alt = p.caption;
      this.memCaption.textContent = p.caption;
      this.memDate.textContent = p.date || this.activeMemoryNode.dateLabel;

      if (photos.length > 1) {
        this.photoPager.classList.remove('hidden');
        this.photoPagerText.textContent = `${this.activePhotoIdx + 1} / ${photos.length}`;
      } else {
        this.photoPager.classList.add('hidden');
      }
    }

    stepPhoto(delta) {
      const photos = this.activeMemoryNode?.photos || [];
      if (photos.length <= 1) return;
      this.cb.onClickSfx();
      this.activePhotoIdx = (this.activePhotoIdx + delta + photos.length) % photos.length;
      this._renderCurrentPhoto();
    }

    closeMemory() {
      this.memoryModal.classList.add('hidden');
      this.activeMemoryNode = null;
      this.cb.onStopVoice();
    }

    updateVoicePlaybackUI(state) {
      if (this.activeCalVoiceId) {
        const isThis = state.id === this.activeCalVoiceId;
        const isPlaying = isThis && state.playing;
        this.calVoiceBar.classList.toggle('is-playing', isPlaying);
        this.calVoicePlayBtn.textContent = isPlaying ? '❚❚' : '▶';
        const dur = isThis && state.duration ? state.duration : (G.VOICES[this.activeCalVoiceId]?.duration || 0);
        const cur = isThis ? state.currentTime : 0;
        this.calVoiceTime.textContent = isThis && (state.playing || cur > 0)
          ? `${fmtTime(cur)} / ${fmtTime(dur)}`
          : fmtTime(dur);
        const ratio = dur > 0 ? cur / dur : 0;
        const bars = this.calVoiceWave.querySelectorAll('.voice-wave-bar');
        bars.forEach((b, i) => {
          b.classList.toggle('is-played', isThis && i / bars.length <= ratio);
        });
      }

      this.memVoicesBox.querySelectorAll('.mem-voice-card').forEach((card) => {
        const vid = card.dataset.voiceId;
        const isThis = state.id === vid;
        const isPlaying = isThis && state.playing;
        card.classList.toggle('is-playing', isPlaying);
        const playBtn = card.querySelector('.voice-play-btn');
        const timeSpan = card.querySelector('.voice-time');
        const dur = isThis && state.duration ? state.duration : (G.VOICES[vid]?.duration || 0);
        const cur = isThis ? state.currentTime : 0;
        if (playBtn) playBtn.textContent = isPlaying ? '❚❚' : '▶';
        if (timeSpan) {
          timeSpan.textContent = isThis && (state.playing || cur > 0)
            ? `${fmtTime(cur)} / ${fmtTime(dur)}`
            : fmtTime(dur);
        }
        const ratio = dur > 0 ? cur / dur : 0;
        const bars = card.querySelectorAll('.voice-wave-bar');
        bars.forEach((b, i) => {
          b.classList.toggle('is-played', isThis && i / bars.length <= ratio);
        });
      });
    }

    // ==================== FINALE: ANIMATED HEART COLLAGE & LETTER ====================
    openHeartFinale() {
      this._clearHeartTimers();
      this.heartFinale.classList.remove('hidden');
      this.letterFinale.classList.add('hidden');
      this._drawStarfield();
      this._layoutHeartCollage();
    }

    openLetterFinale() {
      this._clearHeartTimers();
      this.heartFinale.classList.add('hidden');
      this.letterFinale.classList.remove('hidden');
    }

    closeFinale() {
      this._clearHeartTimers();
      this.heartFinale.classList.add('hidden');
      this.letterFinale.classList.add('hidden');
    }

    _clearHeartTimers() {
      this.heartTimers.forEach((id) => clearTimeout(id));
      this.heartTimers = [];
    }

    _drawStarfield() {
      const c = this.starfieldCanvas;
      const rect = this.heartFinale.getBoundingClientRect();
      c.width = Math.max(320, Math.floor(rect.width));
      c.height = Math.max(320, Math.floor(rect.height));
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < 140; i++) {
        const x = Math.random() * c.width;
        const y = Math.random() * c.height;
        const r = Math.random() < 0.25 ? 2 : 1.2;
        ctx.fillStyle = i % 5 === 0 ? '#ffd5ec' : '#fff8dc';
        ctx.globalAlpha = 0.25 + Math.random() * 0.7;
        ctx.fillRect(x, y, r, r);
      }
    }

    _sampleHeartArcPoints(count) {
      const dense = [];
      const steps = 600;
      let totalLen = 0;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        if (i > 0) {
          const prev = dense[dense.length - 1];
          totalLen += Math.hypot(x - prev.x, y - prev.y);
        }
        dense.push({ x, y, len: totalLen });
      }
      const result = [];
      for (let k = 0; k < count; k++) {
        const targetLen = ((k + 0.5) / count) * totalLen;
        let pt = dense[0];
        for (let i = 0; i < dense.length; i++) {
          if (dense[i].len >= targetLen) {
            pt = dense[i];
            break;
          }
        }
        result.push({ x: pt.x, y: pt.y });
      }
      return result;
    }

    _layoutHeartCollage() {
      const photos = G.getAllPhotos();
      const stage = this.heartCollageStage;
      stage.innerHTML = '';
      stage.classList.remove('is-assembled');

      const rect = stage.getBoundingClientRect();
      const w = rect.width || window.innerWidth;
      const h = rect.height || window.innerHeight * 0.72;
      const cardSize = Math.max(40, Math.min(72, Math.min(w, h) * 0.115));
      const scaleX = (w * 0.41) / 16;
      const scaleY = (h * 0.40) / 15;
      const scale = Math.min(scaleX, scaleY);
      const cx = w / 2;
      const cy = h / 2 - scale * 1.1;

      const outerCount = Math.min(20, photos.length);
      const outerPts = this._sampleHeartArcPoints(outerCount);
      const innerCoords = [
        { x: -6.8, y: -4.4 },
        { x: 6.8, y: -4.4 },
        { x: 0, y: -1.0 },
        { x: -7.8, y: 1.6 },
        { x: 7.8, y: 1.6 },
        { x: -4.2, y: 5.2 },
        { x: 4.2, y: 5.2 },
        { x: 0, y: 8.8 }
      ];

      photos.forEach((photo, idx) => {
        const isOuter = idx < outerCount;
        const pt = isOuter
          ? outerPts[idx]
          : (innerCoords[idx - outerCount] || { x: 0, y: 2 });
        const x = cx + pt.x * scale;
        const y = cy + pt.y * scale;
        const rot = ((idx % 5) - 2) * 4.5;

        // Fly-in starting offset around starry sky edges
        const flyAngle = (idx / photos.length) * Math.PI * 2 + 0.5;
        const flyDist = Math.max(w, h) * 0.52;
        const flyX = Math.round(Math.cos(flyAngle) * flyDist);
        const flyY = Math.round(Math.sin(flyAngle) * flyDist);
        const flyRot = ((idx % 2 === 0 ? 1 : -1) * (18 + (idx % 4) * 7));

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'heart-polaroid';
        btn.style.left = `${x}px`;
        btn.style.top = `${y}px`;
        btn.style.width = `${cardSize}px`;
        btn.style.height = `${Math.round(cardSize * 1.12)}px`;
        btn.style.setProperty('--rot', `${rot}deg`);
        btn.style.setProperty('--fly-x', `${flyX}px`);
        btn.style.setProperty('--fly-y', `${flyY}px`);
        btn.style.setProperty('--fly-rot', `${flyRot}deg`);
        btn.style.setProperty('--sway-delay', `${(idx * 0.17).toFixed(2)}s`);
        btn.style.zIndex = String(isOuter ? 4 + (idx % 4) : 10 + (idx % 4));
        btn.title = `${photo.caption} (${photo.date})`;

        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.caption;
        btn.appendChild(img);

        btn.addEventListener('click', () => {
          this.cb.onClickSfx();
          this.openMemory(
            {
              id: `heart_preview_${idx}`,
              isEasterEgg: false,
              title: photo.chapterTitle,
              dateLabel: photo.date,
              caption: photo.caption,
              dialogues: [],
              photos: [photo],
              voices: []
            },
            { title: photo.chapterTitle }
          );
        });

        stage.appendChild(btn);

        // Cascade fly-in with star flash & chime
        const delayMs = 120 + idx * 95;
        const tId = setTimeout(() => {
          btn.classList.add('is-landed');
          const flash = document.createElement('span');
          flash.className = 'heart-spark-flash';
          flash.textContent = idx % 2 === 0 ? '✨' : '💟';
          flash.style.left = `${x}px`;
          flash.style.top = `${y}px`;
          stage.appendChild(flash);
          setTimeout(() => flash.remove(), 600);
          if (idx % 4 === 0) {
            this.cb.onHeartChime();
          }
        }, delayMs);
        this.heartTimers.push(tId);
      });

      const assembleDoneId = setTimeout(() => {
        stage.classList.add('is-assembled');
      }, 120 + photos.length * 95 + 650);
      this.heartTimers.push(assembleDoneId);
    }

    _updateDaysBadges() {
      const days = getDaysTogether();
      const unit = pluralDays(days);
      if (this.titleDaysBadge) {
        this.titleDaysBadge.textContent = `♥ Вместе уже ${days} ${unit} (с 9 мая 2025)`;
      }
      if (this.letterDaysBadge) {
        this.letterDaysBadge.textContent = `♥ Вместе уже ${days} ${unit} (с 9 мая 2025)`;
      }
    }

    updatePreloader(loaded, total) {
      if (!this.preloaderOverlay) return;
      const safeTotal = Math.max(1, total || 1);
      const safeLoaded = Math.min(safeTotal, Math.max(0, loaded || 0));
      const pct = Math.round((safeLoaded / safeTotal) * 100);
      if (this.preloaderBarFill) this.preloaderBarFill.style.width = `${pct}%`;
      if (this.preloaderPercent) this.preloaderPercent.textContent = `${pct}%`;
      if (this.preloaderCount) this.preloaderCount.textContent = `${safeLoaded} / ${safeTotal}`;
    }

    hidePreloader() {
      if (!this.preloaderOverlay || this.preloaderOverlay.classList.contains('is-done')) return;
      this.preloaderOverlay.classList.add('is-done');
      setTimeout(() => {
        this.preloaderOverlay?.classList.add('hidden');
      }, 420);
    }

    _renderLetterBody() {
      this._updateDaysBadges();
      this.letterBody.innerHTML = '';
      G.FINAL_LETTER_PARAGRAPHS.forEach((pText) => {
        const p = document.createElement('p');
        p.textContent = pText;
        this.letterBody.appendChild(p);
      });
    }
  }

  G.UIController = UIController;
})();
