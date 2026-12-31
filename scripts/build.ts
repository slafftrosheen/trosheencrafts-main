import { build } from 'esbuild';
import { fileURLToPath } from 'url';
import path from 'path';
import { mkdirSync, readdirSync, statSync } from 'node:fs';
import sharp from 'sharp';
import valentine from '../server/db/valentine.json';
import raksti from '../server/db/raksti.json';
import orbita from '../server/db/orbita.json';
import veidoli from '../server/db/veidoli.json';
import daugavpils from '../server/db/daugavpils.json';
import studio from '../server/db/baltic-relief.json';
import lamps from '../client/src/components/shop/lampViews.json';
import { workshopPhotographs } from '../client/src/components/shop/workshopPhotos';
import { featuredPieces, featuredSets, smallThumbnail } from '../client/src/components/shop/catalogueImages';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function buildServer() {
  // Vite copies public assets separately. Check exact casing even on Windows.
  const dir = path.join(__dirname, '../dist/public/sets');
  const assets = new Set(readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map(name => '/sets/' + name.split(path.sep).join('/')));
  const packs = [studio, daugavpils, valentine, raksti, orbita];
  const pieces = [...packs.flatMap(pack => pack.pieces), ...veidoli.pieces];
  const plates = [...pieces, ...packs.flatMap(pack => pack.presets)].map(item => item.image);
  const expected = new Set([
    ...pieces.map(piece => piece.model), ...plates,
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
  // Keep the 900 px source for high-density screens and derive the picker
  // size from it, so both versions always show the same empty model.
  mkdirSync(path.join(dir, 'small'), { recursive: true });
  for (const plate of plates) {
    const target = smallThumbnail(plate);
    if (!target) throw new Error('Invalid catalogue thumbnail ' + plate);
    await sharp(path.join(dir, '..', plate)).resize(450, 360)
      .webp({ quality: 90, alphaQuality: 98 }).toFile(path.join(dir, '..', target));
  }
  const photographs = [...featuredPieces, ...featuredSets, 'care'].flatMap(id => [id + '.webp', id + '-sm.webp']);
  const prints = ['card-forest.webp', 'card-river.webp', 'card-sea.webp'];
  for (const [folder, images] of Object.entries({ editorial: photographs, atelier: prints })) {
    const directory = path.join(__dirname, '../dist/public', folder);
    const files = new Set(readdirSync(directory));
    for (const name of images) {
      if (!files.has(name) || !statSync(path.join(directory, name)).size) {
        throw new Error('Missing built image ' + folder + '/' + name);
      }
    }
  }
  console.log('Verified ' + expected.size + ' catalogue assets, ' + photographs.length + ' editorial images and ' + prints.length + ' card textures. Built ' + plates.length + ' thumbnails.');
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
