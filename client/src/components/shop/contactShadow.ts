import * as T from "three";

// Project the actual set onto the table twice, once from underneath for the
// feet, then along the window light. Tighter shadows belong to objects that
// meet the table. The tips of a tall cast leave a much wider penumbra.
// Both masks are baked only when the arrangement changes, never during orbit.
export function createContactShadow(renderer: T.WebGLRenderer, sun: T.Vector3, daylight: boolean) {
  const size = 512;
  const config = { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter } as const;
  const feet = new T.WebGLRenderTarget(size, size, config);
  const light = new T.WebGLRenderTarget(size, size, config);
  const buffer = new T.WebGLRenderTarget(size, size, { ...config, depthBuffer: false });
  const scene = new T.Scene();
  const below = new T.OrthographicCamera(-1, 1, 1, -1, 1, 21);
  below.up.set(0, 0, 1);
  const slope = new T.Vector2(-sun.x / sun.y, -sun.z / sun.y);
  const height = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { base: { value: 0 }, direction: { value: new T.Vector2() } },
    vertexShader: `uniform float base;
      uniform vec2 direction;
      varying float h;
      void main() {
        vec4 p = modelMatrix * vec4(position,1.);
        h = p.y - base;
        p.xz += direction * h;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `uniform vec2 direction;
      varying float h;
      void main() {
        float spread = smoothstep(0., 58., h);
        vec2 weights = dot(direction, direction) == 0.
          ? vec2(exp(-h*.5), exp(-h*.175))
          : vec2(1.-spread, spread);
        gl_FragColor = vec4(weights, 0., 1.);
      }`,
  });
  const plane = new T.PlaneGeometry(1, 1);
  const blur = new T.ShaderMaterial({
    uniforms: {
      src: { value: feet.texture },
      stepUV: { value: new T.Vector2() },
      lod: { value: new T.Vector2() },
    },
    depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 st;
      void main() { st = uv; gl_Position = vec4(position.xy * 2.,0.,1.); }`,
    fragmentShader: `varying vec2 st;
      uniform sampler2D src;
      uniform vec2 stepUV;
      uniform vec2 lod;
      vec2 tap(float d) {
        vec2 step = stepUV * d;
        return vec2(textureLod(src, st + step, lod.x).r, textureLod(src, st + step * 3.4, lod.y).g);
      }
      void main() {
        vec2 sum = tap(0.) * .227027;
        for (int i = 1; i < 5; i++) {
          float weight = i == 1 ? .1945946 : i == 2 ? .1216216 : i == 3 ? .054054 : .016216;
          sum += weight * (tap(float(i)) + tap(-float(i)));
        }
        gl_FragColor = vec4(sum,0.,1.);
      }`,
  });
  const quad = new T.Mesh(plane, blur);
  quad.frustumCulled = false;
  const contact = new T.ShaderMaterial({
    uniforms: {
      feet: { value: feet.texture }, light: { value: daylight ? light.texture : feet.texture },
      crop: { value: new T.Vector3() }, colour: { value: new T.Color(0x301c10) },
      strength: { value: daylight ? 1 : 0 },
    },
    transparent: true, depthWrite: false,
    vertexShader: `varying vec2 st;
      void main() {
        st = vec2(uv.x, 1. - uv.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `varying vec2 st;
      uniform sampler2D feet, light;
      uniform vec3 colour, crop;
      uniform float strength;
      void main() {
        vec2 foot = texture2D(feet, (st - .5) * crop.z + .5 + crop.xy).rg;
        vec2 shade = texture2D(light, st).rg;
        float a = dot(foot, vec2(.64,.36));
        float b = strength * dot(shade, vec2(.23,.135));
        gl_FragColor = vec4(colour, a + b * (1.-a));
        #include <colorspace_fragment>
      }`,
  });
  const ground = new T.Mesh(plane, contact);
  ground.rotation.x = -Math.PI / 2;
  ground.name = "contact";
  let arrangement = "";

  function project(mask: T.WebGLRenderTarget, centre: T.Vector3, span: number, stepMM: number) {
    const half = span * .5;
    Object.assign(below, { left: -half, right: half, bottom: -half, top: half });
    below.position.set(centre.x, height.uniforms.base.value - 1, centre.z);
    below.lookAt(centre);
    below.updateProjectionMatrix();
    renderer.setRenderTarget(mask);
    renderer.render(scene, below);
    // Prefilter at the kernel spacing so broad shadows don't show bands.
    const step = Math.max(1 / size, stepMM / span);
    const lod = Math.log2(step * size);
    blur.uniforms.lod.value.set(lod, lod + Math.log2(3.4));
    blur.uniforms.src.value = mask.texture;
    blur.uniforms.stepUV.value.set(step, 0);
    renderer.setRenderTarget(buffer);
    renderer.render(quad, below);
    blur.uniforms.src.value = buffer.texture;
    blur.uniforms.stepUV.value.set(0, step);
    renderer.setRenderTarget(mask);
    renderer.render(quad, below);
  }

  return {
    addTo(root: T.Group, box: T.Box3, key: string) {
      const centre = box.getCenter(new T.Vector3());
      const extents = box.getSize(new T.Vector3());
      const span = Math.max(extents.x, extents.z) + 52;
      const offset = slope.clone().multiplyScalar(extents.y * .5);
      const middle = centre.clone().add(new T.Vector3(offset.x, 0, offset.y));
      const width = Math.max(extents.x + 2 * Math.abs(offset.x), extents.z + 2 * Math.abs(offset.y)) + 138;
      const changed = arrangement !== key;
      if (changed) {
        const previous = renderer.getRenderTarget();
        const bg = renderer.getClearColor(new T.Color());
        const alpha = renderer.getClearAlpha();
        height.uniforms.base.value = box.min.y;
        below.far = extents.y + 2;
        scene.overrideMaterial = height;
        scene.add(root);
        try {
          renderer.setClearColor(0, 0);
          height.uniforms.direction.value.set(0, 0);
          project(feet, centre, span, .89);
          if (daylight) {
            height.uniforms.direction.value.copy(slope);
            project(light, middle, width, 3.3);
          }
          arrangement = key;
        } finally {
          renderer.setRenderTarget(previous);
          renderer.setClearColor(bg, alpha);
          scene.remove(root);
        }
      }
      ground.position.set(middle.x, box.min.y - .04, middle.z);
      ground.scale.set(width, width, 1);
      contact.uniforms.crop.value.set(offset.x / span, offset.y / span, width / span);
      root.add(ground);
      return changed;
    },
    dispose() {
      for (const resource of [contact, height, blur, plane, buffer, feet, light]) resource.dispose();
    },
  };
}
