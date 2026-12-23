# Stampede Rev 4 landscape materials

`live-oak-branch.png` and `ranch-prairie-detail.png` are original image assets generated using the built-in image-generation tool for this private game candidate. The oak is a 1254 × 1254 RGBA foliage cutout, and the soil is a 1254 × 1254 RGB diffuse microtexture. The existing project oak, bark, grass, botanical, and limestone assets remain usable at other levels of detail. The production WebGL materials combine them with an authored cavity/height response, canopy-volume normals, leaf-light transmission, and grounded contact shade.

## Generation prompts

**Oak** (reference input: existing project `assets/golden-coast/oak-foliage-01.png`)

Original game foliage texture asset, photorealistic southern live oak clustered branch seen straight-on in orthographic silhouette, densely textured individual very small waxy leathery oblong olive-green leaves with varied deep forest green to fresh olive tips, realistic thin twig skeleton largely hidden inside clusters, rich interior occlusion and a few naturally warm golden edge reflections as if low late afternoon sun from upper left, branch sprawls into an irregular full approximately square leafy cluster like the supplied foliage image but denser and more fine leaf detail. True transparent background and clean alpha around every individual small leaf and every gap; no sky, scenery, vignettes or solid backdrop. Flat game-ready foliage mesh sprite albedo with subtle baked self-shadow, no cast shadow behind. Occupy 90 percent of square; don't crop edges. One natural branch only. Render high detail at square 1024 or more.

**Prairie**

Seamless tileable photographic ground surface material for original Texas hill country summer ranch pasture at high game quality: top-down orthographic macro detail, irregular overlapping tiny dry warm straw and low muted olive-green prairie grass blades, olive short weeds, small chalk-limestone gravel and warm dark brown dirt visible between clumps. True neutral diffuse albedo, soft overcast even illumination, no cast shadow, no directional sunlight, no horizon, no large leaves, no repetitive artificial pattern. Rich natural microdetail for a 2 metre world tile, square seamless edges. Texture source image for landscape PBR-like game rendering.
