/* ==========================================================================
   Global Core Concepts & Mathematical Symbols Registry (All 19 Chapters)
   Strictly holds major Chapter Concept Cards ('concept') & Symbols ('symbol').
   Foundational atomic terms live cleanly in dictionary-data.js (CG_DICTIONARY).
   ========================================================================== */

window.CG_GLOSSARY = [
  /* ---------- Global Math Symbols ('symbol') ---------- */
  {
    id: 'sym-point',
    category: 'symbol',
    symbol: 'p, P ∈ ℝ³',
    name: "Point",
    chapter: 'Ch 03',
    href: 'pillar-1-foundations.html#def-3-1',
    intuition: "Absolute position in space (homogeneous coordinates, w = 1); the difference of two points yields a Vector, and affine combination (with weights summing to 1) has geometric significance."
  },
  {
    id: 'sym-vector',
    category: 'symbol',
    symbol: 'v, u ∈ ℝ³',
    name: "Vector",
    chapter: 'Ch 03',
    href: 'pillar-1-foundations.html#def-3-1',
    intuition: "Spatial translation or pure orientation (homogeneous coordinates w = 0), automatically ignoring the translation component in the 4×4 matrix."
  },
  {
    id: 'sym-unit',
    category: 'symbol',
    symbol: 'û, n̂, l̂',
    name: "Unit Vector",
    chapter: 'Ch 03 / 08',
    href: 'pillar-1-foundations.html#def-3-6',
    intuition: "A pointed cap represents a pure directional vector of length 1; n̂ specifically refers to the outward normal of a surface, while l̂ specifically refers to the direction towards the light source."
  },
  {
    id: 'sym-matrix',
    category: 'symbol',
    symbol: 'M, R, S, T',
    name: "Transformation Matrix",
    chapter: 'Ch 03',
    href: 'pillar-1-foundations.html#def-3-2',
    intuition: "The left multiplication convention for column vectors is p' = Mp, and the composite transformation acts from right to left in sequence (M = Mₙ···M₂M₁)."
  },
  {
    id: 'sym-bary',
    category: 'symbol',
    symbol: '(λ₀, λ₁, λ₂)',
    name: "Barycentric Coordinates",
    chapter: 'Ch 03 / 07',
    href: 'pillar-1-foundations.html#def-3-1',
    intuition: "A weight triplet that satisfies λ₀ + λ₁ + λ₂ = 1, used for internal testing of triangles and attribute interpolation."
  },
  {
    id: 'sym-homogeneous',
    category: 'symbol',
    symbol: '(x, y, z, w)ᵀ',
    name: "Homogeneous Coordinates",
    chapter: 'Ch 03 / 06',
    href: 'pillar-1-foundations.html#def-3-3',
    intuition: "Introduce the fourth component w, to unify linear transformation, translation, perspective projection with rational NURBS into a 4D matrix system."
  },
  {
    id: 'sym-mesh',
    category: 'symbol',
    symbol: 'M = (P, K)',
    name: "Polygon Mesh",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-3',
    intuition: "A pair of tuples consisting of a Geometry P (set of vertex coordinates) and a Connectivity K = V ∪ E ∪ F (simplex complex topology)."
  },
  {
    id: 'sym-euler',
    category: 'symbol',
    symbol: 'χ = V − E + F',
    name: "Euler Characteristic",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-6',
    intuition: "Closed 2-Manifold meets V - E + F = 2 (1 - g), large closed triangles export F  ⁇  2V, E  ⁇  3V, average Valence  ⁇  6."
  },
  {
    id: 'sym-uv',
    category: 'symbol',
    symbol: '(u, v) ∈ ℝ²',
    name: "Parameter / UV Coords",
    chapter: 'Ch 04 / 09 / 16',
    href: 'pillar-4-geometry.html#def-16-1',
    intuition: "Two-dimensional parameter domain coordinates, explicit surface evaluation, texture sampling, and mesh unfolding."
  },
  {
    id: 'sym-mvp',
    category: 'symbol',
    symbol: 'MVP = P V M',
    name: "Model-View-Projection Matrix",
    chapter: 'Ch 06',
    href: 'pillar-2-pipeline.html#def-6-1',
    intuition: "Find the 4×4 composite matrix that moves vertices from Object → World (M) → Eye (V) → Clip Space (P)."
  },
  {
    id: 'sym-qem',
    category: 'symbol',
    symbol: 'Δ(v) = vᵀ Q v',
    name: "Quadric Error Metric",
    chapter: 'Ch 12',
    href: 'pillar-3-realtime-advanced.html#def-12-2',
    intuition: "4×4 symmetric matrix Q = ∑[qᵀ] encoding into the distance squared sum on the adjacency plane, edges are approximated by additive combination Q̄ = Q₁ + Q₂."
  },
  {
    id: 'sym-shadow',
    category: 'symbol',
    symbol: 's(p) ∈ [0, 1]',
    name: "Shadow Visibility Factor",
    chapter: 'Ch 13',
    href: 'pillar-3-realtime-advanced.html#def-13-1',
    intuition: "In Phong lighting, only the diffuse + specular direct light terms are multiplied together, never multiplied with the ambient term."
  },
  {
    id: 'sym-laplacian',
    category: 'symbol',
    symbol: 'L(pᵢ), wᵢⱼ',
    name: "Discrete Laplacian & Cotangent Weights",
    chapter: 'Ch 15 / 16',
    href: 'pillar-4-geometry.html#def-15-1',
    intuition: "Measure the displacement of vertices relative to the weighted average of their 1-ring neighbors; the cotangent weights cot α + cot β support the curvature flow and harmonic parametrization."
  },

  /* ---------- Major Chapter Concepts ('concept') ---------- */
  {
    id: 'rendering-goals',
    category: 'concept',
    symbol: 'Def 1.1',
    name: "Three Rendering Goals",
    chapter: 'Ch 01',
    href: 'pillar-1-foundations.html#def-1-1',
    intuition: "Photorealism, Non-Photorealistic Rendering (NPR), and Visualization."
  },
  {
    id: 'rasterization',
    category: 'concept',
    symbol: 'Def 2.1',
    name: "Rasterization (Object-Centric)",
    chapter: 'Ch 02',
    href: 'pillar-1-foundations.html#def-2-1',
    intuition: "The real-time rendering paradigm that uses outer-traveling primitives and inner-traveling covered pixels, leveraging Z-Buffers to handle arbitrary drawing order visibility, which is compatible with GPU parallelism."
  },
  {
    id: 'ray-tracing',
    category: 'concept',
    symbol: 'Def 2.1',
    name: "Ray Tracing & Path Tracing",
    chapter: 'Ch 02',
    href: 'pillar-1-foundations.html#def-2-1',
    intuition: "The outer traversal of pixels emits rays for intersection calculation; Path Tracing introduces Monte Carlo probability sampling for global light propagation, and half the noise requires 4× sampling."
  },
  {
    id: 'simd',
    category: 'concept',
    symbol: 'Def 2.4',
    name: "GPU SIMD & Unified Architecture",
    chapter: 'Ch 02',
    href: 'pillar-1-foundations.html#def-2-4',
    intuition: "Single-Instruction Multiple-Data parallel architecture + latency hiding, using the same set of general-purpose cores to dynamically distribute all shader stages."
  },
  {
    id: 'wagon-wheel',
    category: 'concept',
    symbol: 'Ch 02 §2.3',
    name: "Wagon-Wheel Effect (Temporal Aliasing)",
    chapter: 'Ch 02',
    href: 'pillar-1-foundations.html#sec-2-3',
    intuition: "When the frame rate is less than twice the rotation frequency, discrete time sampling can make a rapidly rotating wheel appear stationary or reverse."
  },
  {
    id: 'affine-transform',
    category: 'concept',
    symbol: 'Def 3.5',
    name: "Affine Transformation",
    chapter: 'Ch 03',
    href: 'pillar-1-foundations.html#def-3-5',
    intuition: "Linear transformations (rotation, scaling, translation) plus translation: preserves linearity, parallelism, and collinearity, but does not guarantee preservation of distance and angle."
  },
  {
    id: 'dot-product',
    category: 'concept',
    symbol: 'Def 3.6',
    name: "Dot Product (Euclidean Geometry)",
    chapter: 'Ch 03',
    href: 'pillar-1-foundations.html#def-3-6',
    intuition: "Giving vectors their length, cosine of the angle, orthogonality, and projection, directly driving the diffuse reflection lighting n̂ · l̂."
  },
  {
    id: 'cross-product',
    category: 'concept',
    symbol: 'Def 3.7',
    name: "Cross Product",
    chapter: 'Ch 03',
    href: 'pillar-1-foundations.html#def-3-7',
    intuition: "The right-hand rule produces a new vector perpendicular to the two given vectors. The magnitude of this vector is equal to the area of the parallelogram, which is used to find the normal vector and area of the triangle."
  },
  {
    id: 'gram-schmidt',
    category: 'concept',
    symbol: 'Def 3.8',
    name: "Gram–Schmidt Orthonormalization",
    chapter: 'Ch 03',
    href: 'pillar-1-foundations.html#def-3-8',
    intuition: "Translate any linearly independent vector group into a unit orthogonal local coordinate system (supporting camera coordinate system and Normal Mapping local basis)."
  },
  {
    id: 'implicit-surface',
    category: 'concept',
    symbol: 'Def 4.1',
    name: "Implicit Surface & CSG",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-1',
    intuition: "Define the surface using the scalar field f(x,y,z) = 0: determining inside and outside extrema, natural supports, CSG Boolean operations with Metaballs, sampling the surface is challenging."
  },
  {
    id: 'marching-cubes',
    category: 'concept',
    symbol: 'Def 4.1',
    name: "Marching Cubes",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-1-mc',
    intuition: "Bridge between implicit and explicit: check voxel 8-vertex symbol lookup table and interpolate on variant edges, extract explicit triangular mesh."
  },
  {
    id: 'explicit-surface',
    category: 'concept',
    symbol: 'Def 4.2',
    name: "Explicit Surface",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-2',
    intuition: "Surface point or parameter mapping (point cloud, mesh, NURBS, splines): Traversal rendering is very fast, but it is difficult to determine the inside and outside."
  },
  {
    id: 'manifold',
    category: 'concept',
    symbol: 'Def 4.4',
    name: "2-Manifold Mesh",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-4',
    intuition: "The topological specification where the interior faces correspond to 2 surfaces, the boundary faces correspond to 1 surface, and the vertex neighbors form a single sector is the premise of Half-Edge."
  },
  {
    id: 'orientability',
    category: 'concept',
    symbol: 'Def 4.5',
    name: "Orientability",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-5',
    intuition: "Adjacent faces traverse the shared edges in opposite directions, ensuring that the normal of the entire mesh is consistent with the inside-out orientation (CCW indicates the positive direction)."
  },
  {
    id: 'ifs',
    category: 'concept',
    symbol: 'Def 4.8',
    name: "Indexed Face Set (IFS)",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-8-ifs',
    intuition: "VB + IB structure: compact and GPU rendering is extremely high, but partial inspection requires O(F) global scanning."
  },
  {
    id: 'half-edge',
    category: 'concept',
    symbol: 'Def 4.8',
    name: "Half-Edge Data Structure (DCEL)",
    chapter: 'Ch 04',
    href: 'pillar-1-foundations.html#def-4-8-he',
    intuition: "Split each edge into two opposite half-edges (twin/next/prev/origin/face), supporting 9 types of local adjacency queries and atomic editing O(1) per step."
  },
  {
    id: 'edge-ops',
    category: 'concept',
    symbol: 'Def 4.8',
    name: "Atomic Edge Operations",
    chapter: 'Ch 04 / 12 / 17',
    href: 'pillar-1-foundations.html#def-4-8-ops',
    intuition: "Edge Flip (Quality Adjustment), Edge Split (Refinement), and Edge Collapse (Simplification) based on semi-local reconnection."
  },
  {
    id: 'perspective-divide',
    category: 'concept',
    symbol: 'Def 6.2',
    name: "Perspective Projection & Hyperbolic Pseudodepth",
    chapter: 'Ch 06',
    href: 'pillar-2-pipeline.html#def-6-2',
    intuition: "Divide by w_c to produce a perspective reduction and a nonlinear 1/z pseudo-depth z′; the precision is squeezed near the near plane, and a too small near plane n will lead to distant Z-Fighting."
  },
  {
    id: 'glsl-qualifiers',
    category: 'concept',
    symbol: 'Def 6.3',
    name: "GLSL Qualifiers & Swizzling",
    chapter: 'Ch 06',
    href: 'pillar-2-pipeline.html#def-6-3',
    intuition: "Attribute vertical input (VS), unit global constant (VS+FS), varying raster plug-in into FS; xyzw/rgba/strq reordering is supported."
  },
  {
    id: 'top-left-rule',
    category: 'concept',
    symbol: 'Def 7.1',
    name: "Edge Equations & Top-Left Rule",
    chapter: 'Ch 07',
    href: 'pillar-2-pipeline.html#def-7-1',
    intuition: "The pixels at the center of the shared edge belong only to the triangles at the left edge or the top horizontal edge, ensuring no gaps or double rendering between adjacent triangles."
  },
  {
    id: 'perspective-correct-interp',
    category: 'concept',
    symbol: 'Def 7.3',
    name: "Perspective-Correct Interpolation",
    chapter: 'Ch 07',
    href: 'pillar-2-pipeline.html#def-7-3',
    intuition: "Perform linear interpolation between a/w and 1/w in screen space, then divide the result to prevent distortion and motion blur in skewed textures."
  },
  {
    id: 'early-z',
    category: 'concept',
    symbol: 'Def 7.4',
    name: "Early-Z & Hierarchical-Z (Hi-Z)",
    chapter: 'Ch 07',
    href: 'pillar-2-pipeline.html#def-7-4',
    intuition: "Discard occluded fragment units per pixel or per block before running expensive Fragment Shaders (gl_FragDepth or discard in the fragment shader will force this to be disabled)."
  },
  {
    id: 'msaa',
    category: 'concept',
    symbol: 'Def 7.5',
    name: "Multisample Anti-Aliasing (MSAA)",
    chapter: 'Ch 07',
    href: 'pillar-2-pipeline.html#def-7-5',
    intuition: "Per pixel, N sub-sampling points cover depth but only run once for FS: efficient smoothing of geometric edges, but no distortion in textures or shadows inside triangles."
  },
  {
    id: 'phong-model',
    category: 'concept',
    symbol: 'Def 8.3',
    name: "Phong Illumination & Shading",
    chapter: 'Ch 08',
    href: 'pillar-2-pipeline.html#def-8-3',
    intuition: "The Commission + Ambient + Diffuse (n ⁇ l ⁇ ) + Specular (r ⁇ v ⁇ )  ⁇ al; Phong Shading Pragment Plug-in and Normalization Law preserves the light."
  },
  {
    id: 'mipmap-aniso',
    category: 'concept',
    symbol: 'Def 9.2',
    name: "Mipmapping & Anisotropic Filtering",
    chapter: 'Ch 09',
    href: 'pillar-2-pipeline.html#def-9-2',
    intuition: "Trilinear Mipmap reduces texture flickering with +33% memory savings; anisotropic filtering is required for stretching traces at grazing angles and multi-sample blurring along the long axis."
  },
  {
    id: 'displacement-mapping',
    category: 'concept',
    symbol: 'Def 9.4',
    name: "Bump / Normal / Displacement Mapping",
    chapter: 'Ch 09 / 11',
    href: 'pillar-2-pipeline.html#def-9-4',
    intuition: "Bump/Normal method only perturbs the normal direction without changing the contour; Displacement actually moves the vertex positions (often used in conjunction with Ch 11 Tessellation), and the contour also has real curvature."
  },
  {
    id: 'alpha-over',
    category: 'concept',
    symbol: 'Def 10.1',
    name: "Alpha Compositing (Over Operator)",
    chapter: 'Ch 10',
    href: 'pillar-2-pipeline.html#def-10-1',
    intuition: "Semitransparent objects are sorted in reverse order after becoming opaque (read Z instead of writing Z), and are combined using noncommutative Over operators."
  },
  {
    id: 'deferred-shading',
    category: 'concept',
    symbol: 'Def 10.3',
    name: "Deferred Shading",
    chapter: 'Ch 10',
    href: 'pillar-2-pipeline.html#def-10-3',
    intuition: "First, use G-Buffer to store the attributes of visible surfaces, and then calculate the lighting for each light source. This reduces the complexity from O(Geom×Lights) to O(Geom+Lights). It does not natively support transparency or MSAA."
  },
  {
    id: 'geometry-shader',
    category: 'concept',
    symbol: 'Def 11.2',
    name: "Geometry Shader (GS)",
    chapter: 'Ch 11',
    href: 'pillar-3-realtime-advanced.html#def-11-2',
    intuition: "1 Primitive (optional: 6 vertices adjacent) input, 0..k primitives output, supports single-pass 6-sided Cube Map; limited by on-chip reordering and ~1024 scalar output."
  },
  {
    id: 'stream-out',
    category: 'concept',
    symbol: 'Def 11.2',
    name: "Stream Out (Transform Feedback)",
    chapter: 'Ch 11',
    href: 'pillar-3-realtime-advanced.html#def-11-2',
    intuition: "Directly writing vertex output to the GPU memory buffer and using DrawAuto() for automatic rendering (core of GPU particle system)."
  },
  {
    id: 'hardware-tessellation',
    category: 'concept',
    symbol: 'Def 11.3',
    name: "Hardware Tessellation & Watertight Seams",
    chapter: 'Ch 11',
    href: 'pillar-3-realtime-advanced.html#def-11-3',
    intuition: "Hull (Decoupling Edge/Interior Factor) → Fixed Tessellator → Domain Shader; Sharing the same Edge Factor prevents T-shaped cracks."
  },
  {
    id: 'mesh-shader',
    category: 'concept',
    symbol: 'Def 11.4',
    name: "Mesh Shaders & GPU-Driven Rendering",
    chapter: 'Ch 11',
    href: 'pillar-3-realtime-advanced.html#def-11-4',
    intuition: "The Task + Mesh Shader working group has replaced IA+VS+Tess+GS, with LOD processing for viewcube/backface/Hi-Z clipping and LOD at the Meshlet level on the GPU side."
  },
  {
    id: 'progressive-mesh',
    category: 'concept',
    symbol: 'Def 12.1',
    name: "Progressive Meshes (PM)",
    chapter: 'Ch 12',
    href: 'pillar-3-realtime-advanced.html#def-12-1',
    intuition: "Base mesh M⁰ + reversible Vertex Split sequence allows lossless compression of full-resolution meshes (each Edge Collapse removes 1 point, 1 edge, and 2 faces), supporting continuous resolution and streaming."
  },
  {
    id: 'geomorph',
    category: 'concept',
    symbol: 'Def 12.1',
    name: "Geomorph",
    chapter: 'Ch 12',
    href: 'pillar-3-realtime-advanced.html#def-12-1',
    intuition: "The LOD Popping is completely eliminated with the visible relativity interpolation (1-α) vf + alphavc of a thin vertex with a thick vertex."
  },
  {
    id: 'qem',
    category: 'concept',
    symbol: 'Def 12.2',
    name: "Quadric Error Metric (QEM)",
    chapter: 'Ch 12',
    href: 'pillar-3-realtime-advanced.html#def-12-2',
    intuition: "The optimal collapse point is preserved to maintain sharp corners and creases; Memoryless QEM recalculates based on the current grid, which saves memory and is more accurate."
  },
  {
    id: 'vdpm',
    category: 'concept',
    symbol: 'Def 12.3',
    name: "View-Dependent Progressive Meshes (VDPM)",
    chapter: 'Ch 12',
    href: 'pillar-3-realtime-advanced.html#def-12-3',
    intuition: "Vertex-level forests perform inter-frame incremental local refinement based on three criteria: view cone, surface orientation, and screen-space error (e.g., 0.5 px)."
  },
  {
    id: 'progressive-buffers',
    category: 'concept',
    symbol: 'Def 12.4',
    name: "Progressive Buffers (PB)",
    chapter: 'Ch 12',
    href: 'pillar-3-realtime-advanced.html#def-12-4',
    intuition: "GPU Static Fine/Coarse Dual VB in VS, based on single vertex distance. Geomorph: shared boundary without cracks, center exceeds deformation endpoint. +R safe switch with zero abrupt change."
  },
  {
    id: 'planar-shadow',
    category: 'concept',
    symbol: 'Def 13.2',
    name: "Planar Projection Shadows (Blinn)",
    chapter: 'Ch 13',
    href: 'pillar-3-realtime-advanced.html#def-13-2',
    intuition: "Use a 4×4 matrix to flatten the occluded object onto a plane receiving surface; need depth offset for Z-Fighting, Stencil to prevent overshooting the floor, only supports planes and no self-shadowing."
  },
  {
    id: 'shadow-volume',
    category: 'concept',
    symbol: 'Def 13.3',
    name: "Shadow Volumes (Crow)",
    chapter: 'Ch 13',
    href: 'pillar-3-realtime-advanced.html#def-13-3',
    intuition: "Extrude 3D shadow columns along the contour edges, using a 5-step Stencil process with Front INCR followed by Back DECR; achieve pixel-level sharpness without distortion, limited by high Fill Rate."
  },
  {
    id: 'shadow-map',
    category: 'concept',
    symbol: 'Def 13.4',
    name: "Shadow Mapping (Williams)",
    chapter: 'Ch 13',
    href: 'pillar-3-realtime-advanced.html#def-13-4',
    intuition: "Render the depth map D_L from the light source perspective and compare it with the light space pixel depth D_E; use Depth Bias ε to prevent acne and PCF to achieve anti-aliasing."
  },
  {
    id: 'pcf',
    category: 'concept',
    symbol: 'Def 13.4',
    name: "Percentage Closer Filtering (PCF)",
    chapter: 'Ch 13',
    href: 'pillar-3-realtime-advanced.html#def-13-4',
    intuition: "No mean depth first! Do binary comparison of the kxk neighbourhood to 0/1 average, get smooth and shadow edges."
  },
  {
    id: 'off-axis-stereo',
    category: 'concept',
    symbol: 'Def 14.2',
    name: "Off-Axis Stereo Projection",
    chapter: 'Ch 14',
    href: 'pillar-3-realtime-advanced.html#def-14-2',
    intuition: "Separating the left and right eyes with only pure translation and asymmetric projection, the visual cone covers the same physical screen, completely eliminating vertical parallax and motion sickness caused by Toe-In rotation."
  },
  {
    id: 'inter-eye-reprojection',
    category: 'concept',
    symbol: 'Def 14.3',
    name: "Inter-Eye Reprojection",
    chapter: 'Ch 14',
    href: 'pillar-3-realtime-advanced.html#def-14-3',
    intuition: "Transfer left-eye pixels to the right eye to save computational resources; Rule: Only cache Diffuse/Albedo that is irrelevant to the viewing angle. Specular highlights must be recalculated for the right eye!"
  },
  {
    id: 'laplacian-smoothing',
    category: 'concept',
    symbol: 'Def 15.1',
    name: "Laplacian Smoothing",
    chapter: 'Ch 15',
    href: 'pillar-4-geometry.html#def-15-1',
    intuition: "A low-pass spectrum filter that moves vertices towards the mean of their first-order neighbors; iterative attenuation of all non-zero frequencies results in severe shrinkage of the closed grid."
  },
  {
    id: 'taubin-smoothing',
    category: 'concept',
    symbol: 'Def 15.1',
    name: "Taubin Smoothing",
    chapter: 'Ch 15',
    href: 'pillar-4-geometry.html#def-15-1',
    intuition: "Alternating contraction (λ>0) and slightly stronger expansion (μ<−λ), ensuring that the low-frequency transmission function h(κ) ≈ 1 while preserving volume and suppressing high-frequency noise."
  },
  {
    id: 'cotangent-weights',
    category: 'concept',
    symbol: 'Def 15.2',
    name: "Cotangent Weights (Curvature Flow)",
    chapter: 'Ch 15 / 16',
    href: 'pillar-4-geometry.html#def-15-2',
    intuition: "w_ij = cot α_ij + cot β_ij eliminates irregular sampling to drift, similar to the average curvature method; blunt angles can produce a negative weight (Delaunay guarantees are not negative)."
  },
  {
    id: 'implicit-smoothing',
    category: 'concept',
    symbol: 'Def 15.3',
    name: "Implicit Diffusion Smoothing",
    chapter: 'Ch 15',
    href: 'pillar-4-geometry.html#def-15-3',
    intuition: "Backward Euler's method for solving sparse linear systems (I - λdtL)Xⁿ⁺¹ = Xⁿ, with unconditional stability, large time step, and no need for expansion steps."
  },
  {
    id: 'mesh-parameterization',
    category: 'concept',
    symbol: 'Def 16.1–16.2',
    name: "Linear Mesh Parameterization",
    chapter: 'Ch 16',
    href: 'pillar-4-geometry.html#def-16-2',
    intuition: "Disk linear unfolding comparison: Uniform (must be a bijection but high distortion), Harmonic (coplanar, Delaunay bijection), and Mean-Value (biconvex must be a bijection) + virtual boundary."
  },
  {
    id: 'isotropic-remeshing',
    category: 'concept',
    symbol: 'Def 17.2',
    name: "Isotropic Remeshing",
    chapter: 'Ch 17',
    href: 'pillar-4-geometry.html#def-17-2',
    intuition: "Iterative Split (>4/3 L), Collapse (<4/5 L), Flip (approaching degree 6/4) and tangential centering, reshape with high circularity regular grid."
  },
  {
    id: 'bezier-curve',
    category: 'concept',
    symbol: 'Def 18.1',
    name: "Bézier Curve & Bernstein Basis",
    chapter: 'Ch 18',
    href: 'pillar-4-geometry.html#def-18-1',
    intuition: "Non-negative normalized Bernstein basis mixed control points: endpoint interpolation, end-to-end tangency, convex hull property, affine invariance (non-projection invariance), and variation reduction."
  },
  {
    id: 'de-casteljau',
    category: 'concept',
    symbol: 'Def 18.1',
    name: "de Casteljau Algorithm",
    chapter: 'Ch 18',
    href: 'pillar-4-geometry.html#def-18-1',
    intuition: "Stabilize the evaluation of Bézier curves through iterative linear interpolation, and automatically separate the left and right sub-control polygons for adaptive rendering and intersection calculation."
  },
  {
    id: 'continuity-ck-gk',
    category: 'concept',
    symbol: 'Def 18.2',
    name: "Parametric (Cᵏ) vs. Geometric (Gᵏ) Continuity",
    chapter: 'Ch 18',
    href: 'pillar-4-geometry.html#def-18-2',
    intuition: "C¹ requires equal magnitude and direction of velocity; G¹ only requires collinearity of tangent directions (arc-length parametrization). Cⁿ necessarily implies Gⁿ, but the converse is not true."
  },
  {
    id: 'b-spline',
    category: 'concept',
    symbol: 'Def 18.3',
    name: "Uniform Cubic B-Spline",
    chapter: 'Ch 18',
    href: 'pillar-4-geometry.html#def-18-3',
    intuition: "Each blend has 4 consecutive control points, featuring local control and automatic C², but the default approximation is non-interpolation (requiring 3 repeated nodes to force a transition)."
  },
  {
    id: 'nurbs',
    category: 'concept',
    symbol: 'Def 18.4',
    name: "NURBS",
    chapter: 'Ch 18',
    href: 'pillar-4-geometry.html#def-18-4',
    intuition: "CAD Industry Standards: Achieve perspective projection invariance and precise conic curves through homogeneous weights wᵢ, unifying Bézier, B-Spline, and circular arcs."
  },
  {
    id: 'tensor-product-surface',
    category: 'concept',
    symbol: 'Def 18.4',
    name: "Tensor Product Surface",
    chapter: 'Ch 18',
    href: 'pillar-4-geometry.html#def-18-4',
    intuition: "Generate a surface along the M×N control network in terms of u, v (normal S_u × S_v); constrained by rigid rectangular topology (inner points must meet at 4 points)."
  },
  {
    id: 'catmull-clark',
    category: 'concept',
    symbol: 'Def 19.2',
    name: "Catmull–Clark Subdivision",
    chapter: 'Ch 19',
    href: 'pillar-4-geometry.html#def-19-2',
    intuition: "The first round of any polygon is completely quadrilateral, with a limit of two or three B-Spline, odd spot, n ⁇ 4 C1 and the rest C2; trigonometric!"
  },
  {
    id: 'loop-subdivision',
    category: 'concept',
    symbol: 'Def 19.2',
    name: "Loop Subdivision",
    chapter: 'Ch 19',
    href: 'pillar-4-geometry.html#def-19-2',
    intuition: "Triangular grid preferred Primal 4:1: Approaching subdivision, n=6 time beta=1/16, odd spot n=6 point C1 and the rest of C2."
  },
  {
    id: 'semi-sharp-crease',
    category: 'concept',
    symbol: 'Def 19.3',
    name: "Semi-Sharp Creases",
    chapter: 'Ch 19',
    href: 'pillar-4-geometry.html#def-19-3',
    intuition: "First apply the s-th degree of infinite sharpness 1D rule for controlled sharpness chamfer. Then switch back to the smooth rule."
  }
];
