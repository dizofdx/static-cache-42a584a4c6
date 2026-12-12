(function () {
  const G = (window.OurGame = window.OurGame || {});

  class MiniGameController {
    constructor(audio, onWinSticker, onClose) {
      this.audio = audio;
      this.onWinSticker = onWinSticker;
      this.onClose = onClose;

      this.modal = document.getElementById('minigameModal');
      this.titleEl = document.getElementById('mgTitle');
      this.subEl = document.getElementById('mgSubtitle');
      this.statsEl = document.getElementById('mgStats');
      this.stageEl = document.getElementById('mgStage');
      this.resultEl = document.getElementById('mgResult');
      this.resultTextEl = document.getElementById('mgResultText');
      this.btnClose = document.getElementById('btnCloseMinigame');
      this.btnRetry = document.getElementById('btnMgRetry');
      this.btnClaim = document.getElementById('btnMgClaim');

      this.currentId = null;
      this.rafId = null;
      this.cleanupFn = null;
      this.pendingStickerId = null;

      this.btnClose.addEventListener('click', () => this.close());
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
      this.btnRetry.addEventListener('click', () => {
        this.audio.playSfx('click');
        if (this.currentId) this.open(this.currentId);
      });
      this.btnClaim.addEventListener('click', () => {
        if (this.pendingStickerId) {
          this.onWinSticker(this.pendingStickerId);
        }
        this.close();
      });
    }

    isOpen() {
      return !this.modal.classList.contains('hidden');
    }

    close() {
      this._teardown();
      this.modal.classList.add('hidden');
      this.currentId = null;
      if (this.onClose) this.onClose();
    }

    _teardown() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.cleanupFn) {
        this.cleanupFn();
        this.cleanupFn = null;
      }
      this.stageEl.innerHTML = '';
      this.resultEl.classList.add('hidden');
    }

    open(minigameId) {
      this._teardown();
      this.currentId = minigameId;
      this.pendingStickerId = null;
      this.modal.classList.remove('hidden');

      if (minigameId === 'june_catcher') this._runJuneCatcher();
      else if (minigameId === 'july_bouquet') this._runJulyBouquet();
      else if (minigameId === 'aug_courier') this._runAugCourier();
      else if (minigameId === 'sep_pairs') this._runSepPairs();
    }

    _showResult(won, message, stickerId) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.pendingStickerId = won ? stickerId : null;
      this.resultTextEl.textContent = message;
      this.btnClaim.classList.toggle('hidden', !won);
      this.resultEl.classList.remove('hidden');
      this.audio.playSfx(won ? 'win' : 'hit');
    }

    // ==================== 1. JUNE: CATCH HEARTS & WINX ====================
    _runJuneCatcher() {
      this.titleEl.textContent = '💟 Ловец сердечек и Винкс';
      this.subEl.textContent = 'Двигай Алёну (мышкой, пальцем или ←/→). Цель: 12 очков за 25 сек! Уворачивайся от 🚛';

      const canvas = document.createElement('canvas');
      canvas.width = 340;
      canvas.height = 280;
      canvas.className = 'mg-canvas';
      this.stageEl.appendChild(canvas);
      const ctx = canvas.getContext('2d');

      const alenaImg = new Image();
      alenaImg.src = './assets/sprites/alena/down_0.png';

      let playerX = 170;
      let score = 0;
      let lives = 3;
      let timeLeft = 25;
      let spawnTimer = 0;
      let ended = false;
      const items = [];
      const keys = new Set();

      const updateHud = () => {
        this.statsEl.textContent = `Очки: ${score}/12 • ❤️ ${'♥'.repeat(Math.max(0, lives))} • ⏱ ${Math.ceil(timeLeft)}с`;
      };
      updateHud();

      const onKeyDown = (e) => {
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) keys.add(e.code);
      };
      const onKeyUp = (e) => keys.delete(e.code);
      const onPointer = (e) => {
        if (ended) return;
        const rect = canvas.getBoundingClientRect();
        const relX = ((e.clientX - rect.left) / rect.width) * canvas.width;
        playerX = Math.max(24, Math.min(canvas.width - 24, relX));
      };
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      canvas.addEventListener('pointermove', onPointer);
      canvas.addEventListener('pointerdown', onPointer);
      this.cleanupFn = () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      };

      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (ended) return;

        timeLeft -= dt;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) playerX -= 235 * dt;
        if (keys.has('ArrowRight') || keys.has('KeyD')) playerX += 235 * dt;
        playerX = Math.max(24, Math.min(canvas.width - 24, playerX));

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 0.55 + Math.random() * 0.25;
          const isBad = Math.random() < 0.22;
          const goodIcons = ['💟', '✨', '🍫', '💜'];
          items.push({
            x: 24 + Math.random() * (canvas.width - 48),
            y: -14,
            vy: isBad ? 150 + Math.random() * 45 : 115 + Math.random() * 45,
            bad: isBad,
            icon: isBad ? '🚛' : goodIcons[Math.floor(Math.random() * goodIcons.length)]
          });
        }

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.y += it.vy * dt;
          if (Math.abs(it.x - playerX) < 28 && it.y > 220 && it.y < 262) {
            items.splice(i, 1);
            if (it.bad) {
              lives--;
              this.audio.playSfx('hit');
              if (lives <= 0) {
                ended = true;
                this._showResult(false, 'Ой, КАМАЗ из сна! Попробуем ещё раз?', 'winx');
                return;
              }
            } else {
              score++;
              this.audio.playSfx('collect');
              if (score >= 12) {
                ended = true;
                updateHud();
                this._showResult(true, 'Ура! Собраны 12 сердечек и брелоки Винкс ✨', 'winx');
                return;
              }
            }
          } else if (it.y > 295) {
            items.splice(i, 1);
          }
        }

        if (timeLeft <= 0) {
          ended = true;
          updateHud();
          this._showResult(score >= 12, score >= 12 ? 'Победа!' : `Набрано ${score} из 12. Ещё попытку!`, 'winx');
          return;
        }

        updateHud();

        // Draw
        ctx.fillStyle = '#251e33';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#4f7a49';
        ctx.fillRect(0, 248, canvas.width, 32);

        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        items.forEach((it) => ctx.fillText(it.icon, it.x, it.y));

        if (alenaImg.complete && alenaImg.naturalWidth > 0) {
          ctx.drawImage(alenaImg, Math.round(playerX - 24), 214, 48, 48);
        } else {
          ctx.fillStyle = '#f48fb1';
          ctx.fillRect(playerX - 16, 224, 32, 36);
        }

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    // ==================== 2. JULY: CATCH THE BOUQUET ====================
    _runJulyBouquet() {
      this.titleEl.textContent = '💐 Поймай букет невесты!';
      this.subEl.textContent = 'Нажми «ПОЙМАТЬ!» или Space, когда бегунок в розовой зоне (3 раунда).';

      const wrap = document.createElement('div');
      wrap.className = 'mg-bouquet-wrap';
      wrap.innerHTML = `
        <div class="mg-bouquet-stage">
          <img class="mg-alena-sprite" src="./assets/sprites/alena_summer/down_0.png" alt="Алёна" />
          <div id="mgFlyingBouquet" class="mg-bouquet-fly">💐</div>
          <div id="mgBouquetQuote" class="mg-quote hidden">«Мы в любом случае поженимся!» ♥</div>
        </div>
        <div class="mg-meter-bar">
          <div id="mgTargetZone" class="mg-meter-zone"></div>
          <div id="mgCursor" class="mg-meter-cursor"></div>
        </div>
        <button id="btnCatchBouquet" class="pixel-btn pixel-btn--pink pixel-btn--lg" type="button">💐 ПОЙМАТЬ!</button>
      `;
      this.stageEl.appendChild(wrap);

      const zoneEl = document.getElementById('mgTargetZone');
      const cursorEl = document.getElementById('mgCursor');
      const catchBtn = document.getElementById('btnCatchBouquet');
      const flyEl = document.getElementById('mgFlyingBouquet');
      const quoteEl = document.getElementById('mgBouquetQuote');

      let round = 1;
      let hits = 0;
      let pos = 0.1;
      let dir = 1;
      let speed = 1.05;
      let zoneStart = 0.36;
      let zoneWidth = 0.28;
      let finished = false;

      const setupRound = () => {
        zoneWidth = Math.max(0.18, 0.30 - round * 0.04);
        zoneStart = 0.18 + Math.random() * (0.64 - zoneWidth);
        speed = 0.95 + round * 0.38;
        zoneEl.style.left = `${zoneStart * 100}%`;
        zoneEl.style.width = `${zoneWidth * 100}%`;
        this.statsEl.textContent = `Раунд: ${round}/3 • Поймано: ${hits}`;
      };
      setupRound();

      const tryCatch = () => {
        if (finished) return;
        if (pos >= zoneStart - 0.02 && pos <= zoneStart + zoneWidth + 0.02) {
          hits++;
          this.audio.playSfx('collect');
        } else {
          this.audio.playSfx('hit');
        }

        if (round >= 3) {
          finished = true;
          this.statsEl.textContent = `Раунд: 3/3 • Поймано: ${hits}`;
          if (hits >= 2) {
            flyEl.classList.add('is-caught');
            quoteEl.classList.remove('hidden');
            setTimeout(() => {
              this._showResult(true, 'Букет в руках Алёны! «Мы в любом случае поженимся!» 💐', 'bouquet');
            }, 650);
          } else {
            this._showResult(false, `Поймано ${hits} из 3. Нужны минимум 2 попадания!`, 'bouquet');
          }
        } else {
          round++;
          setupRound();
        }
      };

      const onKey = (e) => {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          tryCatch();
        }
      };
      catchBtn.addEventListener('click', tryCatch);
      window.addEventListener('keydown', onKey);
      this.cleanupFn = () => window.removeEventListener('keydown', onKey);

      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (finished) return;
        pos += dir * speed * dt;
        if (pos >= 0.98) { pos = 0.98; dir = -1; }
        if (pos <= 0.02) { pos = 0.02; dir = 1; }
        cursorEl.style.left = `${pos * 100}%`;
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    // ==================== 3. AUGUST: BIKE COURIER RUNNER ====================
    _runAugCourier() {
      this.titleEl.textContent = '🚲 Велокурьер на смене';
      this.subEl.textContent = 'Выбирай полосу (←/→ или тап по полосе): объезжай 🔩🚗, собирай 📦💰🌸 (20 сек)!';

      const canvas = document.createElement('canvas');
      canvas.width = 330;
      canvas.height = 290;
      canvas.className = 'mg-canvas';
      this.stageEl.appendChild(canvas);
      const ctx = canvas.getContext('2d');

      const boyImg = new Image();
      boyImg.src = './assets/sprites/boy_summer/up_0.png';

      let lane = 1; // 0, 1, 2
      const laneX = [68, 165, 262];
      let score = 0;
      let lives = 3;
      let timeLeft = 20;
      let spawnTimer = 0;
      let ended = false;
      const entities = [];

      const updateHud = () => {
        this.statsEl.textContent = `Заказы: ${score} • ❤️ ${'♥'.repeat(Math.max(0, lives))} • ⏱ ${Math.ceil(timeLeft)}с`;
      };
      updateHud();

      const setLane = (next) => {
        lane = Math.max(0, Math.min(2, next));
      };

      const onKey = (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') setLane(lane - 1);
        if (e.code === 'ArrowRight' || e.code === 'KeyD') setLane(lane + 1);
      };
      const onTap = (e) => {
        if (ended) return;
        const rect = canvas.getBoundingClientRect();
        const rx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        if (rx < canvas.width / 3) setLane(0);
        else if (rx < (canvas.width * 2) / 3) setLane(1);
        else setLane(2);
      };
      window.addEventListener('keydown', onKey);
      canvas.addEventListener('pointerdown', onTap);
      this.cleanupFn = () => window.removeEventListener('keydown', onKey);

      let last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (ended) return;

        timeLeft -= dt;
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 0.56 + Math.random() * 0.24;
          const isBad = Math.random() < 0.36;
          entities.push({
            lane: Math.floor(Math.random() * 3),
            y: -18,
            vy: 155 + (20 - timeLeft) * 3.5,
            bad: isBad,
            icon: isBad ? (Math.random() > 0.5 ? '🔩' : '🚗') : (['📦', '💰', '🌸'][Math.floor(Math.random() * 3)])
          });
        }

        for (let i = entities.length - 1; i >= 0; i--) {
          const ent = entities[i];
          ent.y += ent.vy * dt;
          if (ent.lane === lane && ent.y > 212 && ent.y < 258) {
            entities.splice(i, 1);
            if (ent.bad) {
              lives--;
              this.audio.playSfx('hit');
              if (lives <= 0) {
                ended = true;
                this._showResult(false, 'Шина пробита! Попробуй ещё раз объехать гвозди!', 'courier');
                return;
              }
            } else {
              score++;
              this.audio.playSfx('collect');
            }
          } else if (ent.y > 305) {
            entities.splice(i, 1);
          }
        }

        if (timeLeft <= 0) {
          ended = true;
          updateHud();
          this._showResult(true, `Смена закрыта! Собрано бонусов: ${score} 🚲✨`, 'courier');
          return;
        }

        updateHud();

        // Draw 3-lane bike road
        ctx.fillStyle = '#485063';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#6f8f52';
        ctx.fillRect(0, 0, 22, canvas.height);
        ctx.fillRect(canvas.width - 22, 0, 22, canvas.height);

        // Dashed lane lines
        ctx.fillStyle = '#f2e4c7';
        const offset = (now * 0.18) % 36;
        for (let y = -36 + offset; y < canvas.height; y += 36) {
          ctx.fillRect(114, y, 4, 18);
          ctx.fillRect(212, y, 4, 18);
        }

        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        entities.forEach((ent) => ctx.fillText(ent.icon, laneX[ent.lane], ent.y));

        const bx = laneX[lane];
        ctx.fillText('🚲', bx, 250);
        if (boyImg.complete && boyImg.naturalWidth > 0) {
          ctx.drawImage(boyImg, Math.round(bx - 21), 205, 42, 42);
        }

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    // ==================== 4. SEPTEMBER: MULTIVERSE MEMORY PAIRS ====================
    _runSepPairs() {
      this.titleEl.textContent = '🌀 Порталы мультивселенной';
      this.subEl.textContent = 'Найди все 6 пар наших общих символов!';

      const pairs = [
        { key: 'melissa', label: 'Мелисса', img: './assets/photos/melissa_cat.jpg' },
        { key: 'monster', label: 'Monster', emoji: '💚' },
        { key: 'buldak', label: 'Бульдак', emoji: '🍜' },
        { key: 'pink', label: 'Розовая', img: './assets/photos/photo_1@29-06-2026_20-31-44.jpg' },
        { key: 'pusheen', label: 'Пушин', img: './assets/photos/photo_111@25-07-2026_03-13-54.jpg' },
        { key: 'portal', label: 'Вселенная', img: './assets/photos/photo_273@09-09-2026_21-07-04.jpg' }
      ];

      const deck = pairs.concat(pairs).map((card, idx) => ({ ...card, uid: idx }));
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }

      const grid = document.createElement('div');
      grid.className = 'mg-pairs-grid';
      this.stageEl.appendChild(grid);

      let flipped = [];
      let matched = 0;
      let moves = 0;
      let locked = false;

      const updateHud = () => {
        this.statsEl.textContent = `Пары: ${matched}/6 • Ходов: ${moves}`;
      };
      updateHud();

      deck.forEach((card) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mg-pair-card';
        btn.innerHTML = `
          <span class="mg-card-back">🌀</span>
          <span class="mg-card-front">
            ${card.img ? `<img src="${card.img}" alt="${card.label}" />` : `<span class="mg-card-emoji">${card.emoji}</span>`}
            <span class="mg-card-lbl">${card.label}</span>
          </span>
        `;

        btn.addEventListener('click', () => {
          if (locked || btn.classList.contains('is-open') || btn.classList.contains('is-matched')) return;
          this.audio.playSfx('click');
          btn.classList.add('is-open');
          flipped.push({ card, btn });

          if (flipped.length === 2) {
            moves++;
            locked = true;
            const [a, b] = flipped;
            if (a.card.key === b.card.key) {
              a.btn.classList.add('is-matched');
              b.btn.classList.add('is-matched');
              matched++;
              this.audio.playSfx('collect');
              flipped = [];
              locked = false;
              updateHud();
              if (matched === 6) {
                setTimeout(() => {
                  this._showResult(true, `Все 6 пар найдены за ${moves} ходов! 🌀✨`, 'portal');
                }, 320);
              }
            } else {
              updateHud();
              setTimeout(() => {
                a.btn.classList.remove('is-open');
                b.btn.classList.remove('is-open');
                flipped = [];
                locked = false;
              }, 680);
            }
          }
        });

        grid.appendChild(btn);
      });
    }
  }

  G.MiniGameController = MiniGameController;
})();
