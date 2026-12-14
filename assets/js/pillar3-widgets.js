/* ==========================================================================
   Pillar III Lightweight Native Interactive Visualizations (Ch 12, 13, 14)
   1. Ch 12: 2D Quadric Error Metric (QEM) Collapse Placement vs. Midpoint
   2. Ch 13: Shadow Map Depth Bias (Acne vs. Detached) & 3x3 PCF Lab
   3. Ch 14: Toe-In (Vertical Parallax Error) vs. Off-Axis Stereo Frustum
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Lab 12-1: 2D QEM Error Quadric & Optimal Collapse Vertex Visualizer
     ------------------------------------------------------------------------ */
  function initQemWidget() {
    const root = document.getElementById('widget-qem');
    if (!root) return;

    // Presets define a 4-vertex polyline (p0 -> v1 -> v2 -> p3) collapsing edge (v1, v2)
    // Coordinates in logical space [-4, 4] x [-2.5, 2.5]
    const presets = {
      corner: {
        name: 'Sharp 90° Corner',
        note: "Two vertical planes intersect to form a compact circular contour with minimal error—the QEM solution automatically clings to the original sharp corners (error ≈ 0), while the Midpoint method rounds out the sharp corners!",
        p0: [-3.2, -1.5], v1: [-0.4, 1.3], v2: [0.4, 1.3], p3: [3.2, -1.5]
      },
      flat: {
        name: 'Nearly Flat Surface',
        note: "Adjacent planes are almost parallel, and the equal-error ellipse is extremely elongated in the tangent direction (flat pancake-like appearance) — almost zero error in sliding along the surface, with a high cost of vertical deviation.",
        p0: [-3.4, 0.1], v1: [-1.1, 0.25], v2: [1.1, 0.22], p3: [3.4, 0.05]
      },
      ledge: {
        name: 'Asymmetric Step / Ledge',
        note: "Left side flat, right side steep: The QEM optimal point is pulled towards the line connecting the steep slope and the flat top, while simultaneously preserving the position constraints of the two planes.",
        p0: [-3.4, 1.1], v1: [-0.9, 1.1], v2: [0.9, 0.9], p3: [1.3, -1.9]
      }
    };

    let mode = 'corner';
    let tilt = 0; // degrees tweak to right leg angle

    root.innerHTML =
      '<div class="widget-controls">' +
        '<button type="button" class="widget-btn active" data-qem="corner">Sharp 90° Corner</button>' +
        '<button type="button" class="widget-btn" data-qem="flat">Nearly Flat</button>' +
        '<button type="button" class="widget-btn" data-qem="ledge">Asymmetric Ledge</button>' +
        '<div class="ctrl-group"><label>Edge Tilt (°)</label><input id="qem-tilt" type="range" min="-25" max="25" step="1" value="0"><span class="ctrl-val" id="qem-tilt-v">0°</span></div>' +
      '</div>' +
      '<div id="qem-svg"></div>' +
      '<div class="widget-readout" id="qem-readout"></div>';

    // 2D line ax + by + c = 0 with a^2 + b^2 = 1 from segment A -> B
    function lineFromSeg(a, b) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const c = -(nx * a[0] + ny * a[1]);
      return [nx, ny, c];
    }

    // Add outer product q q^T into 3x3 symmetric quadric Q
    function addPlane(Q, l) {
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          Q[i][j] += l[i] * l[j];
        }
      }
    }

    function evalQ(Q, x, y) {
      const v = [x, y, 1];
      let s = 0;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) s += v[i] * Q[i][j] * v[j];
      }
      return Math.max(0, s);
    }

    function solveOptimal(Q, v1, v2) {
      const a00 = Q[0][0], a01 = Q[0][1], a11 = Q[1][1];
      const b0 = -Q[0][2], b1 = -Q[1][2];
      const det = a00 * a11 - a01 * a01;
      if (Math.abs(det) > 1e-3) {
        const ox = (a11 * b0 - a01 * b1) / det;
        const oy = (-a01 * b0 + a00 * b1) / det;
        if (Math.abs(ox) <= 3.6 && Math.abs(oy) <= 2.4) {
          return { pt: [ox, oy], singular: false };
        }
      }
      // Fallback: best of v1, v2, midpoint
      const mid = [(v1[0] + v2[0]) / 2, (v1[1] + v2[1]) / 2];
      const cands = [v1, v2, mid];
      let best = mid, bestE = Infinity;
      cands.forEach(c => {
        const e = evalQ(Q, c[0], c[1]);
        if (e < bestE) { bestE = e; best = c; }
      });
      return { pt: best, singular: true };
    }

    function render() {
      root.querySelector('#qem-tilt-v').textContent = tilt + '°';
      const pr = presets[mode];
      const rad = (tilt * Math.PI) / 180;
      // Rotate p3 around v2 slightly for live interactivity
      const rx = pr.p3[0] - pr.v2[0], ry = pr.p3[1] - pr.v2[1];
      const p3 = [
        pr.v2[0] + rx * Math.cos(rad) - ry * Math.sin(rad),
        pr.v2[1] + rx * Math.sin(rad) + ry * Math.cos(rad)
      ];
      const p0 = pr.p0, v1 = pr.v1, v2 = pr.v2;

      // Supporting lines at v1: seg(p0, v1) & seg(v1, v2); at v2: seg(v1, v2) & seg(v2, p3)
      // Following Garland & Heckbert additive rule Qbar = Q1 + Q2
      const lLeft = lineFromSeg(p0, v1);
      const lMid = lineFromSeg(v1, v2);
      const lRight = lineFromSeg(v2, p3);

      const Q = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      addPlane(Q, lLeft);
      addPlane(Q, lMid);
      addPlane(Q, lMid); // additive Q1 + Q2 counts shared face twice, just like textbook QEM
      addPlane(Q, lRight);

      const mid = [(v1[0] + v2[0]) / 2, (v1[1] + v2[1]) / 2];
      const optRes = solveOptimal(Q, v1, v2);
      const opt = optRes.pt;
      const errOpt = evalQ(Q, opt[0], opt[1]);
      const errMid = evalQ(Q, mid[0], mid[1]);

      const W = 680, H = 260;
      const sx = x => 340 + x * 78;
      const sy = y => 138 - y * 58;

      // Compute 2D error ellipse around minimum using eigen-decomposition of 2x2 upper block
      let ellipsesSvg = '';
      const a = Q[0][0], b = Q[0][1], d = Q[1][1];
      const tr = a + d;
      const disc = Math.sqrt(Math.max(0, (a - d) * (a - d) + 4 * b * b));
      const lam1 = Math.max(1e-4, 0.5 * (tr + disc));
      const lam2 = Math.max(1e-4, 0.5 * (tr - disc));
      const theta = 0.5 * Math.atan2(2 * b, a - d);
      const deg = -(theta * 180) / Math.PI; // SVG y is flipped

      // Find exact unconstrained center if invertible, else opt
      const det2 = a * d - b * b;
      let cx = opt[0], cy = opt[1];
      if (Math.abs(det2) > 1e-3) {
        const ux = (d * (-Q[0][2]) - b * (-Q[1][2])) / det2;
        const uy = (-b * (-Q[0][2]) + a * (-Q[1][2])) / det2;
        if (Math.abs(ux) <= 4.5 && Math.abs(uy) <= 3.5) { cx = ux; cy = uy; }
      }
      const minE = evalQ(Q, cx, cy);
      [0.08, 0.25, 0.55].forEach((lvl, idx) => {
        const rhs = Math.max(0.01, lvl);
        const r1 = Math.min(4.2, Math.sqrt(rhs / lam1)) * 78;
        const r2 = Math.min(4.2, Math.sqrt(rhs / lam2)) * 58;
        // Scale consistently in pixel space using average scale for visual fidelity
        const pxScale = 68;
        const rxPx = Math.min(280, Math.sqrt(rhs / lam1) * pxScale);
        const ryPx = Math.min(180, Math.sqrt(rhs / lam2) * pxScale);
        const op = idx === 0 ? 0.22 : idx === 1 ? 0.13 : 0.07;
        ellipsesSvg += '<ellipse cx="' + sx(cx).toFixed(1) + '" cy="' + sy(cy).toFixed(1) + '" rx="' + rxPx.toFixed(1) + '" ry="' + ryPx.toFixed(1) + '" transform="rotate(' + deg.toFixed(1) + ' ' + sx(cx).toFixed(1) + ' ' + sy(cy).toFixed(1) + ')" fill="rgba(158,109,67,' + op + ')" stroke="#9E6D43" stroke-width="1" stroke-dasharray="3 3" opacity="0.8"/>';
      });

      // Extended supporting lines (dashed faint)
      function extLine(A, B) {
        const dx = B[0] - A[0], dy = B[1] - A[1];
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len, uy = dy / len;
        return '<line x1="' + sx(A[0] - ux * 3).toFixed(1) + '" y1="' + sy(A[1] - uy * 3).toFixed(1) + '" x2="' + sx(B[0] + ux * 3).toFixed(1) + '" y2="' + sy(B[1] + uy * 3).toFixed(1) + '" stroke="#CFC2B4" stroke-width="1" stroke-dasharray="4 4"/>';
      }

      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#F7F1E9" rx="4"/>' +
          extLine(p0, v1) + extLine(v2, p3) +
          ellipsesSvg +
          /* Original polyline */
          '<polyline points="' + sx(p0[0]).toFixed(1) + ',' + sy(p0[1]).toFixed(1) + ' ' + sx(v1[0]).toFixed(1) + ',' + sy(v1[1]).toFixed(1) + ' ' + sx(v2[0]).toFixed(1) + ',' + sy(v2[1]).toFixed(1) + ' ' + sx(p3[0]).toFixed(1) + ',' + sy(p3[1]).toFixed(1) + '" fill="none" stroke="#8C8378" stroke-width="2" stroke-dasharray="5 3"/>' +
          /* Edge being collapsed */
          '<line x1="' + sx(v1[0]).toFixed(1) + '" y1="' + sy(v1[1]).toFixed(1) + '" x2="' + sx(v2[0]).toFixed(1) + '" y2="' + sy(v2[1]).toFixed(1) + '" stroke="#9E6D43" stroke-width="3.2"/>' +
          /* Midpoint collapsed polyline */
          '<polyline points="' + sx(p0[0]).toFixed(1) + ',' + sy(p0[1]).toFixed(1) + ' ' + sx(mid[0]).toFixed(1) + ',' + sy(mid[1]).toFixed(1) + ' ' + sx(p3[0]).toFixed(1) + ',' + sy(p3[1]).toFixed(1) + '" fill="none" stroke="#C4704F" stroke-width="2" opacity="0.8"/>' +
          /* QEM optimal collapsed polyline */
          '<polyline points="' + sx(p0[0]).toFixed(1) + ',' + sy(p0[1]).toFixed(1) + ' ' + sx(opt[0]).toFixed(1) + ',' + sy(opt[1]).toFixed(1) + ' ' + sx(p3[0]).toFixed(1) + ',' + sy(p3[1]).toFixed(1) + '" fill="none" stroke="#385C8F" stroke-width="2.6"/>' +
          /* Vertices */
          '<circle cx="' + sx(p0[0]).toFixed(1) + '" cy="' + sy(p0[1]).toFixed(1) + '" r="4.5" fill="#6E6A63"/>' +
          '<circle cx="' + sx(p3[0]).toFixed(1) + '" cy="' + sy(p3[1]).toFixed(1) + '" r="4.5" fill="#6E6A63"/>' +
          '<circle cx="' + sx(v1[0]).toFixed(1) + '" cy="' + sy(v1[1]).toFixed(1) + '" r="5" fill="#9E6D43"/>' +
          '<circle cx="' + sx(v2[0]).toFixed(1) + '" cy="' + sy(v2[1]).toFixed(1) + '" r="5" fill="#9E6D43"/>' +
          '<text x="' + (sx(v1[0]) - 16).toFixed(1) + '" y="' + (sy(v1[1]) - 9).toFixed(1) + '" font-size="11" font-family="ui-monospace,monospace" fill="#7A5230" font-weight="700">v₁</text>' +
          '<text x="' + (sx(v2[0]) + 8).toFixed(1) + '" y="' + (sy(v2[1]) - 9).toFixed(1) + '" font-size="11" font-family="ui-monospace,monospace" fill="#7A5230" font-weight="700">v₂</text>' +
          /* Midpoint dot */
          '<circle cx="' + sx(mid[0]).toFixed(1) + '" cy="' + sy(mid[1]).toFixed(1) + '" r="5.5" fill="#C4704F" stroke="#F7F1E9" stroke-width="1.5"/>' +
          '<text x="' + (sx(mid[0]) + 9).toFixed(1) + '" y="' + (sy(mid[1]) + 16).toFixed(1) + '" font-size="11" font-family="ui-monospace,monospace" fill="#B55635" font-weight="700">Midpoint</text>' +
          /* Optimal QEM dot */
          '<circle cx="' + sx(opt[0]).toFixed(1) + '" cy="' + sy(opt[1]).toFixed(1) + '" r="6.5" fill="#385C8F" stroke="#F7F1E9" stroke-width="1.8"/>' +
          '<text x="' + (sx(opt[0]) + 10).toFixed(1) + '" y="' + (sy(opt[1]) - 8).toFixed(1) + '" font-size="11" font-family="ui-monospace,monospace" fill="#2A4A78" font-weight="700">QEM v̄*</text>' +
          /* Legend */
          '<rect x="14" y="12" width="235" height="60" rx="4" fill="#EFE6DC" stroke="#CFC2B4"/>' +
          '<line x1="24" y1="28" x2="44" y2="28" stroke="#385C8F" stroke-width="2.6"/><text x="50" y="32" font-size="11" fill="#1F1E1B">QEM Optimal v̄* (min vᵀ Q̄ v)</text>' +
          '<line x1="24" y1="45" x2="44" y2="45" stroke="#C4704F" stroke-width="2"/><text x="50" y="49" font-size="11" fill="#1F1E1B">Naive Midpoint (v₁+v₂)/2</text>' +
          '<line x1="24" y1="62" x2="44" y2="62" stroke="#9E6D43" stroke-width="1.4" stroke-dasharray="3 3"/><text x="50" y="66" font-size="11" fill="#6E6A63">Iso-Error Ellipses (vᵀ Q̄ v = c)</text>' +
        '</svg>';

      root.querySelector('#qem-svg').innerHTML = svg;
      root.querySelector('#qem-readout').innerHTML =
        '<strong>' + pr.name + '</strong> · ' +
        'QEM Optimal Error <code>v̄*ᵀ Q̄ v̄* = ' + errOpt.toFixed(4) + '</code>' +
        (optRes.singular ? ' (Singular matrix → fallback)' : '') + ' vs. ' +
        'Midpoint Error <code>' + errMid.toFixed(4) + '</code> · ' +
        'Iso-error ellipse axes ratio <code>√(λ₁/λ₂) = ' + Math.sqrt(lam1 / lam2).toFixed(2) + '</code><br>' +
        '<span style="color:var(--text-muted)">' + pr.note + '</span>';
    }

    root.querySelectorAll('[data-qem]').forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.getAttribute('data-qem');
        tilt = 0;
        root.querySelector('#qem-tilt').value = 0;
        root.querySelectorAll('[data-qem]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });

    root.querySelector('#qem-tilt').addEventListener('input', e => {
      tilt = parseInt(e.target.value, 10);
      render();
    });

    render();
  }

  /* ------------------------------------------------------------------------
     Lab 13-1: Shadow Map Depth Bias (Acne vs. Detached) & 3x3 PCF Lab
     ------------------------------------------------------------------------ */
  function initShadowMapWidget() {
    const root = document.getElementById('widget-shadowmap');
    if (!root) return;

    let bias = 0.0;
    let filterMode = 'hard'; // 'hard' | 'wrong-avg' | 'pcf'

    root.innerHTML =
      '<div class="widget-controls">' +
        '<div class="ctrl-group"><label>Depth Bias ε</label><input id="sm-bias" type="range" min="0" max="0.45" step="0.01" value="0.00"><span class="ctrl-val" id="sm-bias-v">0.00</span></div>' +
        '<button type="button" class="widget-btn active" data-sm="hard">Single Sample (Hard)</button>' +
        '<button type="button" class="widget-btn" data-sm="wrong-avg">Wrong: Average Depth First</button>' +
        '<button type="button" class="widget-btn" data-sm="pcf">Correct: PCF (Avg Binary)</button>' +
        '<button type="button" class="widget-btn" id="sm-sweet">Sweet Spot (ε=0.11)</button>' +
      '</div>' +
      '<div id="sm-svg"></div>' +
      '<div class="widget-readout" id="sm-readout"></div>';

    // Scene: 1D cross-section u in [0, 10] from light's perspective.
    // Sloped receiver floor: depth D_floor(u) = 1.6 + 0.14 * u (gets farther as u increases)
    // Occluder pillar blocks u in [5.0, 7.6] at depth D_occ = 0.72 (much closer to light)
    // Shadow map has N=10 discrete texels (width 1.0 each), sampling at texel center u_k = k + 0.5
    const N = 10;
    function floorDepth(u) { return 1.6 + 0.14 * u; }
    function occluderAt(u) { return u >= 5.0 && u <= 7.6; }

    const shadowTexels = [];
    for (let k = 0; k < N; k++) {
      const uc = k + 0.5;
      shadowTexels.push(occluderAt(uc) ? 0.72 : floorDepth(uc));
    }

    function render() {
      root.querySelector('#sm-bias-v').textContent = bias.toFixed(2);
      const W = 680, H = 265;
      const padL = 56, padR = 24, padT = 28, padB = 64;
      const pw = W - padL - padR, ph = H - padT - padB;
      const sx = u => padL + (u / N) * pw;
      // Depth d in [0.4, 3.2] (smaller d = closer to light at top)
      const sy = d => padT + ((d - 0.4) / 2.8) * ph;

      let stepsSvg = '';
      for (let k = 0; k < N; k++) {
        const dl = shadowTexels[k];
        stepsSvg += '<line x1="' + sx(k).toFixed(1) + '" y1="' + sy(dl).toFixed(1) + '" x2="' + sx(k + 1).toFixed(1) + '" y2="' + sy(dl).toFixed(1) + '" stroke="#9E6D43" stroke-width="3"/>';
        stepsSvg += '<circle cx="' + sx(k + 0.5).toFixed(1) + '" cy="' + sy(dl).toFixed(1) + '" r="3" fill="#9E6D43"/>';
        // Vertical light-texel grid line
        stepsSvg += '<line x1="' + sx(k).toFixed(1) + '" y1="' + padT + '" x2="' + sx(k).toFixed(1) + '" y2="' + (padT + ph) + '" stroke="#DDD1C4" stroke-width="1"/>';
      }

      // Evaluate visibility s(u) at 100 sample strips along the receiver floor
      let stripSvg = '';
      let acneCount = 0;
      let trueShadowCovered = 0;
      const samples = 100;
      const barY = padT + ph + 16;
      const barH = 22;

      for (let i = 0; i < samples; i++) {
        const u = ((i + 0.5) / samples) * N;
        const dE = floorDepth(u);
        const k = Math.min(N - 1, Math.floor(u));

        let vis = 1.0;
        if (filterMode === 'hard') {
          vis = shadowTexels[k] < (dE - bias) ? 0.0 : 1.0;
        } else if (filterMode === 'wrong-avg') {
          // Average 3 neighboring depths first, then compare once!
          let sumD = 0, cnt = 0;
          for (let dk = -1; dk <= 1; dk++) {
            const idx = Math.max(0, Math.min(N - 1, k + dk));
            sumD += shadowTexels[idx];
            cnt++;
          }
          const avgD = sumD / cnt;
          vis = avgD < (dE - bias) ? 0.0 : 1.0;
        } else {
          // PCF: 5-tap sub-texel jittered neighborhood around u, compare each, average binary results
          let litSum = 0;
          const offsets = [-0.8, -0.4, 0, 0.4, 0.8];
          offsets.forEach(off => {
            const idx = Math.max(0, Math.min(N - 1, Math.floor(u + off)));
            litSum += (shadowTexels[idx] >= (dE - bias)) ? 1 : 0;
          });
          vis = litSum / offsets.length;
        }

        if (u < 4.5 && vis < 0.99) acneCount++;
        if (u >= 5.0 && u <= 7.6 && vis < 0.5) trueShadowCovered++;

        // Color from dark shadow (#3B3530) to warm sunlit (#E8C696)
        const r = Math.round(59 + vis * (232 - 59));
        const g = Math.round(53 + vis * (198 - 53));
        const b = Math.round(48 + vis * (150 - 48));
        const x1 = sx((i / samples) * N);
        const w = (pw / samples) + 0.6;
        stripSvg += '<rect x="' + x1.toFixed(1) + '" y="' + barY + '" width="' + w.toFixed(1) + '" height="' + barH + '" fill="rgb(' + r + ',' + g + ',' + b + ')"/>';
      }

      // Biased receiver line D_E - bias
      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#F7F1E9" rx="4"/>' +
          '<text x="' + padL + '" y="18" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63">Light Ray Direction ↓   (Smaller depth = Closer to Light)</text>' +
          stepsSvg +
          /* Occluder bar */
          '<rect x="' + sx(5.0).toFixed(1) + '" y="' + (sy(0.72) - 6).toFixed(1) + '" width="' + (sx(7.6) - sx(5.0)).toFixed(1) + '" height="12" rx="2" fill="#385C8F"/>' +
          '<text x="' + sx(6.3).toFixed(1) + '" y="' + (sy(0.72) - 10).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#2A4A78" font-weight="700">Occluder</text>' +
          /* True sloped receiver floor D_E */
          '<line x1="' + sx(0).toFixed(1) + '" y1="' + sy(floorDepth(0)).toFixed(1) + '" x2="' + sx(N).toFixed(1) + '" y2="' + sy(floorDepth(N)).toFixed(1) + '" stroke="#1F1E1B" stroke-width="2.2"/>' +
          /* Biased test line D_E - bias */
          (bias > 0.005
            ? '<line x1="' + sx(0).toFixed(1) + '" y1="' + sy(floorDepth(0) - bias).toFixed(1) + '" x2="' + sx(N).toFixed(1) + '" y2="' + sy(floorDepth(N) - bias).toFixed(1) + '" stroke="#C4704F" stroke-width="1.8" stroke-dasharray="5 3"/>'
            : '') +
          /* Labels on left axis */
          '<text x="' + (padL - 8) + '" y="' + (sy(0.72) + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" font-family="ui-monospace,monospace" fill="#385C8F">D_occ</text>' +
          '<text x="' + (padL - 8) + '" y="' + (sy(floorDepth(0)) + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" font-family="ui-monospace,monospace" fill="#1F1E1B">D_E</text>' +
          /* Resulting lit/shadowed surface strip */
          '<rect x="' + padL + '" y="' + barY + '" width="' + pw + '" height="' + barH + '" fill="none" stroke="#8C8378" stroke-width="1.2"/>' +
          stripSvg +
          '<text x="' + padL + '" y="' + (barY + barH + 15) + '" font-size="11" fill="#1F1E1B" font-weight="600">Rendered Floor Strip s(p):  Sunlit (gold) vs. Shadowed (dark)</text>' +
          '<text x="' + (W - padR) + '" y="' + (barY + barH + 15) + '" text-anchor="end" font-size="10.5" font-family="ui-monospace,monospace" fill="#9E6D43">Orange stairs = quantized D_L</text>' +
        '</svg>';

      let diagnosis = '';
      if (acneCount > 4) {
        diagnosis = "<span style=\"color:#B55635;font-weight:700\"> Self-Shadowing (Shadow Acne) appears! </span> Level <code>D_L</code> is shallower than the slope <code>D_E</code> at half texel, resulting in the light-appeared surface stripe from occulusion - larger Bias zirconium can be eliminated.";
      } else if (bias >= 0.30) {
        diagnosis = "<span style=\"color:#B55635;font-weight:700\"> Overly large bias warning! </span> Dashed line <code>D_E − ε</code> Too high; the true shadow near the base of the occluded object will be lost (Detached / Missing Contact Shadow).";
      } else if (filterMode === 'wrong-avg') {
        diagnosis = "<span style=\"color:#B55635;font-weight:700\"> Error demonstration (average depth before comparison): </span> Combine the depth of occusion with the depth of the ground to mean half-empty depth without physical implications, and then do a single comparison still <strong> non-0, i.e. 1 hard boundary </strong>, not soften at all!";
      } else if (filterMode === 'pcf') {
        diagnosis = "<span style=\"color:#385C8F;font-weight:700\"> CPF effective! </span> Do binary depth test for each texel in the adjacent area, then average <code>0/1</code> results -- smooth <code>s(p) ∈ (0,1)</code> softening of the shadow edges without Acne.";
      } else {
        diagnosis = "<span style=\"color:#5B6E47;font-weight:700\"> No Acne clear hard shadow. </span> Toggle <strong>PCF</strong> to observe how to remove the Shadow Map edge sawn teeth, or click <strong>Wrong: Average Depth First</strong> to see why the filter depth map cannot be directly filtered.";
      }

      root.querySelector('#sm-svg').innerHTML = svg;
      root.querySelector('#sm-readout').innerHTML =
        'Mode: <code>' + filterMode + '</code> · Bias <code>ε = ' + bias.toFixed(2) + '</code> · ' +
        'Lit-Slope Acne Strips: <code>' + acneCount + '/45</code><br>' + diagnosis;
    }

    root.querySelector('#sm-bias').addEventListener('input', e => {
      bias = parseFloat(e.target.value);
      render();
    });
    root.querySelectorAll('[data-sm]').forEach(btn => {
      btn.addEventListener('click', () => {
        filterMode = btn.getAttribute('data-sm');
        root.querySelectorAll('[data-sm]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    root.querySelector('#sm-sweet').addEventListener('click', () => {
      bias = 0.11;
      root.querySelector('#sm-bias').value = 0.11;
      render();
    });

    render();
  }

  /* ------------------------------------------------------------------------
     Lab 14-1: Toe-In (Incorrect) vs. Off-Axis Stereo Frustum (Correct)
     ------------------------------------------------------------------------ */
  function initStereoWidget() {
    const root = document.getElementById('widget-stereo');
    if (!root) return;

    let mode = 'offaxis'; // 'offaxis' | 'toein'
    let ipd = 6.5;        // cm
    let dist = 60;        // cm viewer to screen
    let objZ = -20;       // cm relative to screen plane (0=on screen, >0 pop out, <0 behind)
    const w = 50, h = 30, zn = 10; // monitor 50x30 cm, z_near = 10 cm

    root.innerHTML =
      '<div class="widget-controls">' +
        '<button type="button" class="widget-btn active" data-st="offaxis">Off-Axis (Correct)</button>' +
        '<button type="button" class="widget-btn" data-st="toein">Toe-In (Incorrect)</button>' +
        '<div class="ctrl-group"><label>IPD (cm)</label><input id="st-ipd" type="range" min="4" max="12" step="0.5" value="6.5"><span class="ctrl-val" id="st-ipd-v">6.5</span></div>' +
        '<div class="ctrl-group"><label>Screen Dist d</label><input id="st-d" type="range" min="35" max="90" step="5" value="60"><span class="ctrl-val" id="st-d-v">60</span></div>' +
        '<div class="ctrl-group"><label>Object z</label><input id="st-z" type="range" min="-35" max="25" step="5" value="-20"><span class="ctrl-val" id="st-z-v">-20</span></div>' +
      '</div>' +
      '<div id="st-svg"></div>' +
      '<div class="widget-readout" id="st-readout"></div>';

    function render() {
      root.querySelector('#st-ipd-v').textContent = ipd.toFixed(1);
      root.querySelector('#st-d-v').textContent = dist;
      root.querySelector('#st-z-v').textContent = (objZ > 0 ? '+' : '') + objZ;

      // Exact Off-Axis formula (Ch 14 Eq 14.2)
      const top = zn * (h / (2 * dist));
      const rightR = zn * ((w - ipd) / (2 * dist));
      const leftR = -zn * ((w + ipd) / (2 * dist));
      const rightL = zn * ((w + ipd) / (2 * dist));
      const leftL = -zn * ((w - ipd) / (2 * dist));

      // Compute horizontal parallax & toe-in vertical parallax error for an off-center test point P = (14, 10, objZ)
      const px = 14, py = 10, pz = objZ;
      // Left eye at (-ipd/2, 0, dist), Right eye at (+ipd/2, 0, dist)
      // Distance from eyes along z is dz = dist - pz
      const dz = Math.max(12, dist - pz);

      // Off-axis projection onto screen plane z = 0:
      // x_proj = eyeX + (px - eyeX) * (dist / dz), y_proj = py * (dist / dz) — identical y for both eyes!
      const xL_off = -ipd / 2 + (px - (-ipd / 2)) * (dist / dz);
      const xR_off = +ipd / 2 + (px - (+ipd / 2)) * (dist / dz);
      const horizParallax = xR_off - xL_off; // >0 positive (behind), 0 zero, <0 negative (in front)

      // Toe-in: each eye rotates inward by theta = atan((ipd/2) / dist)
      const theta = Math.atan((ipd / 2) / dist);
      const cT = Math.cos(theta), sT = Math.sin(theta);
      // Left camera rotates clockwise around +Y (looking toward origin): z_camL = (dist - pz)*cT + (px + ipd/2)*sT
      const zCamL = (dist - pz) * cT + (px + ipd / 2) * sT;
      // Right camera rotates counter-clockwise: z_camR = (dist - pz)*cT - (px - ipd/2)*sT
      const zCamR = (dist - pz) * cT - (px - ipd / 2) * sT;
      const yScreenL_toe = py * (dist / Math.max(8, zCamL));
      const yScreenR_toe = py * (dist / Math.max(8, zCamR));
      const vertParallaxErr = mode === 'toein' ? Math.abs(yScreenL_toe - yScreenR_toe) : 0.0;

      // Top-down SVG on left (0..420), Simulated Stereo Overlay on right (440..666)
      const W = 680, H = 250;
      // Map world X in [-42, 42] -> [35, 395], world Z in [-45, 98] -> [26, 224]
      const mx = x => 215 + x * 4.1;
      const mz = z => 110 + z * 1.15; // z=0 (screen) at y=110, eyes at z=dist (~179), behind screen at z<0 (y<110)

      const eyeLX = -ipd / 2, eyeRX = +ipd / 2;
      const scrL = -w / 2, scrR = +w / 2;

      let frustaSvg = '';
      if (mode === 'offaxis') {
        // Asymmetric frusta sharing EXACT screen segment [scrL, scrR] at z = 0
        const farZ = -42;
        const tFar = (dist - farZ) / dist;
        const farLL = eyeLX + (scrL - eyeLX) * tFar;
        const farLR = eyeLX + (scrR - eyeLX) * tFar;
        const farRL = eyeRX + (scrL - eyeRX) * tFar;
        const farRR = eyeRX + (scrR - eyeRX) * tFar;

        frustaSvg += '<polygon points="' + mx(eyeLX).toFixed(1) + ',' + mz(dist).toFixed(1) + ' ' + mx(farLL).toFixed(1) + ',' + mz(farZ).toFixed(1) + ' ' + mx(farLR).toFixed(1) + ',' + mz(farZ).toFixed(1) + '" fill="rgba(196,112,79,0.14)" stroke="#C4704F" stroke-width="1.5"/>';
        frustaSvg += '<polygon points="' + mx(eyeRX).toFixed(1) + ',' + mz(dist).toFixed(1) + ' ' + mx(farRL).toFixed(1) + ',' + mz(farZ).toFixed(1) + ' ' + mx(farRR).toFixed(1) + ',' + mz(farZ).toFixed(1) + '" fill="rgba(56,92,143,0.14)" stroke="#385C8F" stroke-width="1.5"/>';
        // Parallel image plane line
        frustaSvg += '<line x1="' + mx(scrL).toFixed(1) + '" y1="' + mz(0).toFixed(1) + '" x2="' + mx(scrR).toFixed(1) + '" y2="' + mz(0).toFixed(1) + '" stroke="#1F1E1B" stroke-width="3"/>';
        frustaSvg += '<text x="' + (mx(scrR) + 6).toFixed(1) + '" y="' + (mz(0) + 4).toFixed(1) + '" font-size="10.5" fill="#1F1E1B" font-weight="700">Coplanar Screen</text>';
      } else {
        // Toe-In: symmetric cameras rotated by +/- theta -> tilted non-parallel image planes!
        const halfW = w / 2;
        const dirL = [Math.sin(theta), -Math.cos(theta)];
        const perpL = [Math.cos(theta), Math.sin(theta)];
        const ctrL = [eyeLX + dirL[0] * dist, dist + dirL[1] * dist];
        const pL1 = [ctrL[0] - perpL[0] * halfW, ctrL[1] - perpL[1] * halfW];
        const pL2 = [ctrL[0] + perpL[0] * halfW, ctrL[1] + perpL[1] * halfW];

        const dirR = [-Math.sin(theta), -Math.cos(theta)];
        const perpR = [Math.cos(theta), -Math.sin(theta)];
        const ctrR = [eyeRX + dirR[0] * dist, dist + dirR[1] * dist];
        const pR1 = [ctrR[0] - perpR[0] * halfW, ctrR[1] - perpR[1] * halfW];
        const pR2 = [ctrR[0] + perpR[0] * halfW, ctrR[1] + perpR[1] * halfW];

        frustaSvg += '<polygon points="' + mx(eyeLX).toFixed(1) + ',' + mz(dist).toFixed(1) + ' ' + mx(pL1[0]).toFixed(1) + ',' + mz(pL1[1]).toFixed(1) + ' ' + mx(pL2[0]).toFixed(1) + ',' + mz(pL2[1]).toFixed(1) + '" fill="rgba(196,112,79,0.14)" stroke="#C4704F" stroke-width="1.5"/>';
        frustaSvg += '<polygon points="' + mx(eyeRX).toFixed(1) + ',' + mz(dist).toFixed(1) + ' ' + mx(pR1[0]).toFixed(1) + ',' + mz(pR1[1]).toFixed(1) + ' ' + mx(pR2[0]).toFixed(1) + ',' + mz(pR2[1]).toFixed(1) + '" fill="rgba(56,92,143,0.14)" stroke="#385C8F" stroke-width="1.5"/>';
        // Highlight tilted non-parallel image planes
        frustaSvg += '<line x1="' + mx(pL1[0]).toFixed(1) + '" y1="' + mz(pL1[1]).toFixed(1) + '" x2="' + mx(pL2[0]).toFixed(1) + '" y2="' + mz(pL2[1]).toFixed(1) + '" stroke="#C4704F" stroke-width="3"/>';
        frustaSvg += '<line x1="' + mx(pR1[0]).toFixed(1) + '" y1="' + mz(pR1[1]).toFixed(1) + '" x2="' + mx(pR2[0]).toFixed(1) + '" y2="' + mz(pR2[1]).toFixed(1) + '" stroke="#385C8F" stroke-width="3"/>';
        frustaSvg += '<text x="215" y="20" text-anchor="middle" font-size="11" fill="#B55635" font-weight="700">Tilted Non-Parallel Image Planes!</text>';
      }

      // Right mini-panel: Screen View of a square target showing keystone vertical parallax in Toe-In
      const rx0 = 450, ry0 = 32, rw = 210, rh = 186;
      const rcx = rx0 + rw / 2, rcy = ry0 + rh / 2;
      const shiftH = Math.max(-28, Math.min(28, horizParallax * 2.2));
      const tiltPx = mode === 'toein' ? Math.min(22, ipd * 1.9 * (60 / dist)) : 0;

      // Red (Left eye) quad & Blue (Right eye) quad
      const qL = (rcx - 42 - shiftH / 2) + ',' + (rcy - 44 + tiltPx) + ' ' +
                 (rcx + 42 - shiftH / 2) + ',' + (rcy - 44 - tiltPx) + ' ' +
                 (rcx + 42 - shiftH / 2) + ',' + (rcy + 44 + tiltPx) + ' ' +
                 (rcx - 42 - shiftH / 2) + ',' + (rcy + 44 - tiltPx);
      const qR = (rcx - 42 + shiftH / 2) + ',' + (rcy - 44 - tiltPx) + ' ' +
                 (rcx + 42 + shiftH / 2) + ',' + (rcy - 44 + tiltPx) + ' ' +
                 (rcx + 42 + shiftH / 2) + ',' + (rcy + 44 - tiltPx) + ' ' +
                 (rcx - 42 + shiftH / 2) + ',' + (rcy + 44 + tiltPx);

      const parallaxType = objZ === 0
        ? 'Zero Parallax (On Screen)'
        : objZ > 0
          ? 'Negative Parallax (In Front / Pop-Out)'
          : 'Positive Parallax (Behind Screen)';

      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#F7F1E9" rx="4"/>' +
          '<text x="16" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63">Top-Down View (X–Z Plane)</text>' +
          frustaSvg +
          /* Object point on centerline */
          '<line x1="' + mx(eyeLX).toFixed(1) + '" y1="' + mz(dist).toFixed(1) + '" x2="' + mx(0).toFixed(1) + '" y2="' + mz(objZ).toFixed(1) + '" stroke="#C4704F" stroke-width="1.2" stroke-dasharray="3 3"/>' +
          '<line x1="' + mx(eyeRX).toFixed(1) + '" y1="' + mz(dist).toFixed(1) + '" x2="' + mx(0).toFixed(1) + '" y2="' + mz(objZ).toFixed(1) + '" stroke="#385C8F" stroke-width="1.2" stroke-dasharray="3 3"/>' +
          '<circle cx="' + mx(0).toFixed(1) + '" cy="' + mz(objZ).toFixed(1) + '" r="6" fill="#9E6D43" stroke="#F7F1E9" stroke-width="1.5"/>' +
          '<text x="' + (mx(0) + 10).toFixed(1) + '" y="' + (mz(objZ) + 4).toFixed(1) + '" font-size="11" fill="#7A5230" font-weight="700">Object</text>' +
          /* Eyes */
          '<circle cx="' + mx(eyeLX).toFixed(1) + '" cy="' + mz(dist).toFixed(1) + '" r="6" fill="#C4704F"/>' +
          '<text x="' + (mx(eyeLX) - 24).toFixed(1) + '" y="' + (mz(dist) + 18).toFixed(1) + '" font-size="11" font-family="ui-monospace,monospace" fill="#B55635" font-weight="700">L Eye</text>' +
          '<circle cx="' + mx(eyeRX).toFixed(1) + '" cy="' + mz(dist).toFixed(1) + '" r="6" fill="#385C8F"/>' +
          '<text x="' + (mx(eyeRX) - 6).toFixed(1) + '" y="' + (mz(dist) + 18).toFixed(1) + '" font-size="11" font-family="ui-monospace,monospace" fill="#2A4A78" font-weight="700">R Eye</text>' +
          /* Right Screen Overlay Panel */
          '<rect x="' + rx0 + '" y="' + ry0 + '" width="' + rw + '" height="' + rh + '" rx="4" fill="#EFE6DC" stroke="#CFC2B4"/>' +
          '<text x="' + rcx + '" y="' + (ry0 - 10) + '" text-anchor="middle" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63">Screen Overlay (L=Red, R=Blue)</text>' +
          '<polygon points="' + qL + '" fill="rgba(196,112,79,0.16)" stroke="#C4704F" stroke-width="2"/>' +
          '<polygon points="' + qR + '" fill="rgba(56,92,143,0.16)" stroke="#385C8F" stroke-width="2"/>' +
          '<text x="' + rcx + '" y="' + (ry0 + rh - 12) + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + (mode === 'toein' ? '#B55635' : '#5B6E47') + '">' +
            (mode === 'toein' ? 'Keystone Δy ≠ 0 (Eye Strain!)' : 'Zero Vertical Parallax (Δy = 0)') +
          '</text>' +
        '</svg>';

      root.querySelector('#st-svg').innerHTML = svg;
      root.querySelector('#st-readout').innerHTML =
        '<strong>' + parallaxType + '</strong> · ' +
        'Right Eye Off-Axis Frustum (z_near=10): <code>left_R=' + leftR.toFixed(2) + ', right_R=' + rightR.toFixed(2) + ', top=±' + top.toFixed(2) + '</code> · ' +
        'Left Eye: <code>left_L=' + leftL.toFixed(2) + ', right_L=' + rightL.toFixed(2) + '</code><br>' +
        'Corner Vertical Parallax Δy: <code style="color:' + (vertParallaxErr > 0.01 ? '#B55635' : '#5B6E47') + ';font-weight:700">' + vertParallaxErr.toFixed(2) + ' cm</code> ' +
        (mode === 'toein'
          ? "- <strong> Toe-In rotates the two-eye camera inward </strong>, two imaging planes are no longer on the same side, and the corner of the screen has a Vertical Parallax, which is highly susceptible to dizziness!"
          : "— <strong> Off-Axis only performs pure translation + asymmetric viewing cones </strong>, the binocular imaging plane coincides exactly with the physical screen, with only horizontal parallax, no vertical parallax.");
    }

    root.querySelectorAll('[data-st]').forEach(btn => {
      btn.addEventListener('click', () => {
        mode = btn.getAttribute('data-st');
        root.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    root.querySelector('#st-ipd').addEventListener('input', e => { ipd = parseFloat(e.target.value); render(); });
    root.querySelector('#st-d').addEventListener('input', e => { dist = parseFloat(e.target.value); render(); });
    root.querySelector('#st-z').addEventListener('input', e => { objZ = parseFloat(e.target.value); render(); });

    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initQemWidget();
    initShadowMapWidget();
    initStereoWidget();
  });
})();
