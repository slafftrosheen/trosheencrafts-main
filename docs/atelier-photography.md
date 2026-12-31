# Trosheen atelier imagery

The shop, home page, collection rail, set picker and constructor use the same illustrations in `client/public/atelier`. They were generated with OpenAI ImageGen in December 2026. A scene shows one way to use the piece. Refer to the 3D model for its shape, colour options and dimensions. The four workshop photos in `client/public/sets/veidoli` remain separate.

## Production

1. Use the existing 3D catalogue view specified under each piece or set as the first image reference. Flatten transparent background pixels onto warm linen for the reference. The second reference for all of them is the Veidoli home hero in `client/public/heroes`, for light and colour only.
2. Append the subject directions below to the corresponding shared prompt, separating them with a space. Generate an opaque image. Check it against the reference for silhouette, openings, decoration and number of cast objects. In particular, keep the relief and inscriptions on the Daugavpils and Raksti sets.
3. Export with Sharp in WebP at quality 87 for large images and 82 for small. Square pieces are 920 and 460 pixels wide. Use 1380 and 660 pixels for the landscape sets. Files use the catalogue ID and the smaller version adds `-sm`.
4. The three original landscape images are separate 480 × 320 textures on the 3D photo inserts. They use the final shared prompt and their subject directions without reference images.
5. The client matches factory model and thumbnail paths before using a scene. Custom uploads keep their own images. The build checks that every file is present. Run `npm run test:sets` to verify dimensions, responsive variants, 3D example coverage and order separation.

## Pieces

Photograph the exact artisan product from reference 1 for the Trosheen studio catalogue. Reference 1 is the strict geometry/product target. Reference 2 is ONLY the established photography style and warm color grade. Import no objects from that mood reference. A single square real-looking editorial photograph in a Baltic craftsman's home. Keep the specific silhouette, proportions, openings, relief, count and precise placement of parts, the viewing angle and the finish color of reference 1. No generic redesign. Natural micro pores of hand-cast mineral stone, barely visible flecks, tiny imperfect edges, gentle variation across the finish, real weight touching the surface, true soft occlusion. Sunlight from a large side window, believable directional shadow behind, softly out-of-focus plaster background, warm whites with soft film roll-off. Simple calm composition, tactile, unposed. Product fully visible, centered and large with comfortable breathing space on ALL sides, occupies about 70% of the square. No borders, no labels, no printed type, no branding, no graphic overlays, no added text anywhere. No CGI look, no plastic, no artificial bokeh.

### `34_Kolonna_Classic`

Geometry reference from `/sets/34_Kolonna_Classic.webp`.

Single small 9 cm wide unlit ivory candle with thick ivory rim, vertical classic column fluting and tiny debossed T in circle near base. Cream wax and precise flat dark wood wick. Sunlit oak surface, flax fabric folded softly behind, a diffuse shadow across the creamy wall.

### `21_Skaldne_Modern`

Geometry reference from `/sets/21_Skaldne_Modern.webp`.

One pale warm ivory candle: exact triangular rounded opening at the top, twisted ribbed walls twisting down to the square base, tiny debossed circle T near base. Cream wax and flat wood wick with a small live flame. Smooth warm greige stone ledge in a sun patch. A stripe of cool shadow and sheer linen soft in the background. Nothing else.

### `11_Ausma_Classic`

Geometry reference from `/sets/11_Ausma_Classic.webp`.

This ONE low corrugated star shaped ivory cast tealight holder, keep the exact fluted points and center bore. A single standard small round unlit aluminum-cup tealight with real smooth cream wax and tiny cotton wick fitted inside the hole. There is a narrow annular edge around the tealight. Bathed in soft sunshine from the left on brushed oak with a dark moss green linen cloth in the distant background.

### `11_Ausma_Modern`

Geometry reference from `/sets/11_Ausma_Modern.webp`.

This ONE low rounded-square holder in warm matte ivory with the original rippled sides. A real small gold metal cup tea light sits snug within the round central bore, with one tiny warm lit wick, visible white wax. Natural warm evening glow grazing the surface, ivory stone on taupe travertine. No other objects.

### `12_Kapa_Classic`

Geometry reference from `/sets/12_Kapa_Classic.webp`.

One exact thin ivory irregular rounded beach-pebble shape. The round well holds a small silver cup tealight with cream wax and one short cotton wick, unlit. Natural faint relief, soft daylight. Weathered honey oak with a glint of warm light through a gauze curtain behind, one small blurred beach pebble behind and off to the far right.

### `12_Kapa_Modern`

Geometry reference from `/sets/12_Kapa_Modern.webp`.

The low rectangular white stone slab with rounded corners, its engraved diagonal grooves and taller edge at the rear. A small, single metal tea light with a tiny lit wick, neatly fitted into the central circular socket. Place on deep neutral sandy stone, blurred background from an ochre plaster wall and afternoon sun.

### `39_Rita_Classic`

Geometry reference from `/sets/39_Rita_Classic.webp`.

Photograph the tall, tulip-like Rīta table lamp with its open soft cream fluted paper-like translucent petal shade, base with fluting as shown in first image, small impressed T on base. At dusk, opaline glow from the warm internal LED lighting near the foot of the shade, naturally fading in brightness toward the scalloped upper rim. Leave it on a pale oak bedside table against softly shadowed taupe plaster, a linen pillow out of focus at extreme edge.

### `40_Prizma_Modern`

Geometry reference from `/sets/40_Prizma_Modern.webp`.

A small lit table lamp with an airy translucent warm cream asymmetrical shade and the precise texture of the original low angled cast stone base. Small T seal on the base. The angle of the large elliptical opening and the bulge to left are important. Gentle warm internal LED light in base, lamplight cast on softly textured plaster wall. A quiet reading corner with pale linen, one blurred book edge in distance. Keep whole lamp visible.

### `35_Trilis_Classic`

Geometry reference from `/sets/35_Trilis_Classic.webp`.

A single flat 23 cm wide ivory tray with its exact rounded triangular outline, slim raised rim, subtle scalloped texture on outer vertical wall and tiny recessed circular maker mark near the front. Near overhead, on a honey oak table. Style with a simple fine gold chain bracelet over the left inside edge and a folded linen pouch, leaving most of the interior clear so the irregular silhouette reads.

### `36_Sturis_Modern`

Geometry reference from `/sets/36_Sturis_Modern.webp`.

A single 23 cm geometric angular ivory stone tray as in original, with its precise cut corners, raised rim and very slight fluting on the outside wall. Near overhead, on warm walnut wood. Rest just an old round brass keyring with two keys inside to one side. Show most of the flat area unoccupied and keep entire tray outline intact.

### `37_Rozete_Classic`

Geometry reference from `/sets/37_Rozete_Classic.webp`.

Single 23 cm ivory square tray, soft almost scalloped floral edges exactly as first reference. Slightly overhead. A single minimal brushed gold bangle with a clasp and a pair of small hoops casually placed in the lower right, leaving the central small engraved mark visible. Warm window striking a latte-colored dressing table, linen at a far edge.

### `38_Rezgis_Modern`

Geometry reference from `/sets/38_Rezgis_Modern.webp`.

Single 23 cm ivory rectangular tray with chamfered and slightly wavy edges as the first image, subtle diagonal flutes on edge, near overhead. A folded pair of dark brown tortoiseshell eyeglasses and a thin brass pen inside the tray, the center of the tray and its shape are clearly visible. Sunlit honey oak desk, blurred book cover far to the side.

### `30_Ovala_Classic`

Geometry reference from `/sets/30_Ovala_Classic.webp`.

One long ivory elliptical capsule shaped tray with raised edges and a ribbed bottom. Near overhead. Put a tiny amber glass perfume vial with a plain brass cap at the far left end, and a small thin gold ring at right. Most of the tray should remain clear including the small T mark. Soft daylight on pale stone with an out-of-focus folded white hand towel behind.

### `31_Mala_Modern`

Geometry reference from `/sets/31_Mala_Modern.webp`.

Ivory long narrow tray with one angled corner, a thin raised edge and diagonal grooves. The exact silhouette. A small pair of keys on a tobacco brown leather fob and a simple thin gold bangle at one end. Keep most space and T medallion visible. On a honey oak entry table, near overhead in a window of sunlight through soft leaves.

### `41_Saule_Gift`

Geometry reference from `/sets/41_Saule_Gift.webp`.

An ivory 8-point star sun with the exact eight diamond indentations, 82 mm across and shallow. One small 37 mm white battery LED tealight with a softly glowing warm amber plastic tip placed inside its circular recess. No open flame. On creamy stone with side illumination and speckled light filtering through softly blurred foliage.

### `42_Sils_Gift`

Geometry reference from `/sets/42_Sils_Gift.webp`.

Keep the precise small rectangular ivory stone photo holder and relief carving of forest, stars and moon over the pines on its face. A small landscape-format photographic print with a thin cream border and a natural analog color photograph of a misty Baltic pine forest stands upright in the straight top SLOT, a little wider than the holder, with its bottom edge hidden within the cast, seen from the front. The stand remains the hero. An oak shelf against warm plaster.

### `43_Bastions_Gift`

Geometry reference from `/sets/43_Bastions_Gift.webp`.

Preserve this one 8 cm wide ivory fort with FOUR corner bastions, the four engraved diamond stars and the tiny door on the front face. A single battery LED tealight sits snug inside the round socket, with small glowing amber plastic tip. No flame. Warm side light at dusk, smoky taupe limestone shelf, blurred background, faint dappled light along the far wall.

### `44_Tilts_Gift`

Geometry reference from `/sets/44_Tilts_Gift.webp`.

The miniature white stone bridge with precisely the 3 arched spans and the relief in the first reference. Insert a small landscape-format photo print of blue mist over a winding Latvian river into the top slot. The print stands upright with the bottom edge concealed by the bridge. The print is just slightly wider than the stand, the bridge is the subject. Oak desktop, a delicate linen curtain throwing diagonal sun from the right.

### `45_Majup_Gift`

Geometry reference from `/sets/45_Majup_Gift.webp`.

A tiny stone photo holder shaped like exactly three white gabled houses with a little HEART on the middle house. A small white bordered photographic print showing a candid back view of a pair of adult hikers on a dune path with the sea beyond is held upright by the top groove. The bottom of the photograph is occluded by the roofs. Picture a little wider than the row of houses. Warm pale oak, sun and a soft focus plaster background.

### `46_Sirds_Gift`

Geometry reference from `/sets/46_Sirds_Gift.webp`.

A little shallow ivory heart dish that fits in a palm, preserve the heart silhouette. Two slim gold rings and a tiny pearl earring lie on the bottom just to the side of the subtle pressed T maker's mark. Late breakfast sunlight across a linen runner on an oak table, diagonal light and realistic soft highlights on the jewellery. View from above on a slight angle.

### `47_Kopa_Gift`

Geometry reference from `/sets/47_Kopa_Gift.webp`.

The exact two tiny ivory vases sharing an ivory plinth, as in reference one. Taller vase at left with its T maker seal, smaller at right. Each holds a single delicate, short, dried wildflower stem, pale straw and ochre. Show full flowers and vessels. Warm timber windowsill with soft sunlit greenery blurred outside.

### `26_Lilija_Classic`

Geometry reference from `/sets/26_Lilija_Classic.webp`.

Tall curving light ivory cast vase in reference, with low bulbous fluted belly, differently sized neck and foot and a small recessed circular T seal near base. Show a modest 3-stem bouquet of airy dried white wildflowers with one stem angled off to one side. Show vase on gently grained oak window ledge, above ochre limewashed wall, poetic dappled light and authentic dried botanical detail.

### `27_Loks_Modern`

Geometry reference from `/sets/27_Loks_Modern.webp`.

Single sculptural asymmetric ivory vase, taller rounded neck to the right, one continuous downward arched shoulder to left, exact silhouette and discreet seal of original. One slender curved dry poppy stem and a thin tan grass emerging from narrow opening against taupe plaster. Keep the vase as main focus, on a darkened oak ledge in natural window light.

### `28_Mals_Classic`

Geometry reference from `/sets/28_Mals_Classic.webp`.

The exact upright, widened-rim ivory planter with subtle wavy fluting and its round matching low grooved saucer. Place inside a small deep green rubber plant with five plump leaves and a hint of dark soil. Let the light shine through a leaf, late afternoon window on warm reclaimed wood. Show whole leafy plant, pot and saucer.

### `29_Suna_Modern`

Geometry reference from `/sets/29_Suna_Modern.webp`.

One low ivory stone planter with precise soft squared opening, diamond ridges and matching square saucer. One real compact rosette succulent echeveria in pale blue sage-green on small pebbles in the pot. Daylight on a limestone sill, linen curtain, greenery out of focus far behind. Keep raised wave pattern and debossed T mark visible.

### `05_Asns_Classic`

Geometry reference from `/sets/05_Asns_Classic.webp`.

A single tiny cylindrical planter with the wavy fluted edge and its original round pot insert. A little cluster of green succulent sedum with rounded fleshy, pointed leaves, some silvery tips, growing from the center. Tiny pale gravel around the succulent. Ivory cast. At the edge of a softly sunlit oak shelf. Shallow focus on warm greenery behind.

### `05_Asns_Modern`

Geometry reference from `/sets/05_Asns_Modern.webp`.

Tiny soft star-shaped ivory cast planter, gently rippled twisted sides and round insert like reference. Show a small dark-green striped haworthia growing from the circular interior, in fine gravel. Slightly overhead so star and circular inner rim are fully visible. Natural warm oak desktop with dappled sunlight, creamy blurred background.

### `04_Aka_Classic`

Geometry reference from `/sets/04_Aka_Classic.webp`.

Exact 13 cm long asymmetrical stone single-stem vase with its little well at the lower LEFT and the curved wall rising to the right, ribbed edge. A single pale cream dried daisy with a fine green stem emerging from the LEFT opening. Thin shadow, late sunshine on a cream limestone sill and warm plaster backdrop. Keep both vase and stem in frame, centre the vase.

### `04_Aka_Modern`

Geometry reference from `/sets/04_Aka_Modern.webp`.

Small sculptural ivory stone single stem vase with a fluted wall rising to the right and circular opening nestled on the LEFT in a lower level. A few wisps from a single dried oat stem stand in the opening, slightly leaning left. Set on honey-toned oak in serene amber afternoon light, plaster wall, diffuse leaves on the far left.

### `13_Gadi_Classic`

Geometry reference from `/sets/13_Gadi_Classic.webp`.

A single low thin white cast coaster with concentric rings exactly as in the first image, 11 cm diameter. A small simple clear tumbler with water sits on the coaster leaving the outer concentric pattern visible. From above at a side angle. Authentic highlights and refracted light through glass, comfortable warm oak table with faint stripes of window shadows.

### `13_Gadi_Modern`

Geometry reference from `/sets/13_Gadi_Modern.webp`.

One thin ivory cast square coaster with gently rounded corners, precise concentric square pattern and fluted edge. Place a small fine clear glass with dark amber tea on its central area, leaving margins of the engraved pattern exposed all around. Slightly overhead in a pool of sunlight, warm walnut tabletop, pale flax napkin at the far edge. Realistic reflection and refraction on the wood.

### `03_Lapa_Classic`

Geometry reference from `/sets/03_Lapa_Classic.webp`.

Original ivory coaster with a big shallow round seat at LEFT and a small separate circular dimple at RIGHT, cast-in organic outline. A delicate small white porcelain handled teacup filled with amber tea sits inside the large well on the LEFT. A used muslin teabag rests in the SMALL well on the right, white cord curled naturally. From above at a side angle. Warm oak kitchen table with soft light.

### `03_Lapa_Modern`

Geometry reference from `/sets/03_Lapa_Modern.webp`.

The exact oval ivory cast tea coaster with diagonally fluted rim, one large left flat circle and one small round pocket at right. A little clear glass cup with tea seated in the large well, a single damp teabag resting in the right pocket with string, no tag printing. Seen from above at a side angle clearly showing both pockets, warm pale wood with sun reflecting through the tea.

### `14_Vilnis_Classic`

Geometry reference from `/sets/14_Vilnis_Classic.webp`.

The exact small fluted ivory cast draining soap dish seen from above at an angle. A single oval soft sage green artisan soap bar with softened edges, faint botanical speckles and a little dewy sheen resting diagonally INSIDE along the draining ridges. Bar covers about half the dish's area leaving ridges and lip visible. The tiny T medallion remains. Beige travertine washstand, loosely folded white hand towel in soft focus at the top corner. Natural spa daylight.

### `14_Vilnis_Modern`

Geometry reference from `/sets/14_Vilnis_Modern.webp`.

The long low ivory carved soap dish with diagonal ridges along the side and rear drain detail. One real honey-coloured handmade rectangular bar of oat soap with rounded edges and a few oat flakes, resting lengthwise on its ridges. It occupies just 55 percent of the dish. Show the inside and the curved opening for drainage on the right. Sunlight on a limestone bathroom ledge, cream towel just visible at far side.

### `02_Meldri_Classic`

Geometry reference from `/sets/02_Meldri_Classic.webp`.

A twin toothbrush stand in fluted cast ivory stone exactly as shown in first image, two tubular cups NEXT TO EACH OTHER at staggered heights. One real slim bamboo toothbrush in each opening. Natural pale bristles in one and charcoal bristles in the other, slightly diverging, appropriate length (holder about 7cm tall, bamboo brush 17cm long). Warm natural travertine bathroom ledge and cool ivory towel out of focus behind. All bristles in frame.

### `02_Meldri_Modern`

Geometry reference from `/sets/02_Meldri_Modern.webp`.

The exact twin cast ivory toothbrush holder with the two round rims and smooth rippled matte body. Two pale slim wooden toothbrushes, one inside each opening at slightly different angles, one with dark bristles, one ivory. Show brushes and stand fully. On light sand travertine in a warm minimal bathroom with soft linen and diffuse window light.

### `04_Vainags_Classic`

Geometry reference from `/sets/04_Vainags_Classic.webp`.

The ivory cylindrical cotton pad dispenser with exact open vertical cutout curving into a U at the front. A neatly stacked column of about fourteen round fluffy white cotton pads visible inside through the cutout and the top, with a beautiful tactile distinction between pressed cotton edges and pale stone. On pale travertine bathroom ledge with amber bottle out of focus far behind.

### `04_Vainags_Modern`

Geometry reference from `/sets/04_Vainags_Modern.webp`.

Exact pale cast stone cotton round dispenser with broad angular silhouette, ripples and rounded U opening in the front. Fill it loosely with a column of circular white cotton pads to just under the rim, visible nested perfectly INSIDE through cutout. The edges of individual cotton pads softly fray. Daylight on pale honey timber and rumpled warm white towel in background.

### `06_Laiva_Classic`

Geometry reference from `/sets/06_Laiva_Classic.webp`.

Keep this low ivory boat-shaped spoon rest with wider round basin on the left and narrow lip at right. Place a single pale olive wood teaspoon in it, bowl seated inside left depression, handle pointing a little beyond right edge. Above an old oak tabletop, gentle angled sun, out-of-focus softly folded sage linen by top edge.

### `06_Laiva_Modern`

Geometry reference from `/sets/06_Laiva_Modern.webp`.

Keep the exact elongated asymmetric ivory spoon rest, indentation and grooved side wall. One brushed brass spoon with its bowl seated at left inside, handle pointing across and only a little beyond right edge. Camera above at slight angle, warm walnut countertop with soft edge of cream linen napkin far behind.

### `09_Kroka_Classic`

Geometry reference from `/sets/09_Kroka_Classic.webp`.

The exact ivory folded, rippled, angular tabletop napkin holder. Insert several pale neutral natural paper napkins with their rectangular folded edges slightly fanned upright between the two cast walls in the central slot. Front relief and tiny pressed seal visible. Warm oak dining table lit by a low window, linen runner in soft focus.

### `09_Kroka_Modern`

Geometry reference from `/sets/09_Kroka_Modern.webp`.

The exact long sculpted rectangular napkin receptacle in ivory with its original front softly fluted edge. A small stack of dusty sage green square paper napkins standing upright neatly inside between front and back wall. Folded paper texture visible, napkins extend just 4 cm above wall. Warm lightly worn oak, flecks of sunlight and soft curtain shadows.

### `03_Dzirnas_Classic`

Geometry reference from `/sets/03_Dzirnas_Classic.webp`.

The exact miniature round ivory classic desk pot with a round lid removed lying on its right, tiny low handle. Place four small bent brass paperclips in the lower circular recess. Keep the two separate pieces and shape as in the master. Quiet desk in sunlit oak with a hint of paper at the edge, slightly overhead.

### `03_Dzirnas_Modern`

Geometry reference from `/sets/03_Dzirnas_Modern.webp`.

Single square rippled cream pot with small circular recess, and detached round top lying flat on the right, precise cutouts and off-centre knob. A few dark metal binder clips, accurately tiny, inside well. Natural shadow from the window and soft reflection on honey oak, faint thin pencil in background.

### `08_Stelles_Classic`

Geometry reference from `/sets/08_Stelles_Classic.webp`.

The small ivory sculpted cable tidy in the reference. All three parallel channels run from back to front. Let one narrow sand coloured braided USB cord lie neatly in the first groove, one free metal charging connector visible in front of the object. Preserve all original cutouts and angles. On pale natural oak desk with shadows cast by thin linen blinds, seen from above at a side angle.

### `08_Stelles_Modern`

Geometry reference from `/sets/08_Stelles_Modern.webp`.

Keep this small wide rounded rectangle desk object with precisely three straight slender notches running back to front, original T seal and slender ridges. A single narrow dark sage green charging cable goes from behind, lying IN the middle slot, a tiny USB-C metal end a little ahead of it. Near overhead on walnut desk in diagonal stripes of natural sunlight.

### `01_Kokle_Classic`

Geometry reference from `/sets/01_Kokle_Classic.webp`.

One slender fluted ivory cast tray as in first reference. Place one pair of thin folded brass wire round eyeglasses with clear lenses lying inside the recessed area. The long contour, high left end and groove along the edge need to remain visible. Set on honey oak with soft linen and a book corner at top, view from above at an angle.

### `01_Kokle_Modern`

Geometry reference from `/sets/01_Kokle_Modern.webp`.

One exact angular long spectacle tray, asymmetric rim, off-white mineral stone. A single folded pair of dark tortoiseshell round reading glasses with clear lenses lies inside the hollow, arms folded under lenses. Near overhead in warm light on a taupe stone table, soft linen at a corner.

### `06_Sakta_Classic`

Geometry reference from `/sets/06_Sakta_Classic.webp`.

Ivory classic crinkle-edge ring dish with a raised block at the rear as in reference. A small rectangular white-bordered photograph of a misty Baltic pine forest stands upright in the rear slot with its lower edge tucked into the cast. A single thin gold ring rests inside the tiny bowl in front. Morning light on a bedside shelf, diffuse plaster and a linen curtain behind. Entire print visible.

### `06_Sakta_Modern`

Geometry reference from `/sets/06_Sakta_Modern.webp`.

White angular cast photo holder with a shallow bowl in front. A little landscape-format printed photograph of the Baltic Sea at dusk, narrow off-white margins, inserted into the slit across the raised back of the piece, bottom edge hidden in the slot. Lay a tiny gold ring in the front dish. Keep scale dainty, on warm timber against a blurred wall, calm sunny day.

### `07_Josta_Classic`

Geometry reference from `/sets/07_Josta_Classic.webp`.

The exact wide ceramic-like fluted phone rest. One slim unbranded black glass smartphone sits upright in the slanted cradle with lower edge behind the two small front hooks of the holder, subtle dark reflection from the window across inactive screen. One thin cream charging cord from the bottom center of phone passes through the front channel and trails forward, on a sunlit oak desk with soft plaster behind. Three quarter angle, focus on stand.

### `07_Josta_Modern`

Geometry reference from `/sets/07_Josta_Modern.webp`.

An angular small ivory mineral stone charging stand. Preserve the two fluted front legs with middle notch in full. Place one unbranded graphite smartphone in portrait orientation with a dark inactive screen tilted back against the support, fitted right behind the front lip. One braided charcoal charging cord in front through the open channel. Three-quarter view seeing side and front. Sun-warmed creamy stone table, muted linen further back.

### `10_Pults_Classic`

Geometry reference from `/sets/10_Pults_Classic.webp`.

Double holder, original ivory fluted irregular walls with exactly two square openings. Put a short charcoal TV remote with a few blank buttons in the left cup and a taller thin silver remote in right cup, only top halves showing. Morning window light on the arm of a walnut side table, soft linen sofa blurred behind. Entire piece in frame.

### `10_Pults_Modern`

Geometry reference from `/sets/10_Pults_Modern.webp`.

Angular two-cup ivory cast organiser with soft folded relief. Two compact remote controls, one slim silver and one dark graphite with unobtrusive directional buttons, held upright in the two openings. Keep the different heights and silhouette of original. Pale oak, creamy wall and a blurred green armchair in background.

### `48_Daugavpils`

Geometry reference from `/sets/48_Daugavpils.webp`.

The single shallow ivory squared tray with undulating rim, two crossing sets of wavy lines, impressed mark and exact small inscription DYNABURG / DVINSK / DAUGAVPILS on the lower internal edge from reference one. Trace the existing lettering faithfully, no additional writing. Near overhead, empty on softly textured honey oak, sunlight through an unseen old window falling diagonally, a tiny edge of an old map out of focus far beyond tray.

### `49_Dinaburga`

Geometry reference from `/sets/49_Dinaburga.webp`.

One small ivory mineral stone vessel with a softly square opening, tiny church facades in low relief near the foot. A neatly fitted pale wax insert with a rectangular dark wood wick and a tiny warm flame. Set on a sunlit limestone shelf with warm plaster behind, low sideways light picking up church details. No other objects.

### `50_Varti`

Geometry reference from `/sets/50_Varti.webp`.

An ivory miniature medieval fortress arch, exact opening and stonework, preserve the small existing recessed word DVINSK. A small rectangular color photograph of an eastern European riverbank with trees at sunrise stands upright in the top slot of arch. Its pure white border and lower edge held by stone. Keep the arch as the main focus. Late window light on a walnut bookshelf.

### `51_Valnis`

Geometry reference from `/sets/51_Valnis.webp`.

Exact diminutive eight-point fortress star with fine detailed geometric top engravings and flared foot. One small 37 mm white plastic battery LED tealight fitted into the circular center socket with a softly glowing warm plastic tip. No open flame. From above at a side angle, sunset glow on a mottled tan stone sill with blurred linen.

### `52_Loki`

Geometry reference from `/sets/52_Loki.webp`.

The white miniature railway bridge with three openings at the base, two little round notches at the top and original inset chevrons. One narrow braided bone USB lead rests over left notch, extends down towards camera, tiny silver connector in front on warm wooden desk. Leave right notch free. Fine sunlit edges, dramatic shadow.

### `53_TuUnEs`

Geometry reference from `/sets/53_TuUnEs.webp`.

One pearl-rimmed ivory heart tray. Preserve the faintly recessed tiny lettering TU UN ES and the original T mark in the tray. Place two tiny wedding bands and a little fine gold chain on one side of the heart. Near overhead photo on a pale sand limestone surface with dusty peach morning light through soft linen curtains behind.

### `54_Roze`

Geometry reference from `/sets/54_Roze.webp`.

Small spiral fluted white rosebud vessel with its exact six wavy peaks. Creamy wax filled to reference depth and one flat wood wick, a small warm flame. T impression at lower right. Evening sunlight through an old window on honey-toned oak. A single blurred rose petal in a distant corner.

### `55_Apskaviens`

Geometry reference from `/sets/55_Vestule.webp`.

The exact cast ivory envelope with incised flap lines and carmine red heart-shaped wax seal. Put a tiny landscape photograph of two adults on a Baltic beach seen from behind in the straight top slot of the envelope. Lower border tucked into slot, off-white border around the photo. Side light, subtle romantic warmth on a creamy stone shelf with blurred warm white linen behind. Whole print visible.

### `56_Sirsnina`

Geometry reference from `/sets/56_Sirsnina.webp`.

Tiny, deep, heart-shaped ivory keepsake box open, no lid shown. A thin gold ring with tiny single white pearl and a fine gold hoop rest in its recessed heart centre, small T relief remains. Slightly overhead on dark warm walnut dressing table, late sun reflected off a linen shade.

### `57_Muziba`

Geometry reference from `/sets/57_Zieds.webp`.

Keep the exact single heart-shaped ivory box LID resting flat on a light oak dressing table, its one central raised sculpted metallic carmine red rose and soft T impression visible, as in reference one. Entire lid seen from above at an angle. No box. A few tiny loose gold stud earrings on the wood just off to the side, diffuse daylight.

### `58_Raksti`

Geometry reference from `/sets/58_Raksti.webp`.

One large, low, thin ivory cast tray shaped precisely like the map of Latvia in the first image, near overhead. Trace the outline exactly. Keep all existing engraved dark Latvian ornaments and word LATVIJA at lower right. Empty tray. Warm pale oak, sun from the left filtering through leaves, faint blurred dried oats in far background.

### `59_Mals`

Geometry reference from `/sets/59_Mals.webp`.

Keep the single ivory cylinder with its original ornament of little stars and diamonds in relief between horizontal bands, wavy cast rim, poured creamy wax and one flat wooden wick. Unlit wick. On soft taupe stone with dappled sun coming through a voile curtain in the background. Show detail of pattern.

### `60_Cirulis`

Geometry reference from `/sets/60_Vainags.webp`.

One small white crown vase as in first reference, delicately fluted widened bottom, original faceted crown rim and raised T at neck. One slender wispy dried yellow meadow stem with a couple of seed heads emerges from its center. Warm afternoon sun across worn oak, muted clay plaster behind it. Keep the whole vase and flower in frame, vase dominates.

### `61_Cimds`

Geometry reference from `/sets/61_Pipene.webp`.

A single tiny shallow ivory daisy dish with twelve petals as in reference. Keep central T, put a pair of very small gold studs with milky pearls in the center depression. Nearly overhead against a linen-covered dressing table, lilac shadows and a soft patch of warm sunlight.

### `62_Orbita`

Geometry reference from `/sets/62_Orbita.webp`.

The exact single sculptural asymmetric flat ivory tray with its existing dark orbital arcs, T seal and recessed dots. Keep crisp original delicate lines across the clear flat floor. Near overhead. Put an elegant thin brass ballpoint and a short graphite pencil to one side following the long edge without obscuring orbits. Natural shadow and dappled light falling on the honey oak desk.

### `63_Virpe`

Geometry reference from `/sets/63_Virpe.webp`.

One soft twisted column as in the reference with round candle opening, sloped rim, subtle diagonal folds and tiny T impression. Ivory stone, wax visible inside with a flat brown wood wick and a little golden flame. Pale oak and soft grey wall in warm late afternoon sunlight. Keep original proportions.

### `64_Stabules`

Geometry reference from `/sets/64_Stabules.webp`.

One group of exactly three fused tubular ivory pencil cups with original straight narrow flutes and three different heights. One sharpened cedar pencil in left pipe, one thin artists brush in highest at rear right, a short brass pen in front pipe. Keep diameter of cups and pencils in realistic proportion, full tops visible. Sunlit oak writing desk, soft edge of sketchbook beyond.

### `65_Vilnis`

Geometry reference from `/sets/65_Vilnis.webp`.

One elegant wave-shaped, muted ivory cast phone holder with precise curved back and central split to the front lip, holding a single graphite unbranded phone tilted slightly back in portrait mode. The dark inactive glass screen has subtle reflections of light from the nearby window. Three quarter angle showing signature wave side profile. Warm walnut desk, out-of-focus plaster background.

### `66_Sirdspine`

Geometry reference from `/sets/66_Sirdspine.webp`.

Ivory heart-shaped bowl with four deep rows of sculpted intertwined rope relief and an open heart-shaped well. Two fine gold rings, one with a small white pearl, lying INSIDE this little keepsake dish. Look down at the jewellery without losing the depth of the bowl. Sun patch over distressed ivory stone, out-of-focus fine fold of natural linen behind.

### `67_Pinums`

Geometry reference from `/sets/67_Pinums.webp`.

Hand-sized round deep rope basket cast in warm honey ochre matte stone. Keep the alternating twists of the relief. Place two or three small hazelnuts and one walnut in their shells INSIDE this bowl, below the rim. On a pale oak kitchen table with grain, light window shadows and a softly blurred cream linen towel in the background. Warm understated still life.

### `68_Celms`

Geometry reference from `/sets/68_Celms.webp`.

Ivory stone desk tray in the shape of a short log with the same bark folds and knots, long rectangular cavity as reference one. Lay two short unpainted cedar pencils with graphite points along its length INSIDE the trough so one tip leans gently on the rim. On honey oak, at the edge a blurred corner of blank paper and a late summer shadow. Retain the thick, wavy ivory lip.

### `69_Adijums`

Geometry reference from `/sets/69_Adijums.webp`.

One exact ivory cast mineral stone pot with the ribbed folded cuff and deep cable-knit rope relief of the reference. It is rigid stone, no textile fuzz. Place a short fresh sprig of soft sage-green eucalyptus IN the opening with just a few realistic round leaves breaking over the rim at the right. Sat on an old pale oak shelf beside the creamy plaster wall of a sunlit studio, softly blurred linen curtain at far left. Beautiful light grazing the detail in the cable braid. Show the complete cast and its sprig.

### `70_Bante`

Geometry reference from `/sets/70_Bante.webp`.

The exact dusty rose stone bow-shaped open vessel. Deep irregular open cavity in the top, finely gathered folds and the narrow ribbed knot as in reference. A couple of little luminous pearl earrings inside, just visible from this angle. Sun on pale warm ivory plaster surface with a wispy shadow at left, a soft veil of linen deep in background.

### `71_Meness`

Geometry reference from `/sets/71_Meness.webp`.

The spherical midnight charcoal moon vase with its exact unique scooped angular rim, rugged textured exterior and fine pale veins. A very small bunch of dried wheat-coloured bunny-tail grass emerges from the opening, slightly wind-bent towards the right. Late afternoon sunshine over pale mottled limestone with an out-of-focus ivory wall.

### `72_Sauja`

Geometry reference from `/sets/72_Sauja.webp`.

The small hand-sized ivory casting of two palms embracing a hollow. Keep the two opposing cupped palms with a low central dip as sculpted in the first image. Set one very delicate gold chain with a tiny pearl pendant coiled in the bowl, chain draped naturally over the front edge. Cream dressing table with the blurred edge of a mirror and a fine flax cloth.

### `73_Pumpurs`

Geometry reference from `/sets/73_Pumpurs.webp`.

The exact deep terracotta orange stone vase, with the original 12 plump tapering flutes and its scalloped narrow lip. Three graceful slender dried oat stems rising from the small opening, tips slightly leaning towards the sun. Keep them short enough that the vase is the hero. An earthy warm red tone against a pale travertine surface. Blurred creamy linen folds in the far background with a shadow on plaster, warm morning light. No other pottery.

### `74_Miers`

Geometry reference from `/sets/74_Miers.webp`.

A precisely matched ivory sculptural calm face cup and its matching long, curving leaf tray, with the original wide right-hand space. Add one very fine gold ring and one subtle pearl earring on the right half of the dish. Use a delicate short stem of pale dried meadow flowers in the open cup, keep the full shape of the tray visible. Warm bedroom side table with a linen curtain and light falling from the left.

### `75_Divseja`

Geometry reference from `/sets/75_Divseja.webp`.

The exact single creamy stone double-faced vessel. Delicate dried white statice flowers on three short wispy stems rising from the hollow opening. Preserve the precise original expressive profile, closed eye and irregular sweeping raised seam and head rim. On a travertine shelf, raking light emphasising relief and a hint of umber plaster in background.

### `76_Plivurs`

Geometry reference from `/sets/76_Plivurs.webp`.

This one ivory portrait candle ALONE, unlit and filled with creamy soy wax, its dark wood wick and few tiny gold stars visible. Keep the single closed eye, the asymmetrical swept opening over the other cheek, the nose and lips of this casting. Soft luminous peach-beige limestone ledge, a corner of rumpled natural flax in the distance at far right, the dappled shadow of delicate leaves on the sun-washed wall behind. Only one object. No other candle.

### `77_Flora`

Geometry reference from `/sets/77_Flora.webp`.

Just this solid handcast ivory flower-crowned bust, freestanding, no added flowers or openings. Keep the face and wreath of many small carved flowers exactly as first reference. Show as a 13 cm art object on top of two small clothbound unmarked vintage books on an oak side table against a warm white wall with a soft silhouette of a houseplant. The sculpture is the only subject in focus.

### `78_Sapnis`

Geometry reference from `/sets/78_Sapnis.webp`.

This small solid stone ornament with a reclining baby angel figurine resting its chin in its hands on the right side of the solid twin-lobed ivory plinth and the round recess on its left. Preserve both the base and the pose. A tiny realistic ivory battery LED tealight with amber plastic flame fits inside this empty circular recess on the left, gently glowing, absolutely no open flame or smoke. Gentle late afternoon sun and shadows on a warm limestone shelf.

### `79_Puskis`

Geometry reference from `/sets/79_Puskis.webp`.

Keep this exact sculpted ornament with a small girl in stone holding her flowers, a bow, and the low connected two-part plinth. Place one battery-powered LED tealight in the empty round socket left of the figure with a warm amber softly glowing plastic tip. No fire, no real flame. Close-up on pale wood with creamy linen softly draped far in the background, natural late afternoon side light.

### `80_Atbalss`

Geometry reference from `/sets/80_Atbalss.webp`.

Exact vase on a short squared foot with an open, wavy lip following the face profile. Keep the cream white and subtle gold vein pattern in the cast stone, the open rim above the mouth at the nose. A few slender dry pale wildflower stems inserted INSIDE the vase rising above it in an airy sculptural arc. A pale travertine windowsill against a creamy wall, gentle shadows.

### `81_Domas`

Geometry reference from `/sets/81_Domas.webp`.

A hand-sized matte warm white cast of two palms supporting the lips and chin with a SHALLOW open bowl at the top. Keep all original contours. Four very short dried ivory and yellow flowers nestled in this shallow bowl, a few stray stems turned towards the light. On a straw-coloured wooden windowsill, sunlit linen in the distance.

### `82_Skaviens`

Geometry reference from `/sets/82_Skaviens.webp`.

Only the sculpted, bulbous cupped-hands candle in reference one, in burnished antique bronze, a golden patina rubbed onto rounded edges, nearly black brown deep creases. The ten fingertips around the open rim are part of the cast object, exactly like the reference. Hint of unlit ivory wax inside the vessel seen from a few degrees higher. On pale honed limestone in gentle side light, draped oat linen folds in the right background, delicate window shadows crossing the wall. Keep the bronze rich against the light background. No additional vessel.

## Sets

Photograph the exact artisan product from reference 1 for the Trosheen studio catalogue. Reference 1 is the strict geometry/product target. Reference 2 is ONLY the established photography style and warm color grade. Import no objects from that mood reference. A single WIDE horizontal 3:2 landscape real-looking editorial photograph in a Baltic craftsman's home. Keep the specific silhouette, proportions, openings, relief, count and precise placement of parts, the viewing angle and the finish color of reference 1. No generic redesign. Natural micro pores of hand-cast mineral stone, barely visible flecks, tiny imperfect edges, gentle variation across the finish, real weight touching the surface, true soft occlusion. Sunlight from a large side window, believable directional shadow behind, softly out-of-focus plaster background, warm whites with soft film roll-off. Simple calm composition, tactile, unposed. Product fully visible, centered and large with comfortable breathing space on ALL sides, occupies about 72% of the width, allow generous margin above and below. No borders, no labels, preserve existing engravings on the cast pieces exactly like reference 1 including lettering where present, no other typography or overlays. No CGI look, no plastic, no artificial bokeh.

### `raksti`

Geometry reference from `/sets/raksti.webp`.

Photograph the EXACT four-piece arrangement on a wine red Latvia map shaped tray in the first photograph. Ivory crown vase on the left, one golden mini daisy dish in the middle, one ivory patterned unlit candle with cream wax and a little wood wick on right. Inscription exactly LATVIJA at right. A single dainty short dried wildflower stem in the vase, keep tray edge and lettering intact. High three-quarter angle. Warm cream limestone, light passing through linen at edge of photograph.

### `valentine`

Geometry reference from `/sets/valentine.webp`.

Photograph the exact whole SET shown in first reference, overhead at a three quarter angle. Dusty blush heart tray with tiny pearl edging and original engraved TU UN ES and four separate pieces arranged as shown. A red rose candle with unlit wick, white upright envelope holder with red seal, little empty white heart box with two wedding bands inside and a matching SEPARATE white lid with deep red rose on top. Retain all. Natural morning light and soft linen in the back right, warm powdery limestone ledge.

### `daugavpils`

Geometry reference from `/sets/daugavpils.webp`.

The complete five-piece grouping exactly like reference 1. An ivory irregular square tray, small ivory candle filled with unlit wax, a black arch, black fortress holder, and a tiny white three arched cable rest, all on the tray in the same orientations. The inscription along the front of the tray reads exactly DYNABURG / DVINSK / DAUGAVPILS. Preserve fluting and relief detail. On pale warm oak with grain and gentle sunlight. The very first engraved word on the tray is DYNABURG with letter Y, and the engraved black arch reads DVINSK. Preserve lettering from reference one.

### `orbita`

Geometry reference from `/sets/orbita.webp`.

Photograph this desk arrangement exactly. On the asymmetric charcoal orbit tray, retain the cream twist shaped candle with wood wick, ochre 3-pipe pencil holder and white phone cradle, in the same positions and relative sizes. One short sharpened natural pencil stands in the tall ochre pipe. Warm light, oak desk with a linen notebook barely entering from far right.

### `bloom`

Geometry reference from `/sets/bloom.webp`.

Three distinct objects in this precise arrangement. Deep spruce-green curved slender vase with three short stems of dried oat and one delicate white flower, ivory cylindrical fluted candle with fine gold details and unlit wood wick, tiny pink heart dish placed in front with a gold ring. Soft sun over warm limestone ledge, a corner of flax linen in the background.

### `dusk`

Geometry reference from `/sets/dusk.webp`.

The whole constellation of three low stone tealight holders on their rounded triangular tray, exactly like first reference, dark marble with thin golden veins. Each of the THREE wells holds one small metal-cupped tealight snugly inside. Only the candle at the back is lit with a tiny realistic flame. Golden late afternoon light on a bare, warm beige stone surface. Keep all of this matching set in frame.

### `river`

Geometry reference from `/sets/river.webp`.

Three distinct artisan objects in one photo. Keep ALL objects precisely: ochre red twin bud vase on its integrated base at the left back with two short dry meadow stems, dusty Baltic blue triple arch bridge photo holder on right back with one small rectangular photograph of a river and pines standing upright in its groove, ivory star at front with a single battery LED tealight nestled inside, amber plastic tip. No open flame. Pale oak sill and warm linen softly blurred against a pale wall.

## Prints for photo holders

An original 3:2 landscape-format 35 mm film photograph, real scenery captured on location with a fine-grained understated analog print look, natural colors. Edge to edge photo ONLY, no borders, no mat, no typography or watermark, no frame.

### `card-sea`

Two adults in soft rust and cream knit sweaters seen in the distance from behind on a narrow sandy path through tall windswept Baltic dune grasses, close together with hands held, facing the calm blue sea on the coast of Latvia. One blurred pine and golden evening light to the side. The two people are small and central, their faces hidden.

### `card-forest`

A clearing of tall straight pine trees in a Latvian Baltic forest at dawn, long shaft of golden sunlight reaching through soft cool mist onto emerald-green moss and ferns. Strong dark trunks, dimensional autumnal color, large clear shapes visible at small print size.

### `card-river`

A beautiful view from above a winding broad bend of the Daugava River in eastern Latvia. Layered blue-green forest receding into a pale hazy morning sky, warm golden orange light glinting off water. Strong diagonal S-bend as the clear focus, atmospheric and serene.
