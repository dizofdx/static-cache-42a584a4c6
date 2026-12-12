(function () {
  const G = (window.OurGame = window.OurGame || {});

  const DIRS = ['down', 'left', 'right', 'up'];
  const SHEET_PATHS = {
    alena: './assets/sprites/alena_sheet.png',
    artyom: './assets/sprites/artyom_sheet.png',
    alena_summer: './assets/sprites/alena_summer_sheet.png',
    boy_summer: './assets/sprites/boy_summer_sheet.png',
    melissa: './assets/sprites/melissa_sheet.png'
  };

  class WorldRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.viewW = 1280;
      this.viewH = 720;

      this.camX = 0;
      this.camY = 0;

      this.sheets = {};
      this.spritesLoaded = false;
      this._loadSprites();

      this.particles = [];
      this.dustPuffs = [];
      this.petalPuffs = [];
      this.heartPuffs = [];
      this.flowers = [];
      this.wildlife = [];
      this.pebbles = [];
      this.bushes = [];
      this.benches = [];
      this.treeCoords = [];
      this.lamps = [];

      this.clickMarker = null;
      this.floatingBubbles = [];
    }

    _loadSprites() {
      let loaded = 0;
      const entries = Object.entries(SHEET_PATHS);
      entries.forEach(([key, src]) => {
        const img = new Image();
        img.src = src;
        img.onload = () => {
          loaded++;
          if (loaded >= entries.length) this.spritesLoaded = true;
        };
        this.sheets[key] = img;
      });
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.viewW = Math.max(320, Math.floor(rect.width));
      this.viewH = Math.max(320, Math.floor(rect.height));
      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);
    }

    setChapterTheme(chapter) {
      this._initParticles(chapter.theme.particleKind);
      this._initChapterNature(chapter);
    }

    _initParticles(kind) {
      this.particles = [];
      const count = kind === 'leaf' ? 46 : 38;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * 1440,
          y: Math.random() * 960,
          vx: kind === 'leaf' ? 14 + Math.random() * 18 : (Math.random() - 0.5) * 16,
          vy: kind === 'leaf' ? 16 + Math.random() * 20 : (Math.random() - 0.5) * 12,
          phase: Math.random() * Math.PI * 2,
          size: 3 + Math.floor(Math.random() * 4),
          color: kind === 'leaf'
            ? (['#e55934', '#f4a236', '#ffd166', '#c94c2c'][i % 4])
            : kind === 'bee'
              ? (i % 3 === 0 ? '#ffd54a' : '#fff8cf')
              : '#ffe885'
        });
      }
      this.dustPuffs = [];
      this.petalPuffs = [];
      this.heartPuffs = [];
    }

    _initChapterNature(chapter) {
      // Deterministic pseudo-random per chapter
      let seed = (chapter.index + 1) * 9187;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };

      this.treeCoords = [
        [105, 145], [345, 140], [720, 145], [1335, 165],
        [115, 845], [470, 845], [1310, 835], [1360, 625],
        [80, 395], [645, 225]
      ];
      if (chapter.id === 'august') {
        this.treeCoords.push([840, 240], [1030, 825], [1260, 225]);
      }

      this.bushes = [];
      for (let i = 0; i < 16; i++) {
        const bx = 90 + rand() * 1260;
        const by = 90 + rand() * 780;
        if (this._nearAnyTarget(chapter, bx, by, 70)) continue;
        this.bushes.push({
          x: bx,
          y: by,
          hasBerries: rand() > 0.5,
          berryColor: chapter.id === 'september' ? '#e85d3f' : '#ff8fb1'
        });
      }

      this.benches = chapter.id === 'june'
        ? [{ x: 750, y: 495 }, { x: 525, y: 270 }]
        : chapter.id === 'july'
          ? [{ x: 485, y: 505 }, { x: 775, y: 425 }]
          : chapter.id === 'august'
            ? [{ x: 750, y: 430 }, { x: 1085, y: 590 }]
            : [{ x: 700, y: 645 }, { x: 350, y: 470 }];

      this.lamps = chapter.id === 'july'
        ? [[485, 470], [675, 445], [840, 480]]
        : [[510, 365], [740, 365], [990, 420]];

      // Pebbles along paths
      this.pebbles = [];
      const pathPts = this._getChapterPathPoints(chapter);
      for (let i = 0; i < pathPts.length - 1; i++) {
        const a = pathPts[i];
        const b = pathPts[i + 1];
        for (let k = 0; k < 5; k++) {
          const t = rand();
          const px = a.x + (b.x - a.x) * t + (rand() - 0.5) * 86;
          const py = a.y + (b.y - a.y) * t + (rand() - 0.5) * 86;
          this.pebbles.push({ x: px, y: py, w: 4 + Math.floor(rand() * 5), h: 3 + Math.floor(rand() * 3) });
        }
      }

      // Interactive colorful flower patches
      const flowerColors = chapter.id === 'september'
        ? ['#fff9e6', '#ff9ebb', '#ffd166', '#e07a5f']
        : ['#ffffff', '#ff99c8', '#ffd95a', '#7ec8ff'];
      this.flowers = [];
      for (let i = 0; i < 88; i++) {
        const fx = 60 + rand() * (chapter.worldW - 120);
        const fy = 75 + rand() * (chapter.worldH - 135);
        // Avoid indoor rooms & river
        if (chapter.id === 'june' && fx < 325 && fy > 505 && fy < 755) continue;
        if (chapter.id === 'september' && fx > 995 && fy > 165 && fy < 450) continue;
        if (chapter.id === 'july' && fx > 450 && fx < 950 && fy > 780) continue;
        this.flowers.push({
          x: fx,
          y: fy,
          color: flowerColors[i % flowerColors.length],
          center: i % 4 === 0 ? '#ffd24a' : '#fff3a8',
          phase: rand() * Math.PI * 2,
          bend: 0,
          cooldown: 0
        });
      }

      // Wildlife: butterflies & grass birds
      this.wildlife = [];
      const bColors = ['#ff9ebb', '#ffe066', '#98e2ff', '#d4b5ff'];
      for (let i = 0; i < 7; i++) {
        this.wildlife.push({
          kind: 'butterfly',
          x: 140 + rand() * 1160,
          y: 120 + rand() * 720,
          homeX: 0,
          homeY: 0,
          vx: (rand() - 0.5) * 28,
          vy: (rand() - 0.5) * 20,
          phase: rand() * Math.PI * 2,
          color: bColors[i % bColors.length],
          fleeTimer: 0
        });
      }
      for (let i = 0; i < 5; i++) {
        const bx = 180 + rand() * 1080;
        const by = 160 + rand() * 640;
        this.wildlife.push({
          kind: 'bird',
          x: bx,
          y: by,
          homeX: bx,
          homeY: by,
          vx: 0,
          vy: 0,
          phase: rand() * Math.PI * 2,
          color: chapter.id === 'september' ? '#c97b53' : '#7b8fa1',
          fleeTimer: 0
        });
      }
    }

    _nearAnyTarget(chapter, x, y, minDist) {
      if (Math.hypot(x - chapter.chestPos.x, y - chapter.chestPos.y) < minDist) return true;
      for (const n of chapter.nodes) {
        if (Math.hypot(x - n.x, y - n.y) < minDist) return true;
      }
      return false;
    }

    addClickMarker(x, y) {
      this.clickMarker = { x, y, life: 0.55 };
    }

    addFloatingBubble(x, y, text) {
      this.floatingBubbles.push({
        x,
        y,
        text,
        life: 3.1,
        maxLife: 3.1
      });
    }

    spawnDust(x, y) {
      if (this.dustPuffs.length > 40) return;
      this.dustPuffs.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 2 + (Math.random() - 0.5) * 5,
        vx: (Math.random() - 0.5) * 18,
        vy: -8 - Math.random() * 10,
        size: 4 + Math.random() * 3,
        life: 0.42,
        maxLife: 0.42
      });
    }

    spawnHugHearts(x, y) {
      const icons = ['💟', '❤️', '💗', '✨'];
      for (let i = 0; i < 9; i++) {
        this.heartPuffs.push({
          x: x + (Math.random() - 0.5) * 38,
          y: y - 48 + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 34,
          vy: -36 - Math.random() * 28,
          icon: icons[i % icons.length],
          life: 1.4,
          maxLife: 1.4
        });
      }
    }

    updateEffects(dt, chapter, player, partner) {
      const W = chapter.worldW;
      const H = chapter.worldH;
      const kind = chapter.theme.particleKind;

      for (const p of this.particles) {
        p.phase += dt * 2.4;
        if (kind === 'leaf') {
          p.x += (p.vx + Math.sin(p.phase) * 12) * dt;
          p.y += p.vy * dt;
          if (p.x > W + 20) p.x = -20;
          if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        } else {
          p.x += (p.vx + Math.cos(p.phase) * 8) * dt;
          p.y += (p.vy + Math.sin(p.phase * 1.3) * 8) * dt;
          if (p.x < 0) p.x += W;
          if (p.x > W) p.x -= W;
          if (p.y < 0) p.y += H;
          if (p.y > H) p.y -= H;
        }
      }

      // Flowers bend & shed petals when characters walk past
      for (const fl of this.flowers) {
        if (fl.cooldown > 0) fl.cooldown -= dt;
        fl.bend *= Math.exp(-6 * dt);
        for (const ent of [player, partner]) {
          if (!ent || !ent.moving) continue;
          const dx = fl.x - ent.x;
          const dy = fl.y - ent.y;
          if (dx * dx + dy * dy < 680) {
            fl.bend = (dx >= 0 ? 1 : -1) * 0.45;
            if (fl.cooldown <= 0) {
              fl.cooldown = 0.7;
              const pCount = 1 + (Math.random() > 0.5 ? 1 : 0);
              for (let k = 0; k < pCount; k++) {
                this.petalPuffs.push({
                  x: fl.x,
                  y: fl.y - 6,
                  vx: (Math.random() - 0.5) * 32,
                  vy: -22 - Math.random() * 18,
                  color: fl.color,
                  life: 0.75,
                  maxLife: 0.75
                });
              }
            }
          }
        }
      }

      // Wildlife (butterflies & birds fleeing on approach)
      for (const w of this.wildlife) {
        w.phase += dt * 7;
        const dPlayer = Math.hypot(w.x - player.x, w.y - player.y);
        if (dPlayer < 85 && w.fleeTimer <= 0) {
          w.fleeTimer = 2.2;
          const ang = Math.atan2(w.y - player.y, w.x - player.x) + (Math.random() - 0.5) * 0.5;
          const spd = w.kind === 'bird' ? 145 : 85;
          w.vx = Math.cos(ang) * spd;
          w.vy = Math.sin(ang) * spd - (w.kind === 'bird' ? 45 : 0);
        }
        if (w.fleeTimer > 0) {
          w.fleeTimer -= dt;
          w.x += w.vx * dt;
          w.y += w.vy * dt;
          if (w.kind === 'bird') w.vy += 12 * dt;
        } else if (w.kind === 'butterfly') {
          w.x += (w.vx + Math.sin(w.phase * 0.35) * 14) * dt;
          w.y += (w.vy + Math.cos(w.phase * 0.45) * 12) * dt;
        } else {
          // Hop gently near ground spot
          if (Math.hypot(w.x - w.homeX, w.y - w.homeY) > 120) {
            w.x += (w.homeX - w.x) * 0.4 * dt;
            w.y += (w.homeY - w.y) * 0.4 * dt;
          }
        }
        if (w.x < 30) w.x = W - 40;
        if (w.x > W - 30) w.x = 40;
        if (w.y < 30) w.y = H - 40;
        if (w.y > H - 30) w.y = 40;
      }

      const updateList = (arr, grav) => {
        for (let i = arr.length - 1; i >= 0; i--) {
          const item = arr[i];
          item.life -= dt;
          item.x += item.vx * dt;
          item.y += item.vy * dt;
          if (grav) item.vy += grav * dt;
          if (item.life <= 0) arr.splice(i, 1);
        }
      };
      updateList(this.dustPuffs, 0);
      updateList(this.petalPuffs, 34);
      updateList(this.heartPuffs, -8);

      if (this.clickMarker) {
        this.clickMarker.life -= dt;
        if (this.clickMarker.life <= 0) this.clickMarker = null;
      }

      for (let i = this.floatingBubbles.length - 1; i >= 0; i--) {
        this.floatingBubbles[i].life -= dt;
        this.floatingBubbles[i].y -= 10 * dt;
        if (this.floatingBubbles[i].life <= 0) {
          this.floatingBubbles.splice(i, 1);
        }
      }
    }

    updateCamera(targetX, targetY, worldW, worldH, dt) {
      const desiredX = Math.max(0, Math.min(worldW - this.viewW, targetX - this.viewW / 2));
      const desiredY = Math.max(0, Math.min(worldH - this.viewH, targetY - this.viewH / 2));
      const finalX = this.viewW >= worldW ? -(this.viewW - worldW) / 2 : desiredX;
      const finalY = this.viewH >= worldH ? -(this.viewH - worldH) / 2 : desiredY;
      const alpha = 1 - Math.exp(-8 * dt);
      this.camX += (finalX - this.camX) * alpha;
      this.camY += (finalY - this.camY) * alpha;
    }

    screenToWorld(sx, sy) {
      return {
        x: sx + this.camX,
        y: sy + this.camY
      };
    }

    render(state) {
      const ctx = this.ctx;
      const {
        chapter, player, partner, leadChar, outfitMode,
        melissa, ambientNpcs, time, viewedSet, nearbyTarget, isTitle
      } = state;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.imageSmoothingEnabled = false;

      ctx.fillStyle = '#1b1722';
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      ctx.save();
      ctx.translate(-Math.round(this.camX), -Math.round(this.camY));

      // 1. Ground tiles, paths, pebbles
      this._drawGroundAndPaths(ctx, chapter, time);

      // 2. Chapter landmarks (rooms, river, rails, portal)
      this._drawChapterEnvironment(ctx, chapter, time);

      // 3. Flowers on lawns
      this._drawFlowers(ctx, time);

      // 4. Click destination marker
      if (this.clickMarker) {
        const t = this.clickMarker.life / 0.55;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 125, ${t})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.clickMarker.x, this.clickMarker.y, 8 + (1 - t) * 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Dust puffs under feet
      for (const d of this.dustPuffs) {
        const a = Math.max(0, d.life / d.maxLife) * 0.55;
        ctx.fillStyle = `rgba(247, 238, 218, ${a})`;
        ctx.fillRect(Math.round(d.x - d.size / 2), Math.round(d.y - d.size / 2), Math.round(d.size), Math.round(d.size));
      }

      // 6. Depth-sorted drawables
      const drawables = [];
      this._collectSceneryDrawables(chapter, time, drawables);

      // Ambient villagers
      (ambientNpcs || []).forEach((npc) => {
        drawables.push({
          y: npc.y,
          draw: () => this._drawMiniChibi(ctx, npc, time, false, false)
        });
      });

      // Interactive Meme NPCs
      (chapter.memeNpcs || []).forEach((npc) => {
        const isNearNpc = nearbyTarget && nearbyTarget.id === npc.id;
        drawables.push({
          y: npc.y,
          draw: () => this._drawMiniChibi(ctx, npc, time, !isTitle, isNearNpc)
        });
      });

      // Memory & Minigame Nodes (skip cat node drawing if living Melissa renders directly)
      chapter.nodes.forEach((node) => {
        if (node.kind === 'cat' && melissa) {
          drawables.push({
            y: melissa.y,
            draw: () => this._drawLivingMelissa(ctx, melissa, node, time, viewedSet.has(node.id), nearbyTarget && nearbyTarget.id === node.id, isTitle)
          });
          return;
        }
        drawables.push({
          y: node.y,
          draw: () => this._drawMemoryNode(ctx, node, time, viewedSet.has(node.id), nearbyTarget && nearbyTarget.id === node.id, isTitle)
        });
      });

      // Chapter Chest
      const chestTargetId = `chest_${chapter.id}`;
      drawables.push({
        y: chapter.chestPos.y,
        draw: () => this._drawChest(
          ctx,
          chapter.chestPos.x,
          chapter.chestPos.y,
          chapter.monthTitle,
          time,
          nearbyTarget && nearbyTarget.id === chestTargetId,
          isTitle
        )
      });

      // Partner & Player with selected outfit
      const partnerChar = leadChar === 'alena' ? 'artyom' : 'alena';
      drawables.push({
        y: partner.y,
        draw: () => this._drawCharacter(ctx, partnerChar, outfitMode, partner, time, isTitle)
      });
      drawables.push({
        y: player.y,
        draw: () => this._drawCharacter(ctx, leadChar, outfitMode, player, time, isTitle)
      });

      drawables.sort((a, b) => a.y - b.y);
      for (const item of drawables) {
        item.draw();
      }

      // 7. Wildlife (butterflies & birds)
      this._drawWildlife(ctx, time);

      // 8. Petals, ambient particles, hug hearts
      for (const pt of this.petalPuffs) {
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 4, 3);
      }
      ctx.globalAlpha = 1;

      this._drawParticles(ctx, chapter, time);

      ctx.save();
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      for (const h of this.heartPuffs) {
        ctx.globalAlpha = Math.min(1, h.life / 0.5);
        ctx.fillText(h.icon, h.x, h.y);
      }
      ctx.restore();

      // 9. Floating speech bubbles
      this._drawFloatingBubbles(ctx);

      // 10. Atmospheric tint
      ctx.fillStyle = chapter.theme.ambientTint;
      ctx.fillRect(0, 0, chapter.worldW, chapter.worldH);

      ctx.restore();
      ctx.restore();
    }

    _drawGroundAndPaths(ctx, chapter, time) {
      const W = chapter.worldW;
      const H = chapter.worldH;
      const tile = 48;

      for (let y = 0; y < H; y += tile) {
        for (let x = 0; x < W; x += tile) {
          const checker = ((x / tile) + (y / tile)) % 2 === 0;
          ctx.fillStyle = checker ? chapter.theme.groundA : chapter.theme.groundB;
          ctx.fillRect(x, y, tile, tile);

          const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
          if (hash % 5 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.fillRect(x + (hash % 30) + 6, y + ((hash >> 4) % 28) + 6, 4, 4);
          }
        }
      }

      const points = this._getChapterPathPoints(chapter);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.strokeStyle = chapter.theme.pathEdge;
      ctx.lineWidth = 76;
      ctx.beginPath();
      points.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      ctx.strokeStyle = chapter.theme.pathColor;
      ctx.lineWidth = 60;
      ctx.stroke();

      // Pebbles along roadsides
      ctx.fillStyle = 'rgba(128, 108, 86, 0.45)';
      for (const pb of this.pebbles) {
        ctx.fillRect(Math.round(pb.x), Math.round(pb.y), pb.w, pb.h);
      }

      // Golden breadcrumb dots
      ctx.fillStyle = 'rgba(255, 224, 120, 0.72)';
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const steps = Math.max(2, Math.floor(dist / 42));
        for (let s = 1; s < steps; s++) {
          const px = a.x + ((b.x - a.x) * s) / steps;
          const py = a.y + ((b.y - a.y) * s) / steps;
          const pulse = 3 + Math.sin(time * 3 + s) * 0.8;
          ctx.fillRect(px - pulse / 2, py - pulse / 2, pulse, pulse);
        }
      }
      ctx.restore();
    }

    _drawFlowers(ctx, time) {
      for (const fl of this.flowers) {
        const sway = Math.sin(time * 2.2 + fl.phase) * 0.14 + fl.bend;
        ctx.save();
        ctx.translate(Math.round(fl.x), Math.round(fl.y));
        ctx.rotate(sway);
        // Stem
        ctx.fillStyle = '#3f7835';
        ctx.fillRect(-1, -7, 2, 7);
        // Petals
        ctx.fillStyle = fl.color;
        ctx.fillRect(-4, -10, 8, 4);
        ctx.fillRect(-2, -12, 4, 8);
        // Center
        ctx.fillStyle = fl.center;
        ctx.fillRect(-1, -9, 2, 2);
        ctx.restore();
      }
    }

    _getChapterPathPoints(chapter) {
      if (chapter.id === 'june') {
        return [
          { x: 190, y: 615 }, { x: 240, y: 380 }, { x: 425, y: 505 },
          { x: 660, y: 400 }, { x: 845, y: 615 }, { x: 870, y: 350 },
          { x: 1125, y: 265 }, { x: 1120, y: 690 }, { x: 1245, y: 485 }
        ];
      }
      if (chapter.id === 'july') {
        return [
          { x: 205, y: 505 }, { x: 240, y: 295 }, { x: 430, y: 365 },
          { x: 335, y: 650 }, { x: 615, y: 525 }, { x: 785, y: 285 },
          { x: 960, y: 445 }, { x: 945, y: 625 }, { x: 690, y: 760 },
          { x: 1125, y: 365 }, { x: 1290, y: 485 }
        ];
      }
      if (chapter.id === 'august') {
        return [
          { x: 185, y: 500 }, { x: 225, y: 315 }, { x: 410, y: 520 },
          { x: 395, y: 675 }, { x: 490, y: 395 }, { x: 685, y: 535 },
          { x: 965, y: 300 }, { x: 985, y: 650 }, { x: 1170, y: 500 },
          { x: 1290, y: 485 }
        ];
      }
      return [
        { x: 185, y: 500 }, { x: 270, y: 350 }, { x: 410, y: 645 },
        { x: 560, y: 325 }, { x: 785, y: 480 }, { x: 1080, y: 380 },
        { x: 1120, y: 710 }, { x: 1295, y: 525 }
      ];
    }

    _drawChapterEnvironment(ctx, chapter, time) {
      if (chapter.id === 'june') {
        this._drawPixelBox(ctx, 70, 520, 240, 220, '#8d5b3e', '#593421');
        ctx.fillStyle = '#b98352';
        ctx.fillRect(82, 532, 216, 196);
        this._drawPixelBox(ctx, 125, 600, 130, 95, '#f3a6b8', '#7a354a');
        this._drawPixelBox(ctx, 90, 540, 92, 54, '#f7f1e3', '#241b29');
        ctx.fillStyle = '#9a78c9';
        ctx.fillRect(114, 544, 64, 46);
        this._drawSign(ctx, 190, 512, 'УЮТНАЯ КОМНАТА', '#fbeec9');

        this._drawBuilding(ctx, 845, 118, 150, 102, '#fff5f5', '#c82838', 'КБ • 79₽', time);
        this._drawBuilding(ctx, 1035, 112, 165, 102, '#fff4e6', '#ef6c22', 'ДОДО • ВИНКС', time);
      } else if (chapter.id === 'july') {
        this._drawBuilding(ctx, 145, 125, 175, 88, '#edf4ff', '#3a6db5', 'ПЕДИНСТИТУТ', time);
        ctx.fillStyle = '#3c8ec9';
        ctx.fillRect(460, 790, 480, 140);
        ctx.fillStyle = '#6eb9ec';
        for (let wx = 480; wx < 910; wx += 64) {
          const waveX = wx + Math.sin(time * 2 + wx) * 8;
          ctx.fillRect(waveX, 825, 28, 4);
          ctx.fillRect(waveX + 18, 865, 22, 4);
        }
        this._drawPixelBox(ctx, 645, 835 + Math.sin(time * 2.5) * 4, 72, 24, '#ff7e5f', '#241b29');
        this._drawSign(ctx, 680, 815, 'РЕКА И САП', '#d8f1ff');

        // Samara wedding arch with roses
        ctx.fillStyle = '#f8d3e0';
        ctx.fillRect(865, 515, 110, 18);
        ctx.fillRect(865, 515, 14, 65);
        ctx.fillRect(961, 515, 14, 65);
        ctx.fillStyle = '#ff6d9c';
        ctx.fillRect(872, 518, 8, 8);
        ctx.fillRect(916, 518, 8, 8);
        ctx.fillRect(960, 518, 8, 8);
        this._drawSign(ctx, 920, 502, 'САМАРА 💐', '#ffe5ee');

        // Tram tracks & animated red tram
        ctx.fillStyle = '#5c5566';
        ctx.fillRect(920, 180, 500, 26);
        ctx.fillStyle = '#c4c0cc';
        ctx.fillRect(920, 185, 500, 4);
        ctx.fillRect(920, 198, 500, 4);
        const tramX = 950 + ((Math.sin(time * 0.55) + 1) * 0.5) * 320;
        this._drawPixelBox(ctx, tramX, 146, 116, 46, '#d93d4a', '#241b29');
        ctx.fillStyle = '#ffe999';
        ctx.fillRect(tramX + 12, 156, 20, 16);
        ctx.fillRect(tramX + 42, 156, 20, 16);
        ctx.fillRect(tramX + 72, 156, 20, 16);
        this._drawSign(ctx, 1170, 134, 'ТРАМВАЙ → ЦЕНТРАЛЬНАЯ', '#fff0d6');
      } else if (chapter.id === 'august') {
        this._drawBuilding(ctx, 340, 160, 178, 96, '#eef2ff', '#4b5cc4', 'СИТИМОЛЛ • ШАУРМА', time);
        this._drawBuilding(ctx, 565, 335, 155, 88, '#e8f1ff', '#1b5bb8', 'ЛЕНТА', time);
        ctx.fillStyle = '#4e7940';
        ctx.fillRect(795, 0, 18, 960);

        this._drawBuilding(ctx, 885, 108, 165, 90, '#f6dfb8', '#8c5a3c', 'УСАКЛА • 300Л МЁДА', time);
        for (let i = 0; i < 3; i++) {
          this._drawPixelBox(ctx, 1075 + i * 48, 215, 34, 38, '#f2b838', '#241b29');
          ctx.fillStyle = '#754d1d';
          ctx.fillRect(1086 + i * 48, 238, 12, 8);
        }
        this._drawPixelBox(ctx, 845, 420, 110, 22, '#6d472e', '#241b29');
        ctx.fillStyle = '#536275';
        ctx.fillRect(1172, 235, 10, 95);
        const ping = Math.sin(time * 5) > 0;
        ctx.fillStyle = ping ? '#5dff9e' : '#2fb364';
        ctx.fillRect(1170, 225, 14, 12);
        this._drawSign(ctx, 1177, 212, '📶 СВЯЗЬ!', '#dcffea');
      } else if (chapter.id === 'september') {
        this._drawBuilding(ctx, 430, 105, 215, 102, '#f9e3c6', '#a8473c', 'ШКОЛА • ОБЖ', time);
        const px = 785;
        const py = 470;
        for (let ring = 4; ring >= 1; ring--) {
          const r = ring * 14 + Math.sin(time * 4 + ring) * 3;
          ctx.fillStyle = ring % 2 === 0 ? '#57ff6a' : '#1fa845';
          ctx.beginPath();
          ctx.ellipse(px, py, r, r * 0.65, time * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }

        this._drawPixelBox(ctx, 1005, 175, 340, 260, '#a66a46', '#4a2b1d');
        ctx.fillStyle = '#c9935f';
        ctx.fillRect(1020, 190, 310, 230);
        this._drawPixelBox(ctx, 1135, 265, 190, 130, '#e396a8', '#7a354a');
        this._drawPixelBox(ctx, 1035, 205, 105, 58, '#fff7e8', '#241b29');
        ctx.fillStyle = '#c86472';
        ctx.fillRect(1062, 209, 74, 50);
        this._drawPixelBox(ctx, 1170, 200, 88, 46, '#6e452d', '#241b29');
        this._drawPixelBox(ctx, 1192, 204, 44, 28, '#2b2d42', '#111');
        ctx.fillStyle = '#ff6b9d';
        ctx.fillRect(1198, 210, 32, 14);
        this._drawSign(ctx, 1214, 188, 'БРАЙН МАПС 🎬', '#fff2f7');
      }
    }

    _collectSceneryDrawables(chapter, time, out) {
      const treePalette = chapter.id === 'september'
        ? ['#a84623', '#d6692c', '#f2a134', '#ffd166']
        : ['#2c5933', '#3f7a44', '#589c54', '#7bc46a'];

      this.treeCoords.forEach(([tx, ty]) => {
        out.push({
          y: ty,
          draw: () => this._drawTree(this.ctx, tx, ty, treePalette, time)
        });
      });

      this.bushes.forEach((b) => {
        out.push({
          y: b.y,
          draw: () => this._drawBush(this.ctx, b, treePalette, time)
        });
      });

      this.benches.forEach((bn) => {
        out.push({
          y: bn.y,
          draw: () => this._drawBench(this.ctx, bn.x, bn.y)
        });
      });

      this.lamps.forEach(([lx, ly]) => {
        out.push({
          y: ly,
          draw: () => this._drawLamp(this.ctx, lx, ly, time)
        });
      });

      if (chapter.id === 'july') {
        out.push({
          y: 590,
          draw: () => {
            this._drawPixelBox(this.ctx, 520, 575, 46, 22, '#b8473b', '#241b29');
            this._drawSign(this.ctx, 543, 565, 'САНКИ В ИЮЛЕ?!', '#fff4cc');
          }
        });
      }
    }

    _drawTree(ctx, x, y, pal, time) {
      const sway = Math.sin(time * 1.8 + x * 0.02) * 1.8;
      // Soft ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 30, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk with slight root flare
      this._drawPixelBox(ctx, x - 9, y - 30, 18, 30, '#6e452b', '#241b29');
      ctx.fillStyle = '#8b5a3c';
      ctx.fillRect(x - 5, y - 28, 6, 26);

      // Multi-layered fluffy pixel foliage canopy
      const drawCluster = (cx, cy, r, fill) => {
        ctx.fillStyle = '#241b29';
        ctx.beginPath();
        ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCluster(x - 18 + sway * 0.6, y - 48, 22, pal[0]);
      drawCluster(x + 18 + sway * 0.6, y - 48, 22, pal[0]);
      drawCluster(x + sway, y - 68, 27, pal[1]);
      ctx.fillStyle = pal[2];
      ctx.beginPath();
      ctx.arc(x - 5 + sway, y - 70, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal[3];
      ctx.fillRect(Math.round(x - 10 + sway), y - 82, 12, 8);
    }

    _drawBush(ctx, b, pal, time) {
      const sway = Math.sin(time * 2.1 + b.x * 0.03) * 1.1;
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 2, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#241b29';
      ctx.beginPath();
      ctx.arc(b.x - 8 + sway, b.y - 7, 11, 0, Math.PI * 2);
      ctx.arc(b.x + 8 + sway, b.y - 7, 11, 0, Math.PI * 2);
      ctx.arc(b.x + sway, b.y - 14, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal[1];
      ctx.beginPath();
      ctx.arc(b.x - 8 + sway, b.y - 7, 8, 0, Math.PI * 2);
      ctx.arc(b.x + 8 + sway, b.y - 7, 8, 0, Math.PI * 2);
      ctx.arc(b.x + sway, b.y - 14, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal[2];
      ctx.fillRect(Math.round(b.x - 4 + sway), b.y - 18, 8, 6);
      if (b.hasBerries) {
        ctx.fillStyle = b.berryColor;
        ctx.fillRect(Math.round(b.x - 8 + sway), b.y - 10, 4, 4);
        ctx.fillRect(Math.round(b.x + 5 + sway), b.y - 12, 4, 4);
      }
    }

    _drawBench(ctx, x, y) {
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(x - 24, y + 2, 48, 8);
      this._drawPixelBox(ctx, x - 22, y - 20, 44, 10, '#a66d42', '#241b29');
      this._drawPixelBox(ctx, x - 24, y - 10, 48, 10, '#c48352', '#241b29');
      ctx.fillStyle = '#332d3b';
      ctx.fillRect(x - 18, y, 5, 6);
      ctx.fillRect(x + 13, y, 5, 6);
    }

    _drawLamp(ctx, x, y, time) {
      const pulse = 54 + Math.sin(time * 2.5 + x) * 4;
      const grad = ctx.createRadialGradient(x, y - 52, 4, x, y - 52, pulse);
      grad.addColorStop(0, 'rgba(255, 240, 150, 0.55)');
      grad.addColorStop(0.5, 'rgba(255, 224, 118, 0.20)');
      grad.addColorStop(1, 'rgba(255, 224, 118, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y - 52, pulse, 0, Math.PI * 2);
      ctx.fill();

      this._drawPixelBox(ctx, x - 4, y - 54, 8, 54, '#363240', '#1a1721');
      this._drawPixelBox(ctx, x - 11, y - 66, 22, 15, '#ffe97f', '#1a1721');
      ctx.fillStyle = '#fff9d6';
      ctx.fillRect(x - 6, y - 62, 12, 6);
    }

    _drawBuilding(ctx, x, y, w, h, wall, roof, label, time) {
      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 6, y + h - 4, w, 10);

      // Wall
      this._drawPixelBox(ctx, x, y, w, h, wall, '#241b29');

      // Shingled roof (stepped tile lines)
      this._drawPixelBox(ctx, x - 8, y - 20, w + 16, 30, roof, '#241b29');
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(x - 6, y - 10, w + 12, 3);
      ctx.fillRect(x - 6, y - 1, w + 12, 3);
      for (let tx = x; tx < x + w; tx += 18) {
        ctx.fillRect(tx, y - 18, 2, 26);
      }

      // Warm glowing windows with mullions
      const drawWin = (wx, wy) => {
        const glow = 0.22 + Math.sin(time * 2 + wx) * 0.04;
        ctx.fillStyle = `rgba(255, 226, 130, ${glow})`;
        ctx.fillRect(wx - 4, wy - 4, 36, 36);
        this._drawPixelBox(ctx, wx, wy, 28, 28, '#ffe285', '#241b29');
        ctx.fillStyle = '#fff7d4';
        ctx.fillRect(wx + 3, wy + 3, 10, 10);
        ctx.fillStyle = '#241b29';
        ctx.fillRect(wx + 13, wy, 2, 28);
        ctx.fillRect(wx, wy + 13, 28, 2);
      };
      drawWin(x + 16, y + 26);
      drawWin(x + w - 44, y + 26);

      // Door & cozy mat
      this._drawPixelBox(ctx, x + w / 2 - 14, y + h - 42, 28, 42, '#7c4c30', '#241b29');
      ctx.fillStyle = '#f6c445';
      ctx.fillRect(x + w / 2 + 6, y + h - 22, 4, 4);
      ctx.fillStyle = '#c47b56';
      ctx.fillRect(x + w / 2 - 12, y + h + 2, 24, 6);

      this._drawSign(ctx, x + w / 2, y - 28, label, '#fff9e6');
    }

    _drawPixelBox(ctx, x, y, w, h, fill, stroke) {
      ctx.fillStyle = fill;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.strokeRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    _drawSign(ctx, cx, y, text, bg) {
      ctx.save();
      ctx.font = 'bold 12px "Pixelify Sans", monospace';
      const w = Math.ceil(ctx.measureText(text).width) + 14;
      const x = Math.round(cx - w / 2);
      const top = Math.round(y - 16);
      ctx.fillStyle = bg;
      ctx.fillRect(x, top, w, 19);
      ctx.strokeStyle = '#241b29';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, top, w, 19);
      ctx.fillStyle = '#241b29';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, top + 10);
      ctx.restore();
    }

    _drawMiniChibi(ctx, npc, time, showLabel, isNear) {
      const x = npc.x;
      const y = npc.y;
      const isSit = npc.mode === 'sit';
      const isWalk = npc.mode === 'walk';
      const h = npc.tall ? 58 : 42;
      const w = npc.tall ? 26 : 20;
      const bob = isWalk ? Math.abs(Math.sin(time * 7 + x * 0.05)) * 2.5 : Math.sin(time * 2.5 + x * 0.04) * 1;

      ctx.save();
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (isNear) {
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 22, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Legs
      if (!isSit) {
        const stride = isWalk ? Math.sin(time * 7) * 3 : 0;
        this._drawPixelBox(ctx, x - 7, y - 14 + stride * 0.4, 6, 14, npc.pants, '#241b29');
        this._drawPixelBox(ctx, x + 1, y - 14 - stride * 0.4, 6, 14, npc.pants, '#241b29');
      }

      // Torso
      const torsoTop = y - (isSit ? 26 : h - 18) - bob;
      this._drawPixelBox(ctx, x - w / 2, torsoTop, w, npc.tall ? 26 : 18, npc.shirt, '#241b29');

      // Head
      const headTop = torsoTop - 18;
      this._drawPixelBox(ctx, x - 9, headTop, 18, 17, '#f7d5b8', '#241b29');
      // Hair or shiny bald Toretto
      if (npc.bald) {
        ctx.fillStyle = '#fff5ea';
        ctx.fillRect(x - 5, headTop + 3, 6, 3);
      } else {
        ctx.fillStyle = npc.hair || '#4a3222';
        ctx.fillRect(x - 10, headTop - 3, 20, 8);
      }
      // Eyes
      ctx.fillStyle = '#1f1b24';
      ctx.fillRect(x - 5, headTop + 8, 3, 3);
      ctx.fillRect(x + 2, headTop + 8, 3, 3);

      // Girls holding flowers in August
      if (npc.giftFlower) {
        ctx.font = '13px sans-serif';
        ctx.fillText('🌸', x - 14, torsoTop + 6);
      }

      if (showLabel && npc.label) {
        this._drawSign(
          ctx,
          x,
          headTop - 10,
          isNear ? `[E] ${npc.label}` : npc.label,
          isNear ? '#ffe07d' : '#fff5f8'
        );
      }
      ctx.restore();
    }

    _drawLivingMelissa(ctx, melissa, node, time, isViewed, isNear, isTitle) {
      const x = melissa.x;
      const y = melissa.y;
      ctx.save();
      if (isNear) {
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(x, y + 3, 32, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      const rowIdx = melissa.mode === 'sleep'
        ? 3
        : melissa.mode === 'walk'
          ? (melissa.dir === 'left' ? 1 : 2)
          : 0;
      const fps = melissa.mode === 'walk' ? 6 : 2.2;
      const frame = Math.floor(melissa.animTime * fps) % 4;
      const sheet = this.sheets.melissa;
      const size = 56;
      if (sheet && sheet.complete && sheet.naturalWidth > 0) {
        ctx.drawImage(sheet, frame * 256, rowIdx * 256, 256, 256, Math.round(x - size / 2), Math.round(y - size + 6), size, size);
      }

      // Sleeping Zzz particles
      if (melissa.mode === 'sleep') {
        const zOff = (time * 16) % 24;
        ctx.font = 'bold 12px "Pixelify Sans", monospace';
        ctx.fillStyle = '#fff9e6';
        ctx.strokeStyle = '#241b29';
        ctx.lineWidth = 3;
        const zx = x + 16 + Math.sin(time * 2) * 3;
        const zy = y - 24 - zOff;
        ctx.strokeText('Zzz', zx, zy);
        ctx.fillText('Zzz', zx, zy);
      }

      if (!isTitle) {
        this._drawSign(
          ctx,
          x,
          y - 52,
          isNear ? '[E] Мелисса 🐾' : 'Мелисса 🐾',
          isNear ? '#ffe07d' : (isViewed ? '#dff5e3' : '#fff5f8')
        );
      }
      ctx.restore();
    }

    _drawMemoryNode(ctx, node, time, isViewed, isNear, isTitle) {
      const phase = node.x * 0.013 + node.y * 0.007;
      const bob = Math.sin(time * 3.0 + phase) * 3.8;
      const tilt = Math.sin(time * 2.3 + phase) * 0.11; // ±6.3 deg pendulum

      ctx.save();
      if (isNear) {
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(node.x, node.y + 4, 34 + Math.sin(time * 7) * 3, 20 + Math.sin(time * 7) * 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = isViewed ? 'rgba(72, 157, 88, 0.25)' : 'rgba(255, 193, 214, 0.34)';
        ctx.beginPath();
        ctx.ellipse(node.x, node.y + 4, 24, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Orbiting sparkles around unviewed nodes and minigames
      if (!isViewed || node.kind === 'minigame' || node.kind === 'finale') {
        const spColor = node.kind === 'minigame' ? '#ff9ebb' : '#ffe066';
        for (let i = 0; i < 3; i++) {
          const ang = time * 2.4 + phase + (i * Math.PI * 2) / 3;
          const sx = node.x + Math.cos(ang) * 26;
          const sy = node.y - 24 + Math.sin(ang) * 14 + bob;
          ctx.fillStyle = i === 1 ? '#d7b8ff' : spColor;
          ctx.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
        }
      }

      // Tilted & bobbing icon pedestal
      ctx.save();
      ctx.translate(node.x, node.y - 24 + bob);
      ctx.rotate(tilt);

      if (node.kind === 'finale') {
        const pulse = 36 + Math.sin(time * 4) * 8;
        ctx.fillStyle = 'rgba(255, 224, 125, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, pulse, 0, Math.PI * 2);
        ctx.fill();
        this._drawPixelBox(ctx, -24, -18, 48, 40, '#e33b4f', '#241b29');
        ctx.fillStyle = '#f6c445';
        ctx.fillRect(-5, -18, 10, 40);
        ctx.fillRect(-24, -2, 48, 8);
      } else {
        const bg = node.kind === 'minigame'
          ? '#ffe5f2'
          : isViewed
            ? '#dff5e3'
            : (node.isEasterEgg ? '#f3e7ff' : '#fff8e1');
        this._drawPixelBox(ctx, -20, -18, 40, 36, bg, '#241b29');
        ctx.font = '20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.icon, 0, 1);
      }
      ctx.restore();

      if (isViewed) {
        ctx.fillStyle = '#489d58';
        ctx.fillRect(node.x + 12, node.y - 48 + bob, 16, 16);
        ctx.strokeStyle = '#241b29';
        ctx.lineWidth = 2;
        ctx.strokeRect(node.x + 12, node.y - 48 + bob, 16, 16);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', node.x + 20, node.y - 39 + bob);
      }

      if (!isTitle) {
        this._drawSign(
          ctx,
          node.x,
          node.y - 54 + bob,
          isNear ? `[E] ${node.label}` : node.label,
          isNear ? '#ffe07d' : (node.kind === 'minigame' ? '#ffe0f0' : 'rgba(251, 245, 230, 0.94)')
        );
      }
      ctx.restore();
    }

    _drawChest(ctx, x, y, label, time, isNear, isTitle) {
      const bob = Math.sin(time * 2.5) * 2.5;
      const tilt = Math.sin(time * 1.9) * 0.05;
      ctx.save();
      ctx.fillStyle = isNear ? 'rgba(255, 224, 125, 0.48)' : 'rgba(255, 224, 125, 0.25)';
      ctx.beginPath();
      ctx.ellipse(x, y + 8, 42, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(x, y - 16 + bob);
      ctx.rotate(tilt);
      this._drawPixelBox(ctx, -26, -22, 52, 42, '#d98c2b', '#241b29');
      ctx.fillStyle = '#f6c445';
      ctx.fillRect(-26, -10, 52, 6);
      this._drawPixelBox(ctx, -6, -10, 12, 14, '#ffe896', '#241b29');
      ctx.restore();

      if (!isTitle) {
        this._drawSign(ctx, x, y + 28, `📅 ${label}`, isNear ? '#ffe07d' : '#f6c445');
      }
      ctx.restore();
    }

    _drawCharacter(ctx, charKey, outfitMode, entity, time, isTitle) {
      const spriteGroup = outfitMode === 'summer'
        ? (charKey === 'alena' ? 'alena_summer' : 'boy_summer')
        : charKey;
      const size = charKey === 'artyom' ? 92 : 82;
      const dir = entity.dir || 'down';
      const rowIdx = Math.max(0, DIRS.indexOf(dir));
      const frameIdx = entity.moving ? Math.floor(entity.animTime * 8) % 4 : 0;
      const sheet = this.sheets[spriteGroup] || this.sheets[charKey];

      const breathe = entity.moving ? 0 : Math.sin(time * 3.4 + (charKey === 'alena' ? 0 : 1.2)) * 1.5;
      const jumpY = entity.jumpY || 0;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      ctx.beginPath();
      ctx.ellipse(entity.x, entity.y - 2, size * 0.24, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if (sheet && sheet.complete && sheet.naturalWidth > 0) {
        const drawX = Math.round(entity.x - size / 2);
        const drawY = Math.round(entity.y - size + 6 + breathe - jumpY);
        ctx.drawImage(sheet, frameIdx * 256, rowIdx * 256, 256, 256, drawX, drawY, size, size);
      } else {
        this._drawPixelBox(ctx, entity.x - 16, entity.y - 54, 32, 50, charKey === 'alena' ? '#f48fb1' : '#7b6cf6', '#241b29');
      }

      const name = charKey === 'alena' ? 'Алёна' : 'Артём';
      const labelY = entity.y - size + (isTitle ? 2 : 4) + breathe - jumpY;
      ctx.save();
      ctx.font = 'bold 13px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#1f1b24';
      ctx.strokeText(name, entity.x, labelY);
      ctx.fillStyle = charKey === 'alena' ? '#ffd1e3' : '#fff9e6';
      ctx.fillText(name, entity.x, labelY);

      if (charKey === 'artyom' && isTitle) {
        const hy = labelY - 18 + Math.sin(time * 3) * 3;
        ctx.font = '15px sans-serif';
        ctx.fillText('💟', entity.x, hy);
      }
      ctx.restore();
    }

    _drawWildlife(ctx, time) {
      for (const w of this.wildlife) {
        ctx.save();
        if (w.kind === 'butterfly') {
          const wing = Math.abs(Math.sin(w.phase)) * 4 + 1;
          ctx.fillStyle = '#241b29';
          ctx.fillRect(Math.round(w.x - 1), Math.round(w.y - 2), 2, 5);
          ctx.fillStyle = w.color;
          ctx.fillRect(Math.round(w.x - wing - 1), Math.round(w.y - 2), Math.round(wing), 4);
          ctx.fillRect(Math.round(w.x + 1), Math.round(w.y - 2), Math.round(wing), 4);
        } else {
          const hop = w.fleeTimer > 0 ? Math.sin(w.phase * 2) * 3 : Math.abs(Math.sin(time * 3 + w.homeX)) * 1.5;
          ctx.fillStyle = w.color;
          ctx.fillRect(Math.round(w.x - 4), Math.round(w.y - 6 - hop), 8, 5);
          ctx.fillRect(Math.round(w.x + 2), Math.round(w.y - 9 - hop), 4, 4);
          ctx.fillStyle = '#ffb703';
          ctx.fillRect(Math.round(w.x + 6), Math.round(w.y - 8 - hop), 3, 2);
        }
        ctx.restore();
      }
    }

    _drawParticles(ctx, chapter, time) {
      const kind = chapter.theme.particleKind;
      for (const p of this.particles) {
        ctx.save();
        if (kind === 'leaf') {
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size + 2, p.size);
        } else {
          const alpha = 0.45 + Math.sin(p.phase * 2) * 0.4;
          ctx.globalAlpha = Math.max(0.15, alpha);
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        ctx.restore();
      }
    }

    _drawFloatingBubbles(ctx) {
      ctx.save();
      ctx.font = 'bold 13px "Pixelify Sans", sans-serif';
      for (const b of this.floatingBubbles) {
        const alpha = Math.min(1, b.life / 0.6);
        ctx.globalAlpha = alpha;
        const w = Math.min(285, ctx.measureText(b.text).width + 18);
        const bx = Math.round(b.x - w / 2);
        const by = Math.round(b.y - 26);
        ctx.fillStyle = '#fbf5e6';
        ctx.fillRect(bx, by, w, 26);
        ctx.strokeStyle = '#241b29';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, w, 26);
        ctx.fillStyle = '#241b29';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.text, b.x, by + 13, w - 10);
      }
      ctx.restore();
    }
  }

  G.WorldRenderer = WorldRenderer;
})();
