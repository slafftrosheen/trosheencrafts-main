# Trosheen · Baltic Relief

The storefront at `/constructor` and the editor at `/admin/constructor` use the same versioned collection. The shop, home page, navigation and product pages read the published settings. A new revision expires previous basket quotes. Use **Edit set** in the basket to review and save current prices.

## Baltic Relief production collection

The current DigitalOcean installation uses a versioned release directory and a systemd service. Keep the previous release and a private database backup before applying migrations. Verify the migration ledger and the live catalogue revision first. Build the client, server and static media from the same commit, keep shared uploads and the service configuration intact, apply pending migrations, then switch the release and check the service and public store. A push to main does not deploy this installation.

Migration `0024_baltic_relief_masters.sql` updates the previous factory dimensions and revised translations only where each stored value still matches the earlier default. The collection revision increases once if anything changes. Existing IDs, basket validation, prices, shop settings and hand-edited copy are preserved. Run `npm run test:sets` to check the model files, a fresh database and an edited installation.

Rīta and Prizma use one interchangeable interface for Līva, Daina, Plūsma and Šķautne. The 5 V strip, cable outlet and external controller are prototype specifications. These two bases stay in preview mode. The light control illustrates the shape and does not model measured output or temperature. The public dimensions include the selected shade. Preview assets are listed in `client/src/components/shop/lampViews.json`. To review one combination, open `/constructor?piece=39_Rita_Classic&shade=Daina&light=1`. Direct lamp links follow the selected combination and simulated light. Independent product uploads and quoted orders bypass this selector.

## Raspberry Pi release (separate deployment)

For a Raspberry Pi with Docker Compose, use the existing checkout and Compose project so PostgreSQL keeps its original volume. Keep the existing session and encryption secrets, database password, R2 configuration and tunnel token. Confirm that the Pi has room for a backup and a new image. Run these commands from the project directory in Bash.

```bash
set -euo pipefail
git switch main
git pull --ff-only origin main
docker compose config --quiet
umask 077
backup=$(mktemp "$HOME/trosheen-$(date +%Y%m%d-%H%M%S)-XXXXXX.dump")
docker compose exec -T postgres pg_dump -U postgres -d trosheencrafts -Fc > "$backup"
docker compose exec -T postgres pg_restore --list < "$backup" > /dev/null
echo "Database backup saved in $backup"
./deploy.sh
docker compose exec -T postgres psql -U postgres -d trosheencrafts -c \
  "SELECT name, applied_at FROM _migrations ORDER BY name DESC LIMIT 3"
```

For a new empty volume, skip the two backup commands and their file setup. The script builds the image, waits for PostgreSQL, runs the SQL files in order, starts the services and checks both the app and Nginx. A failed migration stops the release before the app restart. A failed health check after restart requires investigation. Inspect `docker compose logs --tail=80 app nginx` and retry `bash scripts/check-deployment.sh http://127.0.0.1` after correcting the problem.

Open `/constructor` through the public domain and check the models and unpaid request notice. Verify the catalogue in `/admin/constructor` before promoting it. A disabled catalogue is a valid response to the health check.

For a separate native PM2 installation, use `./deploy-raspberry-pi.sh` with its own backup and DATABASE_URL. Both scripts require an empty database or a tracked SQL migration history. If a legacy installation was built only with schema push, reconcile its schema and migration ledger against a backup first. Never mark unverified migrations as applied.

## Migrations

- Back up PostgreSQL before deploying. The existing Raspberry Pi deploy script runs `node scripts/migrate.cjs` before restarting the app. For a separate install, run `npm run migrate` with the intended DATABASE_URL and then start the matching build. Do not start the new server against an unmigrated database.
- `0011a` supplies the promotions table for clean installs before the existing translation migration. `0018` adds set storage, structured order snapshots, an unpaid request flag and a compatibility trigger for the required legacy customer and amount columns. It records and deactivates active legacy builder options. Normal products, uploaded media and order history stay in place.
- `0019` inserts the initial collection once. It preserves any existing document. The seed contains **provisional** euro prices, waxes, scents, surcharges and a limit of six pieces. Review them before accepting requests. Rīta and Prizma are visible for preview only. Review actual product and candle testing before offering pieces for use.
- To return to the previous application, pause writes, run `migrations/rollback/0018_0019_set_studio.sql` with psql and restart the earlier build. This restores legacy visibility while retaining the additional storage, compatibility trigger and snapshots. The runner ignores the rollback subdirectory. Redeployment preserves the latest published catalogue.
- `server/db/baltic-relief.json` holds the current core defaults, with a default GLB and WebP per design under `client/public/sets`. The checked-in SQL snapshot was generated by `node scripts/seed-studio.cjs`. Make ongoing catalogue changes in Admin. Use a new migration for any future schema transformation.

## Workshop

The site submits requests without taking payment. They appear in Admin Orders as pending, with contact details, quoted prices and individual choices. No stock is reserved. Contact the customer to confirm availability, delivery and payment. A request can be cancelled. It does not become a verified paid order, trigger paid Telegram delivery, or authorize production. Existing SumUp callback verification remains available for earlier orders. The storefront always sends request mode. Leave STOREFRONT_ONLINE_PAYMENTS unset. Reintroducing hosted checkout later requires the matching frontend flow, payment copy and verified provider configuration.

Under **Конструктор**, edit the five language fields, price, publication state, ordering, per-item restrictions and preset lines. Use **Опубликовать** to save. A second editor with an outdated revision must refresh before saving. Changing a preset composition requires a matching image. Unavailable presets disappear automatically. The first selection opens in the store and the second is featured on the homepage.

Upload self-contained GLB files with millimetre coordinates, Y up, base at zero and the front toward positive Z. Use a mesh named shade for the fixed ivory diffuser. Set candle wax level and radius in mm. Tray coordinates are X and depth in the original Z-up master, with deck elevation in mm. Only add holder IDs after checking their physical fit. Local files live under /sets/. For new uploads the configured R2 public origin must allow cross-origin GET requests from the storefront. Saved references are included in media deletion checks.

## Checks

Run `npm ci --legacy-peer-deps`, `npm run test:sets`, `node --test tests/*.test.cjs` and `npm run build`. The migration test runs PostgreSQL in memory and does not use a production connection.

On desktop and mobile, open a piece near the end of the shop grid. The 3D preview should open at the top of the page with the example visible. Turn the example off and back on, then use the browser’s Back button. The same card should be in view and have keyboard focus. Repeat after searching for a piece and after opening a set. The shop grid should always show empty casts.

## Daugavpils

Migration `0020_daugavpils.sql` appends the five designs and the preset at `/constructor?set=daugavpils`. Existing IDs keep their current values. The document revision advances once when additions are made. The release fixture is `server/db/daugavpils.json`. Future edits belong in Admin.

The initial five-piece request totals €92 with soy wax and no scent. This is a provisional quote. Review prices and physical samples before fulfilment. The Ø55 × 46 mm candle insert shown in the preview is a visual reference. Require physical fit, candle and heat tests before offering a working candle. The master mould creates only the shell.

If a preset is hidden, check the published size range, availability of all five pieces, the black and natural white finishes, soy wax and the unscented option. The migration keeps existing shop settings. To withdraw the collection, disable the preset and the five pieces in Admin. Keep past order snapshots intact.

## Daugavpils and Tu un es

Apply `0021_valentine_and_daugavpils.sql` after 0020. It updates only matching, unchanged Daugavpils defaults in each language and imports the five Valentine designs and preset. The Daugavpils tray is unchanged. The other four designs now feature Church Hill, the Dvinsk arch, the fortress and a lattice bridge. Their asset URLs are stable, so allow for the one-hour Nginx cache when checking updates.

## Raksti, Orbīta and the revised love set

Apply `0022_raksti_orbita.sql` and then `0023_latvia_love.sql` through the normal migration runner. The first adds eight pieces, the Raksti and Orbīta presets, carmine and amber finishes, and updated helpers for Daugavpils and Tu un es. The second updates each matching default field and each unchanged preset composition. It preserves custom prices, visibility, edited translations and custom preset order. Older internal IDs still identify pieces in saved selections and orders. Keep those IDs when editing the catalogue.

With the original preset order, Raksti now leads the store and Tu un es appears on the homepage. Search the store by set name or open a collection directly.

- `/constructor?set=raksti` includes a carmine Latvia tray, a natural white morning star candle and crown vase, and an amber daisy dish for stud earrings.
- `/constructor?set=valentine` includes a pink tray, a carmine rose candle, a natural white envelope for notes or photos, and a heart keepsake box with a separate rose lid. The GLB mesh `carmine_detail` keeps the seal and rose red when the customer changes the body finish.
- `/constructor?set=daugavpils` and `/constructor?set=orbita` retain their designs from 0022.

Keep `fits` and `seats` in corresponding order for fitted trays. When both arrays have the same length, the preview assigns each piece its own position regardless of selection order. Extra copies appear beside the tray.

The four-piece Raksti quote is €82 and the five-piece Tu un es quote is €92 with unscented soy wax. Confirm provisional prices in Admin. Check physical casts, lid fit, note retention and candle performance before production. To withdraw a collection, disable the preset and its pieces in Admin. Keep past order snapshots intact.

## Veidoli candles

Run the normal migration runner through `0026_veidoli_candles.sql` with the matching web assets. The release adds Skāviens once and updates the unchanged Plīvurs defaults. It retains custom models, edited text, prices, publication settings and saved set IDs. A second run leaves the revision alone. The website continues to use the published studio document.

- `/shop?collection=Veidoli` opens the collection. `/shop?category=candles` also includes both studies.
- `/constructor?piece=76_Plivurs` opens the portrait in natural white. Soy wax in this sample includes the gilt stars visible in the photograph.
- `/constructor?piece=82_Skaviens` opens the ten-finger vessel in antique bronze. Skāviens is the working name. Its 88 × 88 × 114 mm size is a visual estimate from the workshop photographs.
- The four JPEGs in `client/public/sets/veidoli/` keep the original photograph data. A photo selects its corresponding finish where available. To return to the model, select 3D or change the finish or wax. In the 3D view, use the arrows to orbit, plus and minus to zoom and Home to reset.
- Both pieces stay in preview mode. Antique bronze and graphite are display samples for the original unrestricted models. Prices and order options still come from the studio. The digital models are separate from the workshop tooling. Confirm physical dimensions and fits before enabling a new tray position.

The bundled desktop and portrait homepage artwork was composed with image generation from workshop references. The two on-image links are limited to that artwork and published, promoted pieces. An image supplied through Homepage Media takes precedence. The gallery uses published media first. Its 3D filter can also open promoted models directly in the studio.

### Rebuilding web assets

The GLBs and WebP files ship with the website. Normal builds use the checked-in assets. To change the parametric studies, install the JavaScript dependencies as above. In a separate Python 3.12 environment use the following commands from `Shop`.

```sh
python -m pip install numpy==2.6.0 scipy==1.18.1 embreex==4.4.0.post1
python scripts/veidoli/vessels.py
node scripts/veidoli/mineral.mjs
npm run test:sets
npm run build
```

The Python script accepts one model ID to regenerate a single file. It retains the full surface normals during simplification, checks edge pairing and bakes cavity visibility into the vertex colours. The viewer projects the mineral map every 51 mm in model space. Red and green hold slopes and blue holds grain and pore depth. Keep it as linear data.

### Rendering catalogue thumbnails

The optional thumbnail tool needs Playwright and its Chromium headless shell in the asset workstation environment. Set `CHROMIUM_PATH` to select an installed Chromium executable. It uses the website renderer, local catalogue data and local files. It does not need a server or a database connection. Run it from `Shop`.

```sh
node scripts/veidoli/plates.mjs 76_Plivurs 82_Skaviens
node scripts/veidoli/plates.mjs --all
```

By default the 900 × 720 transparent WebP images go to `.cache/plates/sets/` for review. A lamp ID includes all of its lit and unlit shade variants. A preset ID renders the complete set on its fitted tray where available. Every catalogue render leaves the vessels and holders empty. Reserve use examples for the active 3D preview. See [product imagery](atelier-photography.md) for homepage photography and card textures.

To update the checked-in files, add `--write` to the chosen command. Change the asset version in `lampPreviews.ts` when refreshing a model, surface or thumbnail. Recheck `npm run test:sets` and `npm run build` before releasing.
