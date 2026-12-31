// Jets d'eau : des gouttes qui montent et retombent (calculees sur la carte graphique), un peu de brume et des ronds a la surface.
import * as THREE from '../vendor/three.module.min.js';

/** jets = [[x, y, z, hauteur], ...]. Rend set(t, hauteur(i)) a appeler a chaque image. `sol` : decalage des ronds par rapport a la buse. */
export function voda(scene, jets, { sol = .04, gouttes = 110, brume = 8 } = {}) {
  const N = jets.length, P = [], S = [], J = [];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  jets.forEach(([x, y, z, h], i) => { for (let k = 0; k < gouttes + brume; k++) { P.push(x, y, z); S.push((k % gouttes) / gouttes + rnd() * .02, rnd() * 6.2832, Math.sqrt(rnd()), k < gouttes ? 0 : 1); J.push(i, 2 * Math.sqrt(2 * Math.max(h, .5) / 9.8) * 1.15); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 4)); g.setAttribute('aJ', new THREE.Float32BufferAttribute(J, 2));
  const H = new Float32Array(N), U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uT: { value: 0 }, uPx: { value: 500 }, uH: { value: H } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, fog: true, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aS; attribute vec2 aJ; uniform float uT, uPx; uniform float uH[${N}]; varying float vA, vB;
      #include <fog_pars_vertex>
      void main() { float h = uH[int(aJ.x + .5)], s = fract(uT / aJ.y + aS.x); vB = aS.w;
        vec3 p = position; float ec = (.04 + .1 * h) * aS.z;
        if (vB < .5) { p.y += h * 4. * s * (1. - s) * (1. - .12 * aS.z); p.xz += vec2(cos(aS.y), sin(aS.y)) * ec * (.25 + 1.6 * s * s); vA = .9 - .45 * s; }
        else { p.y += h * (.8 + .25 * aS.z) - s * .9; p.xz += vec2(cos(aS.y), sin(aS.y)) * ec * (1. + 3. * s); vA = .16 * sin(3.1416 * s); }
        vec4 mvPosition = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = min(64., uPx * (vB < .5 ? .1 + .09 * aS.z + .05 * s : .9) / max(.5, -mvPosition.z));
        #include <fog_vertex>
      }`,
    fragmentShader: `varying float vA, vB;
      #include <fog_pars_fragment>
      void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = vB < .5 ? length(c * vec2(1.7, 1.)) : length(c); if (d > 1.) discard;
        gl_FragColor = vec4(mix(vec3(.78, .9, 1.), vec3(1.), 1. - d), vA * (vB < .5 ? smoothstep(1., .35, d) : 1. - d));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; const v = new THREE.Vector2(); pts.onBeforeRender = (rd) => { rd.getDrawingBufferSize(v); U.uPx.value = v.y * .8; }; scene.add(pts);
  // les ronds : trois par jet, qui grandissent puis s'effacent
  const ring = new THREE.RingGeometry(.8, 1, 20).rotateX(-Math.PI / 2), ronds = [0, 1, 2].map((k) => { const m = new THREE.InstancedMesh(ring, new THREE.MeshBasicMaterial({ color: 0xeaf7ff, transparent: true, depthWrite: false, opacity: .4 }), N); m.frustumCulled = false; scene.add(m); return m; }), M = new THREE.Matrix4();
  return (t, haut) => {
    U.uT.value = t % 3600; for (let i = 0; i < N; i++) H[i] = haut ? haut(i) : jets[i][3] * (.8 + .2 * Math.sin(t * 2.3 + i * 1.7));
    ronds.forEach((m, k) => { const s = (t * .7 + k / 3) % 1; m.material.opacity = .45 * (1 - s); jets.forEach(([x, y, z], i) => { const R = (.15 + s) * (.35 + .16 * H[i]); m.setMatrixAt(i, M.makeScale(R, 1, R).setPosition(x, y + sol, z)); }); m.instanceMatrix.needsUpdate = true; });
  };
}
