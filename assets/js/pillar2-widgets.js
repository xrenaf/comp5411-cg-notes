/* ==========================================================================
   Pillar II Lightweight Native Interactive Visualizations (Ch 06, 07, 08)
   1. Ch 06: Perspective Frustum & Hyperbolic Pseudodepth (Z-Buffer Precision)
   2. Ch 07: Coverage Test, Top-Left Rule & Sliver Triangle Visualizer
   3. Ch 08: Phong Illumination Model Live Vector & Component Lab
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Lab 6-1: Perspective Pseudodepth Hyperbola & Near/Far Z-Fighting Lab
     ------------------------------------------------------------------------ */
  function initDepthPrecisionWidget() {
    const root = document.getElementById('widget-depth');
    if (!root) return;

    let near = 1.0;
    let far = 100.0;
    let probeDist = 10.0; // positive distance -z in [near, far]

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Near plane n</label><input id="dp-n" type="range" min="0.1" max="10" step="0.1" value="1.0"><span class="ctrl-val" id="dp-n-v">1.0</span></div>' +
        '<div class="ctrl-group"><label>Far plane f</label><input id="dp-f" type="range" min="20" max="300" step="10" value="100"><span class="ctrl-val" id="dp-f-v">100</span></div>' +
        '<div class="ctrl-group"><label>Eye dist −z</label><input id="dp-z" type="range" min="0.1" max="300" step="0.5" value="10"><span class="ctrl-val" id="dp-z-v">10.0</span></div>' +
        '<button type="button" class="widget-btn" id="dp-bad">Bad Near (n=0.1, f=300)</button>' +
        '<button type="button" class="widget-btn" id="dp-good">Tight Frustum (n=2, f=100)</button>' +
      '</div>' +
      '<div id="dp-svg"></div>' +
      '<div class="widget-readout" id="dp-readout"></div>';

    const nEl = root.querySelector('#dp-n');
    const fEl = root.querySelector('#dp-f');
    const zEl = root.querySelector('#dp-z');

    function zPrime(dist, n, f) {
      const a = -(f + n) / (f - n);
      const b = -(2 * f * n) / (f - n);
      const z = -dist;
      return (a * z + b) / (-z); // in [-1, +1]
    }

    // Invert z' = c to find eye distance d where pseudodepth reaches c
    function distAtZPrime(c, n, f) {
      const a = -(f + n) / (f - n);
      const b = -(2 * f * n) / (f - n);
      // c = -a + b/d => d = b / (c + a)
      return b / (c + a);
    }

    function render() {
      if (probeDist < near) probeDist = near;
      if (probeDist > far) probeDist = far;
      zEl.min = near;
      zEl.max = far;
      zEl.value = probeDist;

      root.querySelector('#dp-n-v').textContent = near.toFixed(1);
      root.querySelector('#dp-f-v').textContent = far.toFixed(0);
      root.querySelector('#dp-z-v').textContent = probeDist.toFixed(1);

      const W = 680, H = 250;
      const padL = 62, padR = 28, padT = 22, padB = 42;
      const pw = W - padL - padR, ph = H - padT - padB;
      const sx = d => padL + ((d - near) / (far - near)) * pw;
      const sy = zp => padT + ((1 - zp) / 2) * ph; // +1 at top, -1 at bottom

      // Build curve points
      const pts = [];
      const steps = 120;
      for (let i = 0; i <= steps; i++) {
        const d = near + (i / steps) * (far - near);
        pts.push(sx(d).toFixed(1) + ',' + sy(zPrime(d, near, far)).toFixed(1));
      }

      // Compute where 50% (z'=0) and 90% (z'=0.8) of depth buffer range is exhausted
      const d50 = distAtZPrime(0.0, near, far);
      const d90 = distAtZPrime(0.8, near, far);
      const pctWorld50 = ((d50 - near) / (far - near)) * 100;
      const pctWorld90 = ((d90 - near) / (far - near)) * 100;

      const curZp = zPrime(probeDist, near, far);
      const curBufPct = ((curZp + 1) / 2) * 100;

      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          /* Shaded 50% Z-buffer zone */
          '<rect x="' + padL + '" y="' + sy(0).toFixed(1) + '" width="' + Math.max(2, sx(d50) - padL).toFixed(1) + '" height="' + (sy(-1) - sy(0)).toFixed(1) + '" fill="rgba(196,112,79,0.16)"/>' +
          /* Grid lines */
          '<line x1="' + padL + '" y1="' + sy(1) + '" x2="' + (W - padR) + '" y2="' + sy(1) + '" stroke="rgba(141,130,118,0.3)" stroke-dasharray="3,3"/>' +
          '<line x1="' + padL + '" y1="' + sy(0) + '" x2="' + (W - padR) + '" y2="' + sy(0) + '" stroke="rgba(141,130,118,0.4)" stroke-dasharray="4,3"/>' +
          '<line x1="' + padL + '" y1="' + sy(-1) + '" x2="' + (W - padR) + '" y2="' + sy(-1) + '" stroke="#8D8276" stroke-width="1.4"/>' +
          '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (H - padB) + '" stroke="#8D8276" stroke-width="1.4"/>' +
          /* Linear reference diagonal (orthographic) */
          '<line x1="' + padL + '" y1="' + sy(-1) + '" x2="' + (W - padR) + '" y2="' + sy(1) + '" stroke="#8D8276" stroke-width="1.2" stroke-dasharray="5,4"/>' +
          '<text x="' + (W - padR - 6) + '" y="' + (sy(0.35)) + '" text-anchor="end" font-size="10.5" fill="#7A7067">Linear (Orthographic)</text>' +
          /* Hyperbola */
          '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#9E6D43" stroke-width="2.8"/>' +
          /* 50% vertical marker */
          '<line x1="' + sx(d50).toFixed(1) + '" y1="' + sy(0).toFixed(1) + '" x2="' + sx(d50).toFixed(1) + '" y2="' + sy(-1).toFixed(1) + '" stroke="#C4704F" stroke-width="1.4" stroke-dasharray="3,2"/>' +
          '<circle cx="' + sx(d50).toFixed(1) + '" cy="' + sy(0).toFixed(1) + '" r="4" fill="#C4704F"/>' +
          '<text x="' + Math.min(W - 180, sx(d50) + 8).toFixed(1) + '" y="' + (sy(0) + 16).toFixed(1) + '" font-size="10.8" font-weight="700" fill="#C4704F">Nearest ' + pctWorld50.toFixed(1) + '% of the range uses 50% of depth precision</text>' +
          /* Probe dot */
          '<line x1="' + sx(probeDist).toFixed(1) + '" y1="' + sy(curZp).toFixed(1) + '" x2="' + sx(probeDist).toFixed(1) + '" y2="' + sy(-1).toFixed(1) + '" stroke="#385C8F" stroke-width="1.3" stroke-dasharray="3,2"/>' +
          '<circle cx="' + sx(probeDist).toFixed(1) + '" cy="' + sy(curZp).toFixed(1) + '" r="5.5" fill="#385C8F"/>' +
          /* Axis labels */
          '<text x="' + (padL - 8) + '" y="' + (sy(1) + 4) + '" text-anchor="end" font-size="10.5" font-family="SF Mono, Menlo, monospace" fill="#4A3F37">+1.0 (far)</text>' +
          '<text x="' + (padL - 8) + '" y="' + (sy(0) + 4) + '" text-anchor="end" font-size="10.5" font-family="SF Mono, Menlo, monospace" fill="#4A3F37"> 0.0 (50%)</text>' +
          '<text x="' + (padL - 8) + '" y="' + (sy(-1) + 4) + '" text-anchor="end" font-size="10.5" font-family="SF Mono, Menlo, monospace" fill="#4A3F37">−1.0 (near)</text>' +
          '<text x="' + padL + '" y="' + (H - 18) + '" font-size="10.5" font-family="SF Mono, Menlo, monospace" fill="#4A3F37">n=' + near.toFixed(1) + '</text>' +
          '<text x="' + (W - padR) + '" y="' + (H - 18) + '" text-anchor="end" font-size="10.5" font-family="SF Mono, Menlo, monospace" fill="#4A3F37">f=' + far.toFixed(0) + '</text>' +
          '<text x="' + (padL + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" fill="#5C534B">Eye-Space Distance (−z) from Camera →</text>' +
        '</svg>';

      root.querySelector('#dp-svg').innerHTML = svg;
      root.querySelector('#dp-readout').innerHTML =
        '<span>Probe −z = <strong>' + probeDist.toFixed(1) + '</strong> → Pseudodepth z\' = <strong>' + curZp.toFixed(3) + '</strong> (Z-buffer position: <strong>' + curBufPct.toFixed(1) + '%</strong> of the frustum depth)</span>' +
        '<span>90% of depth precision falls within <strong>' + d90.toFixed(1) + '</strong> of the camera (<strong>' + pctWorld90.toFixed(1) + '%</strong> of the frustum depth)</span>';
    }

    nEl.addEventListener('input', () => { near = Number(nEl.value); render(); });
    fEl.addEventListener('input', () => { far = Number(fEl.value); render(); });
    zEl.addEventListener('input', () => { probeDist = Number(zEl.value); render(); });
    root.querySelector('#dp-bad').addEventListener('click', () => { near = 0.1; far = 300; probeDist = 20; nEl.value = near; fEl.value = far; render(); });
    root.querySelector('#dp-good').addEventListener('click', () => { near = 2.0; far = 100; probeDist = 20; nEl.value = near; fEl.value = far; render(); });
    render();
  }

  /* ------------------------------------------------------------------------
     Lab 7-1: Top-Left Rule Shared-Edge Coverage & Sliver Triangle Lab
     ------------------------------------------------------------------------ */
  function initTopLeftWidget() {
    const root = document.getElementById('widget-topleft');
    if (!root) return;

    let mode = 'topleft'; // 'strict' | 'inclusive' | 'topleft' | 'sliver'
    let sliverShift = 0.0;

    root.innerHTML =
      '<div class="widget-controls">' +
        '<button type="button" class="widget-btn" data-tl="strict">Strict (&lt;) → Cracks!</button>' +
        '<button type="button" class="widget-btn" data-tl="inclusive">Inclusive (≤) → Double-Draw!</button>' +
        '<button type="button" class="widget-btn active" data-tl="topleft">GPU Top-Left Rule (Exact 1×)</button>' +
        '<button type="button" class="widget-btn" data-tl="sliver">Sliver Triangle Shimmer</button>' +
        '<div class="ctrl-group" id="tl-sliver-ctrl" style="display:none;"><label>Shift Δx</label><input id="tl-dx" type="range" min="0" max="1" step="0.05" value="0"><span class="ctrl-val" id="tl-dx-v">0.00</span></div>' +
      '</div>' +
      '<div id="tl-svg"></div>' +
      '<div class="widget-readout" id="tl-readout"></div>';

    // Screen coordinates: x right, y down (grid 8 cols x 6 rows, pixel centers at (i+0.5, j+0.5))
    // Wait: let's place shared vertical/diagonal edge directly through pixel centers so tie-breaking is dramatic!
    // Pixel centers at integers (1..8, 1..5) for super-clean exact on-edge testing!
    const COLS = 8, ROWS = 5;

    // In screen space (x right, y DOWN):
    // A visual CCW triangle in standard y-up corresponds to CW in y-down; let's work in y-UP math coords (x right, y up)
    // and flip only when mapping to SVG! That matches Ch 07 PDF §7.2.2 verbatim:
    // Top edge: horizontal with x decreasing (dy === 0 && dx < 0)
    // Left edge: going downward in y-up (dy < 0)
    function edgeVal(a, b, p) {
      // Signed half-plane for CCW triangle (a->b) in y-up coords: (b.x - a.x)*(p.y - a.y) - (b.y - a.y)*(p.x - a.x) >= 0 means p is to the LEFT (inside)
      return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
    }

    function isTopLeftEdge(a, b) {
      const dx = b.x - a.x, dy = b.y - a.y;
      const isTop = Math.abs(dy) < 1e-9 && dx < 0; // horizontal & x decreasing (CCW top edge)
      const isLeft = dy < -1e-9;                  // going downward in y-up (interior is on right!)
      return isTop || isLeft;
    }

    function testTri(tri, p, rule) {
      const edges = [[tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]];
      for (const [a, b] of edges) {
        const e = edgeVal(a, b, p);
        if (e < -1e-9) return false;
        if (Math.abs(e) <= 1e-9) {
          if (rule === 'strict') return false;
          if (rule === 'topleft' && !isTopLeftEdge(a, b)) return false;
        }
      }
      return true;
    }

    function render() {
      root.querySelectorAll('[data-tl]').forEach(b => b.classList.toggle('active', b.getAttribute('data-tl') === mode));
      root.querySelector('#tl-sliver-ctrl').style.display = mode === 'sliver' ? 'flex' : 'none';
      root.querySelector('#tl-dx-v').textContent = sliverShift.toFixed(2);

      // Two adjacent CCW triangles sharing edge (4,1)->(4,4) (vertical) and with a horizontal top edge at y=4!
      // T1 (left): (1,1) -> (4,1) -> (4,4) -> wait, let's make a nice quad split diagonally so pixel centers (3,3), (4,3), (5,3) or vertical (4,2),(4,3) lie right on the shared edge!
      // T1 (left, CCW in y-up): (1,1), (4,1), (4,4) — wait (4,1)->(4,4) goes UP (dy>0, RIGHT edge of T1).
      // T2 (right, CCW in y-up): (4,4), (4,1), (7,4) — edge (4,4)->(4,1) goes DOWN (dy<0, LEFT edge of T2)!
      // And top edge of T2 is (7,4)->(4,4) (horizontal, dx<0 -> TOP edge of T2!).
      const T1 = [{ x: 1, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 4 }];
      const T2 = [{ x: 4, y: 4 }, { x: 4, y: 1 }, { x: 7, y: 4 }];
      const sliver = [
        { x: 1.4 + sliverShift, y: 0.6 },
        { x: 1.72 + sliverShift, y: 0.6 },
        { x: 6.2 + sliverShift, y: 4.5 }
      ];

      const W = 680, H = 250;
      const cell = 42, ox = 56, oy = 222;
      const sx = x => ox + (x - 0.5) * cell;
      const sy = y => oy - (y - 0.5) * cell;

      let gridSvg = '';
      let emitted1 = 0, emitted2 = 0, doubleCnt = 0, crackCnt = 0, sliverCnt = 0;

      for (let gx = 1; gx <= COLS; gx++) {
        for (let gy = 1; gy <= ROWS; gy++) {
          const p = { x: gx, y: gy };
          const rx = sx(gx) - cell / 2, ry = sy(gy) - cell / 2;
          let fill = 'rgba(255,255,255,0.28)';
          let dotCol = '#8D8276';
          let mark = '';

          if (mode === 'sliver') {
            const hit = testTri(sliver, p, 'topleft');
            if (hit) {
              fill = 'rgba(158,109,67,0.34)';
              dotCol = '#7F5532';
              sliverCnt++;
            }
          } else {
            const h1 = testTri(T1, p, mode);
            const h2 = testTri(T2, p, mode);
            const onShared = gx === 4 && gy >= 2 && gy <= 3;
            if (h1 && h2) {
              fill = 'rgba(179,58,43,0.35)';
              dotCol = '#B33A2B';
              mark = '2×';
              doubleCnt++;
            } else if (h1) {
              fill = 'rgba(158,109,67,0.28)';
              dotCol = '#7F5532';
              emitted1++;
            } else if (h2) {
              fill = 'rgba(56,92,143,0.24)';
              dotCol = '#385C8F';
              emitted2++;
            } else if (onShared) {
              fill = 'rgba(179,58,43,0.16)';
              dotCol = '#B33A2B';
              mark = '0×';
              crackCnt++;
            }
          }

          gridSvg += '<rect x="' + rx + '" y="' + ry + '" width="' + cell + '" height="' + cell + '" fill="' + fill + '" stroke="rgba(141,130,118,0.35)" stroke-width="1"/>';
          gridSvg += '<circle cx="' + sx(gx) + '" cy="' + sy(gy) + '" r="3.2" fill="' + dotCol + '"/>';
          if (mark) {
            gridSvg += '<text x="' + (sx(gx) + 6) + '" y="' + (sy(gy) - 5) + '" font-size="10.5" font-weight="700" font-family="SF Mono, Menlo, monospace" fill="#B33A2B">' + mark + '</text>';
          }
        }
      }

      const polyPts = tri => tri.map(v => sx(v.x).toFixed(1) + ',' + sy(v.y).toFixed(1)).join(' ');
      let triSvg = '';
      if (mode === 'sliver') {
        triSvg = '<polygon points="' + polyPts(sliver) + '" fill="rgba(196,112,79,0.18)" stroke="#9E6D43" stroke-width="2.2"/>';
      } else {
        triSvg =
          '<polygon points="' + polyPts(T1) + '" fill="none" stroke="#9E6D43" stroke-width="2.2"/>' +
          '<polygon points="' + polyPts(T2) + '" fill="none" stroke="#385C8F" stroke-width="2.2"/>' +
          /* Highlight shared edge */
          '<line x1="' + sx(4) + '" y1="' + sy(1) + '" x2="' + sx(4) + '" y2="' + sy(4) + '" stroke="#5C654B" stroke-width="3" stroke-dasharray="5,3"/>' +
          '<text x="' + (sx(2.5)) + '" y="' + (sy(1.5)) + '" font-size="12" font-weight="700" fill="#7F5532">T1</text>' +
          '<text x="' + (sx(5.3)) + '" y="' + (sy(3.3)) + '" font-size="12" font-weight="700" fill="#385C8F">T2</text>';
      }

      // Legend box on right
      const lx = 415;
      const legend =
        '<rect x="' + lx + '" y="14" width="252" height="218" rx="8" fill="rgba(220,207,195,0.52)" stroke="rgba(158,109,67,0.28)"/>' +
        '<text x="' + (lx + 14) + '" y="38" font-size="12" font-weight="700" fill="#1F1E1B">Shared Edge Tie-Breaking</text>' +
        '<text x="' + (lx + 14) + '" y="62" font-size="11.2" fill="#4A3F37">• Solid dots = pixel centers</text>' +
        '<text x="' + (lx + 14) + '" y="84" font-size="11.2" fill="#5C654B" font-weight="700">• Dashed green = shared edge</text>' +
        '<text x="' + (lx + 14) + '" y="106" font-size="11" fill="#4A3F37">  T1 right edge: excluded</text>' +
        '<text x="' + (lx + 14) + '" y="124" font-size="11" fill="#4A3F37">  T2 left edge: included</text>' +
        '<line x1="' + (lx + 12) + '" y1="142" x2="' + (lx + 240) + '" y2="142" stroke="rgba(158,109,67,0.24)"/>' +
        '<text x="' + (lx + 14) + '" y="164" font-size="11" font-family="SF Mono, Menlo, monospace" fill="#7F5532">Top Edge : horizontal, interior below</text>' +
        '<text x="' + (lx + 14) + '" y="184" font-size="11" font-family="SF Mono, Menlo, monospace" fill="#385C8F">Left Edge: interior to the right</text>' +
        '<text x="' + (lx + 14) + '" y="212" font-size="11" font-weight="700" fill="' + (doubleCnt || crackCnt ? '#B33A2B' : '#5C654B') + '">' +
          (mode === 'sliver'
            ? 'Sliver emitted: ' + sliverCnt + ' fragments'
            : (doubleCnt ? '✗ ' + doubleCnt + ' pixels drawn TWICE!' : (crackCnt ? '✗ ' + crackCnt + ' crack holes on edge!' : '✓ Every shared pixel claimed ONCE!'))) +
        '</text>';

      root.querySelector('#tl-svg').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          gridSvg + triSvg + legend +
        '</svg>';

      const rd = root.querySelector('#tl-readout');
      if (mode === 'strict') {
        rd.innerHTML = '<span style="color:#B33A2B;"><strong>Strict (&lt;) test:</strong> Neither triangle covers the pixel centers on the shared edge (<code>0×</code>), leaving a crack.</span>';
      } else if (mode === 'inclusive') {
        rd.innerHTML = '<span style="color:#B33A2B;"><strong>Inclusive (≤) test:</strong> Both triangles shade shared-edge pixels (<code>2×</code>), wasting work and creating a bright seam with alpha blending.</span>';
      } else if (mode === 'topleft') {
        rd.innerHTML = '<span style="color:#5C654B;"><strong>GPU top-left rule:</strong> The shared vertical edge is a right edge for T1 and a left edge for T2. Each shared-edge pixel is shaded once by T2.</span>';
      } else {
        rd.innerHTML = '<span><strong>Sliver triangle:</strong> Drag <code>Shift Δx</code> to see the coverage count jump for a triangle less than one pixel wide (currently <strong>' + sliverCnt + '</strong> pixels). In motion this causes flicker and broken outlines.</span>';
      }
    }

    root.querySelectorAll('[data-tl]').forEach(b => b.addEventListener('click', () => { mode = b.getAttribute('data-tl'); render(); }));
    root.querySelector('#tl-dx').addEventListener('input', e => { sliverShift = Number(e.target.value); render(); });
    render();
  }

  /* ------------------------------------------------------------------------
     Lab 8-1: Phong Illumination Model Interactive Vector & Component Lab
     ------------------------------------------------------------------------ */
  function initPhongWidget() {
    const root = document.getElementById('widget-phong');
    if (!root) return;

    const st = { lightDeg: -35, viewDeg: 35, ka: 0.15, kd: 0.65, ks: 0.45, ns: 16 };

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Light θ_L</label><input id="ph-l" type="range" min="-110" max="85" step="5" value="-35"><span class="ctrl-val" id="ph-l-v">-35°</span></div>' +
        '<div class="ctrl-group"><label>View θ_V</label><input id="ph-v" type="range" min="-85" max="85" step="5" value="35"><span class="ctrl-val" id="ph-v-v">35°</span></div>' +
        '<div class="ctrl-group"><label>Shininess nₛ</label><input id="ph-ns" type="range" min="1" max="100" step="1" value="16"><span class="ctrl-val" id="ph-ns-v">16</span></div>' +
      '</div>' +
      '<div class="widget-controls" style="margin-top:-6px;">' +
        '<div class="ctrl-group"><label>kₐ</label><input id="ph-ka" type="range" min="0" max="0.5" step="0.05" value="0.15"><span class="ctrl-val" id="ph-ka-v">0.15</span></div>' +
        '<div class="ctrl-group"><label>k_d</label><input id="ph-kd" type="range" min="0" max="1" step="0.05" value="0.65"><span class="ctrl-val" id="ph-kd-v">0.65</span></div>' +
        '<div class="ctrl-group"><label>kₛ</label><input id="ph-ks" type="range" min="0" max="1" step="0.05" value="0.45"><span class="ctrl-val" id="ph-ks-v">0.45</span></div>' +
        '<button type="button" class="widget-btn" id="ph-matte">Matte Carpet</button>' +
        '<button type="button" class="widget-btn" id="ph-glossy">Polished Plastic</button>' +
        '<button type="button" class="widget-btn" id="ph-back">Light Behind (N·L &lt; 0)</button>' +
      '</div>' +
      '<div id="ph-svg"></div>' +
      '<div class="widget-readout" id="ph-readout"></div>';

    function sync() {
      root.querySelector('#ph-l').value = st.lightDeg;
      root.querySelector('#ph-v').value = st.viewDeg;
      root.querySelector('#ph-ns').value = st.ns;
      root.querySelector('#ph-ka').value = st.ka;
      root.querySelector('#ph-kd').value = st.kd;
      root.querySelector('#ph-ks').value = st.ks;
    }

    function render() {
      root.querySelector('#ph-l-v').textContent = st.lightDeg + '°';
      root.querySelector('#ph-v-v').textContent = st.viewDeg + '°';
      root.querySelector('#ph-ns-v').textContent = st.ns;
      root.querySelector('#ph-ka-v').textContent = st.ka.toFixed(2);
      root.querySelector('#ph-kd-v').textContent = st.kd.toFixed(2);
      root.querySelector('#ph-ks-v').textContent = st.ks.toFixed(2);

      // Angles measured from Surface Normal N = (0, 1) (clockwise positive in math: sin(a), cos(a))
      const aL = (st.lightDeg * Math.PI) / 180;
      const aV = (st.viewDeg * Math.PI) / 180;
      const L = { x: Math.sin(aL), y: Math.cos(aL) };
      const V = { x: Math.sin(aV), y: Math.cos(aV) };
      const N = { x: 0, y: 1 };

      const nDotL = N.x * L.x + N.y * L.y;
      const lamb = Math.max(0, nDotL);
      // Mirror reflection R = 2(N·L)N - L
      const R = { x: 2 * nDotL * N.x - L.x, y: 2 * nDotL * N.y - L.y };
      const rDotV = R.x * V.x + R.y * V.y;
      // Guard: if lamb <= 0, no direct light reaches surface -> specular = 0!
      const specTerm = lamb > 0 ? Math.pow(Math.max(0, rDotV), st.ns) : 0;

      const Ia = 0.8, Il = 1.0;
      const cAmb = st.ka * Ia;
      const cDif = st.kd * Il * lamb;
      const cSpec = st.ks * Il * specTerm;
      const total = Math.min(1.0, cAmb + cDif + cSpec);

      // Swatch color: warm terracotta surface (0.82, 0.45, 0.30) + white specular highlight
      const rCh = Math.min(255, Math.round((cAmb * 0.82 + cDif * 0.82 + cSpec * 1.0) * 255));
      const gCh = Math.min(255, Math.round((cAmb * 0.48 + cDif * 0.48 + cSpec * 1.0) * 255));
      const bCh = Math.min(255, Math.round((cAmb * 0.34 + cDif * 0.34 + cSpec * 1.0) * 255));
      const swatchHex = 'rgb(' + rCh + ',' + gCh + ',' + bCh + ')';

      const W = 680, H = 250;
      const cx = 185, cy = 186, rad = 115;
      const px = v => cx + v.x * rad;
      const py = v => cy - v.y * rad;

      // Specular lobe curve around R (only when lamb > 0)
      let lobeSvg = '';
      if (lamb > 0 && st.ks > 0.01) {
        const pts = [];
        for (let deg = -89; deg <= 89; deg += 3) {
          const a = (deg * Math.PI) / 180;
          const dir = { x: Math.sin(a), y: Math.cos(a) };
          const rv = Math.max(0, R.x * dir.x + R.y * dir.y);
          const mag = 16 + 98 * st.ks * Math.pow(rv, st.ns);
          pts.push((cx + dir.x * mag).toFixed(1) + ',' + (cy - dir.y * mag).toFixed(1));
        }
        lobeSvg = '<polygon points="' + cx + ',' + cy + ' ' + pts.join(' ') + '" fill="rgba(56,92,143,0.16)" stroke="#385C8F" stroke-width="1.2" stroke-dasharray="3,2"/>';
      }

      // Bar chart on right
      const bx = 395, bw = 185;
      const bar = (label, val, y, col) =>
        '<text x="' + bx + '" y="' + (y + 13) + '" font-size="11.2" font-weight="700" fill="#1F1E1B">' + label + '</text>' +
        '<rect x="' + (bx + 72) + '" y="' + y + '" width="' + bw + '" height="18" rx="4" fill="#E4D8CA"/>' +
        '<rect x="' + (bx + 72) + '" y="' + y + '" width="' + Math.min(bw, val * bw).toFixed(1) + '" height="18" rx="4" fill="' + col + '"/>' +
        '<text x="' + (bx + 72 + bw + 8) + '" y="' + (y + 13) + '" font-size="10.8" font-family="SF Mono, Menlo, monospace" fill="#4A3F37">' + val.toFixed(2) + '</text>';

      root.querySelector('#ph-svg').innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<defs>' +
            '<marker id="pa-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#1F1E1B"/></marker>' +
            '<marker id="pa-l" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#C4704F"/></marker>' +
            '<marker id="pa-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#385C8F"/></marker>' +
            '<marker id="pa-v" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#5C654B"/></marker>' +
          '</defs>' +
          /* Surface plane */
          '<rect x="30" y="' + cy + '" width="310" height="36" fill="rgba(158,109,67,0.14)"/>' +
          '<line x1="30" y1="' + cy + '" x2="340" y2="' + cy + '" stroke="#9E6D43" stroke-width="2.2"/>' +
          '<text x="36" y="' + (cy + 22) + '" font-size="10.5" fill="#7A7067">Surface (below = N·L &lt; 0 blocked)</text>' +
          lobeSvg +
          /* Vectors N, L, R, V */
          '<line x1="' + cx + '" y1="' + cy + '" x2="' + px(N).toFixed(1) + '" y2="' + py(N).toFixed(1) + '" stroke="#1F1E1B" stroke-width="2.2" marker-end="url(#pa-n)"/>' +
          '<text x="' + (px(N) + 6) + '" y="' + (py(N) + 4) + '" font-size="12" font-weight="700" fill="#1F1E1B">N</text>' +
          '<line x1="' + cx + '" y1="' + cy + '" x2="' + px(L).toFixed(1) + '" y2="' + py(L).toFixed(1) + '" stroke="#C4704F" stroke-width="2.4" marker-end="url(#pa-l)"/>' +
          '<text x="' + (px(L) + (L.x < 0 ? -16 : 6)).toFixed(1) + '" y="' + (py(L) - 4).toFixed(1) + '" font-size="12" font-weight="700" fill="#C4704F">L</text>' +
          (lamb > 0
            ? '<line x1="' + cx + '" y1="' + cy + '" x2="' + px(R).toFixed(1) + '" y2="' + py(R).toFixed(1) + '" stroke="#385C8F" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#pa-r)"/>' +
              '<text x="' + (px(R) + 6).toFixed(1) + '" y="' + (py(R) - 4).toFixed(1) + '" font-size="12" font-weight="700" fill="#385C8F">R</text>'
            : '') +
          '<line x1="' + cx + '" y1="' + cy + '" x2="' + px(V).toFixed(1) + '" y2="' + py(V).toFixed(1) + '" stroke="#5C654B" stroke-width="2.4" marker-end="url(#pa-v)"/>' +
          '<text x="' + (px(V) + (V.x < 0 ? -16 : 6)).toFixed(1) + '" y="' + (py(V) + 14).toFixed(1) + '" font-size="12" font-weight="700" fill="#5C654B">V</text>' +
          /* Right panel */
          '<line x1="368" y1="16" x2="368" y2="234" stroke="rgba(158,109,67,0.25)"/>' +
          '<text x="' + bx + '" y="30" font-size="12" font-weight="700" fill="#1F1E1B">Phong Component Breakdown</text>' +
          bar('Ambient', cAmb, 48, '#8E9779') +
          bar('Diffuse', cDif, 80, '#C4704F') +
          bar('Specular', cSpec, 112, '#385C8F') +
          bar('Total I', total, 148, '#9E6D43') +
          '<rect x="' + bx + '" y="182" width="270" height="44" rx="7" fill="' + swatchHex + '" stroke="#8D8276"/>' +
          '<text x="' + (bx + 135) + '" y="209" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (total > 0.55 ? '#1F1E1B' : '#FFFDF9') + '">Resulting Pixel Color (' + swatchHex + ')</text>' +
        '</svg>';

      root.querySelector('#ph-readout').innerHTML =
        '<span>N·L = <strong>' + nDotL.toFixed(2) + '</strong> → (N·L)₊ = <strong>' + lamb.toFixed(2) + '</strong></span>' +
        '<span>R·V = <strong>' + rDotV.toFixed(2) + '</strong> → (R·V)₊^' + st.ns + ' = <strong>' + specTerm.toFixed(3) + '</strong></span>' +
        (lamb <= 0 ? '<span style="color:#B33A2B;"><strong>Guard active:</strong> N·L ≤ 0 (light is behind the surface). The diffuse and specular terms are both zero.</span>' : '<span>Tip: Hold L fixed and move V. The diffuse term stays constant, while the specular term changes.</span>');
    }

    const bind = (id, key) => root.querySelector(id).addEventListener('input', e => { st[key] = Number(e.target.value); render(); });
    bind('#ph-l', 'lightDeg'); bind('#ph-v', 'viewDeg'); bind('#ph-ns', 'ns');
    bind('#ph-ka', 'ka'); bind('#ph-kd', 'kd'); bind('#ph-ks', 'ks');
    root.querySelector('#ph-matte').addEventListener('click', () => { Object.assign(st, { ka: 0.1, kd: 0.85, ks: 0.0, ns: 5, lightDeg: -30, viewDeg: 30 }); sync(); render(); });
    root.querySelector('#ph-glossy').addEventListener('click', () => { Object.assign(st, { ka: 0.1, kd: 0.55, ks: 0.6, ns: 64, lightDeg: -35, viewDeg: 35 }); sync(); render(); });
    root.querySelector('#ph-back').addEventListener('click', () => { Object.assign(st, { lightDeg: -105, viewDeg: 30 }); sync(); render(); });
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initDepthPrecisionWidget();
    initTopLeftWidget();
    initPhongWidget();
  });
})();
