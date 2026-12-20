(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- nav + 滚动进度 + 回到顶部 ---------- */
  const nav = $("#nav");
  const scrollBar = $("#scrollProgress i");
  const toTop = $("#toTop");
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (nav) nav.classList.toggle("scrolled", y > 8);
    if (scrollBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollBar.style.width = (max > 0 ? clamp(y / max, 0, 1) * 100 : 0).toFixed(2) + "%";
    }
    if (toTop) toTop.classList.toggle("show", y > 560);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- reveal（模糊 + 上浮） ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- counters ---------- */
  const counters = $$("[data-count]");
  const runCounter = (el) => {
    const target = Number(el.dataset.count) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    const t0 = performance.now();
    const dur = 1100;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && counters.length) {
    const co = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); }
      }
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  }

  /* ---------- hero tilt ---------- */
  const visual = $(".hero-visual");
  const shot = $("#heroShot");
  if (visual && shot && !reduceMotion) {
    visual.addEventListener("pointermove", (ev) => {
      if (ev.pointerType === "touch") return;
      const r = visual.getBoundingClientRect();
      const dx = (ev.clientX - r.left) / r.width - 0.5;
      const dy = (ev.clientY - r.top) / r.height - 0.5;
      shot.style.setProperty("--ry", `${(-2 + dx * 4.5).toFixed(2)}deg`);
      shot.style.setProperty("--rx", `${(3.5 - dy * 4.5).toFixed(2)}deg`);
    });
    visual.addEventListener("pointerleave", () => {
      shot.style.setProperty("--ry", "-2deg");
      shot.style.setProperty("--rx", "3.5deg");
    });
  }

  /* ---------- hero 粒子连线画布 ---------- */
  (function initHeroCanvas() {
    const canvas = $("#heroCanvas");
    const hero = $("#hero");
    if (!canvas || !hero || reduceMotion) { if (canvas) canvas.style.display = "none"; return; }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let W = 0, H = 0, nodes = [], ripples = [], raf = 0, visible = true, running = false;
    const pointer = { x: -9999, y: -9999, active: false };
    const HUES = ["108,156,255", "108,156,255", "179,107,255", "34,211,238"];
    const LINK = 134, PR = 176;

    function resize() {
      const r = hero.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = clamp(Math.round((W * H) / 24000), 26, 72);
      nodes = [];
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.26, vy: (Math.random() - 0.5) * 0.26,
          r: 1.1 + Math.random() * 1.7,
          hue: HUES[Math.floor(Math.random() * HUES.length)]
        });
      }
    }
    function frame() {
      if (!visible || document.hidden) { running = false; return; }
      ctx.clearRect(0, 0, W, H);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -24) n.x = W + 24; if (n.x > W + 24) n.x = -24;
        if (n.y < -24) n.y = H + 24; if (n.y > H + 24) n.y = -24;
        if (pointer.active) {
          const dx = pointer.x - n.x, dy = pointer.y - n.y, d2 = dx * dx + dy * dy;
          if (d2 < PR * PR && d2 > 1) { const d = Math.sqrt(d2); n.x += (dx / d) * 0.5; n.y += (dy / d) * 0.5; }
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]; const dx = a.x - b.x, dy = a.y - b.y; const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const al = (1 - Math.sqrt(d2) / LINK) * 0.32;
            ctx.strokeStyle = `rgba(108,156,255,${al.toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        if (pointer.active) {
          const dx = a.x - pointer.x, dy = a.y - pointer.y; const d2 = dx * dx + dy * dy;
          if (d2 < PR * PR) {
            const al = (1 - Math.sqrt(d2) / PR) * 0.55;
            ctx.strokeStyle = `rgba(10,132,255,${al.toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = `rgba(${n.hue},.72)`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      if (pointer.active) {
        ctx.fillStyle = "rgba(10,132,255,.9)";
        ctx.beginPath(); ctx.arc(pointer.x, pointer.y, 3.4, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]; rp.r += 3.4; rp.a *= 0.94;
        if (rp.a < 0.02) { ripples.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(108,156,255,${rp.a.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    resize(); start();
    let rz = 0;
    window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(resize, 150); });
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.active = true;
    });
    hero.addEventListener("pointerleave", () => { pointer.active = false; pointer.x = -9999; pointer.y = -9999; });
    hero.addEventListener("pointerdown", (e) => {
      const r = hero.getBoundingClientRect();
      ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 6, a: 0.6 });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => {
        visible = es[0].isIntersecting;
        if (visible) start();
      }, { threshold: 0.02 }).observe(hero);
    }
  })();

  /* ---------- 新功能大屏演示 ---------- */
  (function initShowcase() {
    const tabs = $$("[data-show-tab]");
    const stage = $("#showStage");
    if (!tabs.length || !stage) return;
    const viewport = $("#showViewport"), deskImg = $("#showDeskImg"), cardBg = $("#showCardBg"),
      card = $("#showCard"), cardImg = $("#showCardImg"), phoneWrap = $("#showPhoneWrap"), phoneImg = $("#showPhoneImg"),
      tag = $("#showTag"), stepsBox = $("#showSteps"), cap = $(".show-caption"), capTitle = $("#showTitle"), capText = $("#showText");
    if (!viewport || !deskImg || !stepsBox) return;
    const prog = document.createElement("div");
    prog.className = "show-progress";
    prog.innerHTML = '<i id="showProgress"></i>';
    viewport.appendChild(prog);
    const progBar = $("#showProgress");

    const SHOW = {
      phone: {
        steps: [
          { layout: "desk", img: "assets/shot-lan-qr.webp", fx: 0.5, fy: 0.465, s: 2.0, chip: "① 电脑出示二维码", label: "电脑出示二维码", dur: 5200,
            title: "① 电脑出示二维码与 6 位配对码",
            text: "设置 → 手机收集 → 显示配对二维码：6 位一次性配对码 5 分钟有效，同一 Wi-Fi 局域网直连，不经过任何云服务器。" },
          { layout: "split", img: "assets/shot-lan-qr.webp", fx: 0.42, fy: 0.44, s: 2.8, phone: "assets/shot-phone-pair.webp", scan: true, chip: "② 手机扫码，免安装", label: "手机扫码即连", dur: 5400,
            title: "② 手机扫一扫，免安装 App",
            text: "用手机相机或微信扫一扫，自动填入配对码；也可以手动输入 6 位配对码。连上后手机端立刻显示「已连接到电脑」。" },
          { layout: "phone", phone: "assets/shot-phone-image.webp", chip: "③ 一键发送到电脑", label: "文字照片文件一键发送", dur: 5200,
            title: "③ 文字、照片、文件，一点发送直达电脑",
            text: "文字速记、拍照收集、相册图片、上传文件——数据只在局域网内传输。回到电脑，「收集箱」里已经全部就位。" }
        ]
      },
      inbox: {
        steps: [
          { layout: "desk", img: "assets/shot-inbox.webp", fx: 0.578, fy: 0.52, s: 1.75, chip: "① 三项内容到达画布", label: "三项内容一个不落", dur: 5200,
            title: "① 手机发的三项，几秒内出现在画布上",
            text: "照片、文字速记、文件全部挂在「收集箱」节点下，橙色连线一眼就能看见。" },
          { layout: "desk", img: "assets/shot-inbox.webp", fx: 0.33, fy: 0.58, s: 1.55, chip: "② 左侧目录树", label: "目录树里的收集箱", dur: 5200,
            title: "② 目录树里的「收集箱」",
            text: "和普通文件夹一样可以展开、改名、整理；文件就在你自己的磁盘上，外部改动自动同步。" },
          { layout: "desk", img: "assets/shot-inbox.webp", fx: 0.655, fy: 0.5, s: 1.48, chip: "③ 检查器与归档", label: "检查器与归档", dur: 5200,
            title: "③ 检查器一目了然，拖进文件夹就归档",
            text: "右侧显示收集箱里的全部文件与最近更新时间；把文件拖进任何项目文件夹，它就变成了项目里的正式资料。" }
        ]
      },
      slash: {
        steps: [
          { layout: "card", bg: "assets/shot-slash-menu.webp", card: "assets/crop-slash-menu.webp", chip: "① 敲一个 /", label: "敲一个 /", dur: 5800,
            title: "① 备注里敲一个 /",
            text: "基础块 10 种：待办事项、表格、图片、附件、分割线、一级 / 二级标题、无序列表、引用、代码块；还有「引用」分组：提及节点 / 相关方 / 标签。" },
          { layout: "card", bg: "assets/shot-slash-filter-task.webp", cards: ["assets/crop-slash-filter-task.webp", "assets/crop-slash-filter-table.webp", "assets/crop-slash-filter-quote.webp"], chip: "② 打字筛选", label: "打字筛选", dur: 6400,
            title: "② 接着打字，候选立刻收窄",
            text: "输入「待办」「表格」「引用」，候选只剩对应那一项；↑↓ 选择，Enter 回车即插。" },
          { layout: "card", bg: "assets/shot-note-edit.webp", card: "assets/crop-slash-inserted.webp", chip: "③ 回车即插", label: "回车即插", dur: 5800,
            title: "③ 回车即插，写完就是标准格式",
            text: "勾选清单、表格、引用块直接写进备注；再敲 @ 还能把节点（[[双链]]）、同事（@姓名）、标签（#标签）连进来。" }
        ]
      }
    };

    let tab = "phone", idx = 0, elapsed = 0, paused = false, subShown = -1, swapTimer = 0;

    function renderSteps() {
      const st = SHOW[tab].steps;
      stepsBox.innerHTML = st.map((s, i) =>
        `<button class="show-step${i === idx ? " on" : ""}" type="button" data-step="${i}" role="tab"><b>${i + 1}</b><span>${s.label}</span></button>`
      ).join("");
    }
    function applyDesk(s) {
      if (deskImg.getAttribute("src") !== s.img) deskImg.src = s.img;
      const S = s.s || 1, fx = s.fx == null ? 0.5 : s.fx, fy = s.fy == null ? 0.5 : s.fy;
      deskImg.style.transform = `translate(${((0.5 - S * fx) * 100).toFixed(3)}%, ${((0.5 - S * fy) * 100).toFixed(3)}%) scale(${S})`;
    }
    function applyStep() {
      const s = SHOW[tab].steps[idx];
      viewport.className = "show-viewport mode-" + s.layout;
      elapsed = 0; subShown = -1; clearTimeout(swapTimer);
      if (s.layout === "card") {
        card.classList.toggle("is-wide", !!s.cards);
        cardBg.style.backgroundImage = `url("${s.bg}")`;
        cardImg.style.opacity = "1";
        cardImg.src = s.cards ? s.cards[0] : s.card;
        subShown = 0;
      }
      if (s.layout === "desk" || s.layout === "split") applyDesk(s);
      if ((s.layout === "phone" || s.layout === "split") && s.phone) {
        if (phoneImg.getAttribute("src") !== s.phone) phoneImg.src = s.phone;
      }
      phoneWrap.classList.toggle("scanning", !!s.scan);
      tag.textContent = s.chip || "";
      capTitle.textContent = s.title;
      capText.textContent = s.text;
      cap.classList.add("swap");
      requestAnimationFrame(() => requestAnimationFrame(() => cap.classList.remove("swap")));
      $$(".show-step", stepsBox).forEach((b, i) => b.classList.toggle("on", i === idx));
      progBar.style.width = "0%";
    }
    function setTab(key) {
      if (!SHOW[key]) return;
      tab = key; idx = 0;
      tabs.forEach((t) => {
        const on = t.dataset.showTab === key;
        t.classList.toggle("on", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      renderSteps();
      applyStep();
    }
    function go(n) {
      const len = SHOW[tab].steps.length;
      idx = ((n % len) + len) % len;
      applyStep();
    }
    function swapCardImg(src) {
      if (cardImg.getAttribute("src") === src) return;
      cardImg.style.opacity = "0";
      clearTimeout(swapTimer);
      swapTimer = setTimeout(() => { cardImg.src = src; cardImg.style.opacity = "1"; }, 150);
    }

    tabs.forEach((t) => t.addEventListener("click", () => setTab(t.dataset.showTab)));
    stepsBox.addEventListener("click", (e) => {
      const btn = e.target.closest(".show-step");
      if (!btn) return;
      idx = Number(btn.dataset.step) || 0;
      applyStep();
    });
    stage.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") paused = true; });
    stage.addEventListener("pointerleave", () => { paused = false; });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) last = performance.now(); });
    stage.setAttribute("tabindex", "0");
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    });
    $$("[data-goto-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTab(btn.dataset.gotoTab);
        paused = false;
        const sc = $("#showcase");
        if (sc) sc.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(120, Math.max(0, now - last));
      last = now;
      if (!paused && !document.hidden && !reduceMotion) {
        elapsed += dt;
        const s = SHOW[tab].steps[idx];
        const dur = s.dur || 5200;
        progBar.style.width = Math.min(100, (elapsed / dur) * 100).toFixed(1) + "%";
        if (s.cards) {
          const k = Math.floor(elapsed / 1400) % s.cards.length;
          if (k !== subShown) { subShown = k; swapCardImg(s.cards[k]); }
        }
        if (elapsed >= dur) go(idx + 1);
      }
      requestAnimationFrame(tick);
    }

    renderSteps();
    applyStep();
    requestAnimationFrame(tick);
    // 预热图片缓存
    setTimeout(() => {
      Object.values(SHOW).forEach((g) => g.steps.forEach((s) => {
        [s.img, s.bg, s.card, s.phone, ...(s.cards || [])].forEach((u) => { if (u) { const im = new Image(); im.src = u; } });
      }));
    }, 500);
  })();

  /* ---------- 首页四视图 tabs ---------- */
  const tabs = $$("[data-view-tab]");
  const shots = $$("[data-view-shot]");
  const cap = $("#tabCaption");
  if (tabs.length) {
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.viewTab;
        tabs.forEach((b) => b.classList.toggle("on", b === btn));
        shots.forEach((s) => s.classList.toggle("on", s.dataset.viewShot === key));
        if (cap) cap.textContent = btn.dataset.caption || "";
      });
    });
  }

  /* ---------- 悬停放大镜（[data-zoom]） ---------- */
  (function initZoom() {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || reduceMotion) return;
    const Z = 2.2, SIZE = 180;
    $$("[data-zoom]").forEach((img) => {
      const wrap = img.parentElement;
      if (!wrap) return;
      wrap.classList.add("zoom-wrap");
      const lens = document.createElement("div");
      lens.className = "zoom-lens";
      wrap.appendChild(lens);
      const move = (e) => {
        const r = img.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        if (x < 0 || y < 0 || x > r.width || y > r.height || !r.width) { lens.classList.remove("on"); return; }
        lens.classList.add("on");
        lens.style.left = x.toFixed(1) + "px";
        lens.style.top = y.toFixed(1) + "px";
        const src = img.currentSrc || img.src;
        if (lens.dataset.src !== src) { lens.dataset.src = src; lens.style.backgroundImage = `url("${src}")`; }
        lens.style.backgroundSize = `${(r.width * Z).toFixed(1)}px ${(r.height * Z).toFixed(1)}px`;
        lens.style.backgroundPosition = `${(-(x * Z - SIZE / 2)).toFixed(1)}px ${(-(y * Z - SIZE / 2)).toFixed(1)}px`;
      };
      img.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") move(e); });
      img.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") move(e); });
      img.addEventListener("pointerleave", () => lens.classList.remove("on"));
    });
  })();

  /* ---------- 灯箱（左右切换 + 点击放大） ---------- */
  (function initLightbox() {
    const lightbox = $("#lightbox");
    const lbImg = $("#lightboxImg");
    const lbCap = $("#lightboxCap");
    if (!lightbox || !lbImg) return;
    const items = $$("[data-lightbox]");
    if (!items.length) return;
    let cur = 0;
    const open = (i) => {
      cur = ((i % items.length) + items.length) % items.length;
      const img = items[cur];
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      if (lbCap) lbCap.textContent = img.dataset.caption || img.alt || "";
      lightbox.classList.add("open");
      lightbox.classList.remove("zoomed");
      document.body.style.overflow = "hidden";
    };
    const close = () => { lightbox.classList.remove("open", "zoomed"); document.body.style.overflow = ""; };
    items.forEach((img, i) => img.addEventListener("click", () => open(i)));
    const prev = $(".lightbox-nav.prev", lightbox), next = $(".lightbox-nav.next", lightbox);
    if (items.length < 2) {
      if (prev) prev.style.display = "none";
      if (next) next.style.display = "none";
    } else {
      if (prev) prev.addEventListener("click", (e) => { e.stopPropagation(); open(cur - 1); });
      if (next) next.addEventListener("click", (e) => { e.stopPropagation(); open(cur + 1); });
    }
    lbImg.addEventListener("click", (e) => { e.stopPropagation(); lightbox.classList.toggle("zoomed"); });
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    const closeBtn = $(".lightbox-close", lightbox);
    if (closeBtn) closeBtn.addEventListener("click", (e) => { e.stopPropagation(); close(); });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") open(cur - 1);
      else if (e.key === "ArrowRight") open(cur + 1);
    });
  })();

  /* ---------- 复制按钮 ---------- */
  const toast = $("#toast");
  let toastTimer = 0;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  };
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.dataset.copy || "";
      const done = () => showToast(`已复制：${text}`);
      const fallback = () => {
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          done();
        } catch {
          showToast(`请手动复制：${text}`);
        }
      };
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---------- 倒计时（限时体验价） ---------- */
  (function initCountdown() {
    const els = $$("[data-countdown]");
    if (!els.length) return;
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      els.forEach((el) => {
        const target = new Date(el.dataset.countdown).getTime();
        if (Number.isNaN(target)) return;
        let diff = target - Date.now();
        if (diff <= 0) { el.innerHTML = "<b>限时活动已结束，现价 ¥128</b>"; return; }
        const d = Math.floor(diff / 86400000); diff -= d * 86400000;
        const h = Math.floor(diff / 3600000); diff -= h * 3600000;
        const m = Math.floor(diff / 60000); diff -= m * 60000;
        const s = Math.floor(diff / 1000);
        el.innerHTML = `<b data-cd-d>${d}</b><i>天</i><b data-cd-h>${pad(h)}</b><i>时</i><b data-cd-m>${pad(m)}</b><i>分</i><b data-cd-s>${pad(s)}</b><i>秒</i>`;
      });
    };
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- 按钮磁吸 + 卡片光斑 ---------- */
  if (!reduceMotion) {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) {
      $$(".magnet").forEach((b) => {
        b.addEventListener("pointermove", (e) => {
          const r = b.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
          const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
          b.style.transform = `translate(${(dx * 6).toFixed(1)}px, ${(dy * 4 - 1.5).toFixed(1)}px)`;
        });
        b.addEventListener("pointerleave", () => { b.style.transform = ""; });
      });
      $$(".card").forEach((c) => {
        c.addEventListener("pointermove", (e) => {
          const r = c.getBoundingClientRect();
          c.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
          c.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
        });
      });
    }
  }
})();
