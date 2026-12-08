/* MindVault v2 — interactions */
(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const nav = $("#nav");
  const progress = $("#scrollProgress");

  /* ---------------- reveal ---------------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }
  const revealSweep = () => {
    if (reduced) return;
    for (const el of $$("[data-reveal]:not(.in)")) {
      if (el.getBoundingClientRect().top < window.innerHeight + 140) el.classList.add("in");
    }
  };

  /* ---------------- hero ---------------- */
  const hero = $("#hero");
  const heroShot = $("#heroShot");
  const heroSpot = $("#heroSpot");
  if (hero && !reduced) {
    let raf = 0;
    hero.addEventListener("pointermove", (ev) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = hero.getBoundingClientRect();
        const dx = (ev.clientX - r.left) / r.width;
        const dy = (ev.clientY - r.top) / r.height;
        if (heroSpot) {
          heroSpot.style.setProperty("--mx", `${(dx * 100).toFixed(1)}%`);
          heroSpot.style.setProperty("--my", `${(dy * 100).toFixed(1)}%`);
        }
        if (heroShot) {
          heroShot.style.setProperty("--rx", `${8 - (dy - 0.4) * 6}deg`);
          heroShot.style.setProperty("--ry", `${-3 + (dx - 0.5) * 6}deg`);
        }
      });
    });
    hero.addEventListener("pointerleave", () => {
      if (heroShot) {
        heroShot.style.setProperty("--rx", "8deg");
        heroShot.style.setProperty("--ry", "-3deg");
      }
    });
  }

  /* ---------------- manifesto ---------------- */
  const manifesto = $("#manifestoText");
  let chars = [];
  if (manifesto) {
    const text = manifesto.textContent.replace(/\s+/g, " ").trim();
    manifesto.textContent = "";
    const tokens = [];
    let buf = "";
    for (const ch of text) {
      if (/\s/.test(ch)) {
        if (buf) { tokens.push(buf); buf = ""; }
        tokens.push(" ");
      } else if (/[A-Za-z0-9]/.test(ch)) {
        buf += ch;
      } else {
        if (buf) { tokens.push(buf); buf = ""; }
        tokens.push(ch);
      }
    }
    if (buf) tokens.push(buf);
    const frag = document.createDocumentFragment();
    for (const tk of tokens) {
      if (tk === " ") { frag.appendChild(document.createTextNode(" ")); continue; }
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = tk;
      frag.appendChild(s);
      chars.push(s);
    }
    manifesto.appendChild(frag);
  }
  let litCount = -1;
  const updateManifesto = () => {
    if (!manifesto || !chars.length) return;
    const r = manifesto.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.84;
    const end = vh * 0.26;
    const p = clamp((start - r.top) / Math.max(1, r.height + (start - end)), 0, 1);
    const n = Math.round(p * chars.length);
    if (n === litCount) return;
    if (n > litCount) {
      for (let i = Math.max(0, litCount); i < n; i++) chars[i].classList.add("on");
    } else {
      for (let i = n; i < litCount; i++) chars[i].classList.remove("on");
    }
    litCount = n;
  };

  /* ---------------- tour camera ---------------- */
  const tourViewport = $("#tourViewport");
  const tourImg = $("#tourImg");
  const tourLabel = $("#tourLabel");
  const steps = $$(".tour-steps .step");
  const keys = [
    { fx: 0.135, fy: 0.56, z: 1.95, label: "分类树" },
    { fx: 0.5, fy: 0.5, z: 1.42, label: "思维导图" },
    { fx: 0.865, fy: 0.52, z: 1.95, label: "检查器" },
  ];
  let anchors = [];
  let activeStep = -1;
  let camP = -1;

  const measureAnchors = () => {
    if (!steps.length) return;
    const sy = window.scrollY;
    anchors = steps.map((s) => {
      const r = s.getBoundingClientRect();
      return r.top + sy + r.height / 2 - window.innerHeight / 2;
    });
  };
  const applyCamera = (p) => {
    if (!tourImg || !tourViewport) return;
    if (Math.abs(p - camP) < 0.0008) return;
    camP = p;
    const seg = p * (keys.length - 1);
    const i = Math.min(keys.length - 2, Math.floor(seg));
    const t = ease(clamp(seg - i, 0, 1));
    const a = keys[i], b = keys[i + 1];
    const fx = lerp(a.fx, b.fx, t);
    const fy = lerp(a.fy, b.fy, t);
    const z = lerp(a.z, b.z, t);
    const cw = tourViewport.clientWidth;
    const ch = tourViewport.clientHeight;
    const iw = tourImg.offsetWidth || cw;
    const ih = tourImg.offsetHeight || ch;
    let tx = cw / 2 - fx * iw * z;
    let ty = ch / 2 - fy * ih * z;
    tx = clamp(tx, cw - iw * z, 0);
    ty = clamp(ty, ch - ih * z, 0);
    tourImg.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${z.toFixed(4)})`;
  };
  const updateTour = () => {
    if (!anchors.length) return;
    const y = window.scrollY;
    let nearest = 0, best = Infinity;
    anchors.forEach((a, i) => {
      const d = Math.abs(y - a);
      if (d < best) { best = d; nearest = i; }
    });
    if (nearest !== activeStep) {
      activeStep = nearest;
      steps.forEach((s, i) => s.classList.toggle("is-active", i === nearest));
      if (tourLabel) tourLabel.textContent = keys[nearest].label;
    }
    const first = anchors[0];
    const last = anchors[anchors.length - 1];
    applyCamera(clamp((y - first) / Math.max(1, last - first), 0, 1));
  };

  const themeBtns = $$(".tour-theme button");
  if (tourImg && themeBtns.length) {
    tourImg.dataset.theme = "light";
    themeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const theme = btn.dataset.theme;
        if (tourImg.dataset.theme === theme) return;
        tourImg.dataset.theme = theme;
        tourImg.src = theme === "dark" ? "assets/overview-dark.webp" : "assets/overview-light.webp";
        themeBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", String(on));
        });
      });
    });
    tourImg.addEventListener("load", () => { camP = -1; updateTour(); });
  }

  /* ---------------- drag & drop demo ---------------- */
  const dnd = $("#dndDemo");
  if (dnd) {
    const folders = $$(".folder", dnd);
    const logEl = $("#dndLog");
    const toastEl = $("#dndToast");
    let toastTimer = 0;
    let paused = false;
    let hover = false;
    let drag = null;

    const now = () => {
      const d = new Date();
      return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
    };
    const showToast = (html) => {
      if (!toastEl) return;
      toastEl.innerHTML = html;
      toastEl.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
    };
    const logLine = (action, name, dest) => {
      if (!logEl) return;
      const line = document.createElement("div");
      line.className = "log-line new";
      const t = document.createElement("span"); t.className = "t"; t.textContent = now() + " ";
      const a = document.createElement("span"); a.className = "a"; a.textContent = action + " ";
      const n = document.createElement("span"); n.className = "n"; n.textContent = name;
      line.append(t, a, n);
      if (dest) {
        const s = document.createElement("span"); s.className = "t"; s.textContent = " → ";
        const d = document.createElement("span"); d.className = "n"; d.textContent = dest;
        line.append(s, d);
      }
      logEl.prepend(line);
      while (logEl.children.length > 7) logEl.lastElementChild.remove();
    };
    const updateCounts = () => {
      folders.forEach((f) => {
        const rows = f.querySelectorAll(".file-row");
        const c = f.querySelector(".count");
        if (c) c.textContent = String(rows.length);
        const list = f.querySelector("[data-list]");
        let empty = list.querySelector(".empty-drop");
        if (!rows.length) {
          if (!empty) {
            empty = document.createElement("div");
            empty.className = "empty-drop";
            empty.textContent = "拖到这里";
            list.appendChild(empty);
          }
        } else if (empty) {
          empty.remove();
        }
      });
    };
    const pause = (ms) => { paused = true; clearTimeout(pause._t); pause._t = setTimeout(() => { paused = false; }, ms); };

    const moveFile = (row, target) => {
      if (!row || !target) return;
      const from = row.closest(".folder");
      if (from === target) return;
      const fromName = from ? from.dataset.folder : "未归档";
      const first = row.getBoundingClientRect();
      const list = target.querySelector("[data-list]");
      const empty = list.querySelector(".empty-drop");
      if (empty) empty.remove();
      list.appendChild(row);
      const last = row.getBoundingClientRect();
      row.animate(
        [
          { transform: `translate(${first.left - last.left}px, ${first.top - last.top}px)` },
          { transform: "translate(0, 0)" },
        ],
        { duration: reduced ? 1 : 620, easing: "cubic-bezier(.22,.61,.36,1)" }
      );
      updateCounts();
      logLine("移动", row.dataset.file, target.dataset.folder);
      showToast(`<b>${row.dataset.file}</b> 已移动到 <b>${target.dataset.folder}</b> · 磁盘已更新`);
      pause(9000);
    };

    const bindRow = (row) => {
      row.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0) return;
        const r = row.getBoundingClientRect();
        drag = {
          row,
          ghost: null,
          startX: ev.clientX,
          startY: ev.clientY,
          ox: ev.clientX - r.left,
          oy: ev.clientY - r.top,
          moved: false,
          target: null,
        };
        row.setPointerCapture(ev.pointerId);
        row.addEventListener("pointermove", onMove);
        row.addEventListener("pointerup", onUp);
        row.addEventListener("pointercancel", onUp);
      });
    };
    const onMove = (ev) => {
      if (!drag) return;
      const dx = ev.clientX - drag.startX;
      const dy = ev.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        const r = drag.row.getBoundingClientRect();
        const ghost = drag.row.cloneNode(true);
        ghost.className = "drag-ghost";
        ghost.style.left = r.left + "px";
        ghost.style.top = r.top + "px";
        ghost.style.width = r.width + "px";
        document.body.appendChild(ghost);
        drag.ghost = ghost;
        drag.row.classList.add("is-dragging");
        pause(9000);
      }
      if (drag.ghost) {
        drag.ghost.style.left = ev.clientX - drag.ox + "px";
        drag.ghost.style.top = ev.clientY - drag.oy + "px";
      }
      folders.forEach((f) => {
        const b = f.querySelector(".folder-head").getBoundingClientRect();
        const inside = ev.clientX >= b.left - 10 && ev.clientX <= b.right + 10 && ev.clientY >= b.top - 8 && ev.clientY <= b.bottom + 8;
        f.classList.toggle("is-over", inside);
        if (inside) drag.target = f;
      });
      if (drag.target) {
        const b = drag.target.querySelector(".folder-head").getBoundingClientRect();
        const still = ev.clientX >= b.left - 10 && ev.clientX <= b.right + 10 && ev.clientY >= b.top - 8 && ev.clientY <= b.bottom + 8;
        if (!still) { drag.target.classList.remove("is-over"); drag.target = null; }
      }
    };
    const onUp = (ev) => {
      if (!drag) return;
      const st = drag;
      drag = null;
      st.row.removeEventListener("pointermove", onMove);
      st.row.removeEventListener("pointerup", onUp);
      st.row.removeEventListener("pointercancel", onUp);
      folders.forEach((f) => f.classList.remove("is-over"));
      if (st.ghost) st.ghost.remove();
      st.row.classList.remove("is-dragging");
      if (st.moved) {
        if (st.target) moveFile(st.row, st.target);
      } else if (ev.pointerType === "touch") {
        const cur = st.row.closest(".folder");
        const idx = folders.indexOf(cur);
        moveFile(st.row, folders[(idx + 1) % folders.length]);
      }
    };

    $$(".file-row", dnd).forEach(bindRow);
    updateCounts();
    logLine("监听", "D:\\Projects\\座椅面套");
    logLine("索引", "36 节点 · 18 文件");

    // auto demo
    let autoplay = true;
    let autotimer = 0;
    const autoStep = () => {
      if (!autoplay || paused || hover || document.hidden || drag) return;
      const rows = $$(".file-row", dnd).filter((r) => !r.classList.contains("is-dragging"));
      if (!rows.length) return;
      const row = rows[Math.floor(Math.random() * rows.length)];
      const cur = row.closest(".folder");
      const targets = folders.filter((f) => f !== cur);
      if (!targets.length) return;
      moveFile(row, targets[Math.floor(Math.random() * targets.length)]);
    };
    const startAuto = () => {
      if (reduced || !autoplay) return;
      clearInterval(autotimer);
      autotimer = setInterval(autoStep, 5200);
    };
    dnd.addEventListener("pointerenter", () => { hover = true; });
    dnd.addEventListener("pointerleave", () => { hover = false; });
    if ("IntersectionObserver" in window && !reduced) {
      const dio = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) startAuto();
          else clearInterval(autotimer);
        }
      }, { threshold: 0.25 });
      dio.observe(dnd);
    }
  }

  /* ---------------- context menu demo ---------------- */
  const ctxStage = $("#ctxStage");
  const ctxMenu = $("#ctxMenu");
  if (ctxStage && ctxMenu) {
    const toast = $("#ctxToast");
    const title = $(".ctx-title", ctxMenu);
    const hasSub = $(".ctx-item.has-sub", ctxMenu);
    let toastTimer = 0;
    let closeTimer = 0;

    const showToast = (text) => {
      if (!toast) return;
      toast.innerHTML = `<b>已执行</b> · ${text}`;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
    };
    const close = () => {
      ctxMenu.hidden = true;
      if (hasSub) hasSub.classList.remove("force");
    };
    const open = (clientX, clientY, name) => {
      const r = ctxStage.getBoundingClientRect();
      const mw = 238, mh = ctxMenu.offsetHeight || 360;
      const pad = r.width > 680 ? 236 : 0;
      const left = clamp(clientX - r.left, 8, Math.max(8, r.width - mw - pad - 8));
      const top = clamp(clientY - r.top, 8, Math.max(8, r.height - mh - 8));
      ctxMenu.style.left = left + "px";
      ctxMenu.style.top = top + "px";
      if (title) title.textContent = name || "我的项目";
      ctxMenu.hidden = false;
      clearTimeout(closeTimer);
    };
    const demo = () => {
      const r = ctxStage.getBoundingClientRect();
      open(r.left + r.width * 0.38, r.top + r.height * 0.42, "项目.txt");
      if (hasSub && window.innerWidth > 640) {
        hasSub.classList.add("force");
        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => { hasSub.classList.remove("force"); close(); }, 4200);
      }
    };

    ctxStage.addEventListener("contextmenu", (ev) => {
      ev.preventDefault();
      const node = ev.target.closest(".ctx-node");
      open(ev.clientX, ev.clientY, node ? node.dataset.node : "我的项目");
    });
    ctxStage.addEventListener("pointerdown", (ev) => {
      if (ctxMenu.hidden) return;
      if (!ctxMenu.contains(ev.target)) close();
      const node = ev.target.closest(".ctx-node");
      if (node) {
        $$(".ctx-node", ctxStage).forEach((n) => n.classList.remove("sel"));
        node.classList.add("sel");
      }
    });
    ctxMenu.addEventListener("click", (ev) => {
      const item = ev.target.closest("[data-cmd]");
      if (!item) return;
      ev.stopPropagation();
      showToast(item.dataset.cmd);
      close();
    });
    const hint = $("#ctxHintFloat");
    if (hint) hint.addEventListener("click", demo);
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") close(); });
    document.addEventListener("pointerdown", (ev) => {
      if (!ctxMenu.hidden && !ctxStage.contains(ev.target)) close();
    });
    if ("IntersectionObserver" in window && !reduced) {
      let shown = false;
      const cio = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !shown) {
            shown = true;
            setTimeout(demo, 900);
            cio.disconnect();
          }
        }
      }, { threshold: 0.4 });
      cio.observe(ctxStage);
    }
  }

  /* ---------------- search demo ---------------- */
  const searchDemo = $("#searchDemo");
  if (searchDemo) {
    const textEl = $("#searchText");
    const resultsEl = $("#searchResults");
    const hintEl = $("#searchHint");
    const scopeBtns = $$("#searchScopes button");
    const data = [
      {
        q: "项目", scope: "全部", hint: "在 18 个文件 · 42 条备注中搜索",
        rows: [
          ["项目概览.md", "文件名"], ["关于项目的会议纪要", "备注"],
          ["第四章 · 项目排期", "正文"], ["#项目", "标签"],
        ],
      },
      {
        q: "逾期", scope: "备注", hint: "备注命中 2 条 · 另有 1 个文件名",
        rows: [
          ["逾期A.txt", "文件名"], ["本周周报 · 逾期说明", "备注"], ["测试用例.docx · 第 3 页", "正文"],
        ],
      },
      {
        q: "面套", scope: "正文", hint: "全文索引命中 3 个文件",
        rows: [
          ["座椅面套规格.md", "文件名"], ["供应商回复.eml", "正文"], ["面料批次记录.xlsx", "正文"],
        ],
      },
      {
        q: "设计", scope: "标签", hint: "标签命中 2 个节点",
        rows: [
          ["造型方案.md", "文件名"], ["#设计", "标签"], ["设计评审 · 会议纪要", "备注"],
        ],
      },
    ];
    let qi = 0, ci = 0, timer = 0, paused = false, inView = false;

    const highlight = (name, q) => {
      const i = name.toLowerCase().indexOf(q.toLowerCase());
      if (i < 0) return name;
      return `${name.slice(0, i)}<mark>${name.slice(i, i + q.length)}</mark>${name.slice(i + q.length)}`;
    };
    const render = (item) => {
      if (!resultsEl) return;
      resultsEl.innerHTML = item.rows.map(([name, type], i) => `
        <div class="pal-row${i === 0 ? " is-first" : ""}">
          <svg class="ico"><use href="#i-${type === "标签" ? "tag" : type === "正文" ? "note" : "file"}"/></svg>
          <span>${highlight(name, item.q)}</span>
          <em>${type}</em>
        </div>`).join("");
      if (hintEl) hintEl.textContent = item.hint;
      scopeBtns.forEach((b) => b.classList.toggle("is-on", b.dataset.scope === item.scope));
    };
    const showItem = (item, typed = item.q) => {
      if (textEl) textEl.textContent = typed;
      render(item);
    };
    const clear = () => { if (textEl) textEl.textContent = ""; };
    const step = () => {
      if (!inView || paused) return;
      const item = data[qi];
      ci++;
      if (textEl) textEl.textContent = item.q.slice(0, ci);
      scopeBtns.forEach((b) => b.classList.toggle("is-on", b.dataset.scope === item.scope));
      if (hintEl) hintEl.textContent = "正在本地索引中检索…";
      if (ci < item.q.length) {
        timer = setTimeout(step, 120);
      } else {
        render(item);
        timer = setTimeout(() => {
          clear();
          qi = (qi + 1) % data.length;
          ci = 0;
          timer = setTimeout(step, 760);
        }, 3000);
      }
    };
    const restart = () => {
      clearTimeout(timer);
      ci = 0;
      timer = setTimeout(step, 500);
    };
    scopeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = data.find((d) => d.scope === btn.dataset.scope) || data[0];
        qi = data.indexOf(item);
        ci = item.q.length;
        paused = true;
        clearTimeout(timer);
        showItem(item);
        setTimeout(() => { paused = false; clear(); qi = (qi + 1) % data.length; ci = 0; timer = setTimeout(step, 900); }, 9000);
      });
    });
    if (reduced) {
      showItem(data[0]);
    } else if ("IntersectionObserver" in window) {
      const sio = new IntersectionObserver((entries) => {
        for (const e of entries) {
          inView = e.isIntersecting;
          if (inView) restart();
          else clearTimeout(timer);
        }
      }, { threshold: 0.35 });
      sio.observe(searchDemo);
    }
  }

  /* ---------------- inspector tabs ---------------- */
  const insTabs = $("#insTabs");
  if (insTabs) {
    const panels = $$(".ins-panel");
    $$("button", insTabs).forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("button", insTabs).forEach((b) => b.classList.toggle("is-on", b === btn));
        panels.forEach((p) => p.classList.toggle("is-on", p.dataset.panel === btn.dataset.tab));
      });
    });
  }

  /* ---------------- views tabs ---------------- */
  const viewsDemo = $("#viewsDemo");
  if (viewsDemo) {
    const tabs = $$(".views-tabs button", viewsDemo);
    const shots = $$(".view-shot", viewsDemo);
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabs.forEach((b) => b.classList.toggle("is-on", b === btn));
        shots.forEach((s) => s.classList.toggle("is-on", s.dataset.shot === btn.dataset.view));
      });
    });
  }

  /* ---------------- AI panel ---------------- */
  const aiPanel = $("#aiPanel");
  if (aiPanel) {
    if ("IntersectionObserver" in window && !reduced) {
      const aio = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio > 0.3) {
            aiPanel.classList.add("play");
            aio.disconnect();
          }
        }
      }, { threshold: [0.3] });
      aio.observe(aiPanel);
    } else {
      aiPanel.classList.add("play");
    }
  }

  /* ---------------- theme swatches ---------------- */
  const themeWin = $("#themeWin");
  if (themeWin) {
    const canvas = $(".tw-canvas", themeWin);
    const nameEl = $("#themeName");
    const sws = $$("#swatches .sw");
    sws.forEach((btn) => {
      btn.addEventListener("click", () => {
        const n = btn.dataset.bg;
        sws.forEach((b) => b.classList.toggle("is-on", b === btn));
        if (canvas) canvas.className = "tw-canvas bg-" + n;
        if (nameEl) nameEl.textContent = btn.querySelector("span").textContent;
        themeWin.dataset.bg = n;
      });
    });
  }

  /* ---------------- counters ---------------- */
  const counters = $$("[data-count]");
  const animateCounter = (el) => {
    const target = Number(el.dataset.count) || 0;
    if (reduced) { el.textContent = String(target); return; }
    const t0 = performance.now();
    const dur = 1200;
    const tick = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      el.textContent = String(Math.round(target * ease(t)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && counters.length) {
    const cio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { animateCounter(e.target); cio.unobserve(e.target); }
      }
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------------- rail ---------------- */
  const rail = $("#rail");
  const railLinks = rail ? $$("a", rail) : [];
  const railTargets = railLinks.map((a) => ({ a, el: $(a.getAttribute("href")) })).filter((x) => x.el);
  const updateRail = () => {
    if (!railTargets.length) return;
    const mid = window.innerHeight / 2;
    let best = null, bestD = Infinity;
    for (const t of railTargets) {
      const r = t.el.getBoundingClientRect();
      const inside = r.top <= mid && r.bottom >= mid;
      const d = inside ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (d < bestD) { bestD = d; best = t; }
    }
    if (best) railLinks.forEach((a) => a.classList.toggle("on", a === best.a));
  };

  /* ---------------- scroll loop ---------------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      if (nav) nav.classList.toggle("scrolled", y > 72);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
      }
      updateManifesto();
      updateTour();
      updateRail();
      revealSweep();
    });
  };
  const onResize = () => { measureAnchors(); camP = -1; onScroll(); };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("load", () => { measureAnchors(); onScroll(); });
  document.addEventListener("DOMContentLoaded", () => { measureAnchors(); onScroll(); });
  measureAnchors();
  onScroll();
})();
