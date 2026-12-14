/* ==========================================================================
   Pillar IV Lightweight Native Interactive Visualizations (Ch 15, 18, 19)
   1. Ch 15: Uniform Laplacian (Shrinkage!) vs. Taubin (Volume-Preserving) Lab
   2. Ch 18: Cubic Bezier & de Casteljau Recursive Lerp / Curve-Splitting Lab
   3. Ch 19: Chaikin (Approximating) vs. DLG (Interpolating) & Surface Stencils
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Lab 15-1: 2D Closed Polygon Laplacian vs. Taubin Smoothing Lab
     ------------------------------------------------------------------------ */
  function initSmoothingWidget() {
    const root = document.getElementById('widget-smoothing');
    if (!root) return;

    // Build a 36-vertex noisy closed polygon (smooth low-freq oval + high-freq sawtooth noise)
    const N = 36;
    const basePts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const baseR = 82 + 16 * Math.cos(2 * a); // slight organic oval
      const noise = (i % 2 === 0 ? 1 : -1) * 14 + 5 * Math.sin(7 * a);
      const r = baseR + noise;
      basePts.push([r * Math.cos(a), r * Math.sin(a)]);
    }

    let iters = 12;
    let lambda = 0.33;
    let mu = -0.34;
    let view = 'both'; // 'both' | 'lap' | 'taubin'

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Iterations</label><input id="smth-it" type="range" min="0" max="80" step="1" value="12"><span class="ctrl-val" id="smth-it-v">12</span></div>' +
        '<div class="ctrl-group"><label>Shrink λ</label><input id="smth-l" type="range" min="0.10" max="0.60" step="0.01" value="0.33"><span class="ctrl-val" id="smth-l-v">0.33</span></div>' +
        '<div class="ctrl-group"><label>Inflate μ</label><input id="smth-m" type="range" min="-0.65" max="-0.10" step="0.01" value="-0.34"><span class="ctrl-val" id="smth-m-v">-0.34</span></div>' +
        '<button type="button" class="widget-btn active" data-smth="both">Overlay Both</button>' +
        '<button type="button" class="widget-btn" data-smth="lap">Laplacian Only</button>' +
        '<button type="button" class="widget-btn" data-smth="taubin">Taubin Only</button>' +
      '</div>' +
      '<div id="smth-svg"></div>' +
      '<div class="widget-readout" id="smth-readout"></div>';

    function stepLap(pts, w) {
      const out = [];
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const prev = pts[(i - 1 + n) % n];
        const curr = pts[i];
        const next = pts[(i + 1) % n];
        const lx = 0.5 * (prev[0] + next[0]) - curr[0];
        const ly = 0.5 * (prev[1] + next[1]) - curr[1];
        out.push([curr[0] + w * lx, curr[1] + w * ly]);
      }
      return out;
    }

    function polyArea(pts) {
      let a = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        a += p[0] * q[1] - q[0] * p[1];
      }
      return Math.abs(a) * 0.5;
    }

    function roughness(pts) {
      let s = 0;
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const prev = pts[(i - 1 + n) % n];
        const curr = pts[i];
        const next = pts[(i + 1) % n];
        const lx = 0.5 * (prev[0] + next[0]) - curr[0];
        const ly = 0.5 * (prev[1] + next[1]) - curr[1];
        s += Math.hypot(lx, ly);
      }
      return s / n;
    }

    function toPointsStr(pts, cx, cy) {
      return pts.map(p => (cx + p[0]).toFixed(1) + ',' + (cy - p[1]).toFixed(1)).join(' ');
    }

    function render() {
      root.querySelector('#smth-it-v').textContent = iters;
      root.querySelector('#smth-l-v').textContent = lambda.toFixed(2);
      root.querySelector('#smth-m-v').textContent = mu.toFixed(2);

      let lapPts = basePts.map(p => [p[0], p[1]]);
      let tauPts = basePts.map(p => [p[0], p[1]]);
      for (let k = 0; k < iters; k++) {
        lapPts = stepLap(lapPts, lambda);
        tauPts = stepLap(stepLap(tauPts, lambda), mu);
      }

      const baseArea = polyArea(basePts);
      const lapAreaPct = (polyArea(lapPts) / baseArea) * 100;
      const tauAreaPct = (polyArea(tauPts) / baseArea) * 100;
      const baseRough = roughness(basePts);
      const lapRough = roughness(lapPts);
      const tauRough = roughness(tauPts);

      // Left: Curve overlay; Right: Spectral transfer function h(kappa) plot for kappa in [0, 2]
      const W = 680, H = 250;
      const cx = 175, cy = 126;

      // Spectral plot box
      const gx = 376, gy = 30, gw = 278, gh = 166;
      const k2x = k => gx + (k / 2) * gw;
      const h2y = h => gy + ((1.25 - Math.max(-0.35, Math.min(1.25, h))) / 1.6) * gh;

      const lapCurve = [], tauCurve = [];
      for (let i = 0; i <= 60; i++) {
        const k = (i / 60) * 2;
        const hl = 1 - lambda * k;
        const ht = (1 - lambda * k) * (1 - mu * k);
        lapCurve.push(k2x(k).toFixed(1) + ',' + h2y(hl).toFixed(1));
        tauCurve.push(k2x(k).toFixed(1) + ',' + h2y(ht).toFixed(1));
      }

      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#F7F1E9" rx="4"/>' +
          '<text x="16" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63">2D Closed Curve (N=36 · k=' + iters + ' iters)</text>' +
          /* Original noisy curve */
          '<polygon points="' + toPointsStr(basePts, cx, cy) + '" fill="none" stroke="#B7AA9D" stroke-width="1.5" stroke-dasharray="4 3"/>' +
          /* Laplacian curve */
          (view !== 'taubin'
            ? '<polygon points="' + toPointsStr(lapPts, cx, cy) + '" fill="rgba(196,112,79,0.16)" stroke="#C4704F" stroke-width="2.4"/>'
            : '') +
          /* Taubin curve */
          (view !== 'lap'
            ? '<polygon points="' + toPointsStr(tauPts, cx, cy) + '" fill="rgba(56,92,143,0.14)" stroke="#385C8F" stroke-width="2.6"/>'
            : '') +
          '<circle cx="' + cx + '" cy="' + cy + '" r="2.5" fill="#6E6A63"/>' +
          /* Spectral Transfer Function Panel */
          '<rect x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh + '" fill="#EFE6DC" stroke="#CFC2B4" rx="3"/>' +
          '<text x="' + (gx + gw / 2) + '" y="20" text-anchor="middle" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63">Single-Step Spectral Response h(κ)</text>' +
          /* h=1 and h=0 guide lines */
          '<line x1="' + gx + '" y1="' + h2y(1).toFixed(1) + '" x2="' + (gx + gw) + '" y2="' + h2y(1).toFixed(1) + '" stroke="#8E9779" stroke-width="1.2" stroke-dasharray="4 3"/>' +
          '<text x="' + (gx - 6) + '" y="' + (h2y(1) + 4).toFixed(1) + '" text-anchor="end" font-size="10" font-family="ui-monospace,monospace" fill="#5B6E47">1.0</text>' +
          '<line x1="' + gx + '" y1="' + h2y(0).toFixed(1) + '" x2="' + (gx + gw) + '" y2="' + h2y(0).toFixed(1) + '" stroke="#B7AA9D" stroke-width="1"/>' +
          '<text x="' + (gx - 6) + '" y="' + (h2y(0) + 4).toFixed(1) + '" text-anchor="end" font-size="10" font-family="ui-monospace,monospace" fill="#6E6A63">0.0</text>' +
          /* Curves */
          '<polyline points="' + lapCurve.join(' ') + '" fill="none" stroke="#C4704F" stroke-width="2.2"/>' +
          '<polyline points="' + tauCurve.join(' ') + '" fill="none" stroke="#385C8F" stroke-width="2.5"/>' +
          '<text x="' + gx + '" y="' + (gy + gh + 16) + '" font-size="10.5" fill="#6E6A63">κ=0 (Low Freq)</text>' +
          '<text x="' + (gx + gw) + '" y="' + (gy + gh + 16) + '" text-anchor="end" font-size="10.5" fill="#6E6A63">κ=2 (High Freq Noise)</text>' +
          /* Legend bottom */
          '<line x1="16" y1="234" x2="36" y2="234" stroke="#B7AA9D" stroke-width="1.8" stroke-dasharray="4 3"/><text x="42" y="238" font-size="11" fill="#6E6A63">Original Noisy</text>' +
          '<line x1="145" y1="234" x2="165" y2="234" stroke="#C4704F" stroke-width="2.4"/><text x="171" y="238" font-size="11" fill="#B55635">Laplacian (1−λκ)</text>' +
          '<line x1="310" y1="234" x2="330" y2="234" stroke="#385C8F" stroke-width="2.5"/><text x="336" y="238" font-size="11" fill="#2A4A78">Taubin (1−λκ)(1−μκ)</text>' +
        '</svg>';

      root.querySelector('#smth-svg').innerHTML = svg;
      root.querySelector('#smth-readout').innerHTML =
        '<strong>Laplacian</strong>: Area <code>' + lapAreaPct.toFixed(1) + '%</code> · Avg Noise <code>' + lapRough.toFixed(2) + '</code> (vs. ' + baseRough.toFixed(2) + ') &nbsp;|&nbsp; ' +
        '<strong>Taubin</strong>: Area <code>' + tauAreaPct.toFixed(1) + '%</code> · Avg Noise <code>' + tauRough.toFixed(2) + '</code><br>' +
        "<span style=\"color:var(--text-muted)\"> Increasing the number of Iterations to 60–80: The low-frequency decay of the Laplacian leads to severe <strong> shrinkage; </strong> Taubin's blue line remains close to the low-frequency region; <code>h(κ)≈1</code> This approach eliminates high-frequency jaggedness while preserving the original area! </span>";
    }

    root.querySelector('#smth-it').addEventListener('input', e => { iters = parseInt(e.target.value, 10); render(); });
    root.querySelector('#smth-l').addEventListener('input', e => { lambda = parseFloat(e.target.value); render(); });
    root.querySelector('#smth-m').addEventListener('input', e => { mu = parseFloat(e.target.value); render(); });
    root.querySelectorAll('[data-smth]').forEach(btn => {
      btn.addEventListener('click', () => {
        view = btn.getAttribute('data-smth');
        root.querySelectorAll('[data-smth]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    render();
  }

  /* ------------------------------------------------------------------------
     Lab 18-1: Cubic Bezier & de Casteljau Recursive Interpolation / Split
     ------------------------------------------------------------------------ */
  function initBezierWidget() {
    const root = document.getElementById('widget-bezier');
    if (!root) return;

    const shapes = {
      arch: { name: 'Classic Arch', pts: [[70, 210], [160, 35], [470, 35], [600, 210]] },
      scurve: { name: 'Inflection S-Curve', pts: [[75, 195], [220, 28], [440, 235], [605, 55]] },
      loop: { name: 'Self-Crossing Loop', pts: [[130, 215], [560, 40], [110, 40], [540, 215]] }
    };

    let shapeKey = 'arch';
    let u = 0.35;
    let showSplit = false;

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Param u</label><input id="bz-u" type="range" min="0" max="1" step="0.01" value="0.35"><span class="ctrl-val" id="bz-u-v">0.35</span></div>' +
        '<button type="button" class="widget-btn active" data-bz="arch">Arch</button>' +
        '<button type="button" class="widget-btn" data-bz="scurve">S-Curve</button>' +
        '<button type="button" class="widget-btn" data-bz="loop">Loop</button>' +
        '<button type="button" class="widget-btn" id="bz-split">Highlight L/R Split Polygons</button>' +
      '</div>' +
      '<div id="bz-svg"></div>' +
      '<div class="widget-readout" id="bz-readout"></div>';

    const lerp = (a, b, t) => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t];

    function evalBezier(P, t) {
      const q0 = lerp(P[0], P[1], t);
      const q1 = lerp(P[1], P[2], t);
      const q2 = lerp(P[2], P[3], t);
      const r0 = lerp(q0, q1, t);
      const r1 = lerp(q1, q2, t);
      const s0 = lerp(r0, r1, t);
      return { q: [q0, q1, q2], r: [r0, r1], s: s0 };
    }

    // 2D convex hull (Monotone chain) for 4 control points
    function convexHull(pts) {
      const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [], hi = [];
      p.forEach(pt => {
        while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], pt) <= 0) lo.pop();
        lo.push(pt);
      });
      for (let i = p.length - 1; i >= 0; i--) {
        const pt = p[i];
        while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], pt) <= 0) hi.pop();
        hi.push(pt);
      }
      lo.pop(); hi.pop();
      return lo.concat(hi);
    }

    function render() {
      root.querySelector('#bz-u-v').textContent = u.toFixed(2);
      const P = shapes[shapeKey].pts;
      const st = evalBezier(P, u);

      // Sample full curve
      const fullPts = [], leftPts = [], rightPts = [];
      for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        const pt = evalBezier(P, t).s;
        fullPts.push(pt[0].toFixed(1) + ',' + pt[1].toFixed(1));
        if (t <= u + 0.008) leftPts.push(pt[0].toFixed(1) + ',' + pt[1].toFixed(1));
        if (t >= u - 0.008) rightPts.push(pt[0].toFixed(1) + ',' + pt[1].toFixed(1));
      }

      const hull = convexHull(P).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      const W = 680, H = 250;

      // Bernstein weights at u
      const b0 = Math.pow(1 - u, 3);
      const b1 = 3 * u * Math.pow(1 - u, 2);
      const b2 = 3 * u * u * (1 - u);
      const b3 = Math.pow(u, 3);

      // Sub-polygons from de Casteljau: L = [P0, q0, r0, s], R = [s, r1, q2, P3]
      const polyL = [P[0], st.q[0], st.r[0], st.s].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      const polyR = [st.s, st.r[1], st.q[2], P[3]].map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');

      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#F7F1E9" rx="4"/>' +
          /* Convex hull shaded region */
          '<polygon points="' + hull + '" fill="rgba(158,109,67,0.08)" stroke="#D4C5B6" stroke-dasharray="4 3"/>' +
          /* Original control polygon */
          '<polyline points="' + P.map(p => p[0] + ',' + p[1]).join(' ') + '" fill="none" stroke="#8C8378" stroke-width="1.6" stroke-dasharray="5 3"/>' +
          /* de Casteljau level 1 & 2 */
          (!showSplit
            ? '<polyline points="' + st.q.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="none" stroke="#8E9779" stroke-width="2"/>' +
              '<line x1="' + st.r[0][0].toFixed(1) + '" y1="' + st.r[0][1].toFixed(1) + '" x2="' + st.r[1][0].toFixed(1) + '" y2="' + st.r[1][1].toFixed(1) + '" stroke="#385C8F" stroke-width="2.2"/>'
            : '<polyline points="' + polyL + '" fill="none" stroke="#C4704F" stroke-width="2" stroke-dasharray="4 2"/>' +
              '<polyline points="' + polyR + '" fill="none" stroke="#385C8F" stroke-width="2" stroke-dasharray="4 2"/>') +
          /* Curve itself */
          (!showSplit
            ? '<polyline points="' + fullPts.join(' ') + '" fill="none" stroke="#1F1E1B" stroke-width="3"/>'
            : '<polyline points="' + leftPts.join(' ') + '" fill="none" stroke="#C4704F" stroke-width="3.2"/>' +
              '<polyline points="' + rightPts.join(' ') + '" fill="none" stroke="#385C8F" stroke-width="3.2"/>') +
          /* Intermediate points */
          st.q.map(p => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="#8E9779"/>').join('') +
          st.r.map(p => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="#385C8F"/>').join('') +
          /* Control points */
          P.map((p, idx) =>
            '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5.5" fill="#9E6D43" stroke="#F7F1E9" stroke-width="1.5"/>' +
            '<text x="' + (p[0] + (idx < 2 ? -22 : 10)) + '" y="' + (p[1] + (p[1] < 80 ? -8 : 16)) + '" font-size="11" font-family="ui-monospace,monospace" fill="#7A5230" font-weight="700">P' + idx + '</text>'
          ).join('') +
          /* Evaluated point Q(u) */
          '<circle cx="' + st.s[0].toFixed(1) + '" cy="' + st.s[1].toFixed(1) + '" r="6.8" fill="#C4704F" stroke="#F7F1E9" stroke-width="2"/>' +
          '<text x="' + (st.s[0] + 10).toFixed(1) + '" y="' + (st.s[1] - 10).toFixed(1) + '" font-size="11.5" font-family="ui-monospace,monospace" fill="#B55635" font-weight="700">Q(' + u.toFixed(2) + ')</text>' +
          '<text x="16" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63">' +
            (showSplit ? 'Subdivision Split: L=(P₀,P₀¹,P₀²,P₀³) & R=(P₀³,P₁²,P₂¹,P₃)' : 'Shaded = Convex Hull · Green = Round 1 · Blue = Round 2 (Tangent!)') +
          '</text>' +
        '</svg>';

      root.querySelector('#bz-svg').innerHTML = svg;
      root.querySelector('#bz-readout').innerHTML =
        'Bernstein Weights at <code>u=' + u.toFixed(2) + '</code>: ' +
        '<code>B₀=' + b0.toFixed(3) + '</code> · <code>B₁=' + b1.toFixed(3) + '</code> · <code>B₂=' + b2.toFixed(3) + '</code> · <code>B₃=' + b3.toFixed(3) + '</code> ' +
        '(Sum = <code>' + (b0 + b1 + b2 + b3).toFixed(3) + '</code>, Partition of Unity ✓)<br>' +
        "<span style=\"color:var(--text-muted)\"> Note: The second set of blue connections always tangent to the curve at the point <code>Q(u)</code>. By turning on <strong>Highlight L/R Split Polygons</strong>, you can see the two Bézier sub-curves that de Casteljau used in his algorithm! </span>";
    }

    root.querySelector('#bz-u').addEventListener('input', e => { u = parseFloat(e.target.value); render(); });
    root.querySelectorAll('[data-bz]').forEach(btn => {
      btn.addEventListener('click', () => {
        shapeKey = btn.getAttribute('data-bz');
        root.querySelectorAll('[data-bz]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    const splitBtn = root.querySelector('#bz-split');
    splitBtn.addEventListener('click', () => {
      showSplit = !showSplit;
      splitBtn.classList.toggle('active', showSplit);
      render();
    });
    render();
  }

  /* ------------------------------------------------------------------------
     Lab 19-1: Chaikin (Approximating) vs. DLG (Interpolating) & Surface Stencils
     ------------------------------------------------------------------------ */
  function initSubdivWidget() {
    const root = document.getElementById('widget-subdiv');
    if (!root) return;

    const baseLoop = [
      [120, 195], [95, 75], [240, 42], [355, 110], [320, 210], [215, 165]
    ];
    let level = 1;
    let stencil = 'cc'; // 'cc' | 'loop'

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Subdiv Level k</label><input id="sd-lvl" type="range" min="0" max="4" step="1" value="1"><span class="ctrl-val" id="sd-lvl-v">k = 1</span></div>' +
        '<button type="button" class="widget-btn active" data-stenc="cc">Stencil: Catmull–Clark (n=4)</button>' +
        '<button type="button" class="widget-btn" data-stenc="loop">Stencil: Loop (n=6)</button>' +
      '</div>' +
      '<div id="sd-svg"></div>' +
      '<div class="widget-readout" id="sd-readout"></div>';

    function chaikinOnce(pts) {
      const out = [], n = pts.length;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        out.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]);
        out.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]);
      }
      return out;
    }

    function dlgOnce(pts) {
      const out = [], n = pts.length;
      for (let i = 0; i < n; i++) {
        const pm1 = pts[(i - 1 + n) % n];
        const p0 = pts[i];
        const p1 = pts[(i + 1) % n];
        const p2 = pts[(i + 2) % n];
        out.push([p0[0], p0[1]]); // old vertex NEVER moves!
        out.push([
          (-pm1[0] + 9 * p0[0] + 9 * p1[0] - p2[0]) / 16,
          (-pm1[1] + 9 * p0[1] + 9 * p1[1] - p2[1]) / 16
        ]);
      }
      return out;
    }

    function render() {
      root.querySelector('#sd-lvl-v').textContent = 'k = ' + level;
      let chPts = baseLoop.slice();
      let dlPts = baseLoop.slice();
      for (let k = 0; k < level; k++) {
        chPts = chaikinOnce(chPts);
        dlPts = dlgOnce(dlPts);
      }

      const W = 680, H = 250;
      // Right panel: Surface Vertex-Update Stencil diagram (x in 420..666)
      const sx = 543, sy = 128;
      let stencilSvg = '';
      if (stencil === 'cc') {
        // Regular quad valence n=4: center 9/16, 4 edge neighbors 3/32, 4 diagonal 1/64
        const step = 64;
        stencilSvg += '<text x="' + sx + '" y="22" text-anchor="middle" font-size="11" font-family="ui-monospace,monospace" fill="#2A4A78" font-weight="700">Catmull–Clark Vertex Mask (n=4)</text>';
        // Grid lines
        for (let d = -1; d <= 1; d++) {
          stencilSvg += '<line x1="' + (sx - step) + '" y1="' + (sy + d * step) + '" x2="' + (sx + step) + '" y2="' + (sy + d * step) + '" stroke="#B7AA9D" stroke-width="1.4"/>';
          stencilSvg += '<line x1="' + (sx + d * step) + '" y1="' + (sy - step) + '" x2="' + (sx + d * step) + '" y2="' + (sy + step) + '" stroke="#B7AA9D" stroke-width="1.4"/>';
        }
        const nodes = [
          [0, 0, '9/16', '#C4704F', 18],
          [-1, 0, '3/32', '#385C8F', 15], [1, 0, '3/32', '#385C8F', 15],
          [0, -1, '3/32', '#385C8F', 15], [0, 1, '3/32', '#385C8F', 15],
          [-1, -1, '1/64', '#8E9779', 14], [1, -1, '1/64', '#8E9779', 14],
          [-1, 1, '1/64', '#8E9779', 14], [1, 1, '1/64', '#8E9779', 14]
        ];
        nodes.forEach(nd => {
          const nx = sx + nd[0] * step, ny = sy + nd[1] * step;
          stencilSvg += '<circle cx="' + nx + '" cy="' + ny + '" r="' + nd[4] + '" fill="' + nd[3] + '"/>';
          stencilSvg += '<text x="' + nx + '" y="' + (ny + 4) + '" text-anchor="middle" font-size="9.5" font-family="ui-monospace,monospace" fill="#F7F1E9" font-weight="700">' + nd[2] + '</text>';
        });
        stencilSvg += '<text x="' + sx + '" y="226" text-anchor="middle" font-size="10.5" fill="#6E6A63">Bi-cubic B-spline · C² (C¹ if n≠4)</text>';
      } else {
        // Loop triangle valence n=6: center 10/16 (5/8), 6 ring neighbors 1/16
        const R = 70;
        stencilSvg += '<text x="' + sx + '" y="22" text-anchor="middle" font-size="11" font-family="ui-monospace,monospace" fill="#2A4A78" font-weight="700">Loop Vertex Mask (n=6, β=1/16)</text>';
        const ring = [];
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ring.push([sx + R * Math.cos(a), sy + R * Math.sin(a)]);
        }
        for (let i = 0; i < 6; i++) {
          const nxt = ring[(i + 1) % 6];
          stencilSvg += '<line x1="' + sx + '" y1="' + sy + '" x2="' + ring[i][0].toFixed(1) + '" y2="' + ring[i][1].toFixed(1) + '" stroke="#B7AA9D" stroke-width="1.4"/>';
          stencilSvg += '<line x1="' + ring[i][0].toFixed(1) + '" y1="' + ring[i][1].toFixed(1) + '" x2="' + nxt[0].toFixed(1) + '" y2="' + nxt[1].toFixed(1) + '" stroke="#B7AA9D" stroke-width="1.4"/>';
        }
        ring.forEach(pt => {
          stencilSvg += '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="15" fill="#385C8F"/>';
          stencilSvg += '<text x="' + pt[0].toFixed(1) + '" y="' + (pt[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-family="ui-monospace,monospace" fill="#F7F1E9" font-weight="700">1/16</text>';
        });
        stencilSvg += '<circle cx="' + sx + '" cy="' + sy + '" r="19" fill="#C4704F"/>';
        stencilSvg += '<text x="' + sx + '" y="' + (sy + 4) + '" text-anchor="middle" font-size="9.5" font-family="ui-monospace,monospace" fill="#F7F1E9" font-weight="700">10/16</text>';
        stencilSvg += '<text x="' + sx + '" y="226" text-anchor="middle" font-size="10.5" fill="#6E6A63">4:1 Tri Split · C² (C¹ if n≠6)</text>';
      }

      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#F7F1E9" rx="4"/>' +
          '<text x="16" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63">Curve Subdivision (k=' + level + ' · ' + chPts.length + ' verts)</text>' +
          /* Original coarse control polygon */
          '<polygon points="' + baseLoop.map(p => p[0] + ',' + p[1]).join(' ') + '" fill="none" stroke="#8C8378" stroke-width="1.5" stroke-dasharray="5 3"/>' +
          /* DLG Interpolating Curve */
          '<polygon points="' + dlPts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="rgba(56,92,143,0.10)" stroke="#385C8F" stroke-width="2.4"/>' +
          /* Chaikin Approximating Curve */
          '<polygon points="' + chPts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="rgba(196,112,79,0.14)" stroke="#C4704F" stroke-width="2.5"/>' +
          /* Original 6 control vertices */
          baseLoop.map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="#9E6D43" stroke="#F7F1E9" stroke-width="1.5"/>').join('') +
          /* Divider */
          '<line x1="412" y1="16" x2="412" y2="234" stroke="#D5C8BA" stroke-width="1" stroke-dasharray="4 4"/>' +
          stencilSvg +
          /* Left Legend */
          '<line x1="16" y1="234" x2="36" y2="234" stroke="#C4704F" stroke-width="2.5"/><text x="42" y="238" font-size="11" fill="#B55635">Chaikin (Approximating → Quad B-Spline)</text>' +
          '<line x1="264" y1="234" x2="284" y2="234" stroke="#385C8F" stroke-width="2.4"/><text x="290" y="238" font-size="11" fill="#2A4A78">DLG (Interpolating)</text>' +
        '</svg>';

      root.querySelector('#sd-svg').innerHTML = svg;
      root.querySelector('#sd-readout').innerHTML =
        'Generation <code>k=' + level + '</code> (' + baseLoop.length + ' → <code>' + chPts.length + '</code> vertices, <code>2^k</code> growth) · ' +
        "<strong>Chaikin</strong> (Red) internal \"tangular cut\" shrinks to an improbable double B-Spline; <strong>DLG</strong> (Blue) locks all original brown control point unmoveable and passes through each control point (plug). To the right you can switch <strong>Catmull–Clark</strong> (quadrilateral <code>n=4</code>) to <strong>Loop</strong> (triangular <code>n=6</code>) rule top point to update the weight template.";
    }

    root.querySelector('#sd-lvl').addEventListener('input', e => { level = parseInt(e.target.value, 10); render(); });
    root.querySelectorAll('[data-stenc]').forEach(btn => {
      btn.addEventListener('click', () => {
        stencil = btn.getAttribute('data-stenc');
        root.querySelectorAll('[data-stenc]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSmoothingWidget();
    initBezierWidget();
    initSubdivWidget();
  });
})();
