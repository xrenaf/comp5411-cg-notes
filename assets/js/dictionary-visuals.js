/* ==========================================================================
   Visual Illustrations & Interactive Ray-Spawning Lab for dictionary.html
   100% offline native SVG — warm parchment editorial palette.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Static Crisp Inline SVG Diagrams keyed by Dictionary Term ID
     ------------------------------------------------------------------------ */
  window.CG_DICT_VISUALS = {
    'fragment': (
      '<svg viewBox="0 0 640 165" width="640" height="165" role="img" aria-label="Pixel vs Competing Fragments and Z-Buffer">' +
        '<rect x="0" y="0" width="640" height="165" fill="#F7F1E9" rx="5"/>' +
        '<text x="14" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63" font-weight="700">1 FIXED SCREEN PIXEL (x,y)  ←  2 COMPETING FRAGMENTS</text>' +
        /* Camera */
        '<circle cx="48" cy="92" r="14" fill="#E8DDD1" stroke="#1F1E1B" stroke-width="1.6"/>' +
        '<text x="48" y="96" text-anchor="middle" font-size="10" font-weight="700" fill="#1F1E1B">Eye</text>' +
        /* Screen pixel grid cell */
        '<rect x="112" y="42" width="16" height="100" fill="#EFE6DC" stroke="#8C8378"/>' +
        '<rect x="112" y="80" width="16" height="24" fill="#9E6D43" fill-opacity="0.35" stroke="#9E6D43" stroke-width="1.8"/>' +
        '<text x="120" y="156" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#7A5230" font-weight="700">Pixel (x,y)</text>' +
        /* Sight ray */
        '<line x1="62" y1="92" x2="380" y2="92" stroke="#1F1E1B" stroke-width="1.4" stroke-dasharray="4 3"/>' +
        /* Triangle A (closer) */
        '<line x1="220" y1="45" x2="238" y2="132" stroke="#385C8F" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="229" cy="92" r="5.5" fill="#385C8F" stroke="#F7F1E9" stroke-width="1.5"/>' +
        '<text x="229" y="38" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2A4A78">Fragment A</text>' +
        '<text x="229" y="148" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#385C8F">depth z = 3.0 ✓</text>' +
        /* Triangle B (farther) */
        '<line x1="336" y1="45" x2="322" y2="132" stroke="#C4704F" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="329" cy="92" r="5.5" fill="#C4704F" stroke="#F7F1E9" stroke-width="1.5"/>' +
        '<text x="329" y="38" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B55635">Fragment B</text>' +
        '<text x="329" y="148" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#B55635">depth z = 6.5 ✗</text>' +
        /* Result box on right */
        '<rect x="412" y="42" width="212" height="100" rx="6" fill="#EFE6DC" stroke="#CFC2B4"/>' +
        '<text x="426" y="64" font-size="11" font-weight="700" fill="#1F1E1B">Z-Buffer Comparison at (x,y)</text>' +
        '<text x="426" y="85" font-size="10.5" font-family="ui-monospace,monospace" fill="#2A4A78">z_A (3.0) &lt; z_B (6.5)</text>' +
        '<text x="426" y="106" font-size="10.5" fill="#1F1E1B">→ Fragment A wins Z-Test</text>' +
        '<text x="426" y="125" font-size="10.5" fill="#6E6A63">→ Fragment B discarded (occluded)</text>' +
      '</svg>'
    ),

    'primitive': (
      '<svg viewBox="0 0 640 140" width="640" height="140" role="img" aria-label="Three GPU Primitive Types: Point, Line, Triangle">' +
        '<rect x="0" y="0" width="640" height="140" fill="#F7F1E9" rx="5"/>' +
        '<text x="14" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63" font-weight="700">GPU RENDERING PRIMITIVES (Ch 06 PDF p. 1 / Slide 2)</text>' +
        /* Card 1: Point */
        '<rect x="16" y="32" width="190" height="94" rx="6" fill="#EFE6DC" stroke="#CFC2B4"/>' +
        '<circle cx="111" cy="70" r="6" fill="#C4704F"/>' +
        '<text x="122" y="74" font-size="10" font-family="ui-monospace,monospace" fill="#7A5230">v₀</text>' +
        '<text x="111" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F1E1B">Point (1 Vertex)</text>' +
        '<text x="111" y="117" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#6E6A63">Index: [i₀]</text>' +
        /* Card 2: Line */
        '<rect x="225" y="32" width="190" height="94" rx="6" fill="#EFE6DC" stroke="#CFC2B4"/>' +
        '<line x1="274" y1="80" x2="366" y2="56" stroke="#385C8F" stroke-width="2.5"/>' +
        '<circle cx="274" cy="80" r="5" fill="#385C8F"/><circle cx="366" cy="56" r="5" fill="#385C8F"/>' +
        '<text x="264" y="76" font-size="10" font-family="ui-monospace,monospace" fill="#2A4A78">v₀</text>' +
        '<text x="374" y="60" font-size="10" font-family="ui-monospace,monospace" fill="#2A4A78">v₁</text>' +
        '<text x="320" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F1E1B">Line (2 Vertices)</text>' +
        '<text x="320" y="117" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#6E6A63">Index: [i₀, i₁]</text>' +
        /* Card 3: Triangle */
        '<rect x="434" y="32" width="190" height="94" rx="6" fill="rgba(158,109,67,0.12)" stroke="#9E6D43" stroke-width="1.5"/>' +
        '<polygon points="484,84 574,84 529,46" fill="rgba(158,109,67,0.22)" stroke="#9E6D43" stroke-width="2"/>' +
        '<circle cx="484" cy="84" r="4.5" fill="#9E6D43"/><circle cx="574" cy="84" r="4.5" fill="#9E6D43"/><circle cx="529" cy="46" r="4.5" fill="#9E6D43"/>' +
        '<text x="529" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7A5230">Triangle (3 Verts ★)</text>' +
        '<text x="529" y="117" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#7A5230">Index: [i₀, i₁, i₂]</text>' +
      '</svg>'
    ),

    'shadow-ray': (
      '<svg viewBox="0 0 640 165" width="640" height="165" role="img" aria-label="Shadow Ray Occlusion Test Diagram">' +
        '<defs>' +
          '<marker id="dv-arr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#B07D3B"/></marker>' +
          '<marker id="dv-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#C4704F"/></marker>' +
        '</defs>' +
        '<rect x="0" y="0" width="640" height="165" fill="#F7F1E9" rx="5"/>' +
        '<text x="14" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63" font-weight="700">SHADOW RAY: TEST IF PATH FROM HIT POINT TO LIGHT IS BLOCKED</text>' +
        /* Light Source */
        '<circle cx="556" cy="40" r="14" fill="#F2D492" stroke="#B07D3B" stroke-width="2"/>' +
        '<text x="556" y="44" text-anchor="middle" font-size="10" font-weight="700" fill="#7A5230">Light</text>' +
        /* Floor */
        '<line x1="40" y1="136" x2="600" y2="136" stroke="#1F1E1B" stroke-width="2.5"/>' +
        /* Occluder block */
        '<rect x="330" y="64" width="66" height="36" rx="4" fill="#385C8F" fill-opacity="0.22" stroke="#385C8F" stroke-width="2"/>' +
        '<text x="363" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2A4A78">Occluder</text>' +
        /* Point p1 (LIT) */
        '<circle cx="135" cy="136" r="5" fill="#5C654B"/>' +
        '<line x1="138" y1="134" x2="538" y2="44" stroke="#B07D3B" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#dv-arr-gold)"/>' +
        '<text x="135" y="153" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5C654B">Hit p₁: Clear → LIT ✓</text>' +
        /* Point p2 (SHADOW) */
        '<circle cx="280" cy="136" r="5" fill="#C4704F"/>' +
        '<line x1="283" y1="134" x2="344" y2="102" stroke="#C4704F" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#dv-arr-red)"/>' +
        '<line x1="396" y1="76" x2="540" y2="45" stroke="#C4704F" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.45"/>' +
        '<text x="352" y="114" font-size="10" font-weight="700" fill="#B55635">Blocked!</text>' +
        '<text x="280" y="153" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B55635">Hit p₂: Occluded → SHADOW</text>' +
      '</svg>'
    ),

    'reflection-ray': (
      '<svg viewBox="0 0 640 165" width="640" height="165" role="img" aria-label="Reflection Ray Mirror Bounce Diagram">' +
        '<defs>' +
          '<marker id="dv-arr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#1F1E1B"/></marker>' +
          '<marker id="dv-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#385C8F"/></marker>' +
        '</defs>' +
        '<rect x="0" y="0" width="640" height="165" fill="#F7F1E9" rx="5"/>' +
        '<text x="14" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63" font-weight="700">REFLECTION RAY: MIRROR BOUNCE (θᵢ = θᵣ) → RECURSIVE TRACE</text>' +
        /* Mirror surface */
        '<rect x="110" y="124" width="380" height="14" fill="rgba(56,92,143,0.16)" stroke="#385C8F" stroke-width="1.8"/>' +
        '<text x="300" y="153" text-anchor="middle" font-size="10.5" fill="#2A4A78" font-weight="700">Reflective Surface (Mirror / Metal)</text>' +
        /* Normal */
        '<line x1="300" y1="124" x2="300" y2="42" stroke="#8C8378" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<text x="307" y="49" font-size="11" font-family="ui-monospace,monospace" fill="#5C534B" font-weight="700">Normal n̂</text>' +
        /* Eye & incoming ray */
        '<circle cx="150" cy="48" r="12" fill="#E8DDD1" stroke="#1F1E1B" stroke-width="1.5"/>' +
        '<text x="150" y="52" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F1E1B">Eye</text>' +
        '<line x1="162" y1="54" x2="296" y2="122" stroke="#1F1E1B" stroke-width="2.2" marker-end="url(#dv-arr-ink)"/>' +
        '<text x="195" y="100" font-size="10.5" fill="#1F1E1B" font-weight="600">Primary Ray</text>' +
        /* Reflected ray hitting secondary red cube */
        '<line x1="300" y1="124" x2="454" y2="52" stroke="#385C8F" stroke-width="2.4" marker-end="url(#dv-arr-blue)"/>' +
        '<text x="415" y="102" font-size="10.5" fill="#2A4A78" font-weight="700">Reflection Ray</text>' +
        /* Angle arcs */
        '<path d="M 272 110 A 30 30 0 0 1 300 94" fill="none" stroke="#9E6D43" stroke-width="1.6"/>' +
        '<path d="M 300 94 A 30 30 0 0 1 328 110" fill="none" stroke="#385C8F" stroke-width="1.6"/>' +
        '<text x="276" y="88" font-size="10.5" font-family="ui-monospace,monospace" fill="#9E6D43" font-weight="700">θᵢ</text>' +
        '<text x="314" y="88" font-size="10.5" font-family="ui-monospace,monospace" fill="#385C8F" font-weight="700">θᵣ</text>' +
        /* Secondary reflected object */
        '<rect x="462" y="34" width="52" height="36" rx="4" fill="#C4704F" fill-opacity="0.25" stroke="#C4704F" stroke-width="1.8"/>' +
        '<text x="488" y="56" text-anchor="middle" font-size="10" font-weight="700" fill="#B55635">Object</text>' +
        '<circle cx="300" cy="124" r="4.5" fill="#9E6D43"/>' +
      '</svg>'
    ),

    'refraction-ray': (
      '<svg viewBox="0 0 640 175" width="640" height="175" role="img" aria-label="Refraction Ray Snell Law Bending Diagram">' +
        '<defs>' +
          '<marker id="dv-arr-ink2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#1F1E1B"/></marker>' +
          '<marker id="dv-arr-sage" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#5C654B"/></marker>' +
        '</defs>' +
        '<rect x="0" y="0" width="640" height="175" fill="#F7F1E9" rx="5"/>' +
        '<text x="14" y="20" font-size="11" font-family="ui-monospace,monospace" fill="#6E6A63" font-weight="700">REFRACTION RAY: BENDS INTO TRANSPARENT MEDIUM (SNELL’S LAW)</text>' +
        /* Glass medium bottom half */
        '<rect x="90" y="88" width="460" height="74" fill="rgba(142,151,121,0.22)" stroke="#5C654B" stroke-width="1.6"/>' +
        '<text x="106" y="79" font-size="10.5" font-family="ui-monospace,monospace" fill="#6E6A63" font-weight="700">Air (n₁ = 1.00)</text>' +
        '<text x="106" y="106" font-size="10.5" font-family="ui-monospace,monospace" fill="#5C654B" font-weight="700">Glass (n₂ = 1.50)</text>' +
        /* Normal line */
        '<line x1="310" y1="30" x2="310" y2="156" stroke="#8C8378" stroke-width="1.4" stroke-dasharray="4 3"/>' +
        '<text x="317" y="42" font-size="10.5" font-family="ui-monospace,monospace" fill="#5C534B">n̂</text>' +
        /* Incoming ray at ~52 deg */
        '<line x1="210" y1="34" x2="306" y2="86" stroke="#1F1E1B" stroke-width="2.2" marker-end="url(#dv-arr-ink2)"/>' +
        /* Straight unbent dashed reference */
        '<line x1="310" y1="88" x2="420" y2="148" stroke="#8C8378" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.65"/>' +
        '<text x="424" y="148" font-size="9.5" fill="#6E6A63">Unbent path</text>' +
        /* Bent Refracted ray (~31 deg toward normal) */
        '<line x1="310" y1="88" x2="352" y2="154" stroke="#5C654B" stroke-width="2.6" marker-end="url(#dv-arr-sage)"/>' +
        '<text x="364" y="132" font-size="10.5" fill="#5C654B" font-weight="700">Refraction Ray (θ₂ &lt; θ₁)</text>' +
        /* Angle labels */
        '<text x="282" y="64" font-size="10.5" font-family="ui-monospace,monospace" fill="#9E6D43" font-weight="700">θ₁</text>' +
        '<text x="318" y="128" font-size="10.5" font-family="ui-monospace,monospace" fill="#5C654B" font-weight="700">θ₂</text>' +
        '<text x="470" y="54" font-size="10.5" font-family="ui-monospace,monospace" fill="#1F1E1B">n₁ sin θ₁ = n₂ sin θ₂</text>' +
        '<circle cx="310" cy="88" r="4.5" fill="#9E6D43"/>' +
      '</svg>'
    ),

    'winding-order': (
      '<svg viewBox="0 0 640 148" width="640" height="148" role="img" aria-label="CCW Front Face vs CW Back Face Winding Order">' +
        '<rect x="0" y="0" width="640" height="148" fill="#F7F1E9" rx="5"/>' +
        /* Left: CCW */
        '<rect x="20" y="14" width="286" height="120" rx="6" fill="rgba(142,151,121,0.14)" stroke="#5C654B"/>' +
        '<polygon points="75,108 165,108 120,38" fill="rgba(142,151,121,0.28)" stroke="#5C654B" stroke-width="2"/>' +
        '<text x="64" y="116" font-size="10" font-family="ui-monospace,monospace" font-weight="700" fill="#1F1E1B">v₀</text>' +
        '<text x="170" y="116" font-size="10" font-family="ui-monospace,monospace" font-weight="700" fill="#1F1E1B">v₁</text>' +
        '<text x="120" y="32" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" font-weight="700" fill="#1F1E1B">v₂</text>' +
        '<text x="120" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#5C654B">↺ CCW</text>' +
        '<text x="196" y="64" font-size="11.5" font-weight="700" fill="#5C654B">Front Face ✓</text>' +
        '<text x="196" y="84" font-size="10" fill="#4A3F37">Normal points OUT</text>' +
        '<text x="196" y="100" font-size="10" fill="#4A3F37">Kept &amp; Rasterized</text>' +
        /* Right: CW */
        '<rect x="334" y="14" width="286" height="120" rx="6" fill="rgba(196,112,79,0.12)" stroke="#C4704F"/>' +
        '<polygon points="389,108 479,108 434,38" fill="rgba(196,112,79,0.2)" stroke="#C4704F" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<text x="378" y="116" font-size="10" font-family="ui-monospace,monospace" font-weight="700" fill="#1F1E1B">v₀</text>' +
        '<text x="484" y="116" font-size="10" font-family="ui-monospace,monospace" font-weight="700" fill="#1F1E1B">v₂</text>' +
        '<text x="434" y="32" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" font-weight="700" fill="#1F1E1B">v₁</text>' +
        '<text x="434" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#B55635">↻ CW</text>' +
        '<text x="506" y="64" font-size="11.5" font-weight="700" fill="#B55635">Back Face ✗</text>' +
        '<text x="506" y="84" font-size="10" fill="#4A3F37">Normal points IN</text>' +
        '<text x="506" y="100" font-size="10" fill="#4A3F37">Back-Face Culled!</text>' +
      '</svg>'
    ),

    'view-frustum': (
      '<svg viewBox="0 0 640 155" width="640" height="155" role="img" aria-label="View Frustum to Canonical NDC Cube">' +
        '<rect x="0" y="0" width="640" height="155" fill="#F7F1E9" rx="5"/>' +
        /* Eye */
        '<circle cx="48" cy="82" r="7" fill="#1F1E1B"/>' +
        '<text x="48" y="104" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#1F1E1B" font-weight="700">Eye</text>' +
        /* Dashed rays from eye to near plane */
        '<line x1="48" y1="82" x2="145" y2="56" stroke="#8C8378" stroke-dasharray="3 3"/>' +
        '<line x1="48" y1="82" x2="145" y2="108" stroke="#8C8378" stroke-dasharray="3 3"/>' +
        /* Truncated frustum */
        '<polygon points="145,56 340,22 340,142 145,108" fill="rgba(56,92,143,0.16)" stroke="#385C8F" stroke-width="2"/>' +
        '<line x1="145" y1="56" x2="145" y2="108" stroke="#C4704F" stroke-width="3"/>' +
        '<line x1="340" y1="22" x2="340" y2="142" stroke="#385C8F" stroke-width="3"/>' +
        '<text x="145" y="126" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#B55635" font-weight="700">Near (n)</text>' +
        '<text x="340" y="15" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#2A4A78" font-weight="700">Far (f)</text>' +
        '<text x="242" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#2A4A78">View Frustum</text>' +
        /* Arrow */
        '<text x="415" y="72" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#9E6D43" font-weight="700">P + (÷w)</text>' +
        '<line x1="372" y1="82" x2="458" y2="82" stroke="#9E6D43" stroke-width="2.2"/>' +
        '<polygon points="458,77 468,82 458,87" fill="#9E6D43"/>' +
        /* Canonical cube */
        '<rect x="492" y="34" width="96" height="96" fill="rgba(158,109,67,0.14)" stroke="#9E6D43" stroke-width="2"/>' +
        '<text x="540" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7A5230">NDC Cube</text>' +
        '<text x="540" y="96" text-anchor="middle" font-size="10.5" font-family="ui-monospace,monospace" fill="#7A5230">[-1, +1]³</text>' +
      '</svg>'
    ),

    'pixel-quad': (
      '<svg viewBox="0 0 640 148" width="640" height="148" role="img" aria-label="2x2 Pixel Quad and Sliver Helper Waste">' +
        '<rect x="0" y="0" width="640" height="148" fill="#F7F1E9" rx="5"/>' +
        /* Left: 2x2 Quad with derivatives */
        '<text x="24" y="22" font-size="10.5" font-family="ui-monospace,monospace" fill="#5C654B" font-weight="700">2×2 QUAD DERIVATIVES (MIPMAP)</text>' +
        '<rect x="46" y="34" width="46" height="46" fill="rgba(142,151,121,0.28)" stroke="#5C654B" stroke-width="1.6"/>' +
        '<rect x="92" y="34" width="46" height="46" fill="rgba(142,151,121,0.28)" stroke="#5C654B" stroke-width="1.6"/>' +
        '<rect x="46" y="80" width="46" height="46" fill="rgba(142,151,121,0.28)" stroke="#5C654B" stroke-width="1.6"/>' +
        '<rect x="92" y="80" width="46" height="46" fill="rgba(142,151,121,0.28)" stroke="#5C654B" stroke-width="1.6"/>' +
        '<text x="69" y="61" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#1F1E1B">(x,y)</text>' +
        '<text x="115" y="61" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#1F1E1B">(x+1,y)</text>' +
        '<text x="160" y="61" font-size="10.5" fill="#5C654B" font-weight="700">← dFdx = diff right</text>' +
        '<text x="160" y="106" font-size="10.5" fill="#5C654B" font-weight="700">← dFdy = diff down</text>' +
        /* Right: Sliver triangle wasting 3 helper lanes */
        '<line x1="330" y1="16" x2="330" y2="132" stroke="#D5C8BA" stroke-dasharray="4 3"/>' +
        '<text x="352" y="22" font-size="10.5" font-family="ui-monospace,monospace" fill="#B55635" font-weight="700">SLIVER TRIANGLE → 75% WASTE</text>' +
        '<rect x="364" y="34" width="46" height="46" fill="rgba(56,92,143,0.25)" stroke="#385C8F" stroke-width="1.8"/>' +
        '<rect x="410" y="34" width="46" height="46" fill="rgba(196,112,79,0.16)" stroke="#C4704F" stroke-dasharray="3 2"/>' +
        '<rect x="364" y="80" width="46" height="46" fill="rgba(196,112,79,0.16)" stroke="#C4704F" stroke-dasharray="3 2"/>' +
        '<rect x="410" y="80" width="46" height="46" fill="rgba(196,112,79,0.16)" stroke="#C4704F" stroke-dasharray="3 2"/>' +
        '<polygon points="368,42 406,56 376,74" fill="#385C8F" fill-opacity="0.55" stroke="#2A4A78"/>' +
        '<text x="433" y="61" text-anchor="middle" font-size="9.5" fill="#B55635">Helper</text>' +
        '<text x="387" y="107" text-anchor="middle" font-size="9.5" fill="#B55635">Helper</text>' +
        '<text x="433" y="107" text-anchor="middle" font-size="9.5" fill="#B55635">Helper</text>' +
        '<text x="472" y="68" font-size="10.5" fill="#2A4A78" font-weight="700">1 covered pixel</text>' +
        '<text x="472" y="92" font-size="10.5" fill="#B55635">3 wasted helper lanes!</text>' +
      '</svg>'
    ),

    'valence': (
      '<svg viewBox="0 0 640 148" width="640" height="148" role="img" aria-label="Regular Valence 6 and 1-Ring vs Extraordinary Valence 5">' +
        '<rect x="0" y="0" width="640" height="148" fill="#F7F1E9" rx="5"/>' +
        /* Left: n=6 hexagon */
        '<polygon points="190,74 162,26 106,26 78,74 106,122 162,122" fill="rgba(142,151,121,0.18)" stroke="#5C654B" stroke-width="1.6"/>' +
        '<line x1="134" y1="74" x2="190" y2="74" stroke="#5C654B" stroke-width="1.5"/>' +
        '<line x1="134" y1="74" x2="162" y2="26" stroke="#5C654B" stroke-width="1.5"/>' +
        '<line x1="134" y1="74" x2="106" y2="26" stroke="#5C654B" stroke-width="1.5"/>' +
        '<line x1="134" y1="74" x2="78" y2="74" stroke="#5C654B" stroke-width="1.5"/>' +
        '<line x1="134" y1="74" x2="106" y2="122" stroke="#5C654B" stroke-width="1.5"/>' +
        '<line x1="134" y1="74" x2="162" y2="122" stroke="#5C654B" stroke-width="1.5"/>' +
        '<circle cx="134" cy="74" r="6" fill="#C4704F"/>' +
        '<circle cx="190" cy="74" r="4" fill="#385C8F"/><circle cx="162" cy="26" r="4" fill="#385C8F"/><circle cx="106" cy="26" r="4" fill="#385C8F"/>' +
        '<circle cx="78" cy="74" r="4" fill="#385C8F"/><circle cx="106" cy="122" r="4" fill="#385C8F"/><circle cx="162" cy="122" r="4" fill="#385C8F"/>' +
        '<text x="210" y="56" font-size="11.5" font-weight="700" fill="#5C654B">Regular Triangle Vertex</text>' +
        '<text x="210" y="76" font-size="10.5" fill="#1F1E1B">Valence = 6 (6 incident edges)</text>' +
        '<text x="210" y="96" font-size="10.5" fill="#385C8F">Blue dots = 1-Ring N(i)</text>' +
        /* Right: Quad n=4 */
        '<line x1="395" y1="18" x2="395" y2="130" stroke="#D5C8BA" stroke-dasharray="4 3"/>' +
        '<rect x="424" y="34" width="80" height="80" fill="rgba(56,92,143,0.12)" stroke="#385C8F" stroke-width="1.6"/>' +
        '<line x1="464" y1="34" x2="464" y2="114" stroke="#385C8F" stroke-width="1.6"/>' +
        '<line x1="424" y1="74" x2="504" y2="74" stroke="#385C8F" stroke-width="1.6"/>' +
        '<circle cx="464" cy="74" r="6" fill="#C4704F"/>' +
        '<text x="520" y="64" font-size="11.5" font-weight="700" fill="#2A4A78">Regular Quad</text>' +
        '<text x="520" y="84" font-size="10.5" fill="#1F1E1B">Valence = 4</text>' +
        '<text x="520" y="102" font-size="10" fill="#6E6A63">(Catmull–Clark C²)</text>' +
      '</svg>'
    ),

    'silhouette-edge': (
      '<svg viewBox="0 0 640 148" width="640" height="148" role="img" aria-label="Silhouette Edge where Front Face meets Back Face">' +
        '<rect x="0" y="0" width="640" height="148" fill="#F7F1E9" rx="5"/>' +
        '<circle cx="72" cy="74" r="14" fill="#E8DDD1" stroke="#1F1E1B" stroke-width="1.6"/>' +
        '<text x="72" y="78" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F1E1B">Eye/L</text>' +
        '<line x1="86" y1="74" x2="305" y2="44" stroke="#9E6D43" stroke-width="1.6" stroke-dasharray="4 3"/>' +
        /* Front face */
        '<line x1="250" y1="126" x2="310" y2="42" stroke="#5C654B" stroke-width="4"/>' +
        '<line x1="280" y1="84" x2="236" y2="54" stroke="#5C654B" stroke-width="2"/>' +
        '<text x="195" y="114" font-size="10.5" font-weight="700" fill="#5C654B">Front Face (N₁·V &gt; 0)</text>' +
        /* Back face */
        '<line x1="310" y1="42" x2="415" y2="112" stroke="#8C8378" stroke-width="4"/>' +
        '<line x1="362" y1="77" x2="395" y2="44" stroke="#8C8378" stroke-width="2"/>' +
        '<text x="415" y="88" font-size="10.5" font-weight="700" fill="#6E6A63">Back Face (N₂·V &lt; 0)</text>' +
        /* Silhouette edge dot */
        '<circle cx="310" cy="42" r="7" fill="#C4704F" stroke="#F7F1E9" stroke-width="2"/>' +
        '<text x="310" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="#B55635">Silhouette Edge (Emit Fin / Extrude Shadow Volume!)</text>' +
      '</svg>'
    ),

    'mag-min': (
      '<svg viewBox="0 0 640 148" width="640" height="148" role="img" aria-label="Texture Magnification vs Minification">' +
        '<rect x="0" y="0" width="640" height="148" fill="#F7F1E9" rx="5"/>' +
        /* Left: Magnification (1 big texel covers many screen pixels) */
        '<text x="20" y="22" font-size="11" font-family="ui-monospace,monospace" fill="#2A4A78" font-weight="700">MAGNIFICATION (Close Up)</text>' +
        '<rect x="34" y="34" width="90" height="90" fill="rgba(56,92,143,0.16)" stroke="#385C8F" stroke-width="2.2"/>' +
        '<line x1="64" y1="34" x2="64" y2="124" stroke="#9E6D43" stroke-dasharray="3 2"/>' +
        '<line x1="94" y1="34" x2="94" y2="124" stroke="#9E6D43" stroke-dasharray="3 2"/>' +
        '<line x1="34" y1="64" x2="124" y2="64" stroke="#9E6D43" stroke-dasharray="3 2"/>' +
        '<line x1="34" y1="94" x2="124" y2="94" stroke="#9E6D43" stroke-dasharray="3 2"/>' +
        '<text x="140" y="64" font-size="10.5" fill="#2A4A78" font-weight="700">1 Texel &gt; many Pixels</text>' +
        '<text x="140" y="84" font-size="10.5" fill="#4A3F37">Looks blocky/pixelated</text>' +
        '<text x="140" y="104" font-size="10.5" fill="#5C654B" font-weight="700">Fix: Bilinear Interp</text>' +
        /* Right: Minification (1 screen pixel covers many texels) */
        '<line x1="320" y1="14" x2="320" y2="134" stroke="#D5C8BA" stroke-dasharray="4 3"/>' +
        '<text x="340" y="22" font-size="11" font-family="ui-monospace,monospace" fill="#B55635" font-weight="700">MINIFICATION (Far Away)</text>' +
        '<rect x="352" y="34" width="90" height="90" fill="rgba(196,112,79,0.14)" stroke="#C4704F" stroke-width="2.4"/>' +
        '<g stroke="#8C8378" stroke-width="0.9">' +
          '<line x1="370" y1="34" x2="370" y2="124"/><line x1="388" y1="34" x2="388" y2="124"/><line x1="406" y1="34" x2="406" y2="124"/><line x1="424" y1="34" x2="424" y2="124"/>' +
          '<line x1="352" y1="52" x2="442" y2="52"/><line x1="352" y1="70" x2="442" y2="70"/><line x1="352" y1="88" x2="442" y2="88"/><line x1="352" y1="106" x2="442" y2="106"/>' +
        '</g>' +
        '<text x="456" y="64" font-size="10.5" fill="#B55635" font-weight="700">1 Pixel spans many Texels</text>' +
        '<text x="456" y="84" font-size="10.5" fill="#4A3F37">Point sample → Shimmering!</text>' +
        '<text x="456" y="104" font-size="10.5" fill="#5C654B" font-weight="700">Fix: Mipmap + Aniso</text>' +
      '</svg>'
    ),

    'umbra-penumbra': (
      '<svg viewBox="0 0 640 150" width="640" height="150" role="img" aria-label="Area Light casting Umbra and Penumbra">' +
        '<rect x="0" y="0" width="640" height="150" fill="#F7F1E9" rx="5"/>' +
        /* Area light bar on top */
        '<rect x="235" y="16" width="170" height="12" rx="4" fill="#F2D492" stroke="#B07D3B" stroke-width="1.8"/>' +
        '<text x="320" y="12" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#7A5230" font-weight="700">Area Light Source</text>' +
        /* Occluder */
        '<rect x="260" y="68" width="120" height="12" rx="2" fill="#385C8F"/>' +
        '<text x="400" y="78" font-size="10" fill="#2A4A78" font-weight="700">Occluder</text>' +
        /* Umbra cone & Penumbra cones */
        '<polygon points="260,80 380,80 360,126 280,126" fill="rgba(31,30,27,0.45)"/>' +
        '<polygon points="260,80 280,126 172,126" fill="rgba(31,30,27,0.16)"/>' +
        '<polygon points="380,80 360,126 468,126" fill="rgba(31,30,27,0.16)"/>' +
        /* Tangent rays */
        '<line x1="235" y1="28" x2="280" y2="126" stroke="#B07D3B" stroke-dasharray="3 3"/>' +
        '<line x1="405" y1="28" x2="360" y2="126" stroke="#B07D3B" stroke-dasharray="3 3"/>' +
        '<line x1="405" y1="28" x2="172" y2="126" stroke="#B07D3B" stroke-dasharray="3 3" opacity="0.65"/>' +
        '<line x1="235" y1="28" x2="468" y2="126" stroke="#B07D3B" stroke-dasharray="3 3" opacity="0.65"/>' +
        /* Floor & labels */
        '<line x1="60" y1="126" x2="580" y2="126" stroke="#1F1E1B" stroke-width="2"/>' +
        '<text x="320" y="143" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F1E1B">Umbra (0% Light)</text>' +
        '<text x="215" y="143" text-anchor="middle" font-size="10.5" fill="#6E6A63">Penumbra</text>' +
        '<text x="425" y="143" text-anchor="middle" font-size="10.5" fill="#6E6A63">Penumbra</text>' +
        '<text x="115" y="143" text-anchor="middle" font-size="10.5" fill="#B07D3B" font-weight="700">Lit</text>' +
        '<text x="525" y="143" text-anchor="middle" font-size="10.5" fill="#B07D3B" font-weight="700">Lit</text>' +
      '</svg>'
    ),

    'parallax-ipd': (
      '<svg viewBox="0 0 640 155" width="640" height="155" role="img" aria-label="Zero, Negative, and Positive Parallax">' +
        '<rect x="0" y="0" width="640" height="155" fill="#F7F1E9" rx="5"/>' +
        /* Screen plane */
        '<line x1="30" y1="74" x2="610" y2="74" stroke="#1F1E1B" stroke-width="2.5"/>' +
        '<text x="598" y="68" text-anchor="end" font-size="10" font-family="ui-monospace,monospace" fill="#1F1E1B" font-weight="700">Screen Plane</text>' +
        /* 1. Zero Parallax */
        '<circle cx="115" cy="74" r="5.5" fill="#5C654B"/>' +
        '<line x1="85" y1="130" x2="115" y2="74" stroke="#C4704F" stroke-width="1.5"/>' +
        '<line x1="145" y1="130" x2="115" y2="74" stroke="#385C8F" stroke-width="1.5"/>' +
        '<circle cx="85" cy="130" r="4.5" fill="#C4704F"/><circle cx="145" cy="130" r="4.5" fill="#385C8F"/>' +
        '<text x="115" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="#5C654B">Zero Parallax</text>' +
        '<text x="115" y="40" text-anchor="middle" font-size="10" fill="#6E6A63">On Screen (Δx = 0)</text>' +
        /* 2. Negative Parallax (in front of screen) */
        '<circle cx="315" cy="102" r="5.5" fill="#C4704F"/>' +
        '<line x1="285" y1="130" x2="345" y2="74" stroke="#C4704F" stroke-width="1.5"/>' +
        '<line x1="345" y1="130" x2="285" y2="74" stroke="#385C8F" stroke-width="1.5"/>' +
        '<circle cx="285" cy="130" r="4.5" fill="#C4704F"/><circle cx="345" cy="130" r="4.5" fill="#385C8F"/>' +
        '<text x="315" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="#B55635">Negative Parallax</text>' +
        '<text x="315" y="40" text-anchor="middle" font-size="10" fill="#6E6A63">Pops Out (Rays Cross)</text>' +
        /* 3. Positive Parallax (behind screen) */
        '<circle cx="515" cy="36" r="5.5" fill="#385C8F"/>' +
        '<line x1="485" y1="130" x2="515" y2="36" stroke="#C4704F" stroke-width="1.5"/>' +
        '<line x1="545" y1="130" x2="515" y2="36" stroke="#385C8F" stroke-width="1.5"/>' +
        '<circle cx="485" cy="130" r="4.5" fill="#C4704F"/><circle cx="545" cy="130" r="4.5" fill="#385C8F"/>' +
        '<text x="515" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#2A4A78">Positive Parallax (Behind)</text>' +
        '<text x="115" y="147" text-anchor="middle" font-size="9.5" font-family="ui-monospace,monospace" fill="#6E6A63">← IPD →</text>' +
      '</svg>'
    )
  };

  /* ------------------------------------------------------------------------
     2. Interactive 3-Secondary-Rays Visualizer (Shadow / Reflection / Refraction)
     ------------------------------------------------------------------------ */
  window.initDictRaysWidget = function () {
    const root = document.getElementById('widget-dict-rays');
    if (!root) return;

    let focusMode = 'all';   // 'all' | 'shadow' | 'reflection' | 'refraction'
    let blockerOn = true;
    let incDeg = 42;         // incident angle in degrees [15..68]
    let ior = 1.50;          // n2 refractive index [1.00..2.42]

    root.innerHTML =
      '<div class="widget-controls">' +
        '<button type="button" class="widget-btn active" data-raymode="all">All 3 Rays</button>' +
        '<button type="button" class="widget-btn" data-raymode="shadow">Shadow Ray</button>' +
        '<button type="button" class="widget-btn" data-raymode="reflection">Reflection Ray</button>' +
        '<button type="button" class="widget-btn" data-raymode="refraction">Refraction Ray</button>' +
        '<button type="button" class="widget-btn active" id="dr-blocker">Occluder: ON (Shadow)</button>' +
      '</div>' +
      '<div class="widget-controls" style="margin-top:-6px;">' +
        '<div class="ctrl-group"><label>Incident θ₁</label><input id="dr-ang" type="range" min="15" max="68" step="1" value="42"><span class="ctrl-val" id="dr-ang-v">42°</span></div>' +
        '<div class="ctrl-group"><label>Medium IOR n₂</label><input id="dr-ior" type="range" min="1.00" max="2.42" step="0.01" value="1.50"><span class="ctrl-val" id="dr-ior-v">1.50</span></div>' +
        '<button type="button" class="widget-btn" data-ior="1.00">Air (1.00)</button>' +
        '<button type="button" class="widget-btn" data-ior="1.33">Water (1.33)</button>' +
        '<button type="button" class="widget-btn" data-ior="1.50">Glass (1.50)</button>' +
        '<button type="button" class="widget-btn" data-ior="2.42">Diamond (2.42)</button>' +
      '</div>' +
      '<div id="dr-svg"></div>' +
      '<div class="widget-readout" id="dr-readout"></div>';

    function render() {
      root.querySelector('#dr-ang-v').textContent = incDeg + '°';
      root.querySelector('#dr-ior-v').textContent = ior.toFixed(2);
      const blkBtn = root.querySelector('#dr-blocker');
      blkBtn.textContent = blockerOn ? 'Occluder: ON (Blocked)' : 'Occluder: OFF (Clear)';
      blkBtn.classList.toggle('active', blockerOn);

      const W = 680, H = 295;
      const hx = 305, hy = 162; // Hit point P on horizontal surface y = 162

      const th1 = (incDeg * Math.PI) / 180;
      const sin2 = Math.sin(th1) / ior; // n1 = 1.0 (Air)
      const th2 = Math.asin(Math.min(1, sin2));
      const th2Deg = (th2 * 180) / Math.PI;

      // Primary Ray comes from top-left Eye along angle th1 to Hit P
      const priLen = 158;
      const eyeX = hx - Math.sin(th1) * priLen;
      const eyeY = hy - Math.cos(th1) * priLen;

      // Reflection Ray goes top-right at identical angle th1
      const refLen = 152;
      const refX = hx + Math.sin(th1) * refLen;
      const refY = hy - Math.cos(th1) * refLen;

      // Refraction Ray goes bottom-right at Snell angle th2
      const traLen = 115;
      const traX = hx + Math.sin(th2) * traLen;
      const traY = hy + Math.cos(th2) * traLen;

      // Light bulb position (upper-right, above occluder)
      const lx = 588, ly = 44;
      // Occluder sits along line from P=(305,162) to L=(588,44) around t=0.48 -> (441, 105)
      const bx = 422, by = 88, bw = 54, bh = 32;
      // Intersection point with left edge of occluder when blockerOn
      const tHit = (bx - hx) / (lx - hx);
      const shEndX = blockerOn ? bx : lx - 16;
      const shEndY = blockerOn ? (hy + (ly - hy) * tHit) : ly + 7;

      const opSh = (focusMode === 'all' || focusMode === 'shadow') ? 1 : 0.16;
      const opRf = (focusMode === 'all' || focusMode === 'reflection') ? 1 : 0.16;
      const opTr = (focusMode === 'all' || focusMode === 'refraction') ? 1 : 0.16;

      // Medium name
      const medName = ior <= 1.03 ? 'Air (No Bend)' : ior <= 1.38 ? 'Water' : ior <= 1.75 ? 'Glass' : 'Crystal / Diamond';

      const svg =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
          '<defs>' +
            '<marker id="lr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#1F1E1B"/></marker>' +
            '<marker id="lr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#385C8F"/></marker>' +
            '<marker id="lr-sage" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#5C654B"/></marker>' +
            '<marker id="lr-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#B07D3B"/></marker>' +
            '<marker id="lr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L9 5L0 9z" fill="#C4704F"/></marker>' +
          '</defs>' +
          '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#F7F1E9" rx="5"/>' +
          /* Translucent dielectric surface block (y >= 162) */
          '<rect x="52" y="' + hy + '" width="576" height="114" fill="rgba(142,151,121,' + (0.10 + (ior - 1) * 0.14).toFixed(2) + ')" stroke="#5C654B" stroke-width="1.8"/>' +
          '<text x="64" y="' + (hy - 8) + '" font-size="10.5" font-family="ui-monospace,monospace" fill="#6E6A63" font-weight="700">Air (n₁ = 1.00)</text>' +
          '<text x="64" y="' + (hy + 20) + '" font-size="10.5" font-family="ui-monospace,monospace" fill="#5C654B" font-weight="700">' + medName + ' (n₂ = ' + ior.toFixed(2) + ')</text>' +
          /* Surface normal at P */
          '<line x1="' + hx + '" y1="26" x2="' + hx + '" y2="270" stroke="#8C8378" stroke-width="1.4" stroke-dasharray="4 3"/>' +
          '<text x="' + (hx + 6) + '" y="36" font-size="10.5" font-family="ui-monospace,monospace" fill="#5C534B" font-weight="700">Normal n̂</text>' +
          /* Primary Ray from Eye */
          '<line x1="' + eyeX.toFixed(1) + '" y1="' + eyeY.toFixed(1) + '" x2="' + (hx - Math.sin(th1) * 6).toFixed(1) + '" y2="' + (hy - Math.cos(th1) * 6).toFixed(1) + '" stroke="#1F1E1B" stroke-width="2.4" marker-end="url(#lr-ink)"/>' +
          '<circle cx="' + eyeX.toFixed(1) + '" cy="' + eyeY.toFixed(1) + '" r="13" fill="#E8DDD1" stroke="#1F1E1B" stroke-width="1.6"/>' +
          '<text x="' + eyeX.toFixed(1) + '" y="' + (eyeY + 4).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1F1E1B">Eye</text>' +
          '<text x="' + ((eyeX + hx) / 2 - 48).toFixed(1) + '" y="' + ((eyeY + hy) / 2 + 10).toFixed(1) + '" font-size="10.5" font-weight="700" fill="#1F1E1B">Primary Ray</text>' +
          /* 1. Shadow Ray group */
          '<g opacity="' + opSh + '">' +
            '<circle cx="' + lx + '" cy="' + ly + '" r="15" fill="#F2D492" stroke="#B07D3B" stroke-width="2"/>' +
            '<text x="' + lx + '" y="' + (ly + 4) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#7A5230">Light</text>' +
            (blockerOn
              ? '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="4" fill="#C4704F" fill-opacity="0.22" stroke="#C4704F" stroke-width="2"/>' +
                '<text x="' + (bx + bw / 2) + '" y="' + (by + 20) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B55635">Occluder</text>' +
                '<line x1="' + (bx + bw) + '" y1="' + (hy + (ly - hy) * ((bx + bw - hx) / (lx - hx))).toFixed(1) + '" x2="' + (lx - 16) + '" y2="' + (ly + 6) + '" stroke="#C4704F" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.45"/>'
              : '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="4" fill="none" stroke="#CFC2B4" stroke-dasharray="4 3"/>') +
            '<line x1="' + hx + '" y1="' + hy + '" x2="' + shEndX.toFixed(1) + '" y2="' + shEndY.toFixed(1) + '" stroke="' + (blockerOn ? '#C4704F' : '#B07D3B') + '" stroke-width="2.3" stroke-dasharray="6 3" marker-end="url(#' + (blockerOn ? 'lr-red' : 'lr-gold') + ')"/>' +
            '<text x="518" y="138" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + (blockerOn ? '#B55635' : '#8F6022') + '">' +
              (blockerOn ? 'Shadow Ray: BLOCKED!' : 'Shadow Ray: CLEAR (Lit)') +
            '</text>' +
          '</g>' +
          /* 2. Reflection Ray group */
          '<g opacity="' + opRf + '">' +
            '<line x1="' + hx + '" y1="' + hy + '" x2="' + refX.toFixed(1) + '" y2="' + refY.toFixed(1) + '" stroke="#385C8F" stroke-width="2.5" marker-end="url(#lr-blue)"/>' +
            '<text x="' + Math.min(545, refX + 8).toFixed(1) + '" y="' + Math.max(24, refY + 4).toFixed(1) + '" font-size="10.5" font-weight="700" fill="#2A4A78">Reflection (θᵣ=' + incDeg + '°)</text>' +
          '</g>' +
          /* 3. Refraction Ray group */
          '<g opacity="' + opTr + '">' +
            /* Unbent straight continuation reference */
            '<line x1="' + hx + '" y1="' + hy + '" x2="' + (hx + Math.sin(th1) * 112).toFixed(1) + '" y2="' + (hy + Math.cos(th1) * 112).toFixed(1) + '" stroke="#8C8378" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.55"/>' +
            '<line x1="' + hx + '" y1="' + hy + '" x2="' + traX.toFixed(1) + '" y2="' + traY.toFixed(1) + '" stroke="#5C654B" stroke-width="2.7" marker-end="url(#lr-sage)"/>' +
            '<text x="' + (traX + 10).toFixed(1) + '" y="' + (traY - 6).toFixed(1) + '" font-size="10.5" font-weight="700" fill="#5C654B">Refraction (θ₂=' + th2Deg.toFixed(1) + '°)</text>' +
          '</g>' +
          /* Hit point P */
          '<circle cx="' + hx + '" cy="' + hy + '" r="6" fill="#9E6D43" stroke="#F7F1E9" stroke-width="2"/>' +
          '<text x="' + (hx - 24) + '" y="' + (hy + 18) + '" font-size="11" font-family="ui-monospace,monospace" font-weight="700" fill="#7A5230">Hit P</text>' +
        '</svg>';

      root.querySelector('#dr-svg').innerHTML = svg;
      root.querySelector('#dr-readout').innerHTML =
        '<strong>1. Shadow Ray</strong>: ' + (blockerOn ? '<code style="color:#B55635">Blocked by Occluder → Shadow</code>' : '<code style="color:#5C654B">Unobstructed → Direct Light</code>') + ' &nbsp;|&nbsp; ' +
        '<strong>2. Reflection Ray</strong>: <code>θᵣ = θ₁ = ' + incDeg + '°</code> &nbsp;|&nbsp; ' +
        '<strong>3. Refraction Ray</strong>: <code>θ₂ = arcsin(sin ' + incDeg + '° / ' + ior.toFixed(2) + ') = ' + th2Deg.toFixed(1) + '°</code><br>' +
        "<span style=\"color:var(--text-muted)\">Note: A ray emitted from the camera <strong>Primary Ray</strong> When point P is hit, three secondary rays will diverge simultaneously, and we will recursively continue tracing the next surface it hits. This is the fundamental reason why Ray Tracing can calculate real shadows, specular reflection, and glass refraction, while also breaking the cache locality due to the scattering of rays.</span>";
    }

    root.querySelectorAll('[data-raymode]').forEach(btn => {
      btn.addEventListener('click', () => {
        focusMode = btn.getAttribute('data-raymode');
        root.querySelectorAll('[data-raymode]').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
    root.querySelector('#dr-blocker').addEventListener('click', () => {
      blockerOn = !blockerOn;
      render();
    });
    root.querySelector('#dr-ang').addEventListener('input', e => {
      incDeg = parseInt(e.target.value, 10);
      render();
    });
    root.querySelector('#dr-ior').addEventListener('input', e => {
      ior = parseFloat(e.target.value);
      render();
    });
    root.querySelectorAll('[data-ior]').forEach(btn => {
      btn.addEventListener('click', () => {
        ior = parseFloat(btn.getAttribute('data-ior'));
        root.querySelector('#dr-ior').value = ior.toFixed(2);
        render();
      });
    });

    render();
  };
})();
