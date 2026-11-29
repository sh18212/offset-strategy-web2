(function () {
  "use strict";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     1. ナビゲーション・スクロール進捗・リビールアニメーション
     ========================================================= */
  const progressEl = document.getElementById("scroll-progress");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const eraIndicator = document.getElementById("era-indicator");
  const eraIndicatorText = document.getElementById("era-indicator-text");

  const ERA_LABELS = {
    overview: "OVERVIEW / 全時代概要",
    offset1: "1950s / 第1次オフセット（核抑止）",
    offset2: "1970s–80s / 第2次オフセット（精密・ステルス）",
    offset3: "2014–PRESENT / 第3次オフセット（AI・自律）",
    compare: "ANALYSIS / 3時代比較",
    sources: "ARCHIVE / 公式参考文献"
  };

  function updateScrollProgress() {
    if (!progressEl) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressEl.style.width = ratio.toFixed(1) + "%";
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      const open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // スクロールリビール
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach(function (el) {
      revealObs.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // セクションごとの時代インジケーター自動更新
  const sectionsWithEra = document.querySelectorAll("section[data-era]");
  if ("IntersectionObserver" in window && eraIndicator && eraIndicatorText) {
    const eraObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const era = entry.target.getAttribute("data-era") || "overview";
            eraIndicator.setAttribute("data-era", era);
            eraIndicatorText.textContent = ERA_LABELS[era] || ERA_LABELS.overview;
          }
        });
      },
      { threshold: 0.32 }
    );
    sectionsWithEra.forEach(function (sec) {
      eraObs.observe(sec);
    });
  }

  /* =========================================================
     2. ヒーロー背景 Canvas ビジュアライザー
     ========================================================= */
  const heroCanvas = document.getElementById("hero-canvas");
  let heroMode = "offset1";

  if (heroCanvas) {
    const hCtx = heroCanvas.getContext("2d");
    let hWidth = 0;
    let hHeight = 0;
    let hTime = 0;

    // 第3次用の浮遊ノード
    const swarmNodes = Array.from({ length: 26 }, function (_, i) {
      return {
        x: ((i * 73) % 100) / 100,
        y: ((i * 41 + 17) % 100) / 100,
        vx: (((i % 5) - 2) * 0.00045) || 0.0003,
        vy: ((((i + 2) % 5) - 2) * 0.00045) || -0.0003
      };
    });

    function resizeHeroCanvas() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      hWidth = Math.max(320, rect.width);
      hHeight = Math.max(320, rect.height);
      heroCanvas.width = Math.floor(hWidth * dpr);
      heroCanvas.height = Math.floor(hHeight * dpr);
      hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawHeroBackground() {
      hCtx.clearRect(0, 0, hWidth, hHeight);

      if (heroMode === "offset1") {
        // 核抑止レーダー同心波
        const cx = hWidth * 0.72;
        const cy = hHeight * 0.5;
        const maxR = Math.max(hWidth, hHeight) * 0.65;

        for (let i = 0; i < 6; i++) {
          const phase = ((hTime * 0.006 + i / 6) % 1);
          const r = phase * maxR;
          hCtx.beginPath();
          hCtx.arc(cx, cy, r, 0, Math.PI * 2);
          hCtx.strokeStyle = "rgba(245, 158, 11, " + (0.28 * (1 - phase)).toFixed(3) + ")";
          hCtx.lineWidth = 1.5;
          hCtx.stroke();
        }

        // レーダースイープ線
        const angle = (hTime * 0.014) % (Math.PI * 2);
        hCtx.beginPath();
        hCtx.moveTo(cx, cy);
        hCtx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
        hCtx.strokeStyle = "rgba(245, 158, 11, 0.35)";
        hCtx.lineWidth = 2;
        hCtx.stroke();
      } else if (heroMode === "offset2") {
        // 衛星グリッドと精密ロックオン走査
        const scanX = ((hTime * 2.2) % (hWidth + 200)) - 100;
        const grad = hCtx.createLinearGradient(scanX - 80, 0, scanX + 80, 0);
        grad.addColorStop(0, "rgba(16, 185, 129, 0)");
        grad.addColorStop(0.5, "rgba(16, 185, 129, 0.16)");
        grad.addColorStop(1, "rgba(16, 185, 129, 0)");
        hCtx.fillStyle = grad;
        hCtx.fillRect(0, 0, hWidth, hHeight);

        const targets = [
          { x: hWidth * 0.62, y: hHeight * 0.34 },
          { x: hWidth * 0.78, y: hHeight * 0.56 },
          { x: hWidth * 0.52, y: hHeight * 0.7 }
        ];
        targets.forEach(function (pt, idx) {
          const pulse = 18 + Math.sin(hTime * 0.06 + idx) * 5;
          hCtx.strokeStyle = "rgba(16, 185, 129, 0.45)";
          hCtx.lineWidth = 1.3;
          hCtx.beginPath();
          hCtx.arc(pt.x, pt.y, pulse, 0, Math.PI * 2);
          hCtx.stroke();

          hCtx.beginPath();
          hCtx.moveTo(pt.x - pulse - 8, pt.y);
          hCtx.lineTo(pt.x + pulse + 8, pt.y);
          hCtx.moveTo(pt.x, pt.y - pulse - 8);
          hCtx.lineTo(pt.x, pt.y + pulse + 8);
          hCtx.stroke();
        });
      } else {
        // AI 自律メッシュネットワーク
        swarmNodes.forEach(function (n) {
          if (!reducedMotion) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0.05 || n.x > 0.95) n.vx *= -1;
            if (n.y < 0.08 || n.y > 0.92) n.vy *= -1;
          }
        });

        for (let i = 0; i < swarmNodes.length; i++) {
          const a = swarmNodes[i];
          const ax = a.x * hWidth;
          const ay = a.y * hHeight;
          for (let j = i + 1; j < swarmNodes.length; j++) {
            const b = swarmNodes[j];
            const bx = b.x * hWidth;
            const by = b.y * hHeight;
            const dist = Math.hypot(ax - bx, ay - by);
            if (dist < 190) {
              hCtx.beginPath();
              hCtx.moveTo(ax, ay);
              hCtx.lineTo(bx, by);
              hCtx.strokeStyle = "rgba(56, 189, 248, " + (0.28 * (1 - dist / 190)).toFixed(3) + ")";
              hCtx.lineWidth = 1;
              hCtx.stroke();
            }
          }
          hCtx.beginPath();
          hCtx.arc(ax, ay, 3, 0, Math.PI * 2);
          hCtx.fillStyle = "rgba(129, 140, 248, 0.85)";
          hCtx.fill();
        }
      }
    }

    function loopHero() {
      hTime += 1;
      drawHeroBackground();
      if (!reducedMotion) {
        requestAnimationFrame(loopHero);
      }
    }

    resizeHeroCanvas();
    window.addEventListener("resize", resizeHeroCanvas);
    loopHero();

    document.querySelectorAll(".hero-mode-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".hero-mode-btn").forEach(function (b) {
          b.classList.remove("is-active");
        });
        btn.classList.add("is-active");
        heroMode = btn.getAttribute("data-mode") || "offset1";
        if (reducedMotion) drawHeroBackground();
      });
    });
  }

  /* =========================================================
     3. インタラクティブ戦術シミュレーター (#tactical-canvas)
     ========================================================= */
  const tacCanvas = document.getElementById("tactical-canvas");
  const simBadge = document.getElementById("sim-status-badge");
  const simEnemyText = document.getElementById("sim-enemy-text");
  const simUsText = document.getElementById("sim-us-text");
  const simLog = document.getElementById("sim-log");
  const simToggleBtn = document.getElementById("sim-toggle");
  const simResetBtn = document.getElementById("sim-reset");

  const SIM_CONFIG = {
    offset1: {
      badge: "MODE: 1ST OFFSET // 1950s NUCLEAR DETERRENCE",
      enemy: "ソ連・ワルシャワ条約機構の圧倒的な通常戦力（戦車・兵員数の物量優位）",
      us: "高高度戦略爆撃機・戦術核による「大量報復」抑止バリアで侵攻コストを極大化",
      logs: [
        "T+00s: 東側機甲部隊が欧州境界線へ前進を開始。",
        "T+03s: 米戦略空軍(SAC)の爆撃機が抑止パトロールへ展開。",
        "T+06s: 大量報復ドクトリンに基づく核抑止ラインが起動。",
        "T+09s: 圧倒的核抑止力により、通常戦力での突破が抑止完了。"
      ]
    },
    offset2: {
      badge: "MODE: 2ND OFFSET // 1970s–80s PRECISION & STEALTH",
      enemy: "核パリティ下で欧州へ進軍する多層・縦深のソ連機甲師団",
      us: "衛星/ISRセンサー網＋ステルス機＋精密誘導兵器(PGM)のシステム統合による縦深撃破",
      logs: [
        "T+00s: 敵機甲縦隊・後続部隊(FOFA対象)が戦場へ移動。",
        "T+03s: 軌道上衛星とISR航空機が広域レーダーで全目標を探知・データリンク。",
        "T+06s: 敵防空網を回避したステルス機と長距離ミサイルが精密照準ロック。",
        "T+09s: 複数目標へPGM同時着弾。数的優位を精密さで無力化。"
      ]
    },
    offset3: {
      badge: "MODE: 3RD OFFSET // 2014–PRESENT AI & AUTONOMOUS SWARM",
      enemy: "高密度の対艦・対空ミサイル網（A2/AD：接近阻止・領域拒否ドーム）",
      us: "有人機とAI自律無人機群(スウォーム)の人間-機械協調による分散飽和・突破",
      logs: [
        "T+00s: 競合国の多層A2/ADミサイル防空ドームが周辺空海域を封鎖。",
        "T+03s: 有人指揮機から安価な自律型無人機スウォームが一斉展開。",
        "T+06s: 自律機同士がAIメッシュで脅威を共有し、囮・電子戦・迂回経路を自律再編。",
        "T+09s: A2/AD網の迎撃キャパシティを飽和させ、中枢センサーを無力化。"
      ]
    }
  };

  if (tacCanvas) {
    const tCtx = tacCanvas.getContext("2d");
    let currentSim = "offset1";
    let simRunning = !reducedMotion;
    let simTick = reducedMotion ? 180 : 0; // 0..360 のサイクル
    let tW = 640;
    let tH = 360;

    function syncSimMeta() {
      const cfg = SIM_CONFIG[currentSim];
      if (simBadge) simBadge.textContent = cfg.badge;
      if (simEnemyText) simEnemyText.textContent = cfg.enemy;
      if (simUsText) simUsText.textContent = cfg.us;
      updateSimLog();
    }

    function updateSimLog() {
      if (!simLog) return;
      const cfg = SIM_CONFIG[currentSim];
      const idx = Math.min(3, Math.floor((simTick / 360) * 4));
      simLog.textContent = cfg.logs[idx];
    }

    function resizeTacCanvas() {
      const rect = tacCanvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      tW = Math.max(300, rect.width);
      tH = Math.max(340, rect.height);
      tacCanvas.width = Math.floor(tW * dpr);
      tacCanvas.height = Math.floor(tH * dpr);
      tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawGridBackground() {
      tCtx.fillStyle = "#040811";
      tCtx.fillRect(0, 0, tW, tH);

      tCtx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      tCtx.lineWidth = 1;
      for (let x = 0; x < tW; x += 36) {
        tCtx.beginPath();
        tCtx.moveTo(x, 0);
        tCtx.lineTo(x, tH);
        tCtx.stroke();
      }
      for (let y = 0; y < tH; y += 36) {
        tCtx.beginPath();
        tCtx.moveTo(0, y);
        tCtx.lineTo(tW, y);
        tCtx.stroke();
      }
    }

    function drawTankIcon(x, y, damaged) {
      tCtx.save();
      tCtx.translate(x, y);
      tCtx.fillStyle = damaged ? "rgba(100, 116, 139, 0.45)" : "rgba(239, 68, 68, 0.9)";
      tCtx.strokeStyle = damaged ? "#64748b" : "#fca5a5";
      tCtx.lineWidth = 1.2;
      tCtx.fillRect(-12, -7, 24, 14);
      tCtx.strokeRect(-12, -7, 24, 14);
      // 砲身（左向き）
      tCtx.beginPath();
      tCtx.moveTo(-12, 0);
      tCtx.lineTo(-22, 0);
      tCtx.stroke();
      if (damaged) {
        tCtx.strokeStyle = "#10b981";
        tCtx.beginPath();
        tCtx.moveTo(-8, -8);
        tCtx.lineTo(8, 8);
        tCtx.moveTo(8, -8);
        tCtx.lineTo(-8, 8);
        tCtx.stroke();
      }
      tCtx.restore();
    }

    function drawJetIcon(x, y, color) {
      tCtx.save();
      tCtx.translate(x, y);
      tCtx.fillStyle = color;
      tCtx.beginPath();
      tCtx.moveTo(16, 0);
      tCtx.lineTo(-10, -11);
      tCtx.lineTo(-5, 0);
      tCtx.lineTo(-10, 11);
      tCtx.closePath();
      tCtx.fill();
      tCtx.restore();
    }

    function drawOffset1Sim(p) {
      // 中央の防衛ライン
      const barrierX = tW * 0.48;
      tCtx.save();
      tCtx.setLineDash([6, 6]);
      tCtx.strokeStyle = "rgba(245, 158, 11, 0.55)";
      tCtx.lineWidth = 2;
      tCtx.beginPath();
      tCtx.moveTo(barrierX, 40);
      tCtx.lineTo(barrierX, tH - 30);
      tCtx.stroke();
      tCtx.restore();

      // 敵大量戦車群（右側から接近、途中で抑止停止）
      const advance = p < 0.45 ? p / 0.45 : Math.max(0.75, 1 - (p - 0.45) * 0.45);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          const baseX = tW * 0.88 + col * 34;
          const stopX = barrierX + 42 + col * 34;
          const tx = baseX - (baseX - stopX) * Math.min(1, advance);
          const ty = tH * 0.28 + row * 52;
          drawTankIcon(tx, ty, false);
        }
      }

      // 米国戦略爆撃機 + 核抑止波
      const bomberX = tW * (0.14 + Math.min(0.24, p * 0.35));
      const bomberY = tH * 0.48;

      if (p > 0.22) {
        const waveCount = 3;
        for (let w = 0; w < waveCount; w++) {
          const wp = ((p * 2.2 + w / waveCount) % 1);
          const rad = 24 + wp * (tW * 0.34);
          tCtx.beginPath();
          tCtx.arc(bomberX, bomberY, rad, -Math.PI * 0.42, Math.PI * 0.42);
          tCtx.strokeStyle = "rgba(245, 158, 11, " + (0.75 * (1 - wp)).toFixed(2) + ")";
          tCtx.lineWidth = 2.5;
          tCtx.stroke();
        }
      }

      drawJetIcon(bomberX, bomberY, "#f59e0b");
      tCtx.fillStyle = "#fde68a";
      tCtx.font = "600 11px 'JetBrains Mono', monospace";
      tCtx.fillText("STRATEGIC BOMBER / NUCLEAR SHIELD", 18, tH - 18);
    }

    function drawOffset2Sim(p) {
      // 上空の衛星3機
      const sats = [
        { x: tW * 0.25, y: 52 },
        { x: tW * 0.5, y: 42 },
        { x: tW * 0.76, y: 55 }
      ];

      // 敵縦深機甲列
      const targets = [
        { x: tW * 0.62, y: tH * 0.58 },
        { x: tW * 0.74, y: tH * 0.68 },
        { x: tW * 0.85, y: tH * 0.77 },
        { x: tW * 0.7, y: tH * 0.46 }
      ];

      // ステルス機の飛行
      const stealthX = tW * (0.12 + Math.min(0.32, p * 0.45));
      const stealthY = tH * 0.36;

      // ISR探知ビーム
      if (p > 0.18) {
        sats.forEach(function (s, idx) {
          const tgt = targets[idx % targets.length];
          tCtx.beginPath();
          tCtx.moveTo(s.x, s.y);
          tCtx.lineTo(tgt.x, tgt.y);
          tCtx.strokeStyle = "rgba(16, 185, 129, 0.28)";
          tCtx.setLineDash([4, 4]);
          tCtx.stroke();
          tCtx.setLineDash([]);
        });

        // 衛星間とステルス機データリンク
        tCtx.beginPath();
        tCtx.moveTo(sats[0].x, sats[0].y);
        tCtx.lineTo(stealthX, stealthY);
        tCtx.lineTo(sats[1].x, sats[1].y);
        tCtx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        tCtx.lineWidth = 1.3;
        tCtx.stroke();
      }

      // 精密誘導兵器(PGM)発射〜着弾
      const impactPhase = p > 0.68;
      targets.forEach(function (tgt, idx) {
        const movedX = tgt.x - Math.min(26, p * 34);
        drawTankIcon(movedX, tgt.y, impactPhase);

        if (p > 0.35 && !impactPhase) {
          // 照準レティクル
          tCtx.strokeStyle = "#10b981";
          tCtx.lineWidth = 1.5;
          tCtx.beginPath();
          tCtx.arc(movedX, tgt.y, 18, 0, Math.PI * 2);
          tCtx.stroke();

          // 誘導弾の軌跡
          const mp = Math.min(1, (p - 0.35) / 0.33);
          const mx = stealthX + (movedX - stealthX) * mp;
          const my = stealthY + (tgt.y - stealthY) * mp;
          tCtx.beginPath();
          tCtx.moveTo(stealthX, stealthY);
          tCtx.lineTo(mx, my);
          tCtx.strokeStyle = "rgba(16, 185, 129, 0.7)";
          tCtx.stroke();

          tCtx.beginPath();
          tCtx.arc(mx, my, 3.5, 0, Math.PI * 2);
          tCtx.fillStyle = "#34d399";
          tCtx.fill();
        }

        if (impactPhase) {
          const burstR = 10 + ((p - 0.68) / 0.32) * 18;
          tCtx.beginPath();
          tCtx.arc(movedX, tgt.y, burstR, 0, Math.PI * 2);
          tCtx.strokeStyle = "rgba(16, 185, 129, " + Math.max(0, 1 - (p - 0.68) * 3).toFixed(2) + ")";
          tCtx.lineWidth = 2;
          tCtx.stroke();
        }
      });

      // 衛星描画
      sats.forEach(function (s) {
        tCtx.fillStyle = "#34d399";
        tCtx.fillRect(s.x - 7, s.y - 4, 14, 8);
        tCtx.strokeStyle = "#a7f3d0";
        tCtx.strokeRect(s.x - 14, s.y - 2, 28, 4);
      });

      drawJetIcon(stealthX, stealthY, "#10b981");
      tCtx.fillStyle = "#a7f3d0";
      tCtx.font = "600 11px 'JetBrains Mono', monospace";
      tCtx.fillText("ISR SATELLITES + STEALTH + PGM LOCK", 18, tH - 18);
    }

    function drawOffset3Sim(p) {
      // 右側A2/ADドーム
      const domeX = tW * 0.82;
      const domeY = tH * 0.56;
      const domeR = Math.min(tW, tH) * 0.38;

      const domeBroken = p > 0.78;
      tCtx.beginPath();
      tCtx.arc(domeX, domeY, domeR, Math.PI * 0.55, Math.PI * 1.45);
      tCtx.strokeStyle = domeBroken ? "rgba(239, 68, 68, 0.32)" : "rgba(239, 68, 68, 0.85)";
      tCtx.lineWidth = domeBroken ? 2 : 3;
      if (domeBroken) tCtx.setLineDash([8, 8]);
      tCtx.stroke();
      tCtx.setLineDash([]);

      tCtx.fillStyle = "rgba(239, 68, 68, 0.12)";
      tCtx.beginPath();
      tCtx.arc(domeX, domeY, domeR, 0, Math.PI * 2);
      tCtx.fill();

      // 敵A2/AD拠点
      tCtx.fillStyle = domeBroken ? "#64748b" : "#ef4444";
      tCtx.beginPath();
      tCtx.arc(domeX, domeY, 9, 0, Math.PI * 2);
      tCtx.fill();
      tCtx.fillStyle = "#fca5a5";
      tCtx.font = "600 10px 'JetBrains Mono', monospace";
      tCtx.fillText("A2/AD NODE", domeX - 32, domeY + 24);

      // 後方の有人指揮機
      const cmdX = tW * 0.14;
      const cmdY = tH * 0.5;
      drawJetIcon(cmdX, cmdY, "#f8fafc");

      // 自律型スウォーム無人機群（8機）
      const drones = [];
      for (let i = 0; i < 8; i++) {
        const spreadAngle = (i - 3.5) * 0.22;
        const progress = Math.max(0, (p - 0.08) / 0.85);
        const startX = cmdX + 26;
        const startY = cmdY + (i - 3.5) * 14;
        const targetX = domeX - 18;
        const targetY = domeY + Math.sin(spreadAngle * 2.2) * (domeR * 0.72);
        const curveOffset = Math.sin(progress * Math.PI) * (i % 2 === 0 ? -42 : 42);

        const dx = startX + (targetX - startX) * Math.min(1, progress);
        const dy = startY + (targetY - startY) * Math.min(1, progress) + curveOffset;
        drones.push({ x: dx, y: dy });
      }

      // ドローン間 AI メッシュ接続線
      for (let i = 0; i < drones.length; i++) {
        tCtx.beginPath();
        tCtx.moveTo(cmdX, cmdY);
        tCtx.lineTo(drones[i].x, drones[i].y);
        tCtx.strokeStyle = "rgba(129, 140, 248, 0.22)";
        tCtx.lineWidth = 1;
        tCtx.stroke();

        for (let j = i + 1; j < drones.length; j++) {
          const dist = Math.hypot(drones[i].x - drones[j].x, drones[i].y - drones[j].y);
          if (dist < 115) {
            tCtx.beginPath();
            tCtx.moveTo(drones[i].x, drones[i].y);
            tCtx.lineTo(drones[j].x, drones[j].y);
            tCtx.strokeStyle = "rgba(56, 189, 248, 0.55)";
            tCtx.lineWidth = 1.2;
            tCtx.stroke();
          }
        }
      }

      // ドローン本体描画
      drones.forEach(function (d) {
        tCtx.fillStyle = "#38bdf8";
        tCtx.beginPath();
        tCtx.arc(d.x, d.y, 4.5, 0, Math.PI * 2);
        tCtx.fill();
        tCtx.strokeStyle = "#e0f2fe";
        tCtx.lineWidth = 1;
        tCtx.stroke();
      });

      tCtx.fillStyle = "#bae6fd";
      tCtx.font = "600 11px 'JetBrains Mono', monospace";
      tCtx.fillText("MANNED COMMAND + AI AUTONOMOUS SWARM", 18, tH - 18);
    }

    function renderTacticalFrame() {
      drawGridBackground();
      const progress = (simTick % 360) / 360;
      if (currentSim === "offset1") {
        drawOffset1Sim(progress);
      } else if (currentSim === "offset2") {
        drawOffset2Sim(progress);
      } else {
        drawOffset3Sim(progress);
      }
    }

    function tickSimulator() {
      if (simRunning) {
        simTick = (simTick + 1) % 360;
        if (simTick % 30 === 0) updateSimLog();
      }
      renderTacticalFrame();
      requestAnimationFrame(tickSimulator);
    }

    resizeTacCanvas();
    window.addEventListener("resize", resizeTacCanvas);
    syncSimMeta();

    if (reducedMotion) {
      if (simToggleBtn) simToggleBtn.textContent = "再生";
      renderTacticalFrame();
    } else {
      requestAnimationFrame(tickSimulator);
    }

    document.querySelectorAll(".sim-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll(".sim-tab").forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        currentSim = tab.getAttribute("data-sim") || "offset1";
        simTick = reducedMotion ? 180 : 0;
        syncSimMeta();
        if (reducedMotion) renderTacticalFrame();
      });
    });

    if (simToggleBtn) {
      simToggleBtn.addEventListener("click", function () {
        simRunning = !simRunning;
        simToggleBtn.textContent = simRunning ? "一時停止" : "再生";
      });
    }

    if (simResetBtn) {
      simResetBtn.addEventListener("click", function () {
        simTick = 0;
        updateSimLog();
        renderTacticalFrame();
      });
    }
  }

  /* =========================================================
     4. 第3次オフセット「5つの技術的柱」インタラクティブ図解
     ========================================================= */
  const PILLARS_DATA = [
    {
      badge: "PILLAR 01 // AUTONOMOUS LEARNING SYSTEMS",
      title: "1. 自律型深層学習システム",
      en: "Autonomous Deep Learning Systems",
      desc: "膨大なセンサー情報・ISRデータをAIがリアルタイムで解析し、兆候・警告（I&W）の察知やグレーゾーン事態のパターン認識を高速化する。人間の認知限界を超える速度でミサイル防衛やサイバー対処を補助する基盤。",
      examples: "広域ISR画像の自動異常検知、サイバー攻撃の自律遮断、Project Maven等のAI画像解析"
    },
    {
      badge: "PILLAR 02 // HUMAN-MACHINE COLLABORATION",
      title: "2. 人間-機械コラボレーション",
      en: "Human-Machine Collaboration",
      desc: "機械がデータ融合・候補提示を行い、人間が最終的な判断を下す認知的連携。パイロットや指揮官が複雑な戦域状況を瞬時に把握し、意思決定の質と速度を劇的に高める。",
      examples: "F-35統合ヘルメット表示システム、AI戦術意思決定支援ダッシュボード"
    },
    {
      badge: "PILLAR 03 // ASSISTED HUMAN OPERATIONS",
      title: "3. 人間支援作戦",
      en: "Assisted Human Operations",
      desc: "装着型デバイスや先進インターフェースにより、兵士・運用要員の身体的負担と作業ミスを減らし、危険環境下での生存性と作戦遂行能力を直接底上げする。",
      examples: "先進暗視・AR戦術ゴーグル、危険物処理・補給支援ロボティクス"
    },
    {
      badge: "PILLAR 04 // ADVANCED HUMAN-MACHINE COMBAT TEAMING",
      title: "4. 高度な人間-機械戦闘チーミング",
      en: "Advanced Human-Machine Combat Teaming",
      desc: "有人プラットフォーム（戦闘機・艦艇・ヘリ）と無人機・無人艇がひとつのチームとして戦術連携する構想。無人機が前線で偵察・電子戦・囮を担い、有人機の生存性を確保する。",
      examples: "アパッチ攻撃ヘリとMQ-1C無人機の連携、有人戦闘機＋忠実な僚機（CCA）"
    },
    {
      badge: "PILLAR 05 // NETWORK-ENABLED AUTONOMOUS WEAPONS",
      title: "5. ネットワーク対応自律兵器・システム",
      en: "Network-Enabled Autonomous Weapons & Systems",
      desc: "強固で妨害に強い通信ネットワーク上で自律型兵器や無人群を連携させ、通信途絶下でも協調行動を維持する。「機械の速度」で飛来する極超音速兵器や飽和攻撃へ対抗する。",
      examples: "JADC2（統合全領域指揮統制）、Replicatorイニシアティブによる自律無人機群の協調配備"
    }
  ];

  const pillarBadge = document.getElementById("pillar-badge");
  const pillarTitle = document.getElementById("pillar-title");
  const pillarEn = document.getElementById("pillar-en");
  const pillarDesc = document.getElementById("pillar-desc");
  const pillarExamples = document.getElementById("pillar-examples");

  function selectPillar(index) {
    const idx = Number(index);
    const data = PILLARS_DATA[idx];
    if (!data) return;

    document.querySelectorAll(".pillar-node, .pillar-line, .pillar-pill").forEach(function (el) {
      const elIdx = Number(el.getAttribute("data-pillar"));
      el.classList.toggle("is-active", elIdx === idx);
    });

    if (pillarBadge) pillarBadge.textContent = data.badge;
    if (pillarTitle) pillarTitle.textContent = data.title;
    if (pillarEn) pillarEn.textContent = data.en;
    if (pillarDesc) pillarDesc.textContent = data.desc;
    if (pillarExamples) pillarExamples.textContent = data.examples;
  }

  document.querySelectorAll(".pillar-node, .pillar-pill").forEach(function (el) {
    el.addEventListener("click", function () {
      selectPillar(el.getAttribute("data-pillar"));
    });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectPillar(el.getAttribute("data-pillar"));
      }
    });
  });

  /* =========================================================
     5. 3時代比較 SVG レーダーチャート (#radar-chart)
     ========================================================= */
  const radarSvg = document.getElementById("radar-chart");
  const RADAR_AXES = [
    "核戦力依存度",
    "精密・遠距離打撃",
    "ネットワーク・ISR",
    "AI・自律システム",
    "民間技術・迅速調達"
  ];

  const RADAR_PROFILES = {
    offset1: {
      values: [95, 25, 22, 8, 25],
      stroke: "#f59e0b",
      fill: "rgba(245, 158, 11, 0.22)"
    },
    offset2: {
      values: [30, 92, 88, 28, 45],
      stroke: "#10b981",
      fill: "rgba(16, 185, 129, 0.22)"
    },
    offset3: {
      values: [25, 86, 96, 95, 92],
      stroke: "#38bdf8",
      fill: "rgba(56, 189, 248, 0.24)"
    }
  };

  function renderRadarChart() {
    if (!radarSvg) return;
    const cx = 230;
    const cy = 205;
    const maxR = 132;
    const count = RADAR_AXES.length;
    const svgNS = "http://www.w3.org/2000/svg";

    radarSvg.innerHTML = "";

    function polar(angleIdx, ratio) {
      const angle = -Math.PI / 2 + (angleIdx * Math.PI * 2) / count;
      return {
        x: cx + Math.cos(angle) * maxR * ratio,
        y: cy + Math.sin(angle) * maxR * ratio
      };
    }

    // 同心五角形グリッド
    [0.25, 0.5, 0.75, 1].forEach(function (lvl) {
      const pts = [];
      for (let i = 0; i < count; i++) {
        const p = polar(i, lvl);
        pts.push(p.x.toFixed(1) + "," + p.y.toFixed(1));
      }
      const poly = document.createElementNS(svgNS, "polygon");
      poly.setAttribute("points", pts.join(" "));
      poly.setAttribute("fill", "none");
      poly.setAttribute("stroke", "rgba(148, 163, 184, 0.2)");
      poly.setAttribute("stroke-width", lvl === 1 ? "1.4" : "1");
      radarSvg.appendChild(poly);
    });

    // 軸線とラベル
    for (let i = 0; i < count; i++) {
      const end = polar(i, 1);
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", String(cx));
      line.setAttribute("y1", String(cy));
      line.setAttribute("x2", end.x.toFixed(1));
      line.setAttribute("y2", end.y.toFixed(1));
      line.setAttribute("stroke", "rgba(148, 163, 184, 0.22)");
      radarSvg.appendChild(line);

      const lblPos = polar(i, 1.22);
      const text = document.createElementNS(svgNS, "text");
      text.setAttribute("x", lblPos.x.toFixed(1));
      text.setAttribute("y", lblPos.y.toFixed(1));
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "middle");
      text.setAttribute("fill", "#cbd5e1");
      text.setAttribute("font-size", "11.5");
      text.setAttribute("font-weight", "600");
      text.textContent = RADAR_AXES[i];
      radarSvg.appendChild(text);
    }

    // チェックされた時代のポリゴンを描画
    document.querySelectorAll(".radar-toggle").forEach(function (chk) {
      if (!chk.checked) return;
      const eraKey = chk.getAttribute("data-era");
      const prof = RADAR_PROFILES[eraKey];
      if (!prof) return;

      const pts = prof.values.map(function (val, idx) {
        const p = polar(idx, val / 100);
        return p.x.toFixed(1) + "," + p.y.toFixed(1);
      });

      const poly = document.createElementNS(svgNS, "polygon");
      poly.setAttribute("points", pts.join(" "));
      poly.setAttribute("fill", prof.fill);
      poly.setAttribute("stroke", prof.stroke);
      poly.setAttribute("stroke-width", "2.4");
      radarSvg.appendChild(poly);

      prof.values.forEach(function (val, idx) {
        const p = polar(idx, val / 100);
        const dot = document.createElementNS(svgNS, "circle");
        dot.setAttribute("cx", p.x.toFixed(1));
        dot.setAttribute("cy", p.y.toFixed(1));
        dot.setAttribute("r", "4");
        dot.setAttribute("fill", prof.stroke);
        radarSvg.appendChild(dot);
      });
    });
  }

  renderRadarChart();
  document.querySelectorAll(".radar-toggle").forEach(function (chk) {
    chk.addEventListener("change", renderRadarChart);
  });
})();
