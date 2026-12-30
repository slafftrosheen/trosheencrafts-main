// Tileable material data, not a photograph. Red/green encode surface slopes.
// Blue encodes aggregate, pinholes and local variation in the polish.
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const size = 768, pixels = size * size;
let seed = 169331;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

const height = new Float32Array(pixels), grain = new Float32Array(pixels);
const wrap = (i) => (i + size) % size;
const texel = (x,y) => wrap(y)*size + wrap(x);
const smooth = (t) => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;
function addNoise(period, relief, tint) {
  const values = Float32Array.from({ length: period*period }, () => random() - .5);
  const at = (x,y) => values[(y%period)*period + x%period];
  for (let i = 0; i < pixels; i++) {
    const x = (i%size)*period/size, y = Math.floor(i/size)*period/size;
    const u = Math.floor(x), v = Math.floor(y);
    const t = smooth(x-u);
    const d = mix(mix(at(u,v),at(u+1,v),t),mix(at(u,v+1),at(u+1,v+1),t),smooth(y-v));
    height[i] += relief*d;
    grain[i] += tint*d;
  }
}

// Low ripples in the cast, individual grains, and a dry microstructure.
addNoise(7, 2.4, .13);
addNoise(31, .75, .12);
addNoise(88, .46, .10);
addNoise(221, .32, .14);
addNoise(512, .20, .17);
addNoise(768, .12, .17);
for (let i=0; i<4350; i++) {
  const x = size*random(), y = size*random(), angle = random()*Math.PI;
  const scale = .68 + random()*.51;
  const r = .55 + 3.9*random()**6;
  const cavity = random() < .72;
  const strength = .45 + random()*.55;
  const pad = Math.ceil(2*r);
  for(let u = Math.floor(x)-pad; u<=x+pad; u++){
    for(let v = Math.floor(y)-pad; v<=y+pad; v++){
      const dx = (u-x)*Math.cos(angle)+(v-y)*Math.sin(angle);
      const dy = (v-y)*Math.cos(angle)-(u-x)*Math.sin(angle);
      const t = Math.hypot(dx, dy / scale)/r;
      const j = texel(u,v);
      const hole = Math.exp(-1.95*t*t);
      const edge = Math.exp(-20*(t-1)**2);
      height[j] += strength*r*(cavity ? .064*edge-.67*hole : .13*hole);
      grain[j] += strength*(cavity ? -.48*hole+.045*edge : .38*hole);
    }
  }
}

const data = Buffer.alloc(pixels*3);
const byte = f => Math.round(255*Math.max(0, Math.min(1, .5+f)));
for(let i = 0; i<pixels; i++) {
  const x = i%size, y = Math.floor(i/size);
  data[3*i] = byte(.47*(height[texel(x-1,y)]-height[texel(x+1,y)]));
  data[3*i+1] = byte(.47*(height[texel(x,y-1)]-height[texel(x,y+1)]));
  data[3*i+2] = byte(grain[i]);
}
const dir = fileURLToPath(new URL("../../client/public/sets/", import.meta.url));
await sharp(data, {raw: {width:size,height:size,channels:3}})
  .webp({quality:92, smartSubsample:true, effort:6}).toFile(dir + "mineral.webp");

// Translucent grain for the finish picker. CSS supplies the live pigment.
const chip = 120, speckle = Buffer.alloc(chip*chip*4);
for(let y=0; y<chip; y++) {
  for(let x=0; x<chip; x++) {
    const u = x/chip - .5, v = y/chip - .5;
    const amount = .24*Math.exp(-10*((u+.21)**2+(v+.25)**2))
      - .42*(u*u+v*v) + grain[y*size+x]*1.3 + .35*(random()-.5);
    const offset = (y*chip+x)*4;
    speckle.fill(amount > 0 ? 255 : 34, offset, offset+3);
    speckle[offset+3] = 255*Math.min(Math.abs(amount),.84);
  }
}
await sharp(speckle, {raw: {width:chip,height:chip,channels:4}})
  .webp({quality:84}).toFile(dir + "swatch.webp");
