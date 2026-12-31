import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ResolvedLine } from "../../../../shared/setStudio";

const wickAngle = .32;

function woodenWick() {
  const mat = new T.MeshStandardMaterial({ color: 0x703322, roughness: .8 });
  mat.onBeforeCompile = shader => {
    shader.vertexShader = "varying vec3 wood;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nwood = position;",
    );
    shader.fragmentShader = "varying vec3 wood;\n" + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `float fibre = wood.x*28. + sin(wood.y*.5 + wood.x)*.58 + 1.22*sin(wood.x*3.4);
       float growth = .83 + .12*sin(fibre) + .17*sin(fibre*.41 + sin(fibre*.257))
                    + .16*sin(fibre*.088 + .6) + .05*sin(wood.y*3.1 + fibre*1.72);
       diffuseColor.rgb *= growth * mix(.4, 1., smoothstep(-3., .2, wood.y));`,
    );
  };
  return mat;
}

function waxMaterial(color: string, radius: number) {
  const mat = new T.MeshStandardMaterial({
    color, roughness: .4, emissive: color, emissiveIntensity: .055,
  });
  mat.onBeforeCompile = shader => {
    shader.uniforms.wellRadius = { value: radius };
    shader.vertexShader = "varying vec2 pour;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\npour = position.xz;",
    );
    shader.fragmentShader = "varying vec2 pour; uniform float wellRadius; uniform mat3 normalMatrix;\n" + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `// Soft contact at the circular wall and where the wood enters the wax.
       float r = length(pour);
       vec2 p = mat2(.94924, .31457, -.31457, .94924) * pour * wellRadius;
       float contact = length(max(abs(p) - vec2(5.5,.6), vec2(0.)));
       float swirl = sin(1.63*p.x + .7*sin(p.y)) * sin(1.11*p.y + .87*cos(p.x));
       float pool = .86 + .07*smoothstep(0., .4, r) + .01*swirl;
       pool *= 1. - .4*smoothstep(.69, 1., r);
       pool *= 1. - .56*exp(-contact*.65);
       diffuseColor.rgb *= pool * mix(vec3(1.,.945,.84), vec3(1.), smoothstep(.5,.97,pool));`,
    ).replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      normal = normalize(normal + normalMatrix * vec3(.016*swirl, 0., .013*sin(1.25*p.y - .59*p.x)));
    `);
  };
  return mat;
}

// The flat gilt flecks in the ivory workshop photograph. A single mesh shares
// the wax coordinate system so these stay on the surface as the piece turns.
function stars() {
  const points = [
    [-24, -10, 1.8], [-15, -16, 1.5], [-9, -18, 2.1], [1, -22, 1.6],
    [4, -15, 2.2], [12, -12, 1.8], [16, -14, 1.7], [19, -10, 2],
    [-13, -4, 2.25], [-11, -7, 1.43], [-20, 6, 1.5], [-9, 9, 1.95],
    [14, 9, 1.35], [7, 21, 1.7], [-16, 16, 1.6],
  ];
  const shapes = points.map(([x, z, size], i) => {
    const shape = new T.Shape();
    for (let j = 0; j < 10; j++) {
      const angle = j * Math.PI / 5 + i * 1.91;
      const r = (j % 2 ? size * .46 : size) * (1 + .068 * Math.sin(i * 83.3 + j * 42.8));
      const u = x + r * Math.cos(angle), v = -z + r * Math.sin(angle);
      if (j === 0) shape.moveTo(u, v);
      else shape.lineTo(u, v);
    }
    shape.closePath();
    return shape;
  });
  const foil = new T.ExtrudeGeometry(shapes, {
    depth: .05, bevelEnabled: true, bevelSize: .065, bevelThickness: .048, bevelSegments: 1,
  }).rotateX(-Math.PI / 2);
  const vertices = foil.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const bend = .078 * Math.sin(2.93 * vertices.getX(i)) * Math.cos(1.9 * vertices.getZ(i));
    vertices.setY(i, vertices.getY(i) + bend);
  }
  foil.computeVertexNormals();
  return foil;
}

export function createCandleDetails() {
  // A low meniscus catches the light where the wax meets the wall.
  const fill = new T.LatheGeometry([
    [1, -3.4], [1, .36], [.997, .46], [.992, .32], [.98, .13],
    [.95, .04], [.88, 0], [.35, 0], [.16, -.09], [0, -.2],
  ].map(([x, y]) => new T.Vector2(x, y)), 144);
  const sliver = new RoundedBoxGeometry(11, 7.6, 1.2, 2, .19);
  let flecks: T.ExtrudeGeometry | undefined;
  return {
    addTo(group: T.Group, { p, w, f }: ResolvedLine) {
      if (!w || !p.candle) return;
      const wax = new T.Mesh(fill, waxMaterial(w.color, p.waxRadius));
      // Overlap the cavity by a fraction of a millimetre. This covers the
      // triangulated edge at the waterline without changing the usable radius.
      const radius = p.waxRadius + .16;
      wax.scale.set(radius, 1, radius);
      wax.position.y = p.waxLevel;
      const wick = new T.Mesh(sliver, woodenWick());
      wick.rotation.y = wickAngle;
      wick.position.y = p.waxLevel + 3.2;
      group.add(wax, wick);
      if (p.waxRadius >= 31 && (p.display?.stars ?? (p.preview && p.model === "/sets/76_Plivurs.glb" &&
          f.id === "natural-white" && w.id === "soy"))) {
        const gold = new T.Mesh(flecks ??= stars(), new T.MeshStandardMaterial({
          color: 0xd7900b, metalness: .63, roughness: .33,
        }));
        gold.position.y = p.waxLevel;
        group.add(gold);
      }
    },
    dispose() {
      fill.dispose();
      sliver.dispose();
      flecks?.dispose();
    },
  };
}
