/* ==========================================================================
   Pillar I Lightweight Native Interactive Visualizations (English-First Terms)
   1. Ch 02: Real-Time Pixel Shading Throughput & Overdraw Calculator
   2. Ch 03: 2D Homogeneous Affine Matrix & Non-Commutativity Lab
   3. Ch 04: 2D Implicit Field / CSG / Metaballs & Zero-Crossing Explorer
   4. Ch 04: Half-Edge (DCEL) 1-Ring VV & Face FV Traversal Stepper
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Widget 0: Ch 02 Visibility Problem Visualizer (Naive vs Z-Buffer vs RT)
     ------------------------------------------------------------------------ */
  function initVisibilityWidget() {
    const root = document.getElementById('widget-visibility');
    if (!root) return;

    const N = 8;
    const ys = Array.from({ length: N }, (_, i) => -1.4 + i * 0.4);
    const SCENES = {
      overlap: {
        A: { p1: [2.2, -2.5], p2: [2.6, 1.1] },
        B: { p1: [4.2, -1.4], p2: [4.2, 4.6] }
      },
      cross: {
        A: { p1: [2.0, -2.6], p2: [4.5, 3.6] },
        B: { p1: [4.5, -4.0], p2: [2.0, 2.5] }
      }
    };

    const st = { mode: 'zbuf', scene: 'overlap', order: 'AB', step: 2, rayIdx: 3 };

    function intersectRaySeg(yi, seg) {
      const [z1, y1] = seg.p1, [z2, y2] = seg.p2;
      const dz = z2 - z1, dy = y2 - y1;
      const denom = dy - yi * dz;
      if (Math.abs(denom) < 1e-9) return null;
      const u = (yi * z1 - y1) / denom;
      if (u < 0 || u > 1) return null;
      const z = z1 + u * dz;
      return z > 1.0 ? { z, y: yi * z } : null;
    }

    function simulate(hits) {
      const color = Array(N).fill(null);
      const zbuf = Array(N).fill(Infinity);
      const log = Array(N).fill('');
      const seq = st.order === 'AB' ? ['A', 'B'] : ['B', 'A'];
      const stages = seq.slice(0, st.step);

      stages.forEach((key, sIdx) => {
        const isLast = sIdx === stages.length - 1;
        hits.forEach(h => {
          const hit = key === 'A' ? h.hitA : h.hitB;
          if (!hit) return;
          if (st.mode === 'naive') {
            const bug = zbuf[h.idx] < hit.z;
            color[h.idx] = key;
            zbuf[h.idx] = hit.z;
            if (isLast) log[h.idx] = bug ? 'bug' : 'pass';
          } else {
            if (hit.z < zbuf[h.idx]) {
              color[h.idx] = key;
              zbuf[h.idx] = hit.z;
              if (isLast) log[h.idx] = 'pass';
            } else if (isLast) {
              log[h.idx] = 'reject';
            }
          }
        });
      });

      const truth = hits.map(h => {
        if (h.hitA && h.hitB) return h.hitA.z < h.hitB.z ? 'A' : 'B';
        return h.hitA ? 'A' : (h.hitB ? 'B' : null);
      });
      return { color, zbuf, log, truth };
    }

    root.innerHTML =
      '<div class="widget-controls">' +
        '<button type="button" class="widget-btn" data-vm="naive">1. Naive (No Z-Buffer)</button>' +
        '<button type="button" class="widget-btn active" data-vm="zbuf">2. Rasterization + Z-Buffer</button>' +
        '<button type="button" class="widget-btn" data-vm="ray">3. Ray Tracing</button>' +
        '<span style="margin-left:auto;display:inline-flex;gap:6px;align-items:center;">' +
          '<span style="color:var(--text-faint);font-weight:700;">Scene:</span>' +
          '<button type="button" class="widget-btn active" data-vs="overlap">Overlap</button>' +
          '<button type="button" class="widget-btn" data-vs="cross">Intersecting</button>' +
        '</span>' +
      '</div>' +
      '<div class="widget-controls" id="vis-sub" style="margin-top:-6px;"></div>' +
      '<div id="vis-svg"></div>' +
      '<div class="widget-readout" id="vis-readout"></div>';

    function render() {
      root.querySelectorAll('[data-vm]').forEach(b => b.classList.toggle('active', b.getAttribute('data-vm') === st.mode));
      root.querySelectorAll('[data-vs]').forEach(b => b.classList.toggle('active', b.getAttribute('data-vs') === st.scene));

      const sub = root.querySelector('#vis-sub');
      if (st.mode === 'ray') {
        sub.innerHTML =
          '<span style="font-weight:600;color:var(--text-secondary);">Pixel:</span>' +
          ys.map((_, i) => '<button type="button" class="widget-btn' + (i === st.rayIdx ? ' active' : '') + '" data-vp="' + i + '">p' + i + '</button>').join('') +
          '<button type="button" class="widget-btn" id="vis-next-px">Next Pixel →</button>';
        sub.querySelectorAll('[data-vp]').forEach(b => b.addEventListener('click', () => { st.rayIdx = Number(b.getAttribute('data-vp')); render(); }));
        sub.querySelector('#vis-next-px').addEventListener('click', () => { st.rayIdx = (st.rayIdx + 1) % N; render(); });
      } else {
        const first = st.order === 'AB' ? 'A' : 'B';
        const second = st.order === 'AB' ? 'B' : 'A';
        sub.innerHTML =
          '<span style="font-weight:600;color:var(--text-secondary);">Draw Order:</span>' +
          '<button type="button" class="widget-btn' + (st.order === 'AB' ? ' active' : '') + '" id="vis-ab">A → B</button>' +
          '<button type="button" class="widget-btn' + (st.order === 'BA' ? ' active' : '') + '" id="vis-ba">B → A</button>' +
          '<span style="font-weight:600;color:var(--text-secondary);margin-left:8px;">Step:</span>' +
          '<button type="button" class="widget-btn' + (st.step === 0 ? ' active' : '') + '" data-vst="0">0. Init</button>' +
          '<button type="button" class="widget-btn' + (st.step === 1 ? ' active' : '') + '" data-vst="1">1. Draw ' + first + '</button>' +
          '<button type="button" class="widget-btn' + (st.step === 2 ? ' active' : '') + '" data-vst="2">2. Draw ' + second + '</button>';
        sub.querySelector('#vis-ab').addEventListener('click', () => { st.order = 'AB'; st.step = 2; render(); });
        sub.querySelector('#vis-ba').addEventListener('click', () => { st.order = 'BA'; st.step = 2; render(); });
        sub.querySelectorAll('[data-vst]').forEach(b => b.addEventListener('click', () => { st.step = Number(b.getAttribute('data-vst')); render(); }));
      }

      const sc = SCENES[st.scene];
      const hits = ys.map((yi, idx) => ({ idx, yi, hitA: intersectRaySeg(yi, sc.A), hitB: intersectRaySeg(yi, sc.B) }));
      const sim = simulate(hits);

      const W = 680, H = 266;
      const sx = z => 44 + (z / 5.2) * 356;
      const sy = y => 134 + (y / 4.6) * 108;
      const camX = sx(0), camY = sy(0), planeX = sx(1.0);
      const colA = '#C4704F', colB = '#385C8F', colOk = '#5C654B', colErr = '#B33A2B';

      let rays = '';
      hits.forEach(h => {
        const focus = st.mode === 'ray' && h.idx === st.rayIdx;
        const conflict = h.hitA && h.hitB;
        const endZ = focus ? 5.0 : 4.8;
        rays += '<line x1="' + camX + '" y1="' + camY + '" x2="' + sx(endZ).toFixed(1) + '" y2="' + sy(h.yi * endZ).toFixed(1) + '" stroke="' + (focus ? '#1F1E1B' : (conflict ? colErr : '#9E9284')) + '" stroke-width="' + (focus ? 2.1 : (conflict ? 1.15 : 0.7)) + '" opacity="' + (focus ? 0.95 : (conflict ? 0.55 : 0.42)) + '"' + (focus ? '' : ' stroke-dasharray="3,3"') + '/>';
      });

      const seg = (s, c, lbl, lx, ly) =>
        '<line x1="' + sx(s.p1[0]).toFixed(1) + '" y1="' + sy(s.p1[1]).toFixed(1) + '" x2="' + sx(s.p2[0]).toFixed(1) + '" y2="' + sy(s.p2[1]).toFixed(1) + '" stroke="' + c + '" stroke-width="5.5" stroke-linecap="round"/>' +
        '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" font-size="11.5" font-weight="700" fill="' + c + '">' + lbl + '</text>';

      const segs =
        seg(sc.A, colA, 'Object A', st.scene === 'overlap' ? sx(2.05) : sx(2.0), st.scene === 'overlap' ? sy(-2.9) : sy(-3.0)) +
        seg(sc.B, colB, 'Object B', st.scene === 'overlap' ? sx(3.9) : sx(3.85), st.scene === 'overlap' ? sy(-2.0) : sy(-4.1));

      let dots = '';
      if (st.mode === 'ray') {
        const h = hits[st.rayIdx], w = sim.truth[h.idx];
        if (h.hitA) {
          const win = w === 'A';
          dots += '<circle cx="' + sx(h.hitA.z).toFixed(1) + '" cy="' + sy(h.hitA.y).toFixed(1) + '" r="' + (win ? 6 : 4.5) + '" fill="' + (win ? colA : '#F1E8DF') + '" stroke="' + colA + '" stroke-width="2.2"/>' +
            '<text x="' + (sx(h.hitA.z) + 8).toFixed(1) + '" y="' + (sy(h.hitA.y) - 6).toFixed(1) + '" font-size="10.5" font-family="SF Mono, Menlo, monospace" font-weight="700" fill="' + colA + '">z=' + h.hitA.z.toFixed(1) + (win ? ' ★' : '') + '</text>';
        }
        if (h.hitB) {
          const win = w === 'B';
          dots += '<circle cx="' + sx(h.hitB.z).toFixed(1) + '" cy="' + sy(h.hitB.y).toFixed(1) + '" r="' + (win ? 6 : 4.5) + '" fill="' + (win ? colB : '#F1E8DF') + '" stroke="' + colB + '" stroke-width="2.2"/>' +
            '<text x="' + (sx(h.hitB.z) + 8).toFixed(1) + '" y="' + (sy(h.hitB.y) + 14).toFixed(1) + '" font-size="10.5" font-family="SF Mono, Menlo, monospace" font-weight="700" fill="' + colB + '">z=' + h.hitB.z.toFixed(1) + (win ? ' ★' : '') + '</text>';
        }
      }

      let plane = '<line x1="' + planeX + '" y1="' + sy(-1.7) + '" x2="' + planeX + '" y2="' + sy(1.7) + '" stroke="#1F1E1B" stroke-width="2"/>';
      hits.forEach(h => {
        const py = sy(h.yi);
        const owner = st.mode === 'ray' ? sim.truth[h.idx] : sim.color[h.idx];
        const fill = owner === 'A' ? colA : (owner === 'B' ? colB : '#F1E8DF');
        const act = st.mode === 'ray' && h.idx === st.rayIdx;
        plane += '<rect x="' + (planeX - 4) + '" y="' + (py - 4) + '" width="8" height="8" rx="1.5" fill="' + fill + '" stroke="' + (act ? '#1F1E1B' : '#7A7067') + '" stroke-width="' + (act ? 1.8 : 1) + '"/>';
      });

      const rx = 438;
      let tbl =
        '<line x1="422" y1="12" x2="422" y2="254" stroke="rgba(158,109,67,0.25)"/>' +
        '<text x="' + rx + '" y="22" font-size="11.5" font-weight="700" fill="#1F1E1B">' +
          (st.mode === 'ray' ? 'Per-Pixel Closest Hit (min z)' : (st.mode === 'naive' ? 'Color Buffer (No Z-Test!)' : 'Color Buffer + Z-Buffer')) +
        '</text>' +
        '<text x="' + rx + '" y="40" font-size="10" font-family="SF Mono, Menlo, monospace" fill="#7A7067">Px   Color   ' + (st.mode === 'naive' ? 'Status' : (st.mode === 'ray' ? 'Hits → Winner' : 'Z-Buf   Test')) + '</text>';

      hits.forEach((h, i) => {
        const y = 56 + i * 25;
        const owner = st.mode === 'ray' ? sim.truth[i] : sim.color[i];
        const sw = owner === 'A' ? colA : (owner === 'B' ? colB : 'transparent');
        const wrong = st.mode === 'naive' && st.step === 2 && owner !== sim.truth[i];
        const hl = st.mode === 'ray' && i === st.rayIdx;
        if (hl || wrong) {
          tbl += '<rect x="' + (rx - 4) + '" y="' + (y - 13) + '" width="242" height="21" rx="4" fill="' + (wrong ? 'rgba(179,58,43,0.14)' : 'rgba(158,109,67,0.16)') + '"/>';
        }
        let info = '', ic = '#7A7067';
        if (st.mode === 'ray') {
          const p = [];
          if (h.hitA) p.push('A:' + h.hitA.z.toFixed(1));
          if (h.hitB) p.push('B:' + h.hitB.z.toFixed(1));
          info = p.length ? p.join(' ') + ' → ' + owner : 'no hit';
          ic = p.length === 2 ? colOk : '#7A7067';
        } else if (st.mode === 'naive') {
          info = wrong ? '✗ Wrong overwrite!' : (owner ? (h.hitA && h.hitB ? '✓ (lucky order)' : '✓ OK') : 'empty');
          ic = wrong ? colErr : (owner ? colOk : '#7A7067');
        } else {
          const zs = sim.zbuf[i] === Infinity ? '  ∞ ' : sim.zbuf[i].toFixed(1).padStart(4, ' ');
          const lg = sim.log[i];
          info = zs + '  ' + (lg === 'pass' ? '✓ closer' : (lg === 'reject' ? '✗ occluded' : ''));
          ic = lg === 'reject' ? colErr : (lg === 'pass' ? colOk : '#7A7067');
        }
        tbl +=
          '<text x="' + rx + '" y="' + y + '" font-size="11" font-family="SF Mono, Menlo, monospace" font-weight="700" fill="#1F1E1B">p' + i + '</text>' +
          '<rect x="' + (rx + 32) + '" y="' + (y - 10) + '" width="22" height="13" rx="2.5" fill="' + sw + '" stroke="#9E9284"/>' +
          '<text x="' + (rx + 64) + '" y="' + y + '" font-size="10.6" font-family="SF Mono, Menlo, monospace" fill="' + ic + '">' + info + '</text>';
      });

      const chrome =
        '<line x1="' + sx(0.2) + '" y1="252" x2="' + sx(4.8) + '" y2="252" stroke="#7A7067" stroke-dasharray="2,2"/>' +
        '<text x="' + sx(2.5) + '" y="263" text-anchor="middle" font-size="10" font-family="SF Mono, Menlo, monospace" fill="#5C534B">Depth z (distance from Camera) →</text>' +
        '<circle cx="' + camX + '" cy="' + camY + '" r="5.5" fill="#1F1E1B"/>' +
        '<text x="' + (camX - 18) + '" y="' + (camY + 19) + '" font-size="10.5" font-weight="700" fill="#1F1E1B">Camera</text>' +
        '<text x="' + (planeX - 24) + '" y="22" font-size="10" font-weight="700" fill="#5C534B">Image Plane</text>';

      root.querySelector('#vis-svg').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          rays + segs + plane + dots + chrome + tbl +
        '</svg>';

      const wrongCnt = sim.color.filter((c, i) => c !== sim.truth[i]).length;
      const rd = root.querySelector('#vis-readout');
      if (st.mode === 'naive') {
        rd.innerHTML = st.step < 2
          ? '<span>Step ' + st.step + ': Select Step 2 to draw the second object and see what happens without a Z-buffer.</span>'
          : (wrongCnt > 0
              ? '<span style="color:#B33A2B;"><strong>Incorrect visibility (' + wrongCnt + ' pixels)</strong>: The farther surface was drawn last, covering the nearer one. No whole-object order resolves the intersecting scene.</span>'
              : '<span style="color:#5C654B;"><strong>Visibility is correct for B → A.</strong> Switch to A → B or Intersecting to see the error.</span>');
      } else if (st.mode === 'zbuf') {
        rd.innerHTML = '<span><strong>Rasterization + Z-Buffer</strong>: A pixel updates only when the new fragment satisfies z &lt; zbuf. The visible surface is correct in either draw order and in the intersecting scene.</span>';
      } else {
        const h = hits[st.rayIdx];
        rd.innerHTML = '<span><strong>Ray Tracing (p' + st.rayIdx + ')</strong>：' +
          (h.hitA && h.hitB
            ? 'Hit both A (z=' + h.hitA.z.toFixed(1) + ') and B (z=' + h.hitB.z.toFixed(1) + '). Choose min(z) = ' + Math.min(h.hitA.z, h.hitB.z).toFixed(1) + ' without a Z-buffer.'
            : (h.hitA || h.hitB ? 'Shade the only surface hit.' : 'No surface hit. Use the background color.')) + '</span>';
      }
    }

    root.querySelectorAll('[data-vm]').forEach(b => b.addEventListener('click', () => { st.mode = b.getAttribute('data-vm'); st.step = 2; render(); }));
    root.querySelectorAll('[data-vs]').forEach(b => b.addEventListener('click', () => { st.scene = b.getAttribute('data-vs'); st.step = 2; render(); }));
    render();
  }

  /* ------------------------------------------------------------------------
     Widget 1: Ch 02 Pixel Throughput & Overdraw Calculator
     ------------------------------------------------------------------------ */
  function initThroughputWidget() {
    const root = document.getElementById('widget-throughput');
    if (!root) return;

    const presets = [
      { label: '1080p', w: 1920, h: 1080, eyes: 1 },
      { label: '1440p', w: 2560, h: 1440, eyes: 1 },
      { label: '4K UHD', w: 3840, h: 2160, eyes: 1 },
      { label: 'VR (2×2K)', w: 2048, h: 2048, eyes: 2 }
    ];

    let curRes = 0;
    let fps = 60;
    let overdraw = 1.5;

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Resolution</label>' +
          presets.map((p, i) => '<button type="button" class="widget-btn' + (i === 0 ? ' active' : '') + '" data-res="' + i + '">' + p.label + '</button>').join('') +
        '</div>' +
        '<div class="ctrl-group"><label for="tp-fps">Framerate</label><input id="tp-fps" type="range" min="30" max="144" step="6" value="60"><span class="ctrl-val" id="tp-fps-val">60</span></div>' +
        '<div class="ctrl-group"><label for="tp-od">Overdraw</label><input id="tp-od" type="range" min="1.0" max="3.0" step="0.1" value="1.5"><span class="ctrl-val" id="tp-od-val">1.5×</span></div>' +
      '</div>' +
      '<div id="tp-bars"></div>' +
      '<div class="widget-readout" id="tp-readout"></div>';

    const fpsEl = root.querySelector('#tp-fps');
    const odEl = root.querySelector('#tp-od');
    const fpsVal = root.querySelector('#tp-fps-val');
    const odVal = root.querySelector('#tp-od-val');
    const barsEl = root.querySelector('#tp-bars');
    const readoutEl = root.querySelector('#tp-readout');

    function fmtM(n) {
      return (n / 1e6).toFixed(2) + ' M';
    }

    function update() {
      const p = presets[curRes];
      const pxPerFrame = p.w * p.h * p.eyes;
      const pxPerSec = pxPerFrame * fps;
      const shadedPerSec = pxPerSec * overdraw;
      const budgetMs = (1000 / fps).toFixed(2);
      const baseline = 1920 * 1080 * 60 * 1.5;
      const ratio = shadedPerSec / baseline;
      const pct = Math.min(100, (shadedPerSec / (baseline * 8)) * 100);
      const basePct = (1 / 8) * 100;

      fpsVal.textContent = fps + ' fps';
      odVal.textContent = overdraw.toFixed(1) + '×';

      barsEl.innerHTML =
        '<svg viewBox="0 0 680 96" width="680" height="96">' +
          '<text x="0" y="18" font-size="11.8" font-weight="700" fill="#4A3F37">Fragment Shader Invocations / sec (Eq 2.3 baseline: 1080p at 60 fps with 1.5× overdraw = 186.62M/s)</text>' +
          '<rect x="0" y="30" width="680" height="28" rx="5" fill="#E4D8CA"/>' +
          '<rect x="0" y="30" width="' + Math.max(12, pct * 6.8).toFixed(1) + '" height="28" rx="5" fill="' + (ratio > 3 ? '#C4704F' : '#9E6D43') + '"/>' +
          '<line x1="' + (basePct * 6.8).toFixed(1) + '" y1="26" x2="' + (basePct * 6.8).toFixed(1) + '" y2="64" stroke="#385C8F" stroke-width="2" stroke-dasharray="4,3"/>' +
          '<text x="' + (basePct * 6.8 + 6).toFixed(1) + '" y="82" font-size="11.2" font-family="SF Mono, Menlo, monospace" fill="#385C8F">Baseline 1.0× (186.6M/s)</text>' +
          '<text x="676" y="82" text-anchor="end" font-size="11.8" font-weight="700" font-family="SF Mono, Menlo, monospace" fill="#1F1E1B">Current = ' + ratio.toFixed(2) + '× baseline</text>' +
        '</svg>';

      readoutEl.innerHTML =
        '<span>Pixels/Frame: <strong>' + fmtM(pxPerFrame) + '</strong></span>' +
        '<span>Pixels/Sec: <strong>' + fmtM(pxPerSec) + '/s</strong></span>' +
        '<span>Shaded Pixels/Sec: <strong>' + fmtM(shadedPerSec) + '/s</strong></span>' +
        '<span>Frame Budget: <strong>' + budgetMs + ' ms</strong></span>';
    }

    root.querySelectorAll('[data-res]').forEach(btn => {
      btn.addEventListener('click', () => {
        curRes = Number(btn.getAttribute('data-res'));
        root.querySelectorAll('[data-res]').forEach(b => b.classList.toggle('active', b === btn));
        if (curRes === 3 && fps < 90) { fps = 90; fpsEl.value = 90; }
        update();
      });
    });
    fpsEl.addEventListener('input', () => { fps = Number(fpsEl.value); update(); });
    odEl.addEventListener('input', () => { overdraw = Number(odEl.value); update(); });
    update();
  }

  /* ------------------------------------------------------------------------
     Widget 2: Ch 03 2D Homogeneous Matrix & Point (w=1) vs Vector (w=0) Lab
     ------------------------------------------------------------------------ */
  function initMatrixWidget() {
    const root = document.getElementById('widget-matrix');
    if (!root) return;

    const state = {
      sx: 1.0, sy: 1.0, shear: 0.0, rot: 0, tx: 0.0, ty: 0.0,
      order: 'TR',
      pivotMode: false
    };

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Scale sₓ</label><input id="m-sx" type="range" min="-2" max="2" step="0.25" value="1"><span class="ctrl-val" id="m-sx-v">1.00</span></div>' +
        '<div class="ctrl-group"><label>Scale sᵧ</label><input id="m-sy" type="range" min="-2" max="2" step="0.25" value="1"><span class="ctrl-val" id="m-sy-v">1.00</span></div>' +
        '<div class="ctrl-group"><label>Shear b</label><input id="m-sh" type="range" min="-1.5" max="1.5" step="0.1" value="0"><span class="ctrl-val" id="m-sh-v">0.0</span></div>' +
        '<div class="ctrl-group"><label>Rotate θ</label><input id="m-rot" type="range" min="-180" max="180" step="5" value="0"><span class="ctrl-val" id="m-rot-v">0°</span></div>' +
        '<div class="ctrl-group"><label>Translate tₓ</label><input id="m-tx" type="range" min="-2.5" max="2.5" step="0.25" value="0"><span class="ctrl-val" id="m-tx-v">0.00</span></div>' +
        '<div class="ctrl-group"><label>Translate tᵧ</label><input id="m-ty" type="range" min="-2.5" max="2.5" step="0.25" value="0"><span class="ctrl-val" id="m-ty-v">0.00</span></div>' +
      '</div>' +
      '<div class="widget-controls" style="margin-top:-6px;">' +
        '<button type="button" class="widget-btn active" id="m-order-tr">Order: T · R · L (rotate, then translate)</button>' +
        '<button type="button" class="widget-btn" id="m-order-rt">Order: R · T · L (translate, then rotate)</button>' +
        '<button type="button" class="widget-btn" id="m-preset-pivot">Preset: Pivot Rotation @ (1.5, 1), 45°</button>' +
        '<button type="button" class="widget-btn" id="m-preset-reflect">Preset: Reflection (sₓ = −1)</button>' +
        '<button type="button" class="widget-btn" id="m-reset">Reset Identity</button>' +
      '</div>' +
      '<div id="m-svg"></div>' +
      '<div class="widget-readout" id="m-readout"></div>';

    function mul3(A, B) {
      const C = [[0,0,0],[0,0,0],[0,0,0]];
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 3; k++)
            C[i][j] += A[i][k] * B[k][j];
      return C;
    }

    function apply3(M, x, y, w) {
      return [
        M[0][0]*x + M[0][1]*y + M[0][2]*w,
        M[1][0]*x + M[1][1]*y + M[1][2]*w,
        M[2][0]*x + M[2][1]*y + M[2][2]*w
      ];
    }

    function computeMatrix() {
      const rad = (state.rot * Math.PI) / 180;
      const c = Math.cos(rad), s = Math.sin(rad);
      const R = [[c, -s, 0], [s, c, 0], [0, 0, 1]];
      if (state.pivotMode) {
        const px = 1.5, py = 1.0;
        const T1 = [[1, 0, -px], [0, 1, -py], [0, 0, 1]];
        const T2 = [[1, 0, px], [0, 1, py], [0, 0, 1]];
        return mul3(T2, mul3(R, T1));
      }
      const S = [[state.sx, 0, 0], [0, state.sy, 0], [0, 0, 1]];
      const Sh = [[1, state.shear, 0], [0, 1, 0], [0, 0, 1]];
      const T = [[1, 0, state.tx], [0, 1, state.ty], [0, 0, 1]];
      const L = mul3(Sh, S);
      return state.order === 'TR' ? mul3(T, mul3(R, L)) : mul3(R, mul3(T, L));
    }

    function render() {
      const M = computeMatrix();
      const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];

      root.querySelector('#m-sx-v').textContent = state.sx.toFixed(2);
      root.querySelector('#m-sy-v').textContent = state.sy.toFixed(2);
      root.querySelector('#m-sh-v').textContent = state.shear.toFixed(1);
      root.querySelector('#m-rot-v').textContent = state.rot + '°';
      root.querySelector('#m-tx-v').textContent = state.tx.toFixed(2);
      root.querySelector('#m-ty-v').textContent = state.ty.toFixed(2);

      const W = 680, H = 320, cx = 210, cy = 165, scale = 42;
      const toX = x => cx + x * scale;
      const toY = y => cy - y * scale;

      let grid = '';
      for (let i = -4; i <= 5; i++) {
        grid += '<line x1="' + toX(i) + '" y1="15" x2="' + toX(i) + '" y2="305" stroke="rgba(141,130,118,0.22)" stroke-width="1"/>';
      }
      for (let j = -3; j <= 3; j++) {
        grid += '<line x1="25" y1="' + toY(j) + '" x2="435" y2="' + toY(j) + '" stroke="rgba(141,130,118,0.22)" stroke-width="1"/>';
      }

      const sq = [[0,0],[1,0],[1,1],[0,1]];
      const sqT = sq.map(([x, y]) => apply3(M, x, y, 1));
      const ptsOrig = sq.map(([x,y]) => toX(x).toFixed(1) + ',' + toY(y).toFixed(1)).join(' ');
      const ptsNew = sqT.map(([x,y]) => toX(x).toFixed(1) + ',' + toY(y).toFixed(1)).join(' ');

      const o = apply3(M, 0, 0, 1);
      const e1p = apply3(M, 1, 0, 1);
      const e2p = apply3(M, 0, 1, 1);

      const vOrig = [1.0, 0.6];
      const vNew = apply3(M, vOrig[0], vOrig[1], 0);

      const fmt = n => (Math.abs(n) < 1e-4 ? '0.00' : n.toFixed(2));
      const matX = 460;
      const orientText = det > 1e-4 ? 'Orientation Preserved (det > 0)' : (det < -1e-4 ? 'Orientation Flipped (det < 0)' : 'Degenerate (det = 0)');
      const orientColor = det < -1e-4 ? '#C4704F' : '#5C654B';

      const pivotSvg = state.pivotMode
        ? '<circle cx="' + toX(1.5) + '" cy="' + toY(1.0) + '" r="5" fill="#385C8F"/><text x="' + (toX(1.5)+8) + '" y="' + (toY(1.0)-6) + '" font-size="11.5" font-weight="700" fill="#385C8F">Pivot P₀(1.5, 1)</text>'
        : '';

      root.querySelector('#m-svg').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<defs>' +
            '<marker id="ma-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#C4704F"/></marker>' +
            '<marker id="ma-sage" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#5C654B"/></marker>' +
            '<marker id="ma-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#385C8F"/></marker>' +
          '</defs>' +
          grid +
          '<line x1="25" y1="' + cy + '" x2="435" y2="' + cy + '" stroke="#8D8276" stroke-width="1.4"/>' +
          '<line x1="' + cx + '" y1="15" x2="' + cx + '" y2="305" stroke="#8D8276" stroke-width="1.4"/>' +
          '<text x="424" y="' + (cy - 6) + '" font-size="11.5" fill="#5C534B">x</text>' +
          '<text x="' + (cx + 7) + '" y="26" font-size="11.5" fill="#5C534B">y</text>' +
          '<polygon points="' + ptsOrig + '" fill="rgba(141,130,118,0.14)" stroke="#8D8276" stroke-dasharray="4,3" stroke-width="1.4"/>' +
          '<polygon points="' + ptsNew + '" fill="rgba(158,109,67,0.22)" stroke="#9E6D43" stroke-width="2"/>' +
          '<line x1="' + toX(o[0]) + '" y1="' + toY(o[1]) + '" x2="' + toX(e1p[0]) + '" y2="' + toY(e1p[1]) + '" stroke="#C4704F" stroke-width="2.4" marker-end="url(#ma-red)"/>' +
          '<line x1="' + toX(o[0]) + '" y1="' + toY(o[1]) + '" x2="' + toX(e2p[0]) + '" y2="' + toY(e2p[1]) + '" stroke="#5C654B" stroke-width="2.4" marker-end="url(#ma-sage)"/>' +
          '<line x1="' + cx + '" y1="' + cy + '" x2="' + toX(vNew[0]) + '" y2="' + toY(vNew[1]) + '" stroke="#385C8F" stroke-width="2.2" stroke-dasharray="5,3" marker-end="url(#ma-blue)"/>' +
          '<text x="' + (toX(vNew[0]) + 6) + '" y="' + (toY(vNew[1]) - 4) + '" font-size="11.5" font-weight="700" fill="#385C8F">v\' (w=0)</text>' +
          pivotSvg +
          '<rect x="' + matX + '" y="22" width="210" height="276" rx="8" fill="rgba(220,207,195,0.52)" stroke="rgba(158,109,67,0.28)"/>' +
          '<text x="' + (matX + 12) + '" y="46" font-size="11.8" font-weight="700" fill="#1F1E1B">3×3 Homogeneous Matrix M</text>' +
          '<text x="' + (matX + 12) + '" y="76" font-size="12" font-family="SF Mono, Menlo, monospace" fill="#C4704F">[' + fmt(M[0][0]).padStart(6) + ' ' + fmt(M[0][1]).padStart(6) + ' ' + fmt(M[0][2]).padStart(6) + ']</text>' +
          '<text x="' + (matX + 12) + '" y="98" font-size="12" font-family="SF Mono, Menlo, monospace" fill="#5C654B">[' + fmt(M[1][0]).padStart(6) + ' ' + fmt(M[1][1]).padStart(6) + ' ' + fmt(M[1][2]).padStart(6) + ']</text>' +
          '<text x="' + (matX + 12) + '" y="120" font-size="12" font-family="SF Mono, Menlo, monospace" fill="#5C534B">[' + fmt(M[2][0]).padStart(6) + ' ' + fmt(M[2][1]).padStart(6) + ' ' + fmt(M[2][2]).padStart(6) + ']</text>' +
          '<line x1="' + (matX + 10) + '" y1="138" x2="' + (matX + 200) + '" y2="138" stroke="rgba(158,109,67,0.25)"/>' +
          '<text x="' + (matX + 12) + '" y="160" font-size="11" font-weight="700" fill="#C4704F">■ Col 1 = image of (1, 0)</text>' +
          '<text x="' + (matX + 12) + '" y="180" font-size="11" font-weight="700" fill="#5C654B">■ Col 2 = image of (0, 1)</text>' +
          '<text x="' + (matX + 12) + '" y="200" font-size="11" font-weight="700" fill="#9E6D43">■ Col 3 = Translation t</text>' +
          '<text x="' + (matX + 12) + '" y="224" font-size="11" font-weight="700" fill="#385C8F">┅ Vector v(w=0): no translate</text>' +
          '<line x1="' + (matX + 10) + '" y1="242" x2="' + (matX + 200) + '" y2="242" stroke="rgba(158,109,67,0.25)"/>' +
          '<text x="' + (matX + 12) + '" y="264" font-size="11.2" font-family="SF Mono, Menlo, monospace" fill="#1F1E1B">det(M₂ₓ₂) = ' + fmt(det) + '</text>' +
          '<text x="' + (matX + 12) + '" y="284" font-size="10.8" font-weight="700" fill="' + orientColor + '">' + orientText + '</text>' +
        '</svg>';

      const modeDesc = state.pivotMode
        ? 'Formula: M = T(1.5, 1) · R(45°) · T(−1.5, −1) (three steps for rotation about a pivot)'
        : (state.order === 'TR'
            ? 'Formula: M = T · R · Sh · S (right to left: scale/shear, rotate, then translate)'
            : 'Formula: M = R · T · Sh · S (right to left: scale/shear, translate, then rotate about the origin)');

      root.querySelector('#m-readout').innerHTML =
        '<span>' + modeDesc + '</span>' +
        '<span>Point p=(1,1,1)ᵀ → <strong>(' + fmt(sqT[2][0]) + ', ' + fmt(sqT[2][1]) + ', 1)ᵀ</strong></span>';
    }

    function syncInputs() {
      root.querySelector('#m-sx').value = state.sx;
      root.querySelector('#m-sy').value = state.sy;
      root.querySelector('#m-sh').value = state.shear;
      root.querySelector('#m-rot').value = state.rot;
      root.querySelector('#m-tx').value = state.tx;
      root.querySelector('#m-ty').value = state.ty;
      root.querySelector('#m-order-tr').classList.toggle('active', !state.pivotMode && state.order === 'TR');
      root.querySelector('#m-order-rt').classList.toggle('active', !state.pivotMode && state.order === 'RT');
      root.querySelector('#m-preset-pivot').classList.toggle('active', state.pivotMode);
    }

    function bindSlider(id, key) {
      root.querySelector(id).addEventListener('input', e => {
        state.pivotMode = false;
        state[key] = Number(e.target.value);
        syncInputs();
        render();
      });
    }
    bindSlider('#m-sx', 'sx');
    bindSlider('#m-sy', 'sy');
    bindSlider('#m-sh', 'shear');
    bindSlider('#m-rot', 'rot');
    bindSlider('#m-tx', 'tx');
    bindSlider('#m-ty', 'ty');

    root.querySelector('#m-order-tr').addEventListener('click', () => {
      state.pivotMode = false; state.order = 'TR';
      if (state.rot === 0 && state.tx === 0) { state.rot = 45; state.tx = 1.5; }
      syncInputs(); render();
    });
    root.querySelector('#m-order-rt').addEventListener('click', () => {
      state.pivotMode = false; state.order = 'RT';
      if (state.rot === 0 && state.tx === 0) { state.rot = 45; state.tx = 1.5; }
      syncInputs(); render();
    });
    root.querySelector('#m-preset-pivot').addEventListener('click', () => {
      state.pivotMode = true; state.sx = 1; state.sy = 1; state.shear = 0; state.rot = 45; state.tx = 0; state.ty = 0;
      syncInputs(); render();
    });
    root.querySelector('#m-preset-reflect').addEventListener('click', () => {
      state.pivotMode = false; state.sx = -1; state.sy = 1; state.shear = 0; state.rot = 0; state.tx = 0; state.ty = 0; state.order = 'TR';
      syncInputs(); render();
    });
    root.querySelector('#m-reset').addEventListener('click', () => {
      Object.assign(state, { sx: 1, sy: 1, shear: 0, rot: 0, tx: 0, ty: 0, order: 'TR', pivotMode: false });
      syncInputs(); render();
    });

    render();
  }

  /* ------------------------------------------------------------------------
     Widget 3: Ch 04 Implicit Field, CSG & Marching-Edge Zero-Crossing Lab
     ------------------------------------------------------------------------ */
  function initImplicitWidget() {
    const root = document.getElementById('widget-implicit');
    if (!root) return;

    let mode = 'union';
    let dist = 1.15;
    let res = 12;

    root.innerHTML =
      '<div class="widget-controls">' +
        '<button type="button" class="widget-btn active" data-im="union">CSG Union min(fA, fB)</button>' +
        '<button type="button" class="widget-btn" data-im="inter">CSG Intersection max(fA, fB)</button>' +
        '<button type="button" class="widget-btn" data-im="diff">CSG Difference max(fA, −fB)</button>' +
        '<button type="button" class="widget-btn" data-im="blob">Metaballs (Blobby)</button>' +
        '<div class="ctrl-group"><label>Distance</label><input id="im-dist" type="range" min="0.4" max="2.1" step="0.05" value="1.15"><span class="ctrl-val" id="im-dist-v">1.15</span></div>' +
        '<div class="ctrl-group"><label>Grid Res</label><input id="im-res" type="range" min="6" max="20" step="2" value="12"><span class="ctrl-val" id="im-res-v">12×8</span></div>' +
      '</div>' +
      '<div id="im-svg"></div>' +
      '<div class="widget-readout" id="im-readout"></div>';

    function evalF(x, y) {
      const cx1 = -dist / 2, cx2 = dist / 2;
      const r = 0.92;
      const fA = Math.hypot(x - cx1, y) - r;
      const fB = Math.hypot(x - cx2, y) - r;
      if (mode === 'union') return Math.min(fA, fB);
      if (mode === 'inter') return Math.max(fA, fB);
      if (mode === 'diff') return Math.max(fA, -fB);
      const g1 = Math.exp(-((x - cx1)*(x - cx1) + y*y) / 0.62);
      const g2 = Math.exp(-((x - cx2)*(x - cx2) + y*y) / 0.62);
      return 0.52 - (g1 + g2);
    }

    function render() {
      const nx = res;
      const ny = Math.max(4, Math.round(res * 0.66));
      root.querySelector('#im-dist-v').textContent = dist.toFixed(2);
      root.querySelector('#im-res-v').textContent = nx + '×' + ny;

      const W = 680, H = 300;
      const xMin = -2.6, xMax = 2.6, yMin = -1.7, yMax = 1.7;
      const padX = 28, padY = 20;
      const plotW = W - padX * 2, plotH = H - padY * 2;
      const sx = x => padX + ((x - xMin) / (xMax - xMin)) * plotW;
      const sy = y => padY + ((yMax - y) / (yMax - yMin)) * plotH;

      const dx = (xMax - xMin) / nx;
      const dy = (yMax - yMin) / ny;

      const grid = [];
      for (let j = 0; j <= ny; j++) {
        const row = [];
        const y = yMin + j * dy;
        for (let i = 0; i <= nx; i++) {
          const x = xMin + i * dx;
          row.push({ x, y, f: evalF(x, y) });
        }
        grid.push(row);
      }

      let cellsSvg = '';
      let segsSvg = '';
      let segCount = 0;

      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const c0 = grid[j][i], c1 = grid[j][i+1], c2 = grid[j+1][i+1], c3 = grid[j+1][i];
          const x0 = sx(c0.x), y0 = sy(c3.y), cw = sx(c1.x) - x0, ch = sy(c0.y) - y0;
          const insideCount = (c0.f < 0) + (c1.f < 0) + (c2.f < 0) + (c3.f < 0);
          const fill = insideCount === 4 ? 'rgba(142,151,121,0.28)' : (insideCount > 0 ? 'rgba(158,109,67,0.12)' : 'transparent');
          cellsSvg += '<rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + ch.toFixed(1) + '" fill="' + fill + '" stroke="rgba(141,130,118,0.28)" stroke-width="0.8"/>';

          const edges = [[c0,c1],[c1,c2],[c2,c3],[c3,c0]];
          const crossings = [];
          edges.forEach(([a, b]) => {
            if ((a.f < 0) !== (b.f < 0)) {
              const t = a.f / (a.f - b.f);
              crossings.push([a.x + t * (b.x - a.x), a.y + t * (b.y - a.y)]);
            }
          });
          if (crossings.length === 2) {
            segsSvg += '<line x1="' + sx(crossings[0][0]).toFixed(1) + '" y1="' + sy(crossings[0][1]).toFixed(1) + '" x2="' + sx(crossings[1][0]).toFixed(1) + '" y2="' + sy(crossings[1][1]).toFixed(1) + '" stroke="#9E6D43" stroke-width="2.6" stroke-linecap="round"/>';
            segCount++;
          } else if (crossings.length === 4) {
            segsSvg += '<line x1="' + sx(crossings[0][0]).toFixed(1) + '" y1="' + sy(crossings[0][1]).toFixed(1) + '" x2="' + sx(crossings[1][0]).toFixed(1) + '" y2="' + sy(crossings[1][1]).toFixed(1) + '" stroke="#9E6D43" stroke-width="2.6" stroke-linecap="round"/>';
            segsSvg += '<line x1="' + sx(crossings[2][0]).toFixed(1) + '" y1="' + sy(crossings[2][1]).toFixed(1) + '" x2="' + sx(crossings[3][0]).toFixed(1) + '" y2="' + sy(crossings[3][1]).toFixed(1) + '" stroke="#9E6D43" stroke-width="2.6" stroke-linecap="round"/>';
            segCount += 2;
          }
        }
      }

      let dotsSvg = '';
      if (nx <= 14) {
        for (let j = 0; j <= ny; j++) {
          for (let i = 0; i <= nx; i++) {
            const p = grid[j][i];
            const inside = p.f < 0;
            dotsSvg += '<circle cx="' + sx(p.x).toFixed(1) + '" cy="' + sy(p.y).toFixed(1) + '" r="' + (inside ? 3.2 : 1.8) + '" fill="' + (inside ? '#5C654B' : '#A69A8E') + '"/>';
          }
        }
      }

      root.querySelector('#im-svg').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          cellsSvg + segsSvg + dotsSvg +
        '</svg>';

      const modeDesc = {
        union: 'f(x,y) = min(fA, fB) ≤ 0 (CSG Union)',
        inter: 'f(x,y) = max(fA, fB) ≤ 0 (CSG Intersection)',
        diff:  'f(x,y) = max(fA, −fB) ≤ 0 (CSG Difference)',
        blob:  'Σ exp(−|x−pᵢ|²/r²) = T (Gaussian Metaballs)'
      }[mode];

      root.querySelector('#im-readout').innerHTML =
        '<span>Implicit Function: <strong>' + modeDesc + '</strong></span>' +
        '<span>Green dot: f &lt; 0 (Inside) · Copper line: Extracted Zero Set (<strong>' + segCount + '</strong> segments)</span>';
    }

    root.querySelectorAll('[data-im]').forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.getAttribute('data-im');
        root.querySelectorAll('[data-im]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    root.querySelector('#im-dist').addEventListener('input', e => { dist = Number(e.target.value); render(); });
    root.querySelector('#im-res').addEventListener('input', e => { res = Number(e.target.value); render(); });
    render();
  }

  /* ------------------------------------------------------------------------
     Widget 4: Ch 04 Half-Edge (DCEL) 1-Ring VV & Face FV Traversal Stepper
     ------------------------------------------------------------------------ */
  function initHalfEdgeWidget() {
    const root = document.getElementById('widget-halfedge');
    if (!root) return;

    const cx = 205, cy = 162, R = 114;
    const verts = [{ id: 'v0', x: cx, y: cy }];
    for (let i = 0; i < 6; i++) {
      const ang = -i * (Math.PI / 3);
      verts.push({ id: 'v' + (i + 1), x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) });
    }

    const vvOrder = [1, 6, 5, 4, 3, 2];
    const fvCycle = [
      { from: 0, to: 1, label: 'h₀ (v0 → v1)' },
      { from: 1, to: 2, label: 'h₀.next (v1 → v2)' },
      { from: 2, to: 0, label: 'h₀.next.next (v2 → v0)' }
    ];

    let queryMode = 'VV';
    let step = 0;
    let timer = null;

    root.innerHTML =
      '<div class="widget-controls">' +
        '<button type="button" class="widget-btn active" id="he-mode-vv">VV Query: 1-Ring Neighbors of v₀</button>' +
        '<button type="button" class="widget-btn" id="he-mode-fv">FV Query: Vertices of Face f₀</button>' +
        '<button type="button" class="widget-btn" id="he-step">Step →</button>' +
        '<button type="button" class="widget-btn" id="he-play">Auto Play ▶</button>' +
        '<button type="button" class="widget-btn" id="he-reset">Reset</button>' +
      '</div>' +
      '<div id="he-svg"></div>' +
      '<div class="widget-readout" id="he-readout"></div>';

    function offsetLine(a, b, shift) {
      const dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      const nx = uy, ny = -ux;
      const trim = 18;
      return {
        x1: a.x + ux * trim + nx * shift,
        y1: a.y + uy * trim + ny * shift,
        x2: b.x - ux * trim + nx * shift,
        y2: b.y - uy * trim + ny * shift
      };
    }

    function render() {
      const W = 680, H = 320;
      let tris = '';
      for (let i = 0; i < 6; i++) {
        const a = verts[0], b = verts[i + 1], c = verts[((i + 1) % 6) + 1];
        const isF0 = queryMode === 'FV' && i === 0;
        const fill = isF0 ? 'rgba(56,92,143,0.16)' : (i % 2 === 0 ? 'rgba(220,207,195,0.42)' : 'rgba(220,207,195,0.22)');
        tris += '<polygon points="' + a.x.toFixed(1) + ',' + a.y.toFixed(1) + ' ' + b.x.toFixed(1) + ',' + b.y.toFixed(1) + ' ' + c.x.toFixed(1) + ',' + c.y.toFixed(1) + '" fill="' + fill + '" stroke="#9E9284" stroke-width="1.2"/>';
        const fx = (a.x + b.x + c.x) / 3, fy = (a.y + b.y + c.y) / 3;
        tris += '<text x="' + fx.toFixed(1) + '" y="' + (fy + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-family="SF Mono, Menlo, monospace" fill="#7A7067">f' + i + '</text>';
      }

      let activeArrows = '';
      let visited = new Set();
      let codeLines = [];
      let activeLine = 0;
      let statusText = '';

      if (queryMode === 'VV') {
        const idx = step % 6;
        for (let k = 0; k <= idx; k++) visited.add(vvOrder[k]);
        const curV = vvOrder[idx];
        const nextV = vvOrder[(idx + 1) % 6];

        const currL = offsetLine(verts[0], verts[curV], 5);
        const twinL = offsetLine(verts[curV], verts[0], 5);
        const nextL = offsetLine(verts[0], verts[nextV], 5);

        activeArrows =
          '<line x1="' + currL.x1.toFixed(1) + '" y1="' + currL.y1.toFixed(1) + '" x2="' + currL.x2.toFixed(1) + '" y2="' + currL.y2.toFixed(1) + '" stroke="#9E6D43" stroke-width="3" marker-end="url(#he-arr-c)"/>' +
          '<line x1="' + twinL.x1.toFixed(1) + '" y1="' + twinL.y1.toFixed(1) + '" x2="' + twinL.x2.toFixed(1) + '" y2="' + twinL.y2.toFixed(1) + '" stroke="#385C8F" stroke-width="2.6" stroke-dasharray="5,3" marker-end="url(#he-arr-b)"/>' +
          '<line x1="' + nextL.x1.toFixed(1) + '" y1="' + nextL.y1.toFixed(1) + '" x2="' + nextL.x2.toFixed(1) + '" y2="' + nextL.y2.toFixed(1) + '" stroke="#5C654B" stroke-width="2.2" opacity="0.7" marker-end="url(#he-arr-g)"/>';

        codeLines = [
          'HalfEdge he = v0.he;        // v0 → v1',
          'HalfEdge curr = he;',
          'output(curr.twin.origin);   // emit v' + curV,
          'while (curr.twin.next != he) {',
          '  curr = curr.twin.next;    // jump v0 → v' + nextV,
          '  output(curr.twin.origin); // O(1) per step',
          '}'
        ];
        activeLine = idx === 0 ? 2 : 4;
        statusText = 'Step ' + (idx + 1) + '/6: curr = (v0→v' + curV + '), curr.twin = (v' + curV + '→v0), neighbor = curr.twin.origin (v' + curV + '); next hop curr.twin.next = (v0→v' + nextV + ') (move clockwise around the fan).';
      } else {
        const idx = step % 3;
        for (let k = 0; k <= idx; k++) visited.add(fvCycle[k].from);
        const edge = fvCycle[idx];
        const l = offsetLine(verts[edge.from], verts[edge.to], 6);
        activeArrows =
          '<line x1="' + l.x1.toFixed(1) + '" y1="' + l.y1.toFixed(1) + '" x2="' + l.x2.toFixed(1) + '" y2="' + l.y2.toFixed(1) + '" stroke="#385C8F" stroke-width="3.2" marker-end="url(#he-arr-b)"/>';

        codeLines = [
          'HalfEdge he = f0.he;        // v0 → v1',
          'HalfEdge curr = he;',
          'do {',
          '  output(curr.origin);      // emit v' + edge.from,
          '  curr = curr.next;         // CCW around f0',
          '} while (curr != he);'
        ];
        activeLine = 3;
        statusText = 'Step ' + (idx + 1) + '/3: Following next CCW around f0: ' + edge.label + ', emit vertex v' + edge.from + '.';
      }

      const nodesSvg = verts.map((v, i) => {
        const isCenter = i === 0;
        const isVis = visited.has(i);
        const fill = isCenter ? '#9E6D43' : (isVis ? '#5C654B' : '#FDF8F2');
        const stroke = isCenter ? '#5F3D20' : '#5C654B';
        const txtFill = (isCenter || isVis) ? '#FFFDF9' : '#1F1E1B';
        return (
          '<circle cx="' + v.x.toFixed(1) + '" cy="' + v.y.toFixed(1) + '" r="14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>' +
          '<text x="' + v.x.toFixed(1) + '" y="' + (v.y + 4).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="700" font-family="SF Mono, Menlo, monospace" fill="' + txtFill + '">' + v.id + '</text>'
        );
      }).join('');

      const codeBoxX = 368;
      const codeSvg =
        '<rect x="' + codeBoxX + '" y="24" width="298" height="272" rx="8" fill="rgba(220,207,195,0.52)" stroke="rgba(158,109,67,0.28)"/>' +
        '<text x="' + (codeBoxX + 14) + '" y="48" font-size="12" font-weight="700" fill="#1F1E1B">Half-Edge Traversal Pseudocode (' + queryMode + ')</text>' +
        codeLines.map((ln, idx) => {
          const y = 78 + idx * 24;
          const hl = idx === activeLine
            ? '<rect x="' + (codeBoxX + 8) + '" y="' + (y - 15) + '" width="282" height="21" rx="3" fill="rgba(158,109,67,0.22)"/>'
            : '';
          return hl + '<text x="' + (codeBoxX + 14) + '" y="' + y + '" font-size="11.2" font-family="SF Mono, Menlo, monospace" fill="#1F1E1B">' + ln.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</text>';
        }).join('') +
        '<text x="' + (codeBoxX + 14) + '" y="264" font-size="11.2" fill="#9E6D43" font-weight="700">━ Copper: current half-edge (curr)</text>' +
        '<text x="' + (codeBoxX + 14) + '" y="282" font-size="11.2" fill="#385C8F" font-weight="700">┅ Blue: curr.twin / active face edge</text>';

      root.querySelector('#he-svg').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<defs>' +
            '<marker id="he-arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#9E6D43"/></marker>' +
            '<marker id="he-arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#385C8F"/></marker>' +
            '<marker id="he-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#5C654B"/></marker>' +
          '</defs>' +
          tris + activeArrows + nodesSvg + codeSvg +
        '</svg>';

      root.querySelector('#he-readout').innerHTML = '<span>' + statusText + '</span>';
    }

    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; }
      root.querySelector('#he-play').textContent = 'Auto Play ▶';
    }

    root.querySelector('#he-mode-vv').addEventListener('click', () => {
      stopPlay(); queryMode = 'VV'; step = 0;
      root.querySelector('#he-mode-vv').classList.add('active');
      root.querySelector('#he-mode-fv').classList.remove('active');
      render();
    });
    root.querySelector('#he-mode-fv').addEventListener('click', () => {
      stopPlay(); queryMode = 'FV'; step = 0;
      root.querySelector('#he-mode-fv').classList.add('active');
      root.querySelector('#he-mode-vv').classList.remove('active');
      render();
    });
    root.querySelector('#he-step').addEventListener('click', () => { stopPlay(); step++; render(); });
    root.querySelector('#he-reset').addEventListener('click', () => { stopPlay(); step = 0; render(); });
    root.querySelector('#he-play').addEventListener('click', () => {
      if (timer) { stopPlay(); return; }
      root.querySelector('#he-play').textContent = 'Pause ⏸';
      timer = setInterval(() => { step++; render(); }, 1100);
    });

    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initVisibilityWidget();
    initThroughputWidget();
    initMatrixWidget();
    initImplicitWidget();
    initHalfEdgeWidget();
  });
})();
