# About portraits

Date: 2026-11-28 (Asia/Rangoon). Mode: built-in ImageGen, identity-preserve edit. Each person received a separate edit using only their own original image. Outputs were inspected against the originals for identity, glasses, expression, hair, shirt and framing. AI restoration can reconstruct detail; these are edited portraits, not new photographs.

Original files remain unchanged in `frontend/public/media/wordpress/2019/09/`: `UKyawLin.png`, `KoMyintZaw.png`, `KoWinThein.png`, plus their existing thumbnails. The WordPress snapshot is unchanged. The source portrait path is retained as `originalPhoto` in `frontend/src/lib/team.ts`.

Selected project assets:

- `frontend/public/media/team/kyaw-lin-portrait-v2.png`
- `frontend/public/media/team/myint-zaw-portrait-v2.png`
- `frontend/public/media/team/win-thein-portrait-v2.png`

The same final prompt was used separately for each of the three source images:

> Use case: identity-preserve. Asset type: professional research consultancy team portrait for an About us page. Input image is the edit target, the original photograph of this real team member. Carefully restore and clean this same photograph: preserve this exact person's facial features, age, skin texture, hairline, hairstyle, glasses if present, expression, head angle, clothing and pose. Remove only the orange circular outline and saturated blue background. Replace the background with an understated warm ivory studio backdrop with a very subtle pale cyan glow, no frames or circles. Natural balanced soft lighting and restrained photographic clarity; no beauty retouching, no de-aging, no invented facial details, no change of identity. Compose a vertical head-and-shoulders portrait with comfortable headroom, retain all visible hair and shoulders, modestly extend only the outer shirt/background as needed. Do not crop the top of the head. No text, no logos, no decorative objects. All three team portraits should look like one consistent, dignified studio collection. Opaque background.

To revert an individual portrait, remove its entry from the `portraits` mapping in `frontend/src/lib/team.ts`; the original is the automatic fallback. Do not overwrite source files or the imported content archive.
