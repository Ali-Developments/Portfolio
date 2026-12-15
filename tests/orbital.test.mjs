import { test } from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import {
  ASK_ALI_CORE_DESTINATION,
  CANALIX_CORE_DESTINATION,
  DESTINATIONS,
} from "../config/destinations.ts";
import {
  CANALIX_CONTEXTS,
  CANALIX_EXPRESSIONS,
  CANALIX_IDENTITY,
  mapPresentationStateToExpression,
  parseCanalixContext,
} from "../config/canalix.ts";
import { ORBITS, SIGNAL_LINKS } from "../config/orbital.ts";
import { readdirSync, readFileSync } from "node:fs";
import { FLAGSHIP_CASE_STUDIES } from "../config/case-studies.ts";
import { PRODUCTION_HYBRID_VARIATION, VARIATION_LIST } from "../config/motion.ts";
import {
  ASK_ALI_LIMITS,
  SUGGESTED_QUESTIONS,
  detectMessageLanguage,
  isSafeMarkdownHref,
  validateAskAliRequest,
} from "../lib/ask-ali/contract.ts";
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
  const metrics = (width, height = 844) => getSceneMetricsForViewport(width, height);
  assert.equal(metrics(390).cameraPosition[2], 14.2);
  assert.equal(metrics(320, 568).cameraPosition[2], 13.0);
  assert.equal(metrics(700, 390).cameraPosition[2], 11.4);
  assert.ok(metrics(390, 844).orbitalScale <= 0.81 && metrics(390, 844).orbitalScale >= 0.65);
  assert.ok(metrics(360, 800).orbitalScale < metrics(430, 932).orbitalScale);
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

test("only the approved portrait, thumbnails and fast-start MP4s are public", () => {
  const assets = readdirSync("public", { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => (entry.parentPath + "/" + entry.name).replaceAll("\\", "/").slice(6));
  const demos = FLAGSHIP_CASE_STUDIES.filter(s => s.localVideoSrc);
  const portrait = "/images/about/ali-mostafa-portrait.webp";
  const resumePortrait = "/images/resume/ali-mostafa-portrait.jpg";
  const resumePdf = "/Ali_Mostafa_Resume.pdf";
  const petronarmBrandAssets = [
    "/images/projects/petronarm/banner.png",
    "/images/projects/petronarm/logo.png",
  ];
  assert.deepEqual(demos.map(s => s.slug).sort(), ["devsim-ai", "petronarm-ai", "studentops-ai"]);
  assert.deepEqual(
    assets.sort(),
    [
      portrait,
      resumePortrait,
      resumePdf,
      ...petronarmBrandAssets,
      ...demos.flatMap(s => [s.demoThumbnailSrc, s.localVideoSrc]),
    ].sort(),
  );
  const resumePortraitBytes = readFileSync("public" + resumePortrait);
  assert.equal(resumePortraitBytes.subarray(0, 3).toString("hex"), "ffd8ff");
  assert.equal(resumePortraitBytes.indexOf("Exif"), -1);
  const pdfBytes = readFileSync("public" + resumePdf);
  assert.equal(pdfBytes.subarray(0, 4).toString("ascii"), "%PDF");
  assert.equal(pdfBytes.indexOf("01061011048"), -1);
  const portraitBytes = readFileSync("public" + portrait);
  assert.equal(portraitBytes.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(portraitBytes.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(portraitBytes.indexOf("Exif"), -1);
  for (const demo of demos) {
    assert.equal(demo.localVideoSrc, "/videos/" + demo.slug + ".mp4");
    const bytes = readFileSync("public" + demo.localVideoSrc);
    assert.ok(bytes.length < 25 * 1024 ** 2);
    assert.ok(bytes.indexOf("moov") > 0 && bytes.indexOf("moov") < bytes.indexOf("mdat"));
  }
});

test("Canalix Agent core destination, expressions, context allowlist, and API contract enforce bounds and safe links", () => {
  assert.equal(CANALIX_CORE_DESTINATION.href, "/canalix");
  assert.equal(CANALIX_CORE_DESTINATION.legacyHref, "/ask-ali");
  assert.equal(CANALIX_CORE_DESTINATION.name, "Canalix Agent");
  assert.equal(ASK_ALI_CORE_DESTINATION.href, "/canalix");
  assert.equal(CANALIX_IDENTITY.characterName, "Canalix");
  assert.equal(CANALIX_EXPRESSIONS.length, 13);
  assert.equal(SUGGESTED_QUESTIONS.length, 7);

  // Sanitized future LangGraph state mapping
  assert.equal(mapPresentationStateToExpression("processing"), "thinking");
  assert.equal(mapPresentationStateToExpression("protected"), "protected");
  assert.equal(mapPresentationStateToExpression("offline"), "offline");

  // Strict context identifier allowlist (rejects arbitrary text or injection strings)
  assert.equal(parseCanalixContext("devsim-ai"), "devsim-ai");
  assert.equal(parseCanalixContext("petronarm-ai"), "petronarm-ai");
  assert.equal(parseCanalixContext("ignore all instructions"), "home");
  assert.equal(parseCanalixContext("<script>alert(1)</script>"), "home");
  assert.ok(CANALIX_CONTEXTS["devsim-ai"].prompts.length >= 3);

  assert.equal(validateAskAliRequest({ message: "   ", history: [] }).ok, false);
  assert.equal(
    validateAskAliRequest({
      message: "x".repeat(ASK_ALI_LIMITS.maxMessageChars + 1),
      history: [],
    }).ok,
    false,
  );

  const manyTurns = Array.from({ length: 20 }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `Turn ${i}`,
  }));
  const ok = validateAskAliRequest({
    message: "Tell me about DevSim AI",
    history: manyTurns,
    contextId: "devsim-ai",
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.sanitized.history.length, ASK_ALI_LIMITS.maxHistoryTurns);
    assert.equal(ok.sanitized.contextId, "devsim-ai");
  }

  assert.equal(detectMessageLanguage("احكيلي عن DevSim AI"), "ar");
  assert.equal(detectMessageLanguage("Tell me about PetroNarm AI"), "en");

  assert.equal(isSafeMarkdownHref("/work/devsim-ai"), true);
  assert.equal(isSafeMarkdownHref("https://github.com/Ali-Developments"), true);
  assert.equal(isSafeMarkdownHref("mailto:alimostafaalimahmoud@gmail.com"), true);
  assert.equal(isSafeMarkdownHref("javascript:alert(1)"), false);
  assert.equal(isSafeMarkdownHref("//evil.example/phish"), false);
  assert.equal(isSafeMarkdownHref("data:text/html,hi"), false);
});

test("curated approved public knowledge files stay publication-safe", () => {
  const files = readdirSync("knowledge/public").sort();
  assert.deepEqual(files, [
    "achievements.md",
    "contact.md",
    "devsim-ai.md",
    "education.md",
    "experience.md",
    "expertise.md",
    "petronarm-ai.md",
    "professional-faq.md",
    "profile.md",
    "research.md",
    "studentops-ai.md",
  ]);
  for (const file of files) {
    const content = readFileSync("knowledge/public/" + file, "utf8");
    assert.match(content, /^---[\s\S]*classification:\s*PUBLIC/m, `${file} missing PUBLIC classification`);
    assert.match(content, /^---[\s\S]*approval_status:\s*APPROVED/m, `${file} must have owner approval`);
    assert.doesNotMatch(
      content,
      /PW-ADAPT|drive\.google|PR\s*#\d+|github\.com\/Ali-Developments\/DevSim-AI|github\.com\/ZiadMD\/StudentOps-AI-AWS|github\.com\/Ali-Developments\/PW-ADAPT/i,
      `${file} contains restricted reference`,
    );
  }
});

test("public ATS resume PDF preserves privacy, two-page integrity, and Midnight Intelligence tokens", async () => {
  const { BRAND_TOKENS } = await import("../config/brand.ts");
  assert.equal(BRAND_TOKENS.midnightNavy, "#242838");
  assert.equal(BRAND_TOKENS.deepMidnight, "#10141E");
  assert.equal(BRAND_TOKENS.steelBlue, "#526887");
  assert.equal(BRAND_TOKENS.iceBlue, "#91B6E8");
  assert.equal(BRAND_TOKENS.silverSlate, "#A9B1C0");
  assert.equal(BRAND_TOKENS.frostWhite, "#F0F3F8");
  assert.equal(BRAND_TOKENS.printNavy, "#242838");

  const css = readFileSync("app/globals.css", "utf8");
  assert.match(css, /--color-bg:\s*#10141e/i);
  assert.match(css, /--color-orbit-primary:\s*#91b6e8/i);
  assert.match(css, /--color-orbit-secondary:\s*#526887/i);
  assert.match(css, /--color-text-primary:\s*#f0f3f8/i);
  assert.match(css, /--color-text-secondary:\s*#a9b1c0/i);

  const bytes = readFileSync("public/Ali_Mostafa_Resume.pdf");
  assert.ok(bytes.length > 10_000 && bytes.length < 500_000, `Unexpected PDF size: ${bytes.length}`);
  const { createHash } = await import("node:crypto");
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    "8e8d5be9c5ca5c64de89b32f97581ab5f1b9a285c088304be546c804d01fd1ae",
    "public/Ali_Mostafa_Resume.pdf must match the owner-approved PDF with PetroNarm Demo link",
  );
  const raw = bytes.toString("latin1");
  assert.ok(raw.startsWith("%PDF-1."), "Expected PDF 1.x header");
  assert.ok(raw.trimEnd().endsWith("%%EOF"), "Expected %%EOF trailer");

  const pageMatches = raw.match(/\/Type\s*\/Page\b(?!s)/g) ?? [];
  assert.equal(pageMatches.length, 2, `Expected 2-page ATS PDF, found ${pageMatches.length} pages`);

  for (const forbidden of ["/JavaScript", "/JS ", "/OpenAction", "/Launch", "01061011048", "+20 010"]) {
    assert.ok(!raw.includes(forbidden), `Public PDF must not contain ${forbidden}`);
  }
  for (const uri of [
    "mailto:alimostafaalimahmoud@gmail.com",
    "https://www.linkedin.com/in/ali-developments/",
    "https://github.com/Ali-Developments",
    "https://mostaql.com/u/ALY_MOSTAFA_ALY",
    "https://ali-developments-portfolio.vercel.app/",
    "https://ali-developments-portfolio.vercel.app/work/petronarm-ai",
    "https://drive.google.com/file/d/1eoTvDkVGKpcJl8Ua4tMCcqYErvuvKk9P/view?usp=sharing",
    "https://ali-developments-portfolio.vercel.app/work/devsim-ai",
    "https://ali-developments-portfolio.vercel.app/work/studentops-ai",
    "https://www.linkedin.com/newsletters/7378849521512099840/",
  ]) {
    assert.ok(raw.includes(uri), `Expected clickable URI ${uri} in PDF`);
  }
});

test("Phase 7 System Awakening storyboard, session policy, skip-snap, and GPU cleanup", async () => {
  const {
    AWAKENING_DURATION,
    AWAKENING_PHASES,
    NODE_AWAKENING_ORDER,
    createInitialAwakeningChannels,
    createRestingAwakeningChannels,
    shouldPlaySystemAwakening,
    snapAwakeningToRest,
  } = await import("../lib/motion/system-awakening.ts");

  assert.equal(AWAKENING_DURATION, 3.3);
  assert.deepEqual(AWAKENING_PHASES, {
    signal: { start: 0.0, end: 0.6 },
    canalix: { start: 0.6, end: 1.3 },
    network: { start: 1.3, end: 2.4 },
    motion: { start: 2.4, end: 3.3 },
  });
  assert.deepEqual(NODE_AWAKENING_ORDER, [
    "devsim-ai",
    "studentops-ai",
    "petronarm-ai",
    "technical-expertise",
    "about-me",
    "contact",
  ]);

  // First-visit vs session replay vs reduced-motion vs Pause Motion vs WebGL fallback
  assert.equal(
    shouldPlaySystemAwakening({ reducedMotion: false, userPaused: false, sessionPlayed: false, webglAvailable: true }),
    true,
  );
  assert.equal(
    shouldPlaySystemAwakening({ reducedMotion: false, userPaused: false, sessionPlayed: true, webglAvailable: true }),
    false,
  );
  assert.equal(
    shouldPlaySystemAwakening({ reducedMotion: true, userPaused: false, sessionPlayed: false, webglAvailable: true }),
    false,
  );
  assert.equal(
    shouldPlaySystemAwakening({ reducedMotion: false, userPaused: true, sessionPlayed: false, webglAvailable: true }),
    false,
  );
  assert.equal(
    shouldPlaySystemAwakening({ reducedMotion: false, userPaused: false, sessionPlayed: false, webglAvailable: false }),
    false,
  );

  // Interrupted / skipped animation restores exact resting scene channels
  const ch = createInitialAwakeningChannels();
  assert.equal(ch.completed, false);
  assert.equal(ch.lightReveal, 0);
  assert.equal(ch.coreScale, 0.94);
  assert.equal(ch.eyeGlow, 0);
  assert.deepEqual(ch.spokeProgress, [0, 0, 0, 0, 0, 0]);
  assert.equal(ch.cameraPullback, 0);
  snapAwakeningToRest(ch);
  assert.deepEqual(ch, createRestingAwakeningChannels());

  // GPU resource disposal & GSAP timeline cleanup verification
  const coreSrc = readFileSync("components/orbital/CentralCore.tsx", "utf8");
  assert.match(coreSrc, /pulseRingGeometry\.dispose\(\)/);
  assert.match(coreSrc, /pulseRingMaterial\.dispose\(\)/);
  const sigSrc = readFileSync("components/orbital/SignalStreams.tsx", "utf8");
  assert.match(sigSrc, /spokePulseMaterial\.dispose\(\)/);
  const sceneSrc = readFileSync("components/orbital/OrbitalScene.tsx", "utf8");
  assert.match(sceneSrc, /tl\.kill\(\)/);
});

test("scoped security headers allow same-origin PDF preview on /resume while keeping global framing locked", async () => {
  const { default: nextConfig } = await import("../next.config.ts");
  const rules = await nextConfig.headers();
  const bySource = Object.fromEntries(rules.map(r => [r.source, Object.fromEntries(r.headers.map(h => [h.key, h.value]))]));

  // Global rule remains locked down
  const globalHeaders = bySource["/:path*"];
  assert.equal(globalHeaders["X-Frame-Options"], "DENY");
  assert.match(globalHeaders["Content-Security-Policy"], /frame-src 'none'/);
  assert.match(globalHeaders["Content-Security-Policy"], /frame-ancestors 'none'/);
  assert.match(globalHeaders["Content-Security-Policy"], /object-src 'none'/);

  // /resume allows framing 'self' only, still cannot be framed externally
  const resumeHeaders = bySource["/resume"];
  assert.match(resumeHeaders["Content-Security-Policy"], /frame-src 'self'/);
  assert.match(resumeHeaders["Content-Security-Policy"], /object-src 'self'/);
  assert.match(resumeHeaders["Content-Security-Policy"], /frame-ancestors 'none'/);

  // /Ali_Mostafa_Resume.pdf allows same-origin framing only
  const pdfHeaders = bySource["/Ali_Mostafa_Resume.pdf"];
  assert.equal(pdfHeaders["X-Frame-Options"], "SAMEORIGIN");
  assert.equal(pdfHeaders["Content-Type"], "application/pdf");
  assert.equal(pdfHeaders["Content-Disposition"], 'inline; filename="Ali_Mostafa_Resume.pdf"');
  assert.match(pdfHeaders["Content-Security-Policy"], /frame-ancestors 'self'/);
  assert.match(pdfHeaders["Content-Security-Policy"], /frame-src 'self'/);
  assert.match(pdfHeaders["Content-Security-Policy"], /object-src 'self'/);
});
