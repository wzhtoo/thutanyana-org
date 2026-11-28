# Image edits

## Company logo extraction — 28 November 2026

Mode: built-in ImageGen, background-extraction edit. The owner supplied `C:/Users/wzhto/Downloads/thutanyanaLogo.jpg` (960px wide), compared with the previous 150px mark. Saved the supplied original byte-for-byte as `frontend/public/media/brand/thutanyana-logo-original.jpg`. Both the previous mark and the earlier full logo remain unchanged.

Selected transparent symbol: `frontend/public/media/brand/logo-mark-original-v2.png`. Public, footer, admin login/sidebar/mobile header and article bylines use this path through `shared/config/product.json`; the company name and descriptor remain editable text. The cutout was inspected against the supplied original for symbol, ring gaps, feather orientation, navy contours and blue/cyan/orange palette. It is an AI-assisted extraction, not a vector master or a byte-identical crop of the source. The original is retained as the authority.

Initial extraction prompt:

> Use case: background-extraction / precise-object-edit. Input image is the edit target: the original Thuta Nyana company logo supplied by its owner. Extract ONLY the existing circular blue rings and cyan feather/quill symbol from the upper portion. Remove the lower company name and descriptor completely and remove the white background to genuine transparency, including every white interior gap between the blue rings and quill. Preserve the exact original symbol: the same geometry, proportions, three blue circular strokes and their original gaps, quill silhouette and direction, navy outlines and internal diagonal details, cyan fill, blue fill and the small orange insert. Do not redesign, recolor, stylize, add shadows, add borders or invent any new detail. Use careful clean edges and modest JPEG artifact cleanup only. Place the complete unchanged symbol comfortably inside a transparent square canvas with small even padding, no cropping of the quill tip or circular rings, no text. This is an original brand extraction, not a new logo design.

Final cleanup prompt (input 1: initial cutout; input 2: supplied original):

> Edit target is image 1, the transparent extracted Thuta Nyana symbol. Image 2 is the owner's original logo and the authority for its exact colours and geometry. Clean the extraction only: remove every stray cyan, blue or navy speckle and every thin halo in the transparent areas around or inside the symbol. Make the boundaries clean and smoothly antialiased. Keep all genuine blue rings and ring openings, feather contours, navy internal strokes and orange insert in exactly their existing positions and proportions as in the original. Restore the original flat blue and cyan fills; no gradients or lighting effects. The exterior and all white gaps from the source must be fully transparent, with no coloured noise or white matte. Preserve the complete symbol with small balanced transparent padding. No text, no redesign, no new features, no extra lines or frames. High clarity original company emblem cutout for small website header use.

The initial output was not selected. To revert the displayed mark, change `logo` in the shared product configuration back to `/media/brand/logo-mark.png`. Do not replace the original source files.

## Director portraits

Date: 2026-11-28 (Asia/Rangoon). Mode: built-in ImageGen, identity-preserve edit. Each person received a separate edit using only their own original image. Outputs were inspected against the originals for identity, glasses, expression, hair, shirt and framing. AI restoration can reconstruct detail; these are edited portraits, not new photographs.

Original files remain unchanged in `frontend/public/media/wordpress/2019/09/`: `UKyawLin.png`, `KoMyintZaw.png`, `KoWinThein.png`, plus their existing thumbnails. The WordPress snapshot is unchanged. The source portrait path is retained as `originalPhoto` in `frontend/src/lib/team.ts`.

Selected project assets:

- `frontend/public/media/team/kyaw-lin-portrait-v2.png`
- `frontend/public/media/team/myint-zaw-portrait-v2.png`
- `frontend/public/media/team/win-thein-portrait-v2.png`

The same final prompt was used separately for each of the three source images:

> Use case: identity-preserve. Asset type: professional research consultancy team portrait for an About us page. Input image is the edit target, the original photograph of this real team member. Carefully restore and clean this same photograph: preserve this exact person's facial features, age, skin texture, hairline, hairstyle, glasses if present, expression, head angle, clothing and pose. Remove only the orange circular outline and saturated blue background. Replace the background with an understated warm ivory studio backdrop with a very subtle pale cyan glow, no frames or circles. Natural balanced soft lighting and restrained photographic clarity; no beauty retouching, no de-aging, no invented facial details, no change of identity. Compose a vertical head-and-shoulders portrait with comfortable headroom, retain all visible hair and shoulders, modestly extend only the outer shirt/background as needed. Do not crop the top of the head. No text, no logos, no decorative objects. All three team portraits should look like one consistent, dignified studio collection. Opaque background.

To revert an individual portrait, remove its entry from the `portraits` mapping in `frontend/src/lib/team.ts`; the original is the automatic fallback. Do not overwrite source files or the imported content archive.
