# Glacier conifer source assets

These are directly acquired model files for individual appearance review. The files are complete 3D geometry and materials, with no track placement or gameplay changes.

## Evergreen and weathered conifers

All four Tevy models are pinned to version 1 and released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Each supplied GLB includes geometry and compressed surface maps. Embedded metadata confirms Tevy as generator and CC0 as copyright dedication. The local triangle counts were read from the GLB accessors.

| Asset and source | Intended use | Native dimensions (m) | LOD0 triangles | LOD1 triangles | LOD2 triangles |
|---|---|---:|---:|---:|---:|
| [Norway Spruce](https://tevy.dev/models/norway-spruce) | Principal green spruce, tall roadside silhouette, forest masses | 9.99 × 20.59 × 9.08 | 41,432 | 14,282 | 2,520 |
| [Snowy Norway Spruce](https://tevy.dev/models/snowy-spruce) | Snowline and higher terrain transition, drooping branches with patchy white snow | 5.45 × 10.48 × 5.27 | 36,902 | 7,957 | 1,223 |
| [Scots Pine](https://tevy.dev/models/scots-pine) | Distinct trunk-and-crown silhouette for greener woodland pockets | 10.86 × 20.90 × 10.97 | 46,910 | 11,450 | 1,942 |
| [Dead Spruce Snag](https://tevy.dev/models/dead-spruce) | Sparse natural weathered silhouette in rocky or isolated transition terrain | 4.59 × 12.60 × 4.00 | 6,374 | 2,253 | 522 |

The original downloads are named `{norway-spruce,snowy-spruce,scots-pine,dead-spruce}-lod{0,1,2}.glb`. The corresponding official permanent download URL is `https://tevy.dev/models/{slug}/v1/lod{level}.glb`. Source-site preview images are provided for provenance; visual acceptance should use independently rendered geometry. The models use glTF Meshopt geometry compression, mesh quantization and embedded KTX2 maps. Three.js needs MeshoptDecoder and KTX2Loader. The wind metadata is available in the source models. It is not an implemented track animation.

### Glacier sunlit foliage colorway

The independently rendered original Norway Spruce had an attractive irregular outline but overly dark needle midtones. The variant files `norway-spruce-lod{0,1,2}-sunlit.glb` and `scots-pine-lod{0,1,2}-sunlit.glb` retain the original geometry, UVs, mask alpha, normals and bark maps. Their actual color maps were transcoded to RGBA8, given an emerald and warm highlight color grade, and embedded as PNGs. The original source assets remain unmodified. Editable color atlases are the `*-sunlit-needles.png` files at 2048², 1024² and 512². Source reproduction uses `transcode-foliage.cjs`, followed by `grade-conifers.py`.

The [Norway Spruce front rendering](../../previews/norway-spruce-lod0-sunlit-front.png) and [side rendering](../../previews/norway-spruce-lod0-sunlit-side.png) show the improved green foliage under the same measured Glacier light as the source test. [Scots Pine](../../previews/scots-pine-lod0-sunlit-front.png) shows a secondary shape with its open umbrella canopy and orange-brown branching trunk. Near-camera spruce should use LOD0. The LOD1 front rendering reveals broadened foliage cards in close view, so LOD1 and LOD2 are distance candidates requiring projected-size validation. The snowy spruce source shows regularly spaced white clumps in close-up and is a snowline/background candidate pending further quality testing.

## Detailed photogrammetric foliage alternatives

[Poly Haven Fir Sapling](https://polyhaven.com/a/fir_sapling), modeled by Rico Cilliers with photography by Rob Tuytel, is published under the [Poly Haven CC0 license](https://polyhaven.com/license). The 1K glTF is the source of three distinct irregular young fir forms, with fine individual needle geometry and bark detail. Its local package is `fir-sapling/fir_sapling_1k.gltf`, `fir_sapling.bin` and six JPEG material maps in `textures/`. All files were acquired directly via the [official Poly Haven files API](https://api.polyhaven.com/files/fir_sapling). The source geometry is 433,021 triangles total across three variants, so this is a high-detail inspection reference and requires justified optimization before any widespread use. The three nodes are `fir_sapling_a`, `fir_sapling_b`, and `fir_sapling_c`.

The supplier previews were inspected for appropriateness to the alpine concept. The full 1920 × 1080 local renderer views and visual decisions are maintained separately by the main asset review. No model has been installed in a playable course.
# Forest distance impostors

The `impostors` directory contains sixteen actual transparent WebGL views of each selected spruce, pine and snowy spruce, with eight azimuths at each of 8° and 40° elevation. Each individual render is 384×512. The 1536×2048 atlases pack these views in order with four columns and four rows. They reuse the selected model's detailed foliage and actual lighting. Use these for the farthest woodland clusters only, after a matched visual/LOD check. Near trees retain the real 3D needle and branch meshes.
