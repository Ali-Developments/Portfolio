import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { DESTINATIONS } from "../config/destinations.ts";
import { ORBITS, SIGNAL_LINKS } from "../config/orbital.ts";
import { readdirSync, readFileSync } from "node:fs";
import { FLAGSHIP_CASE_STUDIES } from "../config/case-studies.ts";
import { PRODUCTION_HYBRID_VARIATION, VARIATION_LIST } from "../config/motion.ts";
import { getSceneMetricsForViewport } from "../lib/webgl.ts";
import {
  createEllipticalTubeGeometry, createOrbitQuaternion, evaluateOrbitPoint,
  integratedVelocity, getSemiMinorAxis, orbitProgress, projectOrbitPoint2D, sampleOrbitPoints2D,
} from "../lib/orbital-math.ts";

function near(a, b, epsilon = 1e-6) {
  assert.ok(Math.abs(a - b) < epsilon, `${a} differs from ${b}`);
}

test("shortcut, label and signal indices match the six orbits", () => {
  assert.equal(new Set(DESTINATIONS.map(d => d.id)).size, 6);
  assert.deepEqual(DESTINATIONS.map(d => d.shortcutKey), [..."123456"]);
  assert.deepEqual(ORBITS.map(o => o.destinationId), DESTINATIONS.map(d => d.id));
  for (const [i, j] of SIGNAL_LINKS) assert.ok(i !== j && ORBITS[i] && ORBITS[j]);
  assert.deepEqual(VARIATION_LIST.map(v => v.id), ["elegant", "living", "cinematic"]);
});

test("eccentricity clamps before the ellipse degenerates", () => {
  near(getSemiMinorAxis(3, -1), 3);
  for (const e of [0.96, 1, 4, Infinity]) near(getSemiMinorAxis(3, e), 0.84);
});

test("clockwise and multi-turn angles map to the same shader UV", () => {
  for (const turns of [-500, -1, 0, 123]) {
    near(orbitProgress((turns - 0.25) * 2 * Math.PI), 0.75);
  }
  near(orbitProgress(-2 * Math.PI), 0);
});

test("inclination, plane rotation and precession follow ZXY order", () => {
  const [x, y, z] = [0.3, -0.4, 1.2];
  const q = createOrbitQuaternion(x, y, z);
  const expected = new Vector3(3, 0, 0)
    .applyAxisAngle(new Vector3(0, 1, 0), y)
    .applyAxisAngle(new Vector3(1, 0, 0), x)
    .applyAxisAngle(new Vector3(0, 0, 1), z);
  near(evaluateOrbitPoint(new Vector3(), 3, 2, q, 0).distanceTo(expected), 0);
});

test("local ellipse invariant and SVG perspective match a Three camera", () => {
  const camera = new PerspectiveCamera(2 * Math.atan(220 / (48 * 9.4)) * 180 / Math.PI,
    560 / 440, 0.1, 60);
  camera.position.z = 9.4;
  camera.updateMatrixWorld();
  for (const o of ORBITS) {
    const q = createOrbitQuaternion(o.inclination, o.precession, o.rotation);
    const b = getSemiMinorAxis(o.radius, o.eccentricity);
    for (const t of [0, 1.5, -3, o.phaseOffset]) {
      const point = new Vector3();
      assert.equal(evaluateOrbitPoint(point, o.radius, b, q, t), point);
      const local = point.clone().applyQuaternion(q.clone().invert());
      near(local.z, 0);
      near((local.x / o.radius) ** 2 + (local.y / b) ** 2, 1);
      const svg = projectOrbitPoint2D(o, t, 48, 280, 220);
      point.project(camera);
      near(svg.x, (1 + point.x) * 280);
      near(svg.y, (1 - point.y) * 220);
    }
    assert.ok(sampleOrbitPoints2D(o).endsWith(" Z"));
  }
});

test("both tube seams close, normals point outward and winding agrees", () => {
  for (const o of [...ORBITS, { ...ORBITS[0], eccentricity: 1 }]) {
    const g = createEllipticalTubeGeometry(o, 0.005, 112, 6);
    const read = (name, i) => new Vector3().fromBufferAttribute(g.attributes[name], i);
    const p = i => read("position", i);
    const n = i => read("normal", i);
    const q = createOrbitQuaternion(o.inclination, o.precession, o.rotation);
    for (let i = 0; i <= 112; i++) {
      const center = evaluateOrbitPoint(new Vector3(), o.radius,
        getSemiMinorAxis(o.radius, o.eccentricity), q, Math.PI * 2 * i / 112);
      for (let j = 0; j <= 6; j++) {
        const k = i * 7 + j;
        near(n(k).length(), 1);
        near(center.clone().addScaledVector(n(k), 0.005).distanceTo(p(k)), 0);
        const seam = (i % 112) * 7 + (j % 6);
        near(p(k).distanceTo(p(seam)), 0);
        near(n(k).distanceTo(n(seam)), 0);
      }
    }
    const indices = g.index.array;
    assert.equal(indices.length, 112 * 6 * 6);
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i], b = indices[i + 1], c = indices[i + 2];
      const cross = p(b).sub(p(a)).cross(p(c).sub(p(a)));
      assert.ok(cross.dot(n(a)) > 0);
    }
    g.dispose();
  }
});

test("hover travel is independent of frame partitioning", () => {
  for (const fps of [30, 60, 144, 240]) {
    let velocity = 1, distance = 0;
    for (let i = 0; i < fps; i++) {
      distance += integratedVelocity(velocity, 0.08, 1 / fps, 6.5);
      velocity += (0.08 - velocity) * (1 - Math.exp(-6.5 / fps));
    }
    near(distance, integratedVelocity(1, 0.08, 1, 6.5), 1e-12);
  }
});

test("portrait framing and tier boundaries", () => {
  const metrics = width => getSceneMetricsForViewport(width, 844);
  assert.equal(metrics(390).cameraPosition[2], 16.4);
  assert.deepEqual([767, 768, 1099, 1100].map(w => metrics(w).tier),
    ["mobile", "tablet", "tablet", "desktop"]);
});

test("production combines formation, signals and core evolution", () => {
  const hybrid = PRODUCTION_HYBRID_VARIATION;
  assert.ok(hybrid.enableCinematicIntro && hybrid.enableSignals);
  assert.ok(hybrid.coreEvolutionAmplitude > 0);
});

test("orbital shortcuts resolve to the six approved routes and branded studies", () => {
  assert.deepEqual(DESTINATIONS.map(d => d.href), [
    "/work/petronarm-ai", "/work/devsim-ai", "/work/studentops-ai",
    "/expertise", "/about", "/contact",
  ]);
  assert.equal(FLAGSHIP_CASE_STUDIES.length, 3);
  for (const study of FLAGSHIP_CASE_STUDIES) {
    const dest = DESTINATIONS.find(d => d.id === study.destinationId);
    assert.equal(dest.name, study.name);
    assert.equal(dest.href, "/work/" + study.slug);
  }
  assert.equal(DESTINATIONS[0].name, "PetroNarm AI");
});

test("only the approved thumbnails and fast-start MP4s are public", () => {
  const assets = readdirSync("public", { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => (entry.parentPath + "/" + entry.name).replaceAll("\\", "/").slice(6));
  const demos = FLAGSHIP_CASE_STUDIES.filter(s => s.localVideoSrc);
  assert.deepEqual(demos.map(s => s.slug).sort(), ["devsim-ai", "studentops-ai"]);
  assert.deepEqual(assets.sort(), demos.flatMap(s => [s.demoThumbnailSrc, s.localVideoSrc]).sort());
  for (const demo of demos) {
    assert.equal(demo.localVideoSrc, "/videos/" + demo.slug + ".mp4");
    const bytes = readFileSync("public" + demo.localVideoSrc);
    assert.ok(bytes.length < 25 * 1024 ** 2);
    assert.ok(bytes.indexOf("moov") > 0 && bytes.indexOf("moov") < bytes.indexOf("mdat"));
  }
});
