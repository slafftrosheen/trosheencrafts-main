import { build } from 'esbuild';
import { fileURLToPath } from 'url';
import path from 'path';
import { readdirSync, statSync } from 'node:fs';
import valentine from '../server/db/valentine.json';
import raksti from '../server/db/raksti.json';
import orbita from '../server/db/orbita.json';
import veidoli from '../server/db/veidoli.json';
import daugavpils from '../server/db/daugavpils.json';
import studio from '../server/db/baltic-relief.json';
import lamps from '../client/src/components/shop/lampViews.json';
import { workshopPhotographs } from '../client/src/components/shop/workshopPhotos';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function buildServer() {
  // Vite copies public assets separately. Check exact casing even on Windows.
  const dir = path.join(__dirname, '../dist/public/sets');
  const assets = new Set(readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map(name => '/sets/' + name.split(path.sep).join('/')));
  const expected = new Set([
    ...[...studio.pieces, ...daugavpils.pieces, ...valentine.pieces, ...raksti.pieces, ...orbita.pieces, ...veidoli.pieces].flatMap(piece => [piece.model, piece.image]),
    ...[...studio.presets, ...daugavpils.presets, ...valentine.presets, ...raksti.presets, ...orbita.presets].map(preset => preset.image),
    '/sets/mineral.webp', '/sets/swatch.webp',
    ...Object.values(workshopPhotographs).flat().map(photo => photo.src),
    ...studio.finishes.map(f => '/sets/' + (f.texture === 'plain' ? 'grain' : f.texture) + '.png'),
    ...Object.values(lamps).flat().flatMap(v => [v.model, v.image, v.image.replace(/\.webp$/, '_lit.webp')]),
  ]);
  for (const asset of expected) {
    if (!assets.has(asset) || !statSync(path.join(dir, asset.slice('/sets/'.length))).size) {
      throw new Error('Missing built catalogue asset: ' + asset);
    }
  }
  const atelier = path.join(__dirname, '../dist/public/atelier');
  const scenes = new Set(readdirSync(atelier));
  const images = [
    ...[studio, daugavpils, valentine, raksti, orbita].flatMap(pack => [...pack.pieces, ...pack.presets]),
    ...veidoli.pieces,
  ].flatMap(entry => [entry.id + '.webp', entry.id + '-sm.webp']);
  images.push('card-forest.webp', 'card-river.webp', 'card-sea.webp');
  for (const name of images) {
    if (!scenes.has(name) || !statSync(path.join(atelier, name)).size) {
      throw new Error('Missing built atelier image ' + name);
    }
  }
  console.log('Verified ' + expected.size + ' catalogue assets and ' + images.length + ' atelier images.');
  console.log('Building server...');
  
  await build({
    entryPoints: [path.join(__dirname, '../server/index.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    outfile: 'dist/index.cjs',
    external: [
      'express',
      'pg',
      'bcryptjs',
      'passport',
      'passport-local',
      'drizzle-orm',
      'stripe',
      'multer',
      'connect-pg-simple',
      'express-session',
      'express-rate-limit',
      'nodemailer',
      'postgres',
      'dotenv',
      'sharp'
    ],
    minify: true,
    sourcemap: true,
  });
  
  console.log('Server built successfully!');
}

buildServer().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
