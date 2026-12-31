import * as T from "three";
import type { Finish } from "../../../../shared/setStudio";
import { antiqueBronze, graphite } from "./castFinish";

// The painted seal and rose keep their fixed colour when the body changes.
export const carmineDetail = { color: "#922d40", accent: "#922d40", texture: "plain" } as const;

// The authored meshes have no shared UV layout. Project in local millimetres
// so pores follow the cast through an orbit, zoom or move onto a tray.
export function castMaterial(f: Pick<Finish, "color" | "accent" | "texture"> & Partial<Pick<Finish, "surface" | "id">>,
  pattern: T.Texture, mineral: T.Texture, visibility: boolean, grain = 1) {
  const bronze = f.id === antiqueBronze.id || f.id === graphite.id;
  const painted = f === carmineDetail;
  const plain = f.texture === "plain" && !bronze && !painted;
  const material = new T.MeshStandardMaterial({
    roughness: f.surface?.roughness ?? (plain ? .625 : bronze ? .34 : painted ? .43 : .46),
    metalness: f.surface?.metalness ?? (bronze ? .79 : 0),
    vertexColors: visibility,
  });
  const technique = bronze ? "BRONZE" : plain ? "STONE" : painted ? "PAINT" : "VEIN";
  material.customProgramCacheKey = () => "cast-" + technique + (visibility ? "-ao" : "");
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      pigment: { value: new T.Color(f.color) },
      accent: { value: new T.Color(f.accent) },
      finishMap: { value: pattern },
      mineralMap: { value: mineral },
      finishScale: { value: (f.surface?.textureScale ?? 100) / 100 },
      grainAmount: { value: grain * (f.surface?.grain ?? 100) / 100 },
    });
    const varyings = "varying vec3 pointMM; varying vec3 castAxis;\n";
    shader.vertexShader = varyings + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\npointMM = position; castAxis = normal;",
    );
    shader.fragmentShader = varyings + `
      #define CAST_${technique}
      uniform mat3 normalMatrix;
      uniform vec3 pigment;
      uniform vec3 accent;
      uniform sampler2D finishMap;
      uniform sampler2D mineralMap;
      uniform float grainAmount, finishScale;
    ` + shader.fragmentShader.replace("#include <color_fragment>", `
      vec3 axis = normalize(castAxis);
      vec3 k = pow(abs(axis), vec3(4.));
      k /= max(dot(k, vec3(1.)), 0.00001);
      vec3 p = pointMM / (127. * finishScale);
      vec3 pattern = k.x * texture2D(finishMap, p.yz).rgb
                   + k.y * texture2D(finishMap, p.xz).rgb
                   + k.z * texture2D(finishMap, p.xy).rgb;

      // A 51 mm tile holds many grains and a few larger air pinholes.
      // Blend the three slope fields in object space before taking their
      // tangent component. This keeps the highlights continuous on curves.
      vec3 q = pointMM / 51.;
      vec3 a = texture2D(mineralMap, q.yz).rgb - .5;
      vec3 b = texture2D(mineralMap, q.xz).rgb - .5;
      vec3 c = texture2D(mineralMap, q.xy).rgb - .5;
      vec3 slope = k.x * vec3(0.,a.rg) + k.y * vec3(b.r,0.,b.g) + k.z * vec3(c.rg,0.);
      // The form is cast in one pour. Cross the fine field with a second
      // mineral size to break up repeats across the wide tray surfaces.
      vec3 coarse = pointMM / 89. + vec3(.51,.21,.76);
      vec3 fleck = k.x * texture2D(mineralMap, coarse.zy).rgb
                 + k.y * texture2D(mineralMap, coarse.zx).rgb
                 + k.z * texture2D(mineralMap, coarse.yx).rgb - .5;
      float grit = grainAmount * (dot(k,vec3(a.b,b.b,c.b)) + fleck.b*.37);
      float pores = smoothstep(.10,.34,-grit);
      float sky = ${visibility ? "vColor.r" : "1."};
      float veins = 0.;
      #ifdef CAST_BRONZE
        // Burnished ridges pick up warm metal. Patina settles into the folds.
        float rub = smoothstep(.04, .94, .55 + (pattern.r-.55)*.54 + grit*.25 + (sky-.98)*1.35);
        diffuseColor.rgb = mix(pigment, accent, .024 + .51*rub*rub);
      #elif defined(CAST_PAINT)
        diffuseColor.rgb = pigment;
      #elif defined(CAST_STONE)
        diffuseColor.rgb = pigment * (.865 + .27 * pattern.r);
      #else
        veins = smoothstep(.085, .88, pattern.r + .13 * pattern.g);
        diffuseColor.rgb = mix(pigment * (.79 + .4 * pattern.b), accent, veins);
      #endif
      diffuseColor.rgb *= clamp(1. + grit*.43 - pores*.19, .45, 1.38);
    `).replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor - .18*veins - .33*grit + .09*pores, .12, 1.);
    `).replace("#include <metalnessmap_fragment>", `
      #include <metalnessmap_fragment>
      metalnessFactor = min(1.,metalnessFactor + veins*.66);
    `).replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      vec3 relief = grainAmount * (slope - axis * dot(slope, axis));
      normal = normalize(normal + normalMatrix * relief * ${plain ? ".79" : bronze ? ".27" : ".52"});
    `).replace("#include <aomap_fragment>", `
      #include <aomap_fragment>
      // Let the broad studio reflections describe the curve of a dark cast.
      // Lifting only the reflected light keeps the pigment and pores intact.
      #ifdef CAST_BRONZE
        reflectedLight.indirectSpecular *= 1.74;
      #else
        reflectedLight.indirectSpecular *= mix(1.05, 2.45, 1. - smoothstep(.015,.20,dot(pigment,vec3(.2126,.7152,.0722))));
      #endif
      reflectedLight.indirectDiffuse *= sky;
      reflectedLight.indirectSpecular *= sky;
      // Keep direct light from bleeding through small recesses below the
      // shadow kernel's resolution, using the visibility baked into the mesh.
      float opening = smoothstep(.31, .88, sky);
      reflectedLight.directDiffuse *= mix(.12, 1., opening);
      reflectedLight.directSpecular *= opening;
    `);
  };
  return material;
}
