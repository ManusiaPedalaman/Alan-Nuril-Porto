import fs from 'node:fs';
import path from 'node:path';

/**
 * Ragick Light Typeface Builder (Thin / Light Companion Weight 300 — TrueType .ttf)
 * Preserves 100% of Ragick's signature geometric & typographic DNA (slanted crossbars on A/E/F/e,
 * flat-corner 'a', double-story 'g', detached-bar 'Q', flat-nose '1') in a refined Light stroke weight.
 */

const UPM = 1000;
const ASCENDER = 840;
const DESCENDER = -185;
const LINE_GAP = 80;

function pt(x, y, on = true) {
  return { x: Math.round(x), y: Math.round(y), on: Boolean(on) };
}

function signedArea(points) {
  let area = 0;
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  return area * 0.5;
}

function dedupePoints(points) {
  const out = [];
  for (const p of points) {
    const prev = out[out.length - 1];
    if (!prev || prev.x !== p.x || prev.y !== p.y || prev.on !== p.on) {
      out.push(p);
    }
  }
  if (out.length > 1) {
    const first = out[0];
    const last = out[out.length - 1];
    if (first.x === last.x && first.y === last.y && first.on === last.on) {
      out.pop();
    }
  }
  return out;
}

function ensureStartOnCurve(points) {
  const idx = points.findIndex((p) => p.on);
  if (idx <= 0) return points;
  return [...points.slice(idx), ...points.slice(0, idx)];
}

function outer(points) {
  const cleaned = dedupePoints(points);
  if (cleaned.length < 3) return cleaned;
  return signedArea(cleaned) < 0
    ? ensureStartOnCurve(cleaned)
    : ensureStartOnCurve([...cleaned].reverse());
}

function hole(points) {
  const cleaned = dedupePoints(points);
  if (cleaned.length < 3) return cleaned;
  return signedArea(cleaned) > 0
    ? ensureStartOnCurve(cleaned)
    : ensureStartOnCurve([...cleaned].reverse());
}

function rect(x1, y1, x2, y2, isHole = false) {
  const pts = [pt(x1, y1), pt(x1, y2), pt(x2, y2), pt(x2, y1)];
  return isHole ? hole(pts) : outer(pts);
}

function poly(coords, isHole = false) {
  const pts = coords.map(([x, y, on = true]) => pt(x, y, on));
  return isHole ? hole(pts) : outer(pts);
}

function arcPoints(cx, cy, rx, ry, a0, a1, steps = 4, includeStart = true, includeEnd = true) {
  const pts = [];
  const total = a1 - a0;
  const dTheta = total / steps;
  const cosHalf = Math.cos(dTheta / 2);

  for (let i = 0; i < steps; i++) {
    const t0 = a0 + i * dTheta;
    const tMid = t0 + dTheta / 2;
    const t1 = t0 + dTheta;

    if (i === 0 && includeStart) {
      pts.push(pt(cx + Math.cos(t0) * rx, cy + Math.sin(t0) * ry, true));
    }
    pts.push(
      pt(
        cx + (Math.cos(tMid) * rx) / cosHalf,
        cy + (Math.sin(tMid) * ry) / cosHalf,
        false
      )
    );
    if (i < steps - 1 || includeEnd) {
      pts.push(pt(cx + Math.cos(t1) * rx, cy + Math.sin(t1) * ry, true));
    }
  }
  return pts;
}

function ellipse(cx, cy, rx, ry, isHole = false) {
  const pts = arcPoints(cx, cy, rx, ry, 0, -Math.PI * 2, 8, true, false);
  return isHole ? hole(pts) : outer(pts);
}

function circle(cx, cy, r, isHole = false) {
  return ellipse(cx, cy, r, r, isHole);
}

function ringArc(cx, cy, rOuter, rInner, a0, a1, steps = 6) {
  const outerArc = arcPoints(cx, cy, rOuter, rOuter, a1, a0, steps, true, true);
  const innerArc = arcPoints(cx, cy, rInner, rInner, a0, a1, steps, true, true);
  return outer([...outerArc, ...innerArc]);
}

function ellipseRingArc(cx, cy, rxOut, ryOut, rxIn, ryIn, a0, a1, steps = 6) {
  const outerArc = arcPoints(cx, cy, rxOut, ryOut, a1, a0, steps, true, true);
  const innerArc = arcPoints(cx, cy, rxIn, ryIn, a0, a1, steps, true, true);
  return outer([...outerArc, ...innerArc]);
}

function cArc(cx, cy, rxOut, ryOut, rxIn, ryIn, a0, a1 = Math.PI * 2 - a0) {
  const outerArc = [
    ...arcPoints(cx, cy, rxOut, ryOut, a1, Math.PI * 1.5, 1, true, true),
    ...arcPoints(cx, cy, rxOut, ryOut, Math.PI * 1.5, Math.PI, 2, false, true),
    ...arcPoints(cx, cy, rxOut, ryOut, Math.PI, Math.PI * 0.5, 2, false, true),
    ...arcPoints(cx, cy, rxOut, ryOut, Math.PI * 0.5, a0, 1, false, true),
  ];
  const innerArc = [
    ...arcPoints(cx, cy, rxIn, ryIn, a0, Math.PI * 0.5, 1, true, true),
    ...arcPoints(cx, cy, rxIn, ryIn, Math.PI * 0.5, Math.PI, 2, false, true),
    ...arcPoints(cx, cy, rxIn, ryIn, Math.PI, Math.PI * 1.5, 2, false, true),
    ...arcPoints(cx, cy, rxIn, ryIn, Math.PI * 1.5, a1, 1, false, true),
  ];
  return outer([...outerArc, ...innerArc]);
}

function buildSCurve(w, h, stroke, yOffset = 0) {
  const cx = w * 0.5;
  const rx = w * 0.44;
  const topCy = yOffset + h * 0.735;
  const botCy = yOffset + h * 0.265;
  const ryTop = h * 0.275;
  const ryBot = h * 0.275;

  return outer([
    pt(cx + rx * 0.9, topCy + ryTop * 0.34),
    pt(cx + rx * 0.78, yOffset + h + 6, false),
    pt(cx, yOffset + h + 6),
    pt(cx - rx * 0.98, yOffset + h + 6, false),
    pt(cx - rx * 0.95, topCy - ryTop * 0.04),
    pt(cx - rx * 0.94, yOffset + h * 0.52, false),
    pt(cx + 4, yOffset + h * 0.47),
    pt(cx + rx - stroke, yOffset + h * 0.42, false),
    pt(cx + rx - stroke, botCy - 4),
    pt(cx + rx - stroke, yOffset + stroke * 0.92, false),
    pt(cx - 4, yOffset + stroke * 0.92),
    pt(cx - rx * 0.68, yOffset + stroke * 0.92, false),
    pt(cx - rx * 0.8, botCy + ryBot * 0.24),
    pt(cx - rx * 0.98, botCy - ryBot * 0.16),
    pt(cx - rx * 0.84, yOffset - 6, false),
    pt(cx + 4, yOffset - 6),
    pt(cx + rx * 1.0, yOffset - 6, false),
    pt(cx + rx * 0.98, botCy + ryBot * 0.06),
    pt(cx + rx * 0.96, yOffset + h * 0.49, false),
    pt(cx - 4, yOffset + h * 0.54),
    pt(cx - rx + stroke, yOffset + h * 0.59, false),
    pt(cx - rx + stroke, topCy + 4),
    pt(cx - rx + stroke, yOffset + h - stroke * 0.92, false),
    pt(cx + 4, yOffset + h - stroke * 0.92),
    pt(cx + rx * 0.64, yOffset + h - stroke * 0.92, false),
    pt(cx + rx * 0.74, topCy - ryTop * 0.18),
  ]);
}

// ---------- Ragick Light (Weight 300) Design Constants ----------
const CAP = 740;
const XH = 535;
const ASC = 768;
const DESC = -185;
const STEM = 68;
const BAR = 60;
const LSTEM = 64;
const LSB = 56;

const glyphs = [];
const unicodeMap = new Map();

function addGlyph(name, unicodes, advanceWidth, contours) {
  const idx = glyphs.length;
  glyphs.push({ name, advanceWidth: Math.round(advanceWidth), contours });
  for (const cp of unicodes) {
    unicodeMap.set(cp, idx);
  }
}

// 0: .notdef
addGlyph('.notdef', [], 560, [
  rect(60, 0, 500, CAP, false),
  rect(118, 58, 442, 682, true),
]);

// 1: space + nbsp
addGlyph('space', [0x20, 0xa0], 260, []);

// ======================== UPPERCASE A-Z (LIGHT) ========================

// A: Signature Ragick A with upward-slanted crossbar in thin strokes
addGlyph('A', [0x41], 690, [
  poly([
    [32, 0],
    [308, CAP],
    [382, CAP],
    [658, 0],
    [584, 0],
    [504, 218],
    [162, 118],
    [106, 0],
  ]),
  poly(
    [
      [184, 180],
      [482, 278],
      [345, 654],
    ],
    true
  ),
]);

// B
addGlyph('B', [0x42], 620, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(348, CAP),
    ...arcPoints(348, 554, 202, 186, Math.PI / 2, -Math.PI * 0.42, 4, false, true),
    ...arcPoints(368, 198, 218, 198, Math.PI * 0.42, -Math.PI / 2, 5, true, true),
    pt(LSB, 0),
  ]),
  hole([
    pt(LSB + STEM, 408),
    pt(342, 408),
    ...arcPoints(342, 544, 138, 136, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 680),
  ]),
  hole([
    pt(LSB + STEM, 60),
    pt(358, 60),
    ...arcPoints(358, 206, 156, 146, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 350),
  ]),
]);

// C
addGlyph('C', [0x43], 695, [
  cArc(370, 370, 340, 376, 270, 312, 0.54),
]);

// D
addGlyph('D', [0x44], 690, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(318, CAP),
    ...arcPoints(318, 370, 326, 370, Math.PI / 2, -Math.PI / 2, 6, false, true),
  ]),
  hole([
    pt(LSB + STEM, BAR),
    pt(314, BAR),
    ...arcPoints(314, 370, 258, 310, -Math.PI / 2, Math.PI / 2, 6, false, true),
    pt(LSB + STEM, CAP - BAR),
  ]),
]);

// E: Ragick slanted middle bar
addGlyph('E', [0x45], 565, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [516, CAP],
    [516, CAP - BAR],
    [LSB + STEM, CAP - BAR],
    [LSB + STEM, 392],
    [468, 434],
    [468, 374],
    [LSB + STEM, 332],
    [LSB + STEM, BAR],
    [524, BAR],
    [524, 0],
  ]),
]);

// F: Ragick slanted middle bar
addGlyph('F', [0x46], 535, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [498, CAP],
    [498, CAP - BAR],
    [LSB + STEM, CAP - BAR],
    [LSB + STEM, 378],
    [454, 420],
    [454, 360],
    [LSB + STEM, 318],
    [LSB + STEM, 0],
  ]),
]);

// G
addGlyph('G', [0x47], 725, [
  outer([
    ...arcPoints(380, 370, 346, 376, 0.58, Math.PI * 1.98, 7, true, true),
    pt(726, 376),
    pt(418, 376),
    pt(418, 316),
    pt(654, 316),
    ...arcPoints(380, 370, 278, 314, -0.22, -Math.PI * 1.78, 7, true, true),
  ]),
]);

// H
addGlyph('H', [0x48], 680, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [LSB + STEM, CAP],
    [LSB + STEM, 404],
    [624 - STEM, 404],
    [624 - STEM, CAP],
    [624, CAP],
    [624, 0],
    [624 - STEM, 0],
    [624 - STEM, 344],
    [LSB + STEM, 344],
    [LSB + STEM, 0],
  ]),
]);

// I
addGlyph('I', [0x49], 196, [rect(64, 0, 132, CAP)]);

// J
addGlyph('J', [0x4a], 490, [
  outer([
    pt(364, CAP),
    pt(432, CAP),
    pt(432, 228),
    ...arcPoints(236, 228, 196, 234, 0, -Math.PI * 0.92, 5, false, true),
    pt(108, 222),
    ...arcPoints(236, 228, 128, 168, -Math.PI * 0.9, 0, 4, false, true),
  ]),
]);

// K: Ragick curved upper arm in Light weight
addGlyph('K', [0x4b], 625, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(LSB + STEM, CAP),
    pt(LSB + STEM, 404),
    pt(290, 488, false),
    pt(486, CAP),
    pt(574, CAP),
    pt(370, 462, false),
    pt(248, 386),
    pt(592, 0),
    pt(502, 0),
    pt(196, 344),
    pt(LSB + STEM, 310),
    pt(LSB + STEM, 0),
  ]),
]);

// L
addGlyph('L', [0x4c], 520, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [LSB + STEM, CAP],
    [LSB + STEM, BAR],
    [492, BAR],
    [492, 0],
  ]),
]);

// M
addGlyph('M', [0x4d], 810, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [136, CAP],
    [405, 146],
    [674, CAP],
    [754, CAP],
    [754, 0],
    [686, 0],
    [686, 594],
    [432, 42],
    [378, 42],
    [124, 594],
    [124, 0],
  ]),
]);

// N
addGlyph('N', [0x4e], 690, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [132, CAP],
    [566, 124],
    [566, CAP],
    [634, CAP],
    [634, 0],
    [558, 0],
    [124, 616],
    [124, 0],
  ]),
]);

// O
addGlyph('O', [0x4f], 740, [
  ellipse(370, 370, 340, 376, false),
  ellipse(370, 370, 270, 312, true),
]);

// P
addGlyph('P', [0x50], 605, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(338, CAP),
    ...arcPoints(338, 512, 224, 228, Math.PI / 2, -Math.PI / 2, 6, false, true),
    pt(LSB + STEM, 284),
    pt(LSB + STEM, 0),
  ]),
  hole([
    pt(LSB + STEM, 344),
    pt(334, 344),
    ...arcPoints(334, 512, 160, 168, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 680),
  ]),
]);

// Q: Signature Ragick O + detached horizontal block bar underneath
addGlyph('Q', [0x51], 740, [
  ellipse(370, 380, 338, 366, false),
  ellipse(370, 380, 268, 304, true),
  rect(235, -112, 505, -52, false),
]);

// R
addGlyph('R', [0x52], 635, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(342, CAP),
    ...arcPoints(342, 518, 222, 222, Math.PI / 2, -Math.PI / 2, 6, false, true),
    pt(398, 296),
    pt(592, 0),
    pt(510, 0),
    pt(322, 292),
    pt(LSB + STEM, 292),
    pt(LSB + STEM, 0),
  ]),
  hole([
    pt(LSB + STEM, 352),
    pt(336, 352),
    ...arcPoints(336, 516, 160, 164, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 680),
  ]),
]);

// S
addGlyph('S', [0x53], 600, [buildSCurve(600, CAP, 66, 0)]);

// T
addGlyph('T', [0x54], 580, [
  poly([
    [22, CAP],
    [558, CAP],
    [558, CAP - BAR],
    [324, CAP - BAR],
    [324, 0],
    [256, 0],
    [256, CAP - BAR],
    [22, CAP - BAR],
  ]),
]);

// U
addGlyph('U', [0x55], 680, [
  outer([
    pt(LSB, CAP),
    pt(LSB + STEM, CAP),
    pt(LSB + STEM, 278),
    ...arcPoints(340, 278, 216, 222, -Math.PI, 0, 5, false, true),
    pt(624 - STEM, CAP),
    pt(624, CAP),
    pt(624, 274),
    ...arcPoints(340, 274, 284, 280, 0, -Math.PI, 6, false, true),
  ]),
]);

// V
addGlyph('V', [0x56], 650, [
  poly([
    [24, CAP],
    [98, CAP],
    [325, 96],
    [552, CAP],
    [626, CAP],
    [362, 0],
    [288, 0],
  ]),
]);

// W
addGlyph('W', [0x57], 890, [
  poly([
    [20, CAP],
    [92, CAP],
    [248, 108],
    [408, CAP],
    [482, CAP],
    [642, 108],
    [798, CAP],
    [870, CAP],
    [678, 0],
    [606, 0],
    [445, 596],
    [284, 0],
    [212, 0],
  ]),
]);

// X
addGlyph('X', [0x58], 630, [
  poly([
    [28, 0],
    [274, 374],
    [42, CAP],
    [122, CAP],
    [315, 432],
    [508, CAP],
    [588, CAP],
    [356, 374],
    [602, 0],
    [520, 0],
    [315, 316],
    [110, 0],
  ]),
]);

// Y
addGlyph('Y', [0x59], 620, [
  poly([
    [22, CAP],
    [102, CAP],
    [310, 368],
    [518, CAP],
    [598, CAP],
    [344, 304],
    [344, 0],
    [276, 0],
    [276, 304],
  ]),
]);

// Z
addGlyph('Z', [0x5a], 590, [
  poly([
    [32, 0],
    [32, 58],
    [468, CAP - BAR],
    [44, CAP - BAR],
    [44, CAP],
    [556, CAP],
    [556, CAP - 58],
    [120, BAR],
    [558, BAR],
    [558, 0],
  ]),
]);

// ======================== LOWERCASE a-z (LIGHT) ========================

// a: Signature Ragick flat-top-right 90° corner 'a' in Light weight!
addGlyph('a', [0x61], 585, [
  outer([
    pt(296, XH),
    pt(532, XH),
    pt(532, 0),
    pt(468, 0),
    pt(468, 84),
    ...arcPoints(284, 268, 242, 274, -Math.PI * 0.25, -Math.PI * 1.5, 6, true, true),
  ]),
  hole([
    pt(468, 148),
    pt(468, 476),
    pt(298, 476),
    ...arcPoints(298, 268, 192, 208, Math.PI / 2, Math.PI * 1.68, 5, false, true),
  ]),
]);

// b
addGlyph('b', [0x62], 595, [
  outer([
    pt(LSB, 0),
    pt(LSB, ASC),
    pt(LSB + LSTEM, ASC),
    pt(LSB + LSTEM, 444),
    ...arcPoints(326, 268, 232, 274, Math.PI * 0.75, -Math.PI * 0.75, 6, true, true),
    pt(LSB + LSTEM, 92),
    pt(LSB + LSTEM, 0),
  ]),
  ellipse(322, 268, 174, 214, true),
]);

// c
addGlyph('c', [0x63], 545, [
  cArc(292, 268, 256, 274, 190, 214, 0.54),
]);

// d
addGlyph('d', [0x64], 595, [
  outer([
    pt(539, 0),
    pt(539 - LSTEM, 0),
    pt(539 - LSTEM, 92),
    ...arcPoints(269, 268, 232, 274, -Math.PI * 0.25, -Math.PI * 1.75, 6, true, true),
    pt(539 - LSTEM, 444),
    pt(539 - LSTEM, ASC),
    pt(539, ASC),
  ]),
  ellipse(273, 268, 174, 214, true),
]);

// e: Signature Ragick 'e' with slanted eye bar in Light weight!
addGlyph('e', [0x65], 565, [
  outer([
    pt(514, 152),
    ...arcPoints(288, 268, 256, 274, -0.42, -Math.PI * 1.9, 7, false, true),
    pt(538, 318),
    pt(112, 212),
    ...arcPoints(292, 268, 192, 214, -Math.PI * 0.92, -0.38, 4, false, true),
  ]),
  hole([
    pt(106, 268),
    pt(476, 360),
    ...arcPoints(288, 274, 192, 206, 0.42, Math.PI, 4, false, true),
  ]),
]);

// f
addGlyph('f', [0x66], 360, [
  outer([
    pt(118, 0),
    pt(118, 476),
    pt(34, 476),
    pt(34, 535),
    pt(118, 535),
    pt(118, 608),
    ...arcPoints(268, 608, 150, 166, Math.PI, Math.PI * 0.3, 4, false, true),
    pt(332, 686),
    ...arcPoints(268, 608, 86, 104, Math.PI * 0.3, Math.PI, 3, false, true),
    pt(182, 535),
    pt(318, 535),
    pt(318, 476),
    pt(182, 476),
    pt(182, 0),
  ]),
]);

// g: Double-story Ragick 'g' in Light weight (seamless, flawless curves!)
addGlyph('g', [0x67], 580, [
  outer([
    pt(396, XH),
    pt(546, XH),
    pt(546, 478),
    pt(458, 478),
    ...arcPoints(284, 376, 214, 166, 0.48, -Math.PI * 0.72, 6, true, true),
    pt(216, 164),
    pt(486, 134, false),
    pt(528, 16),
    ...arcPoints(292, -26, 236, 158, 0.12, -Math.PI * 1.08, 6, false, true),
    pt(126, 6),
    ...arcPoints(292, -24, 168, 98, -Math.PI * 1.05, 0.12, 5, false, true),
    pt(138, 148),
    pt(150, 238),
    ...arcPoints(284, 376, 214, 166, -Math.PI * 0.72, -Math.PI * 1.68, 8, false, true),
  ]),
  ellipse(284, 376, 148, 108, true),
]);

// h
addGlyph('h', [0x68], 575, [
  outer([
    pt(LSB, 0),
    pt(LSB, ASC),
    pt(LSB + LSTEM, ASC),
    pt(LSB + LSTEM, 434),
    ...arcPoints(326, 342, 198, 200, Math.PI * 0.78, 0, 4, true, true),
    pt(524, 0),
    pt(460, 0),
    pt(460, 336),
    ...arcPoints(290, 336, 170, 142, 0, Math.PI, 4, false, true),
    pt(LSB + LSTEM, 0),
  ]),
]);

// i: Clean stem + signature circular dot
addGlyph('i', [0x69], 192, [
  rect(64, 0, 128, XH),
  circle(96, 678, 46, false),
]);

// j
addGlyph('j', [0x6a], 216, [
  outer([
    pt(88, XH),
    pt(152, XH),
    pt(152, -32),
    ...arcPoints(32, -32, 120, 152, 0, -Math.PI * 0.78, 4, false, true),
    pt(-24, -108),
    ...arcPoints(32, -32, 56, 92, -Math.PI * 0.75, 0, 3, false, true),
  ]),
  circle(120, 678, 46, false),
]);

// k
addGlyph('k', [0x6b], 535, [
  outer([
    pt(LSB, 0),
    pt(LSB, ASC),
    pt(LSB + LSTEM, ASC),
    pt(LSB + LSTEM, 286),
    pt(418, XH),
    pt(502, XH),
    pt(246, 298),
    pt(518, 0),
    pt(432, 0),
    pt(198, 256),
    pt(LSB + LSTEM, 192),
    pt(LSB + LSTEM, 0),
  ]),
]);

// l
addGlyph('l', [0x6c], 192, [rect(64, 0, 128, ASC)]);

// m
addGlyph('m', [0x6d], 835, [
  outer([
    pt(LSB, 0),
    pt(LSB, XH),
    pt(LSB + LSTEM, XH),
    pt(LSB + LSTEM, 442),
    ...arcPoints(294, 342, 178, 200, Math.PI * 0.78, 0.08, 4, true, true),
    ...arcPoints(604, 342, 178, 200, Math.PI * 0.88, 0, 4, true, true),
    pt(782, 0),
    pt(718, 0),
    pt(718, 338),
    ...arcPoints(575, 338, 143, 142, 0, Math.PI, 4, false, true),
    pt(432, 0),
    pt(368, 0),
    pt(368, 338),
    ...arcPoints(244, 338, 124, 142, 0, Math.PI, 4, false, true),
    pt(LSB + LSTEM, 0),
  ]),
]);

// n
addGlyph('n', [0x6e], 575, [
  outer([
    pt(LSB, 0),
    pt(LSB, XH),
    pt(LSB + LSTEM, XH),
    pt(LSB + LSTEM, 434),
    ...arcPoints(326, 342, 198, 200, Math.PI * 0.78, 0, 4, true, true),
    pt(524, 0),
    pt(460, 0),
    pt(460, 336),
    ...arcPoints(290, 336, 170, 142, 0, Math.PI, 4, false, true),
    pt(LSB + LSTEM, 0),
  ]),
]);

// o
addGlyph('o', [0x6f], 585, [
  ellipse(292, 268, 256, 274, false),
  ellipse(292, 268, 190, 214, true),
]);

// p
addGlyph('p', [0x70], 595, [
  outer([
    pt(LSB, DESC),
    pt(LSB, XH),
    pt(LSB + LSTEM, XH),
    pt(LSB + LSTEM, 444),
    ...arcPoints(326, 268, 232, 274, Math.PI * 0.75, -Math.PI * 0.75, 6, true, true),
    pt(LSB + LSTEM, 92),
    pt(LSB + LSTEM, DESC),
  ]),
  ellipse(322, 268, 174, 214, true),
]);

// q
addGlyph('q', [0x71], 595, [
  outer([
    pt(539, DESC),
    pt(539 - LSTEM, DESC),
    pt(539 - LSTEM, 92),
    ...arcPoints(269, 268, 232, 274, -Math.PI * 0.25, -Math.PI * 1.75, 6, true, true),
    pt(539 - LSTEM, 444),
    pt(539 - LSTEM, XH),
    pt(539, XH),
  ]),
  ellipse(273, 268, 174, 214, true),
]);

// r
addGlyph('r', [0x72], 365, [
  outer([
    pt(LSB, 0),
    pt(LSB, XH),
    pt(LSB + LSTEM, XH),
    pt(LSB + LSTEM, 432),
    ...arcPoints(296, 362, 168, 178, Math.PI * 0.82, Math.PI * 0.34, 3, true, true),
    pt(344, 466),
    ...arcPoints(284, 344, 164, 134, Math.PI * 0.34, Math.PI, 3, false, true),
    pt(LSB + LSTEM, 0),
  ]),
]);

// s
addGlyph('s', [0x73], 485, [buildSCurve(485, XH, 60, 0)]);

// t
addGlyph('t', [0x74], 365, [
  outer([
    pt(118, 682),
    pt(182, 682),
    pt(182, 535),
    pt(324, 535),
    pt(324, 476),
    pt(182, 476),
    pt(182, 146),
    ...arcPoints(274, 146, 92, 92, Math.PI, Math.PI * 1.65, 3, false, true),
    pt(334, 72),
    pt(322, 12),
    ...arcPoints(258, 146, 140, 152, -Math.PI * 0.32, -Math.PI, 4, false, true),
    pt(118, 476),
    pt(34, 476),
    pt(34, 535),
    pt(118, 535),
  ]),
]);

// u
addGlyph('u', [0x75], 575, [
  outer([
    pt(52, XH),
    pt(52 + LSTEM, XH),
    pt(52 + LSTEM, 198),
    ...arcPoints(286, 198, 170, 142, -Math.PI, 0, 4, false, true),
    pt(518 - LSTEM, XH),
    pt(518, XH),
    pt(518, 0),
    pt(518 - LSTEM, 0),
    pt(518 - LSTEM, 102),
    ...arcPoints(250, 194, 198, 200, -0.22, -Math.PI, 4, true, true),
  ]),
]);

// v
addGlyph('v', [0x76], 525, [
  poly([
    [22, XH],
    [92, XH],
    [262, 82],
    [432, XH],
    [502, XH],
    [296, 0],
    [228, 0],
  ]),
]);

// w
addGlyph('w', [0x77], 750, [
  poly([
    [18, XH],
    [86, XH],
    [208, 88],
    [342, XH],
    [408, XH],
    [542, 88],
    [664, XH],
    [732, XH],
    [576, 0],
    [510, 0],
    [375, 428],
    [240, 0],
    [174, 0],
  ]),
]);

// x
addGlyph('x', [0x78], 525, [
  poly([
    [26, 0],
    [222, 272],
    [38, XH],
    [114, XH],
    [262, 326],
    [410, XH],
    [486, XH],
    [302, 272],
    [498, 0],
    [420, 0],
    [262, 218],
    [104, 0],
  ]),
]);

// y
addGlyph('y', [0x79], 525, [
  outer([
    pt(22, XH),
    pt(94, XH),
    pt(266, 86),
    pt(434, XH),
    pt(506, XH),
    pt(264, -76),
    ...arcPoints(124, -76, 140, 114, 0, -Math.PI * 0.72, 4, false, true),
    pt(58, -112),
    ...arcPoints(124, -76, 76, 56, -Math.PI * 0.68, 0, 3, false, true),
    pt(232, 4),
  ]),
]);

// z
addGlyph('z', [0x7a], 485, [
  poly([
    [32, 0],
    [32, 54],
    [372, XH - 58],
    [42, XH - 58],
    [42, XH],
    [452, XH],
    [452, XH - 54],
    [112, 58],
    [456, 58],
    [456, 0],
  ]),
]);

// ======================== NUMBERS 0-9 (LIGHT) ========================

// 0
addGlyph('zero', [0x30], 640, [
  ellipse(320, 370, 278, 376, false),
  ellipse(320, 370, 210, 314, true),
]);

// 1: Signature Ragick flat horizontal nose in Light weight!
addGlyph('one', [0x31], 390, [
  poly([
    [52, CAP - BAR],
    [52, CAP],
    [282, CAP],
    [282, 0],
    [214, 0],
    [214, CAP - BAR],
  ]),
]);

// 2
addGlyph('two', [0x32], 590, [
  outer([
    pt(42, 0),
    pt(42, 62),
    pt(454, 482),
    ...arcPoints(296, 542, 180, 138, -0.4, Math.PI * 0.94, 5, false, true),
    pt(52, 552),
    ...arcPoints(296, 542, 248, 198, Math.PI * 0.95, -0.42, 6, false, true),
    pt(132, 60),
    pt(554, 60),
    pt(554, 0),
  ]),
]);

// 3
addGlyph('three', [0x33], 595, [
  outer([
    pt(56, 566),
    ...arcPoints(298, 552, 246, 194, Math.PI * 0.92, -0.68, 5, false, true),
    ...arcPoints(306, 198, 258, 204, 0.68, -Math.PI * 0.92, 6, true, true),
    pt(116, 186),
    ...arcPoints(302, 200, 190, 144, -Math.PI * 0.9, 0.72, 5, false, true),
    pt(226, 356),
    pt(226, 412),
    ...arcPoints(296, 548, 178, 136, -0.72, Math.PI * 0.9, 5, true, true),
  ]),
]);

// 4
addGlyph('four', [0x34], 625, [
  poly([
    [32, 184],
    [32, 244],
    [408, CAP],
    [478, CAP],
    [478, 244],
    [594, 244],
    [594, 184],
    [478, 184],
    [478, 0],
    [412, 0],
    [412, 184],
  ]),
  poly(
    [
      [112, 244],
      [412, 244],
      [412, 642],
    ],
    true
  ),
]);

// 5
addGlyph('five', [0x35], 595, [
  outer([
    pt(76, CAP),
    pt(536, CAP),
    pt(536, CAP - BAR),
    pt(138, CAP - BAR),
    pt(114, 418),
    ...arcPoints(304, 244, 254, 248, Math.PI * 0.76, -Math.PI * 0.92, 6, true, true),
    pt(112, 184),
    ...arcPoints(298, 244, 186, 188, -Math.PI * 0.9, Math.PI * 0.82, 5, false, true),
    pt(52, 378),
  ]),
]);

// 6
addGlyph('six', [0x36], 620, [
  outer([
    pt(454, CAP),
    pt(374, CAP),
    pt(96, 368),
    ...arcPoints(312, 238, 266, 244, Math.PI * 0.86, -Math.PI * 0.86, 7, true, true),
    ...arcPoints(312, 238, 266, 244, Math.PI * 1.14, Math.PI * 0.62, 3, false, true),
    pt(204, 434),
  ]),
  ellipse(312, 238, 198, 184, true),
]);

// 7
addGlyph('seven', [0x37], 565, [
  poly([
    [34, CAP],
    [532, CAP],
    [532, 682],
    [228, 0],
    [154, 0],
    [456, CAP - BAR],
    [34, CAP - BAR],
  ]),
]);

// 8
addGlyph('eight', [0x38], 625, [
  outer([
    ...arcPoints(312, 556, 242, 190, -0.62, Math.PI + 0.62, 6, true, true),
    ...arcPoints(312, 208, 268, 214, Math.PI - 0.64, Math.PI * 2 + 0.64, 6, true, true),
  ]),
  ellipse(312, 554, 174, 132, true),
  ellipse(312, 210, 200, 152, true),
]);

// 9
addGlyph('nine', [0x39], 620, [
  outer([
    pt(166, 0),
    pt(246, 0),
    pt(524, 372),
    ...arcPoints(308, 502, 266, 244, -Math.PI * 0.14, -Math.PI * 1.86, 7, true, true),
    ...arcPoints(308, 502, 266, 244, Math.PI * 0.14, -Math.PI * 0.38, 3, false, true),
    pt(416, 306),
  ]),
  ellipse(308, 502, 198, 184, true),
]);

// ======================== PUNCTUATION & SYMBOLS (LIGHT) ========================

addGlyph('period', [0x2e], 196, [circle(98, 52, 48)]);

addGlyph('comma', [0x2c], 206, [
  poly([
    [76, 98],
    [146, 98],
    [98, -112],
    [42, -112],
  ]),
]);

addGlyph('colon', [0x3a], 206, [circle(103, 72, 46), circle(103, 448, 46)]);

addGlyph('semicolon', [0x3b], 206, [
  circle(103, 448, 46),
  poly([
    [76, 98],
    [146, 98],
    [98, -112],
    [42, -112],
  ]),
]);

addGlyph('exclam', [0x21], 210, [
  rect(72, 196, 138, CAP),
  circle(105, 52, 48),
]);

addGlyph('question', [0x3f], 510, [
  outer([
    pt(54, 536),
    ...arcPoints(262, 536, 212, 208, Math.PI * 0.95, -0.45, 5, false, true),
    pt(288, 214),
    pt(222, 214),
    pt(222, 326),
    pt(368, 442),
    ...arcPoints(260, 536, 146, 148, -0.35, Math.PI * 0.94, 4, false, true),
  ]),
  circle(255, 52, 48),
]);

addGlyph('hyphen', [0x2d, 0x2212], 360, [rect(46, 286, 314, 346)]);
addGlyph('endash', [0x2013], 490, [rect(42, 288, 448, 344)]);
addGlyph('emdash', [0x2014], 720, [rect(36, 288, 684, 344)]);
addGlyph('underscore', [0x5f], 490, [rect(28, -96, 462, -38)]);
addGlyph('bullet', [0x2022, 0xb7], 280, [circle(140, 355, 62)]);

addGlyph('ellipsis', [0x2026], 540, [
  circle(95, 52, 44),
  circle(270, 52, 44),
  circle(445, 52, 44),
]);

addGlyph('quotesingle', [0x27, 0x2018, 0x2019, 0x60], 190, [
  poly([
    [76, CAP],
    [144, CAP],
    [108, 492],
    [52, 492],
  ]),
]);

addGlyph('quotedbl', [0x22, 0x201c, 0x201d], 330, [
  poly([
    [64, CAP],
    [130, CAP],
    [96, 492],
    [42, 492],
  ]),
  poly([
    [208, CAP],
    [274, CAP],
    [240, 492],
    [186, 492],
  ]),
]);

addGlyph('parenleft', [0x28], 320, [
  ellipseRingArc(298, 305, 252, 470, 186, 412, Math.PI * 0.66, Math.PI * 1.34, 6),
]);

addGlyph('parenright', [0x29], 320, [
  ellipseRingArc(22, 305, 252, 470, 186, 412, -Math.PI * 0.34, Math.PI * 0.34, 6),
]);

addGlyph('bracketleft', [0x5b], 315, [
  poly([
    [62, -130],
    [62, 770],
    [276, 770],
    [276, 712],
    [126, 712],
    [126, -72],
    [276, -72],
    [276, -130],
  ]),
]);

addGlyph('bracketright', [0x5d], 315, [
  poly([
    [39, -130],
    [39, -72],
    [189, -72],
    [189, 712],
    [39, 712],
    [39, 770],
    [253, 770],
    [253, -130],
  ]),
]);

addGlyph('slash', [0x2f], 380, [
  poly([
    [36, -50],
    [282, CAP],
    [344, CAP],
    [98, -50],
  ]),
]);

addGlyph('backslash', [0x5c], 380, [
  poly([
    [36, CAP],
    [98, CAP],
    [344, -50],
    [282, -50],
  ]),
]);

addGlyph('bar', [0x7c], 210, [rect(74, -130, 136, 780)]);

addGlyph('plus', [0x2b], 520, [
  poly([
    [230, 110],
    [230, 326],
    [46, 326],
    [46, 386],
    [230, 386],
    [230, 602],
    [290, 602],
    [290, 386],
    [474, 386],
    [474, 326],
    [290, 326],
    [290, 110],
  ]),
]);

addGlyph('equal', [0x3d], 500, [
  rect(52, 212, 448, 272),
  rect(52, 412, 448, 472),
]);

addGlyph('at', [0x40], 810, [
  ringArc(405, 370, 368, 314, -Math.PI * 0.62, Math.PI * 1.88, 8),
  outer([
    pt(514, 536),
    pt(574, 536),
    pt(574, 242),
    pt(718, 242),
    pt(718, 186),
    pt(514, 186),
    pt(514, 224),
    ...arcPoints(386, 360, 176, 184, -0.58, -Math.PI * 1.42, 6, true, true),
    pt(514, 496),
  ]),
  ellipse(390, 360, 118, 128, true),
]);

// ---------- TrueType Binary Table Builders ----------

class Writer {
  constructor() {
    this.bytes = [];
  }
  u8(v) {
    this.bytes.push(v & 0xff);
  }
  u16(v) {
    this.bytes.push((v >>> 8) & 0xff, v & 0xff);
  }
  i16(v) {
    const n = v < 0 ? 0x10000 + v : v;
    this.u16(n);
  }
  u32(v) {
    this.bytes.push((v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff);
  }
  i64(v) {
    const hi = Math.floor(v / 0x100000000);
    const lo = v >>> 0;
    this.u32(hi);
    this.u32(lo);
  }
  tag(str) {
    for (let i = 0; i < 4; i++) this.u8(str.charCodeAt(i));
  }
  buf(arr) {
    for (let i = 0; i < arr.length; i++) this.bytes.push(arr[i] & 0xff);
  }
  pad4() {
    while (this.bytes.length % 4 !== 0) this.u8(0);
  }
  toBuffer() {
    return Buffer.from(this.bytes);
  }
}

function buildGlyfAndMetrics() {
  const glyfWriter = new Writer();
  const locaOffsets = [];
  const metrics = [];

  let globalXMin = 32767;
  let globalYMin = 32767;
  let globalXMax = -32768;
  let globalYMax = -32768;
  let maxPoints = 0;
  let maxContours = 0;
  let maxAdvance = 0;
  let minLSB = 32767;
  let minRSB = 32767;
  let xMaxExtent = -32768;

  for (const g of glyphs) {
    locaOffsets.push(glyfWriter.bytes.length);
    maxAdvance = Math.max(maxAdvance, g.advanceWidth);

    const validContours = g.contours.filter((c) => c && c.length >= 3);
    if (validContours.length === 0) {
      metrics.push({ advanceWidth: g.advanceWidth, lsb: 0 });
      minLSB = Math.min(minLSB, 0);
      minRSB = Math.min(minRSB, g.advanceWidth);
      xMaxExtent = Math.max(xMaxExtent, 0);
      continue;
    }

    const allPts = [];
    const endPts = [];
    for (const c of validContours) {
      for (const p of c) allPts.push(p);
      endPts.push(allPts.length - 1);
    }

    maxContours = Math.max(maxContours, validContours.length);
    maxPoints = Math.max(maxPoints, allPts.length);

    let xMin = 32767;
    let yMin = 32767;
    let xMax = -32768;
    let yMax = -32768;
    for (const p of allPts) {
      xMin = Math.min(xMin, p.x);
      yMin = Math.min(yMin, p.y);
      xMax = Math.max(xMax, p.x);
      yMax = Math.max(yMax, p.y);
    }

    globalXMin = Math.min(globalXMin, xMin);
    globalYMin = Math.min(globalYMin, yMin);
    globalXMax = Math.max(globalXMax, xMax);
    globalYMax = Math.max(globalYMax, yMax);

    const lsb = xMin;
    const rsb = g.advanceWidth - xMax;
    minLSB = Math.min(minLSB, lsb);
    minRSB = Math.min(minRSB, rsb);
    xMaxExtent = Math.max(xMaxExtent, lsb + (xMax - xMin));
    metrics.push({ advanceWidth: g.advanceWidth, lsb });

    glyfWriter.i16(validContours.length);
    glyfWriter.i16(xMin);
    glyfWriter.i16(yMin);
    glyfWriter.i16(xMax);
    glyfWriter.i16(yMax);
    for (const ep of endPts) glyfWriter.u16(ep);
    glyfWriter.u16(0);

    for (const p of allPts) glyfWriter.u8(p.on ? 0x01 : 0x00);

    let prevX = 0;
    for (const p of allPts) {
      glyfWriter.i16(p.x - prevX);
      prevX = p.x;
    }

    let prevY = 0;
    for (const p of allPts) {
      glyfWriter.i16(p.y - prevY);
      prevY = p.y;
    }

    glyfWriter.pad4();
  }

  locaOffsets.push(glyfWriter.bytes.length);

  const locaWriter = new Writer();
  for (const off of locaOffsets) locaWriter.u32(off);

  const hmtxWriter = new Writer();
  let sumWidth = 0;
  for (const m of metrics) {
    hmtxWriter.u16(m.advanceWidth);
    hmtxWriter.i16(m.lsb);
    sumWidth += m.advanceWidth;
  }

  return {
    glyf: glyfWriter.toBuffer(),
    loca: locaWriter.toBuffer(),
    hmtx: hmtxWriter.toBuffer(),
    stats: {
      globalXMin,
      globalYMin,
      globalXMax,
      globalYMax,
      maxPoints,
      maxContours,
      maxAdvance,
      minLSB,
      minRSB,
      xMaxExtent,
      avgWidth: Math.round(sumWidth / Math.max(1, metrics.length)),
      numGlyphs: glyphs.length,
    },
  };
}

function buildCmap() {
  const sorted = [...unicodeMap.entries()].sort((a, b) => a[0] - b[0]);
  const segs = [];

  for (const [cp, gid] of sorted) {
    const last = segs[segs.length - 1];
    if (last && cp === last.end + 1 && gid - cp === last.delta) {
      last.end = cp;
    } else {
      segs.push({ start: cp, end: cp, delta: gid - cp });
    }
  }
  segs.push({ start: 0xffff, end: 0xffff, delta: 1 });

  const segCount = segs.length;
  const segCountX2 = segCount * 2;
  const entrySelector = Math.floor(Math.log2(segCount));
  const searchRange = Math.pow(2, entrySelector) * 2;
  const rangeShift = segCountX2 - searchRange;

  const sub = new Writer();
  sub.u16(4);
  const lengthPos = sub.bytes.length;
  sub.u16(0);
  sub.u16(0);
  sub.u16(segCountX2);
  sub.u16(searchRange);
  sub.u16(entrySelector);
  sub.u16(rangeShift);

  for (const s of segs) sub.u16(s.end);
  sub.u16(0);
  for (const s of segs) sub.u16(s.start);
  for (const s of segs) sub.i16(s.delta & 0xffff);
  for (let i = 0; i < segCount; i++) sub.u16(0);

  const subBuf = sub.toBuffer();
  subBuf.writeUInt16BE(subBuf.length, lengthPos);

  const cmap = new Writer();
  cmap.u16(0);
  cmap.u16(2);
  cmap.u16(0);
  cmap.u16(3);
  cmap.u32(20);
  cmap.u16(3);
  cmap.u16(1);
  cmap.u32(20);
  cmap.buf(subBuf);

  return {
    cmap: cmap.toBuffer(),
    firstChar: sorted[0]?.[0] ?? 0x20,
    lastChar: sorted[sorted.length - 1]?.[0] ?? 0x7e,
  };
}

function buildNameTable() {
  const records = [
    [1, 'Ragick'],
    [2, 'Light'],
    [3, 'ANDM:Ragick-Light:2025'],
    [4, 'Ragick Light'],
    [5, 'Version 1.000'],
    [6, 'Ragick-Light'],
    [16, 'Ragick'],
    [17, 'Light'],
  ];

  const stringWriter = new Writer();
  const headers = [];

  for (const [nameId, text] of records) {
    const offset = stringWriter.bytes.length;
    for (let i = 0; i < text.length; i++) {
      stringWriter.u16(text.charCodeAt(i));
    }
    headers.push({
      platformId: 3,
      encodingId: 1,
      languageId: 0x0409,
      nameId,
      length: text.length * 2,
      offset,
    });
  }

  const w = new Writer();
  w.u16(0);
  w.u16(headers.length);
  w.u16(6 + headers.length * 12);
  for (const h of headers) {
    w.u16(h.platformId);
    w.u16(h.encodingId);
    w.u16(h.languageId);
    w.u16(h.nameId);
    w.u16(h.length);
    w.u16(h.offset);
  }
  w.buf(stringWriter.toBuffer());
  return w.toBuffer();
}

function buildFont() {
  const { glyf, loca, hmtx, stats } = buildGlyfAndMetrics();
  const { cmap, firstChar, lastChar } = buildCmap();
  const name = buildNameTable();

  const head = new Writer();
  head.u16(1);
  head.u16(0);
  head.u32(0x00010000);
  head.u32(0);
  head.u32(0x5f0f3cf5);
  head.u16(0x000b);
  head.u16(UPM);
  head.i64(3845000000);
  head.i64(3845000000);
  head.i16(stats.globalXMin);
  head.i16(stats.globalYMin);
  head.i16(stats.globalXMax);
  head.i16(stats.globalYMax);
  head.u16(0);
  head.u16(8);
  head.i16(2);
  head.i16(1);
  head.i16(0);

  const hhea = new Writer();
  hhea.u16(1);
  hhea.u16(0);
  hhea.i16(ASCENDER);
  hhea.i16(DESCENDER);
  hhea.i16(LINE_GAP);
  hhea.u16(stats.maxAdvance);
  hhea.i16(stats.minLSB);
  hhea.i16(stats.minRSB);
  hhea.i16(stats.xMaxExtent);
  hhea.i16(1);
  hhea.i16(0);
  hhea.i16(0);
  hhea.i16(0);
  hhea.i16(0);
  hhea.i16(0);
  hhea.i16(0);
  hhea.i16(0);
  hhea.u16(stats.numGlyphs);

  const maxp = new Writer();
  maxp.u32(0x00010000);
  maxp.u16(stats.numGlyphs);
  maxp.u16(stats.maxPoints);
  maxp.u16(stats.maxContours);
  maxp.u16(0);
  maxp.u16(0);
  maxp.u16(1);
  maxp.u16(0);
  maxp.u16(0);
  maxp.u16(0);
  maxp.u16(0);
  maxp.u16(0);
  maxp.u16(0);
  maxp.u16(0);
  maxp.u16(0);

  const os2 = new Writer();
  os2.u16(4);
  os2.i16(stats.avgWidth);
  os2.u16(300); // usWeightClass = 300 (Light)
  os2.u16(5);
  os2.u16(0);
  os2.i16(650);
  os2.i16(600);
  os2.i16(0);
  os2.i16(75);
  os2.i16(650);
  os2.i16(600);
  os2.i16(0);
  os2.i16(350);
  os2.i16(40);
  os2.i16(300);
  os2.i16(0);
  os2.buf([2, 11, 4, 3, 5, 0, 0, 2, 0, 4]);
  os2.u32(0x00000083);
  os2.u32(0x00000010);
  os2.u32(0);
  os2.u32(0);
  os2.tag('ANDM');
  os2.u16(0x0040);
  os2.u16(firstChar);
  os2.u16(lastChar);
  os2.i16(ASCENDER);
  os2.i16(DESCENDER);
  os2.i16(LINE_GAP);
  os2.u16(Math.max(ASCENDER, stats.globalYMax));
  os2.u16(Math.max(-DESCENDER, -stats.globalYMin));
  os2.u32(1);
  os2.u32(0);
  os2.i16(XH);
  os2.i16(CAP);
  os2.u16(0);
  os2.u16(0x20);
  os2.u16(0);

  const post = new Writer();
  post.u32(0x00030000);
  post.u32(0);
  post.i16(-110);
  post.i16(45);
  post.u32(0);
  post.u32(0);
  post.u32(0);
  post.u32(0);
  post.u32(0);

  const tables = [
    { tag: 'OS/2', buf: os2.toBuffer() },
    { tag: 'cmap', buf: cmap },
    { tag: 'glyf', buf: glyf },
    { tag: 'head', buf: head.toBuffer() },
    { tag: 'hhea', buf: hhea.toBuffer() },
    { tag: 'hmtx', buf: hmtx },
    { tag: 'loca', buf: loca },
    { tag: 'maxp', buf: maxp.toBuffer() },
    { tag: 'name', buf: name },
    { tag: 'post', buf: post.toBuffer() },
  ].sort((a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0));

  function calcChecksum(buf) {
    let sum = 0;
    const paddedLen = Math.ceil(buf.length / 4) * 4;
    for (let i = 0; i < paddedLen; i += 4) {
      const b0 = buf[i] ?? 0;
      const b1 = buf[i + 1] ?? 0;
      const b2 = buf[i + 2] ?? 0;
      const b3 = buf[i + 3] ?? 0;
      const val = ((b0 << 24) | (b1 << 16) | (b2 << 8) | b3) >>> 0;
      sum = (sum + val) >>> 0;
    }
    return sum;
  }

  const numTables = tables.length;
  const entrySelector = Math.floor(Math.log2(numTables));
  const searchRange = Math.pow(2, entrySelector) * 16;
  const rangeShift = numTables * 16 - searchRange;

  const sfnt = new Writer();
  sfnt.u32(0x00010000);
  sfnt.u16(numTables);
  sfnt.u16(searchRange);
  sfnt.u16(entrySelector);
  sfnt.u16(rangeShift);

  let currentOffset = 12 + numTables * 16;
  let headOffset = 0;

  for (const t of tables) {
    if (t.tag === 'head') headOffset = currentOffset;
    sfnt.tag(t.tag);
    sfnt.u32(calcChecksum(t.buf));
    sfnt.u32(currentOffset);
    sfnt.u32(t.buf.length);
    currentOffset += Math.ceil(t.buf.length / 4) * 4;
  }

  for (const t of tables) {
    sfnt.buf(t.buf);
    sfnt.pad4();
  }

  const finalBuf = sfnt.toBuffer();
  const totalSum = calcChecksum(finalBuf);
  const checkSumAdjustment = (0xb1b0afba - totalSum) >>> 0;
  finalBuf.writeUInt32BE(checkSumAdjustment, headOffset + 8);

  return finalBuf;
}

const buf = buildFont();
const targets = [
  path.resolve(process.cwd(), 'public', 'fonts', 'Ragick-Light.ttf'),
  path.resolve(process.cwd(), 'src', 'app', 'fonts', 'Ragick-Light.ttf'),
];
for (const outPath of targets) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  console.log(`Generated ${outPath} (${buf.length} bytes, ${glyphs.length} glyphs)`);
}
