// Encode the generated surface in the same Meshopt layout as the workshop GLBs.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { MeshoptEncoder as encoder, MeshoptSimplifier as simplify } from "meshoptimizer";

const [, , mode, work, name, directory] = process.argv;
function read(file, Type) {
  const b = readFileSync(path.join(work, file));
  return new Type(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}

const xyz = read("points", Float32Array);
const indices = read("indices", Uint32Array);
if (mode === "simplify") {
  await simplify.ready;
  simplify.useExperimentalFeatures = true;
  const count = xyz.length / 3;
  const locked = new Uint8Array(count);
  // Keep the tight return at the bottom of the portrait's scalloped lip.
  // A collapse across it can fold an otherwise watertight strip back on itself.
  if (name === "76_Plivurs") {
    for (let i = 0; i < count; i++) {
      const y = xyz[3*i + 1], z = xyz[3*i + 2];
      if (y >= 44 && y <= 48 && z > 34 && xyz[3*i] < 0) locked[i] = 1;
    }
  }
  for (let k = 0; k < 3; k++) {
    let lo = 0, hi = 0;
    for (let i = 1; i < count; i++) {
      if (xyz[i*3+k] < xyz[lo*3+k]) lo = i;
      if (xyz[i*3+k] > xyz[hi*3+k]) hi = i;
    }
    locked[lo] = locked[hi] = 1;
  }
  const [small] = simplify.simplifyWithAttributes(indices, xyz, 3,
    new Float32Array(count), 1, [0], locked, 117000*3, 0.035, ["ErrorAbsolute"]);
  writeFileSync(path.join(work, "reduced"), small);
} else if (mode === "encode") {
  await encoder.ready;
  const [order, count] = encoder.reorderMesh(indices, true, false);
  const reorder = (values, stride) => {
    const out = new values.constructor(count * stride);
    order.forEach((newIndex, i) => {
      if (newIndex !== 0xffffffff) out.set(values.subarray(i*stride, (i+1)*stride), newIndex*stride);
    });
    return out;
  };
  const compressed = "EXT_meshopt_compression";
  const required = [compressed, "KHR_mesh_quantization"];
  const views = [], accessors = [], chunks = [];
  let length = 0, unpacked = 0;
  const pad = (b, c = 0) => Buffer.concat([b, Buffer.alloc((4-b.length%4)%4, c)]);
  function pack(arr, byteStride, componentType, type, extras = {}) {
    const count = arr.byteLength / byteStride;
    const mesh = type === "SCALAR";
    const mode = mesh ? "TRIANGLES" : "ATTRIBUTES";
    const bytes = encoder.encodeGltfBuffer(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength),
      count, byteStride, mode);
    const view = {buffer: 1, byteOffset: unpacked, byteLength: arr.byteLength,
      target: mesh ? 34963 : 34962, extensions: {
        [compressed]: {buffer: 0, byteOffset: length, byteLength: bytes.byteLength, byteStride, count, mode},
      }};
    if (!mesh) view.byteStride = byteStride;
    const chunk = pad(Buffer.from(bytes));
    chunks.push(chunk);
    length += chunk.length;
    unpacked += (arr.byteLength + 3) & ~3;
    const bufferView = views.push(view) - 1;
    return accessors.push({bufferView, componentType, count, type, ...extras}) - 1;
  }
  const bounds = JSON.parse(readFileSync(path.join(work, "bounds.json")));
  const attributes = {
    POSITION: pack(reorder(xyz, 3), 12, 5126, "VEC3", bounds),
    NORMAL: pack(reorder(read("normals", Int16Array), 4), 8, 5122, "VEC3", {normalized:true}),
    COLOR_0: pack(reorder(read("color", Uint8Array), 4), 4, 5121, "VEC3", {normalized:true}),
  };
  const index = count < 65535 ? pack(Uint16Array.from(indices), 2, 5123, "SCALAR")
    : pack(indices, 4, 5125, "SCALAR");
  const document = {
    asset: {version: "2.0", generator: "Trosheen Studio | Veidoli"},
    extensionsUsed: required, extensionsRequired: required,
    scene: 0, scenes: [{name, nodes:[0]}],
    nodes: [{name: "Trosheen_" + name, mesh: 0, extras: {trosheenVisibility:true}}],
    meshes: [{primitives: [{attributes, indices: index}]}],
    accessors, bufferViews: views,
    buffers: [{byteLength:length},{byteLength:unpacked, extensions:{[compressed]:{fallback:true}}}],
  };
  const json = pad(Buffer.from(JSON.stringify(document)), 32);
  const word = n => {const b = Buffer.alloc(4); b.writeUInt32LE(n); return b;};
  writeFileSync(path.join(directory, name + ".glb"), Buffer.concat([
    Buffer.from("glTF"), word(2), word(28+json.length+length), word(json.length),
    Buffer.from("JSON"), json, word(length), Buffer.from("BIN\0"), ...chunks,
  ]));
} else throw new Error("Expected simplify or encode");
