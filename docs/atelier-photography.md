# Trosheen product imagery

## Where each image belongs

The shop, saved items, 3D gallery, basket, share previews, all pickers and set suggestions use empty model renders from `client/public/sets`. Rebuild them with [the catalogue renderer](set-studio.md). The production build derives a transparent 450 × 360 copy of each main render for the grid and pickers. These smaller files live in `dist/public/sets/small`. The renderer turns off every use example, including wax and wicks on preset lines. Keep the original cast details, fitted liners and matching pieces.

The homepage Veidoli rail and Baltic Relief feature use six single pieces and three sets. The journal reuses the river set when no journal image is configured. The Care guide and its journal link share a photograph of two empty casts. The opening hero retains the original approved campaign artwork. The featured IDs are in `catalogueImages.ts`. If an editorial image cannot load, the feature shows the corresponding catalogue model. Replacing a model or thumbnail in the workshop does not opt that upload into a stock image.

Open a product to see how to use it. The optional objects are meshes inside the 3D scene, so they turn with the cast. Use the switch under the viewer to hide or restore them. A lamp has its own light control. The preview does not change order details. A browser without WebGL shows the empty render. The two sculptural candle models also have original workshop photographs in their detail views.

## Reproducing the editorial images

The ten images were made with OpenAI ImageGen in December 2026. For single pieces and sets, use the empty catalogue render for the corresponding ID as the first reference. For this series the renders were flattened against a warm linen background at 800 × 640. For the Valentine set, use the straight-on elevated view before the catalogue camera adjustment. Use the Trosheen desktop Veidoli hero from `client/public/heroes` as a lighting reference only.

Append the individual subject directions to the shared prompt for the format. Generate an opaque image. Check the contours, rim height, openings, part count, inscriptions and placement against the model. Inspect every cavity for added contents. Save as WebP with Sharp at quality 87 for large images and 82 for small. Export the square images at widths of 920 and 460 pixels and the sets at widths of 1380 and 660 pixels. Add `-sm` before the small file extension.

## Square photographs

Photograph the exact artisan product from reference 1 for the Trosheen studio catalogue. Reference 1 is the strict geometry/product target. Reference 2 is ONLY the established photography style and warm color grade. Import no objects from that mood reference. A single square real-looking editorial photograph in a Baltic craftsman's home. Keep the specific silhouette, proportions, openings, relief, count and precise placement of parts, the viewing angle and the finish color of reference 1. No generic redesign. Natural micro pores of hand-cast mineral stone, barely visible flecks, tiny imperfect edges, gentle variation across the finish, real weight touching the surface, true soft occlusion. Sunlight from a large side window, believable directional shadow behind, softly out-of-focus plaster background, warm whites with soft film roll-off. Simple calm composition, tactile, unposed. Product fully visible, centered and large with comfortable breathing space on ALL sides, occupies about 70% of the square. No borders, no labels, no printed type, no branding, no graphic overlays, no added text anywhere. No CGI look, no plastic, no artificial bokeh. All objects are completely EMPTY. Preserve the hollow interiors and deep cast shadows inside openings. Keep every tray, hole and slot absolutely clear. Only the cast mineral product from reference 1 is in the image. No accessories, no inserted items, no decor. No flowers, no leaves, no stems, no candles, no wax, no flames, no wicks, no cards, no rings, no fabric or other props anywhere. Set it directly on warm honed limestone in front of a plaster wall, with a soft diagonal change in sunlight on the wall for a quiet lived-in feel.

### `editorial/76_Plivurs.webp`

A single solitary hand-cast ivory vessel in limestone-colored mineral plaster, with the asymmetrical high flowing rim which sweeps down across the left cheek. A single CLOSED eye on the viewer's right, the bridge, nose, lips and chin match reference one. Deeply hollow, absolutely empty, unfilled, continuous stone inside with NO WAX and nothing added. Photographed slightly from above, opening interior clearly visible. The color of the cast stone is a warm off-white with subtle grey shading within the sculpted edges. Beautifully modeled by warm light, everyday studio realism. Only this one object. No bronze subject in this photograph.

### `editorial/82_Skaviens.webp`

A single solitary deep antique bronze-finished cast stone vessel of ten close-together vertical carved fingers emerging from a soft rounded pear-shaped base. A visible deep dark EMPTY opening at the top surrounded by rounded individual fingertips ending at slightly different heights. Subtle fingernail outlines carved in low relief at the front. Same compact silhouette, angle from above and round base as reference 1. Warm burnished golden-bronze glints along the smooth ridges, darker hand rubbed patina in the grooves. Matte and fine-grained in the shadows. Only this one object. No white sculpture in this photograph.

### `editorial/81_Domas.webp`

One pale warm ivory sculptural vessel, a small bust with hands cradling the cheeks, the two wrists are touching upright side by side. The face consists of only a small nose and gentle smile, stopping at an undulating rim just above the nose. No eyes or upper face. A clearly hollow, empty opening on top. Same frontal three-quarter camera from slightly above. Soft warm late afternoon light from the left modeling the cheeks.

### `editorial/73_Pumpurs.webp`

One ochre-red terracotta mineral vase, matte and warmly pigmented. Sixteen soft round vertical ribs, each gently domed at the tip, flow unbroken from the small flat foot, widest near the lower third then taper up to a tight scalloped open top. Every curve and the open neck follows reference 1. No seams. Light from upper left skims over the ribs.

### `editorial/69_Adijums.webp`

One single empty short rounded off-white mineral stone pot with the exact cable-knit relief in reference 1. Show three vertical braided columns flanked by delicate herringbone texture under the large vertically ribbed folded cuff rim. The entire thing is solid cast matte stone with tactile realistic porous surface, including the intricate knit relief. No actual yarn. Some soft raking window light to show the relief and a dark empty inner well.

### `editorial/74_Miers.webp`

One single unified ivory cast-stone product. On the LEFT the heart-section hollow cylinder with the serene sculpted face, closed eyelids, a slender nose, tiny lips and horizontal band above the eyebrows as shown, attached at the left end of the asymmetrical low leaf-shaped tray curving up gently on the RIGHT. The tray on the right and vessel on the left are completely empty. Copy the shape precisely. Preserve negative space. Keep the entire tray and face within the photo.

## Landscape photographs

Photograph the exact artisan product from reference 1 for the Trosheen studio catalogue. Reference 1 is the strict geometry/product target. Reference 2 is ONLY the established photography style and warm color grade. Import no objects from that mood reference. A single WIDE horizontal 3:2 landscape real-looking editorial photograph in a Baltic craftsman's home. Keep the specific silhouette, proportions, openings, relief, count and precise placement of parts, the viewing angle and the finish color of reference 1. No generic redesign. Natural micro pores of hand-cast mineral stone, barely visible flecks, tiny imperfect edges, gentle variation across the finish, real weight touching the surface, true soft occlusion. Sunlight from a large side window, believable directional shadow behind, softly out-of-focus plaster background, warm whites with soft film roll-off. Simple calm composition, tactile, unposed. Product fully visible, centered and large with comfortable breathing space on ALL sides, occupies about 72% of the width, allow generous margin above and below. No borders, no labels, preserve existing engravings on the cast pieces exactly like reference 1 including lettering where present, no other typography or overlays. No CGI look, no plastic, no artificial bokeh. All objects are completely EMPTY. Preserve the hollow interiors and deep cast shadows inside openings. Keep every tray, hole and slot absolutely clear. Only the cast mineral product from reference 1 is in the image. No accessories, no inserted items, no decor. No flowers, no leaves, no stems, no candles, no wax, no flames, no wicks, no cards, no rings, no fabric or other props anywhere. Set it directly on warm honed limestone in front of a plaster wall, with a soft diagonal change in sunlight on the wall for a quiet lived-in feel.

### `editorial/dusk.webp`

Four pieces. Exactly one dark charcoal near-square irregular low tray with sparse thread-fine golden veining, carrying three squat substantial rounded-square holders with deep EMPTY circular round depressions and recessed circled T stamps at their bottoms. The two in front are near-black. Silver hairline veining on the left one and delicate gold veining on the right one. Centered in the back is the cream-white one with fine warm gold veins. Slightly overhead front angle makes every recess visible. Natural grazing warm sunlight from upper left. Deep relief, delicate stone grain, satin, no shiny glaze. Maintain the actual geometry and the asymmetry, especially the rim of the tray and the wide soft corners of all three holders.

### `editorial/river.webp`

An arrangement of exactly three colorful matte cast stone products: at back LEFT a pair of tall and short fluted terracotta-red columns with little empty holes on top, joined on their single terracotta oval base. At back RIGHT, one single deep muted blue low bridge sculpture with three arches and a very narrow EMPTY slot running its length, flat on its base. In front and centered one pale ivory eight-pointed sun dish with a deep empty circular recess and eight small etched diamonds. The T in a circle on tall column and in recess is an impression in the casting. Exactly match the sizes, hollows and specific angles of reference 1. Nothing else.

### `editorial/valentine.webp`

An arrangement of exactly five cast stone elements as reference. Everything is on a low pink heart-shaped stone tray with a raised lip, at its very front small incised letters TU UN ES. At back left the open deep carmine-red short round vessel with twisted diagonal fluting, scalloped rim and empty hollow brass-lined interior. At back right stands a single solid ivory rectangle sculpted like a sealed envelope with a small deep red embossed heart on the face and an empty narrow slot along the top. In front left is the small empty off-white heart-shaped box. Its separate matching lid lies at front right with a deep red molded low relief of a rose on it, just as pictured. The molded rose knob and seal are parts of the design. Keep all circled T impressions subtle. No real flowers. No paper or personal objects anywhere.

## Care and journal

Use `69_Adijums.webp` and `73_Pumpurs.webp` from `client/public/sets` as the first two references and the Veidoli hero as the third. Export both landscape sizes as `editorial/care.webp` and `editorial/care-sm.webp`.

Create a beautiful horizontal 3:2 film photograph of exactly two EMPTY hand-cast Trosheen studio objects on warm honed creamy limestone against a sunlit plaster wall. First reference is the exact ivory pot, second reference is the exact terracotta vase, the final reference is for photographic style and light ONLY. Import no shapes or objects from the third reference. At left and subtly closer to camera, one short rounded ivory mineral stone pot 96mm wide, 101mm tall with the exact cable-knit relief and ribbed cuff rim from reference 1. Three vertical braided columns flanked by delicate herringbone texture under the large vertically ribbed folded cuff rim. The entire thing is solid cast matte stone. On the right and a short distance farther back, one single empty earthy ochre-red terracotta mineral vase from reference 2. 83mm wide and 110mm tall, slightly taller and narrower than the ivory piece. Sixteen soft round vertical ribs, each gently domed at the tip, flow unbroken from the small flat foot, widest near the lower third then taper up to a tight scalloped OPEN top. Both open mouths are clearly visible, realistically deep, hollow and absolutely empty. Let a slim gap of air separate the two objects. Camera slightly above, from the front. Soft evening sunlight from an unseen window on camera left skims over the intricate cast texture, natural tiny mineral flecks, nuanced light and soft warm shadows on the stone surface, just a quiet diagonal beam of sunlight reaching the warm sandy plaster wall. Natural subtle film grain. Simple, tactile art-direction as on the mood photograph. Frame both products in full at center as a pair, altogether occupying about 70% of the width, with generous breathing space and at least 15 percent margins above and below for wide website cropping. NO flowers, dry flowers, no leaves, no shadows of plants, no candles or wax, no wicks, no textiles, no hands, no accessories, no props, no other products, no added text, no graphics, no artificial bokeh. No CGI look.

## Print textures for 3D holders

The only images in `client/public/atelier` are these three 480 × 320 landscape textures. The viewer maps them to the surface of an inserted print. Use the following shared ImageGen prompt followed by the subject directions, without reference images.

An original 3:2 landscape-format 35 mm film photograph, real scenery captured on location with a fine-grained understated analog print look, natural colors. Edge to edge photo ONLY, no borders, no mat, no typography or watermark, no frame.

### `atelier/card-sea.webp`

Two adults in soft rust and cream knit sweaters seen in the distance from behind on a narrow sandy path through tall windswept Baltic dune grasses, close together with hands held, facing the calm blue sea on the coast of Latvia. One blurred pine and golden evening light to the side. The two people are small and central, their faces hidden.

### `atelier/card-forest.webp`

A clearing of tall straight pine trees in a Latvian Baltic forest at dawn, long shaft of golden sunlight reaching through soft cool mist onto emerald-green moss and ferns. Strong dark trunks, dimensional autumnal color, large clear shapes visible at small print size.

### `atelier/card-river.webp`

A beautiful view from above a winding broad bend of the Daugava River in eastern Latvia. Layered blue-green forest receding into a pale hazy morning sky, warm golden orange light glinting off water. Strong diagonal S-bend as the clear focus, atmospheric and serene.
