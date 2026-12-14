/* ==========================================================================
   COMP5411 Olog-Inspired Typed Concept Graph Data (All 19 Chapters — Complete)
   English-first canonical labels with exact deep-link anchors across Pillars I–IV.
   ========================================================================== */

window.CG_GRAPH = {
  edgeTypes: {
    underpins:   { label: "underpins",     color: '#9E6D43', dash: '',    desc: "Prerequisite mathematical or data structure knowledge: It is necessary to master the source concepts before understanding the target concepts." },
    maps:        { label: "maps",      color: '#385C8F', dash: '',    desc: "Morphism: The systematic mapping of one spatial or geometric representation to another." },
    'part-of':   { label: "part-of",       color: '#5C654B', dash: '5,4', desc: "Composition relationships of pipeline stages or system modules." },
    mitigates:   { label: "mitigates",     color: '#C4704F', dash: '',    desc: "Solution for specific Artifact, Aliasing, or performance bottlenecks." },
    specializes: { label: "specializes",   color: '#7D6A4E', dash: '2,3', desc: "Specializations or higher-order extensions within the same mathematical framework." },
    contrasts:   { label: "contrasts",      color: '#7A546C', dash: '6,3', desc: "Final Exam Frequent Comparison Set: Core choices and duality between two paradigms or algorithms." }
  },

  pillars: [
    { id: 1, title: 'Pillar I · Foundations',    chapters: 'Ch 01–04', x: 115, color: '#9E6D43' },
    { id: 2, title: 'Pillar II · Core Pipeline', chapters: 'Ch 05–10', x: 345, color: '#5C654B' },
    { id: 3, title: 'Pillar III · Advanced RT',  chapters: 'Ch 11–14', x: 575, color: '#385C8F' },
    { id: 4, title: 'Pillar IV · Geometry Proc', chapters: 'Ch 15–19', x: 805, color: '#7A546C' }
  ],

  nodes: [
    /* Pillar I (x = 115) */
    { id: 'raster-rt',      pillar: 1, ch: 'Ch 02', x: 115, y: 92,  label: 'Rasterization vs. RT',      en: "Rasterization vs Ray/Trace Rendering", href: 'pillar-1-foundations.html#def-2-1', ready: true,
      summary: "The two major rendering paradigms with opposite order of iteration (Object-centric Rasterization vs. Image-centric Ray/Path Tracing) determine the fundamental trade-off between real-time performance and physical lighting." },
    { id: 'gpu-simd',       pillar: 1, ch: 'Ch 02', x: 115, y: 174, label: 'GPU SIMD & Pipeline',       en: "SIMD Parallelism and Logical Pipeline",     href: 'pillar-1-foundations.html#def-2-4', ready: true,
      summary: "The demand for billions of fragment shaders per second has led to the development of Unified Shader Architecture and SIMD parallel execution models, as well as multi-stage rendering pipelines." },
    { id: 'affine-euclid',  pillar: 1, ch: 'Ch 03', x: 115, y: 256, label: 'Affine & Euclidean Ops',    en: "Point/Vector · Dot Product · Cross Product · Orthogonal Basis", href: 'pillar-1-foundations.html#def-3-6', ready: true,
      summary: "The concepts of Point and Vector are separated, and the length, angle, Surface Normal, and Orthonormal Basis are constructed using the Dot Product, Cross Product, and Gram–Schmidt method." },
    { id: 'homogeneous',    pillar: 1, ch: 'Ch 03', x: 115, y: 338, label: 'Homogeneous Coords',        en: "Homogeneous coordinates and 4×4 matrix",      href: 'pillar-1-foundations.html#def-3-3', ready: true,
      summary: "Introduce the fourth component w: unify Linear Transformation and Translation into a 4×4 matrix, and automatically distinguish between Point and Vector using w=1 / w=0." },
    { id: 'imp-exp',        pillar: 1, ch: 'Ch 04', x: 115, y: 420, label: 'Implicit / Explicit / MC',  en: "Invisible vs visible + Marching Cubes", href: 'pillar-1-foundations.html#def-4-1', ready: true,
      summary: "Implicit Surface: Easy to perform an Inside/Outside test. Explicit Surface: Easy to sample surface points. Marching Cubes: The bridge that converts the implicit field into an explicit Triangle Mesh." },
    { id: 'manifold-euler', pillar: 1, ch: 'Ch 04', x: 115, y: 502, label: '2-Manifold & Euler',        en: "Manifold Orientation Euler's Formula",       href: 'pillar-1-foundations.html#def-4-4', ready: true,
      summary: "Pure topology 2-Manifold and Orientability conditions ensure locality, such as on a piece of paper; the Euler Formula leads to the relationships F ≈ 2V, E ≈ 3V, and the average Valence ≈ 6." },
    { id: 'half-edge',      pillar: 1, ch: 'Ch 04', x: 115, y: 584, label: 'Half-Edge (DCEL) & Ops',    en: "Half-edge structure and atomic edge operations",      href: 'pillar-1-foundations.html#def-4-8-he', ready: true,
      summary: "Each undirected edge is split into two opposite Half-Edges, supporting all 9 types of local adjacency queries. Edge Flip / Split / Collapse operations are completed in O(1) steps." },

    /* Pillar II (x = 345) */
    { id: 'mvp',            pillar: 2, ch: 'Ch 06', x: 345, y: 112, label: 'MVP & Perspective Div',     en: "MVP Transformation and Perspective Division",       href: 'pillar-2-pipeline.html#def-6-1', ready: true,
      summary: "Translate vertices to NDC and hyperbolic pseudo-depth z' through the Model/View/Projection matrix, Clip Space clipping, and Perspective Divide (÷w)." },
    { id: 'rast-bary',      pillar: 2, ch: 'Ch 07', x: 345, y: 204, label: 'Coverage & Barycentric',    en: "Edge Equation Overlap and Perspective Interpolation",     href: 'pillar-2-pipeline.html#def-7-1', ready: true,
      summary: "Determine pixel coverage using the Edge Equation and Top-Left Rule, and interpolate the attributes using Perspective-Correct Barycentric Coordinates (a/w ÷ 1/w)." },
    { id: 'zbuffer-hi',     pillar: 2, ch: 'Ch 07', x: 345, y: 296, label: 'Z-Buffer / Early-Z / Hi-Z', en: "Visibility and Depth Bucket Elimination",       href: 'pillar-2-pipeline.html#def-7-4', ready: true,
      summary: "Use Z-Buffer to resolve Visibility in any drawing order, and then use Early-Z and Hierarchical-Z to eliminate occluded pixels in advance to reduce Overdraw." },
    { id: 'msaa',           pillar: 2, ch: 'Ch 07', x: 345, y: 388, label: 'Aliasing & MSAA',           en: "Spatial Aliasing and Multi-Sampling Anti-Aliasing", href: 'pillar-2-pipeline.html#def-7-5', ready: true,
      summary: "Pixel grid sampling of high-frequency geometric boundaries can lead to aliasing. MSAA improves the coverage/distance sampling rate, but the Fragment Shader is executed only once per pixel." },
    { id: 'phong',          pillar: 2, ch: 'Ch 08', x: 345, y: 480, label: 'Phong Shading & Model',     en: "Phong Lighting and Shading Frequency",     href: 'pillar-2-pipeline.html#def-8-3', ready: true,
      summary: "Distinguish between Flat, Gouraud, and Phong Shading frequencies, and approximate local lighting with Emission + Ambient + Diffuse + Specular." },
    { id: 'tex-filter',     pillar: 2, ch: 'Ch 09', x: 345, y: 572, label: 'Mipmap & Aniso Filter',     en: "Texture filtering and anisotropic filtering",       href: 'pillar-2-pipeline.html#def-9-2', ready: true,
      summary: "Magnification uses bilinear interpolation; Minification relies on 2×2 Pixel Quad derivatives for trilinear Mipmap generation (+33% memory usage) or anisotropic filtering." },
    { id: 'frameops',       pillar: 2, ch: 'Ch 10', x: 345, y: 660, label: 'Stencil & Deferred',        en: "Alpha Template Buffer Delay Rendering",  href: 'pillar-2-pipeline.html#def-10-3', ready: true,
      summary: "Cover Alpha Over Compositing, Stencil Buffer (plane reflection/portal), and Deferred Shading (unbinding geometry from G-Buffer MRT and multi-light source shading)." },

    /* Pillar III (x = 575) */
    { id: 'adv-stages',     pillar: 3, ch: 'Ch 11', x: 575, y: 140, label: 'GS / Tess / Mesh Shader',   en: "Geometrical hardware breakdown Mesh Shader", href: 'pillar-3-realtime-advanced.html#def-11-3', ready: true,
      summary: "Advanced Stage of GPU Dynamic Geometry Generation: Geometry Shader + Stream Out, Hardware Tessellation (Watertight Seams) and Mesh Shaders." },
    { id: 'lod-qem',        pillar: 3, ch: 'Ch 12', x: 575, y: 266, label: 'Progressive Mesh & QEM',    en: "Progressive Mesh and Quadratic Error LOD",   href: 'pillar-3-realtime-advanced.html#def-12-2', ready: true,
      summary: "Use the Quadric Error Metric (QEM) to greedily select the optimal Edge Collapse, and construct Progressive Meshes, VDPM, and GPU-friendly Progressive Buffers." },
    { id: 'shadow-vol',     pillar: 3, ch: 'Ch 13', x: 575, y: 392, label: 'Shadow Volumes',            en: "Template Shadow Body",              href: 'pillar-3-realtime-advanced.html#def-13-3', ready: true,
      summary: "Extrude shadows along the Silhouette Edge and count with a 5-step Stencil Buffer (First Front INCR then Back DECR): sharp at pixel level but limited by fill rate." },
    { id: 'shadow-map',     pillar: 3, ch: 'Ch 13', x: 575, y: 518, label: 'Shadow Maps & PCF',         en: "Shadow Mapping and Soft Shadow Filtering",       href: 'pillar-3-realtime-advanced.html#def-13-4', ready: true,
      summary: "Rendering a depth map from the light source perspective is compared to D_E; using Depth Bias ε to reduce Shadow Acne, and using Percentage Closer Filtering (PCF) to mitigate jaggedness by first comparing and then averaging." },
    { id: 'vr-stereo',      pillar: 3, ch: 'Ch 14', x: 575, y: 640, label: 'VR Off-Axis & Reproj',      en: "VR Off-Axis Stereo and Overprojections",      href: 'pillar-3-realtime-advanced.html#def-14-2', ready: true,
      summary: "Left and right-eye pure translational view matrices + asymmetric Off-Axis Projection to eliminate vertical parallax, using Inter-Eye Reprojection (without caching Specular) to maintain high frame rate." },

    /* Pillar IV (x = 805) */
    { id: 'smoothing',      pillar: 4, ch: 'Ch 15', x: 805, y: 120, label: 'Laplacian & Taubin',        en: "Laplace and anti-shrinking smoothing",     href: 'pillar-4-geometry.html#def-15-1', ready: true,
      summary: "From the perspective of Signal Processing / Spectral Analysis, perform low-pass smoothing on the grid; Taubin Smoothing uses alternating step sizes (λ>0, μ<−λ) to suppress volume shrinkage." },
    { id: 'cotangent',      pillar: 4, ch: 'Ch 15', x: 805, y: 235, label: 'Cotangent & Diffusion',     en: "Cosine weight and explicit/implicit diffusion",    href: 'pillar-4-geometry.html#def-15-2', ready: true,
      summary: "Geometric Perception Cotangent Weights Eliminate Irregular Mesh Tangent Drift (Curvature Flow); Implicit Euler Method Solves Sparse Systems for Unconditional Stability." },
    { id: 'param',          pillar: 4, ch: 'Ch 16', x: 805, y: 350, label: 'Linear Parameterization',   en: "Linear Grid Parametric (UV)",      href: 'pillar-4-geometry.html#def-16-2', ready: true,
      summary: "Uniform Cotangent Expansion, Virtual Boundary with Free Bounds, and Multi-Chart Packing." },
    { id: 'remeshing',      pillar: 4, ch: 'Ch 17', x: 805, y: 465, label: 'Isotropic Remeshing',       en: "Homogeneity and parametric re-meshing", href: 'pillar-4-geometry.html#def-17-2', ready: true,
      summary: "Iterative combination of Edge Split (>4/3 L) / Collapse (<4/5 L) / Flip (Valence 6/4) and Tangential Centering, reshaping with high roundness rule-based grids." },
    { id: 'curves',         pillar: 4, ch: 'Ch 18', x: 805, y: 580, label: 'Bézier / B-Spline / NURBS', en: "parameter curve and tensor product surface",   href: 'pillar-4-geometry.html#def-18-1', ready: true,
      summary: "Bernstein Polynomials, de Casteljau Recursion, Cᵏ/Gᵏ Continuity, B-Splines, Rational Bézier / NURBS, and Tensor Product Patches." },
    { id: 'subdivision',    pillar: 4, ch: 'Ch 19', x: 805, y: 685, label: 'Subdivision (CC / Loop)',   en: "subdivision surface",                href: 'pillar-4-geometry.html#def-19-2', ready: true,
      summary: "Iterative refinement on arbitrary topological coarse meshes (Chaikin/DLG, Catmull–Clark, Loop, √3, Doo–Sabin, and Semi-Sharp Creases) results in a smooth finite surface." }
  ],

  edges: [
    /* Pillar I */
    { from: 'gpu-simd',       to: 'raster-rt',      type: 'underpins',   verb: "GPU SIMD natural match with sequenced cache memoryObject-centric Rasterize" },
    { from: 'affine-euclid',  to: 'homogeneous',    type: 'underpins',   verb: "Linear Transformation Unable to express Translation, quotes Homogeneous Coordinates" },
    { from: 'imp-exp',        to: 'manifold-euler', type: 'maps',        verb: "Marching Cubes extracts Implicit Scalar Field from Express Triangle Mesh" },
    { from: 'manifold-euler', to: 'half-edge',      type: 'underpins',   verb: "2-Manifold and Orientability ensure that each interior edge can be split into exactly 2 opposite Half-Edges." },

    /* Pillar I -> Pillar II */
    { from: 'homogeneous',    to: 'mvp',            type: 'underpins',   verb: "4x4 Homogeneous Martices Unified Carrier of Model, View, Projection and Perspective Divide" },
    { from: 'affine-euclid',  to: 'mvp',            type: 'underpins',   verb: "Construct the Camera Frame (View Matrix) using the Cross Product and Orthonormal Basis" },
    { from: 'affine-euclid',  to: 'phong',          type: 'underpins',   verb: "Dot Product (n̂·l̂) is a direct definition for Lambertian Diffuse and Specular lighting terms." },
    { from: 'affine-euclid',  to: 'rast-bary',      type: 'underpins',   verb: "Affine Barycentric Commissions and 2D cross definition" },
    { from: 'gpu-simd',       to: 'rast-bary',      type: 'part-of',     verb: "Rasterizer evaluates in parallel across SIMD channels in 2×2 Pixel Quads." },
    { from: 'raster-rt',      to: 'zbuffer-hi',     type: 'part-of',     verb: "The Z-Buffer is the core of Rasterization in solving Visibility under any rendering order." },

    /* Pillar II internal */
    { from: 'mvp',            to: 'rast-bary',      type: 'maps',        verb: "Translate 3D vertices to 2D Screen Space triangles, and then rasterize them into Fragments" },
    { from: 'rast-bary',      to: 'tex-filter',     type: 'underpins',   verb: "2x2 Pixel Quad differential to provide dFdx/dFdy for automatic selection of Mipmap Lod" },
    { from: 'zbuffer-hi',     to: 'frameops',       type: 'mitigates',   verb: "Early-Z and Deferred Shading work together to reduce Fragment Shader Overdraw." },
    { from: 'msaa',           to: 'tex-filter',     type: 'contrasts',   verb: "Geometric boundary Aliasing (MSAA) vs. Shrinking Aliasing (Mipmap / Anisotropic)" },
    { from: 'phong',          to: 'frameops',       type: 'part-of',     verb: "Deferred Shading Execute Phong Illumination in Screen Space after G-Buffer" },

    /* Pillar I/II -> Pillar III */
    { from: 'tex-filter',     to: 'adv-stages',     type: 'underpins',   verb: "Combining Hardware Tessellation and Displacement Mapping, generating details on the GPU as needed" },
    { from: 'half-edge',      to: 'lod-qem',        type: 'underpins',   verb: "Progressive Meshes' Edge Collapse/Vertex Split relies on O(1) local topology updates." },
    { from: 'homogeneous',    to: 'lod-qem',        type: 'underpins',   verb: "QEM uses the homogeneous point vector vᵀQv to measure the squared distance between vertices and the set of adjacent planes." },
    { from: 'frameops',       to: 'shadow-vol',     type: 'underpins',   verb: "Shadow Volumes uses Stencil Buffer to count the number of entries to determine if a pixel is in the shadow." },
    { from: 'zbuffer-hi',     to: 'shadow-map',     type: 'specializes', verb: "Shadow Map is essentially a Z-Buffer depth map rendered from the perspective of the light source." },
    { from: 'shadow-vol',     to: 'shadow-map',     type: 'contrasts',   verb: "Shadow Volumes (geometrically accurate but restricted by Bill Rate)vs. Shadow Maps (efficient but with Bias/Aliasing)" },
    { from: 'mvp',            to: 'vr-stereo',      type: 'specializes', verb: "VR Double-Direct Rendering with Pure Flattening View Matrix with Asymmetric Off-Axis Production" },
    { from: 'frameops',       to: 'vr-stereo',      type: 'mitigates',   verb: "Inter-Eye Reprojection and Cache Reuse to mitigate the 90+fps real-time calculator pressure" },

    /* Pillar I/II/III -> Pillar IV */
    { from: 'half-edge',      to: 'smoothing',      type: 'underpins',   verb: "Half-Edge 1-ring traversal O(deg(v)) directly drives the Mesh Laplacian smoothing process." },
    { from: 'smoothing',      to: 'cotangent',      type: 'mitigates',   verb: "Cotangent Weights: Eliminating tangential drift caused by uniform weights on uneven meshes" },
    { from: 'cotangent',      to: 'param',          type: 'underpins',   verb: "The same Cotangent Laplacian operator yields the Harmonic (Conformal) Parameterization." },
    { from: 'param',          to: 'tex-filter',     type: 'maps',        verb: "Mesh Parameterization converts a 3D surface into a 2D domain for Texture Mapping generation (u,v)." },
    { from: 'half-edge',      to: 'remeshing',      type: 'underpins',   verb: "Isotropic Remeshing Repeats Edge Spit / Collapse / Flip Atomic Side Operation" },
    { from: 'manifold-euler', to: 'remeshing',      type: 'underpins',   verb: "Euler Formula decides the target vertex for the rule triangle Valence is 6" },
    { from: 'param',          to: 'remeshing',      type: 'maps',        verb: "Parameterized Remeshing involves applying a rule-based method of remeshing in the 2D domain, followed by inverse mapping back to a 3D surface." },
    { from: 'homogeneous',    to: 'curves',         type: 'underpins',   verb: "Rational Bézier and NURBS can be precisely represented using Homogeneous Weights." },
    { from: 'half-edge',      to: 'subdivision',    type: 'underpins',   verb: "Catmull-Clark and Loop Subdivision rely on Half-Edge for efficient collection/side/point templates" },
    { from: 'curves',         to: 'subdivision',    type: 'contrasts',   verb: "Tensor-ProdudNURBS restricted to the rule rectangle network vs. Subdivision Surfaces for any extension of the grid" }
  ]
};
