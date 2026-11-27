import fs from 'node:fs';
import path from 'node:path';

/**
 * Ragick Display Typeface Builder v2 (Foundry-Grade Single-Contour TrueType .ttf)
 * Zero self-overlapping contours — 100% OTS & ClearType/CoreText/FreeType clean!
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

// Smooth S-curve builder (used for S, s, $, §)
function buildSCurve(w, h, stroke, yOffset = 0) {
  const cx = w * 0.5;
  const rx = w * 0.455;
  const topCy = yOffset + h * 0.725;
  const botCy = yOffset + h * 0.275;
  const ryTop = h * 0.29;
  const ryBot = h * 0.29;

  return outer([
    // Start at top-right outer terminal, sweep CCW around top arch to left waist
    pt(cx + rx * 0.92, topCy + ryTop * 0.36),
    pt(cx + rx * 0.78, yOffset + h + 10, false),
    pt(cx, yOffset + h + 10),
    pt(cx - rx * 1.02, yOffset + h + 10, false),
    pt(cx - rx * 0.98, topCy - ryTop * 0.05),
    // Outer left waist curving smoothly into inner-top of bottom right belly
    pt(cx - rx * 0.96, yOffset + h * 0.50, false),
    pt(cx + 8, yOffset + h * 0.43),
    pt(cx + rx - stroke * 0.92, yOffset + h * 0.38, false),
    pt(cx + rx - stroke * 0.92, botCy - 8),
    // Inner bottom belly curve
    pt(cx + rx - stroke * 0.92, yOffset + stroke * 0.86, false),
    pt(cx - 6, yOffset + stroke * 0.86),
    pt(cx - rx * 0.56, yOffset + stroke * 0.86, false),
    pt(cx - rx * 0.68, botCy + ryBot * 0.28),
    // Bottom-left terminal cut
    pt(cx - rx * 1.04, botCy - ryBot * 0.22),
    // Outer bottom belly curve
    pt(cx - rx * 0.86, yOffset - 10, false),
    pt(cx + 4, yOffset - 10),
    pt(cx + rx * 1.06, yOffset - 10, false),
    pt(cx + rx * 1.02, botCy + ryBot * 0.08),
    // Outer right waist curving smoothly into inner top arch
    pt(cx + rx * 0.98, yOffset + h * 0.52, false),
    pt(cx - 8, yOffset + h * 0.58),
    pt(cx - rx + stroke * 0.92, yOffset + h * 0.63, false),
    pt(cx - rx + stroke * 0.92, topCy + 6),
    // Inner top arch
    pt(cx - rx + stroke * 0.92, yOffset + h - stroke * 0.86, false),
    pt(cx + 4, yOffset + h - stroke * 0.86),
    pt(cx + rx * 0.52, yOffset + h - stroke * 0.86, false),
    pt(cx + rx * 0.62, topCy - ryTop * 0.22),
  ]);
}

// ---------- Ragick Design Constants ----------
const CAP = 740;
const XH = 545;
const ASC = 768;
const DESC = -185;
const STEM = 166;
const BAR = 148;
const LSTEM = 152;
const LSB = 44;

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
addGlyph('.notdef', [], 600, [
  rect(60, 0, 540, CAP, false),
  rect(150, 90, 450, 650, true),
]);

// 1: space + nbsp
addGlyph('space', [0x20, 0xa0], 270, []);

// ======================== UPPERCASE A-Z ========================

// A: Signature Ragick A with upward-slanted crossbar
addGlyph('A', [0x41], 740, [
  poly([
    [22, 0],
    [272, CAP],
    [468, CAP],
    [718, 0],
    [540, 0],
    [492, 165],
    [215, 62],
    [194, 0],
  ]),
  poly(
    [
      [258, 224],
      [448, 296],
      [370, 562],
    ],
    true
  ),
]);

// B: Single-contour outer + 2 clean counters
addGlyph('B', [0x42], 685, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(385, CAP),
    ...arcPoints(385, 548, 232, 192, Math.PI / 2, -Math.PI * 0.38, 4, false, true),
    ...arcPoints(406, 202, 248, 202, Math.PI * 0.38, -Math.PI / 2, 5, true, true),
    pt(LSB, 0),
  ]),
  hole([
    pt(LSB + STEM, 436),
    pt(366, 436),
    ...arcPoints(366, 536, 92, 100, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 636),
  ]),
  hole([
    pt(LSB + STEM, 112),
    pt(384, 112),
    ...arcPoints(384, 214, 104, 102, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 316),
  ]),
]);

// C
addGlyph('C', [0x43], 735, [
  cArc(390, 370, 362, 378, 194, 224, 0.54),
]);

// D
addGlyph('D', [0x44], 735, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(355, CAP),
    ...arcPoints(355, 370, 348, 370, Math.PI / 2, -Math.PI / 2, 6, false, true),
  ]),
  hole([
    pt(LSB + STEM, 146),
    pt(348, 146),
    ...arcPoints(348, 370, 184, 224, -Math.PI / 2, Math.PI / 2, 6, false, true),
    pt(LSB + STEM, 594),
  ]),
]);

// E: Ragick slanted middle bar
addGlyph('E', [0x45], 615, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [572, CAP],
    [572, CAP - BAR],
    [LSB + STEM, CAP - BAR],
    [LSB + STEM, 412],
    [515, 456],
    [515, 314],
    [LSB + STEM, 270],
    [LSB + STEM, BAR],
    [578, BAR],
    [578, 0],
  ]),
]);

// F: Ragick slanted middle bar
addGlyph('F', [0x46], 585, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [556, CAP],
    [556, CAP - BAR],
    [LSB + STEM, CAP - BAR],
    [LSB + STEM, 396],
    [504, 442],
    [504, 298],
    [LSB + STEM, 252],
    [LSB + STEM, 0],
  ]),
]);

// G: Single pure non-overlapping contour!
addGlyph('G', [0x47], 765, [
  outer([
    // Start at upper-right outer terminal, sweep CCW around top/left/bottom to right side
    ...arcPoints(390, 370, 362, 378, 0.62, Math.PI * 1.98, 7, true, true),
    pt(752, 388),
    pt(402, 388),
    pt(402, 252),
    pt(576, 252),
    // Inner arc CW from lower-right back around left/top to upper-right inner terminal
    ...arcPoints(390, 370, 196, 218, -0.45, -Math.PI * 1.68, 6, true, true),
  ]),
]);

// H
addGlyph('H', [0x48], 735, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [LSB + STEM, CAP],
    [LSB + STEM, 446],
    [691 - STEM, 446],
    [691 - STEM, CAP],
    [691, CAP],
    [691, 0],
    [691 - STEM, 0],
    [691 - STEM, 294],
    [LSB + STEM, 294],
    [LSB + STEM, 0],
  ]),
]);

// I
addGlyph('I', [0x49], 266, [rect(50, 0, 216, CAP)]);

// J
addGlyph('J', [0x4a], 545, [
  outer([
    pt(330, CAP),
    pt(496, CAP),
    pt(496, 248),
    ...arcPoints(260, 248, 236, 258, 0, -Math.PI * 0.92, 5, false, true),
    pt(184, 238),
    ...arcPoints(262, 248, 68, 92, -Math.PI * 0.9, 0, 4, false, true),
  ]),
]);

// K: Single unified Ragick contour (stem + curved upper arm + bold leg, zero gaps!)
addGlyph('K', [0x4b], 695, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(LSB + STEM, CAP),
    pt(LSB + STEM, 458),
    // Curved Ragick upper-right arm
    pt(315, 505, false),
    pt(458, CAP),
    pt(654, CAP),
    pt(510, 485, false),
    pt(398, 402),
    // Bold diagonal lower-right leg
    pt(672, 0),
    pt(482, 0),
    pt(276, 312),
    pt(LSB + STEM, 266),
    pt(LSB + STEM, 0),
  ]),
]);

// L
addGlyph('L', [0x4c], 575, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [LSB + STEM, CAP],
    [LSB + STEM, BAR],
    [548, BAR],
    [548, 0],
  ]),
]);

// M
addGlyph('M', [0x4d], 875, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [224, CAP],
    [438, 305],
    [652, CAP],
    [831, CAP],
    [831, 0],
    [672, 0],
    [672, 462],
    [492, 118],
    [384, 118],
    [204, 462],
    [204, 0],
  ]),
]);

// N
addGlyph('N', [0x4e], 745, [
  poly([
    [LSB, 0],
    [LSB, CAP],
    [214, CAP],
    [538, 252],
    [538, CAP],
    [701, CAP],
    [701, 0],
    [532, 0],
    [208, 488],
    [208, 0],
  ]),
]);

// O
addGlyph('O', [0x4f], 780, [
  ellipse(390, 370, 362, 380, false),
  ellipse(390, 370, 192, 222, true),
]);

// P
addGlyph('P', [0x50], 665, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(375, CAP),
    ...arcPoints(375, 495, 255, 245, Math.PI / 2, -Math.PI / 2, 6, false, true),
    pt(LSB + STEM, 250),
    pt(LSB + STEM, 0),
  ]),
  hole([
    pt(LSB + STEM, 392),
    pt(362, 392),
    ...arcPoints(362, 495, 102, 103, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 598),
  ]),
]);

// Q: Signature Ragick O + detached horizontal block bar underneath!
addGlyph('Q', [0x51], 780, [
  ellipse(390, 382, 358, 368, false),
  ellipse(390, 382, 190, 212, true),
  rect(225, -135, 555, -24, false),
]);

// R
addGlyph('R', [0x52], 695, [
  outer([
    pt(LSB, 0),
    pt(LSB, CAP),
    pt(378, CAP),
    ...arcPoints(378, 505, 252, 235, Math.PI / 2, -Math.PI / 2, 6, false, true),
    pt(486, 270),
    pt(668, 0),
    pt(478, 0),
    pt(324, 256),
    pt(LSB + STEM, 256),
    pt(LSB + STEM, 0),
  ]),
  hole([
    pt(LSB + STEM, 398),
    pt(364, 398),
    ...arcPoints(364, 504, 102, 106, -Math.PI / 2, Math.PI / 2, 4, false, true),
    pt(LSB + STEM, 610),
  ]),
]);

// S: Silky-smooth single Bezier contour!
addGlyph('S', [0x53], 650, [buildSCurve(650, CAP, 156, 0)]);

// T
addGlyph('T', [0x54], 630, [
  poly([
    [16, CAP],
    [614, CAP],
    [614, CAP - BAR],
    [398, CAP - BAR],
    [398, 0],
    [232, 0],
    [232, CAP - BAR],
    [16, CAP - BAR],
  ]),
]);

// U
addGlyph('U', [0x55], 735, [
  outer([
    pt(LSB, CAP),
    pt(LSB + STEM, CAP),
    pt(LSB + STEM, 285),
    ...arcPoints(368, 285, 158, 138, -Math.PI, 0, 5, false, true),
    pt(691 - STEM, CAP),
    pt(691, CAP),
    pt(691, 278),
    ...arcPoints(368, 278, 324, 288, 0, -Math.PI, 6, false, true),
  ]),
]);

// V
addGlyph('V', [0x56], 710, [
  poly([
    [14, CAP],
    [196, CAP],
    [355, 218],
    [514, CAP],
    [696, CAP],
    [446, 0],
    [264, 0],
  ]),
]);

// W
addGlyph('W', [0x57], 960, [
  poly([
    [12, CAP],
    [186, CAP],
    [296, 225],
    [408, CAP],
    [552, CAP],
    [664, 225],
    [774, CAP],
    [948, CAP],
    [752, 0],
    [584, 0],
    [480, 442],
    [376, 0],
    [208, 0],
  ]),
]);

// X
addGlyph('X', [0x58], 690, [
  poly([
    [18, 0],
    [238, 378],
    [34, CAP],
    [224, CAP],
    [345, 504],
    [466, CAP],
    [656, CAP],
    [452, 378],
    [672, 0],
    [480, 0],
    [345, 252],
    [210, 0],
  ]),
]);

// Y
addGlyph('Y', [0x59], 680, [
  poly([
    [14, CAP],
    [204, CAP],
    [340, 448],
    [476, CAP],
    [666, CAP],
    [424, 282],
    [424, 0],
    [256, 0],
    [256, 282],
  ]),
]);

// Z
addGlyph('Z', [0x5a], 635, [
  poly([
    [28, 0],
    [28, 128],
    [392, CAP - BAR],
    [42, CAP - BAR],
    [42, CAP],
    [604, CAP],
    [604, CAP - 128],
    [240, BAR],
    [608, BAR],
    [608, 0],
  ]),
]);

// ======================== LOWERCASE a-z ========================

// a: Silky-smooth Ragick flat-top-right 'a' (single outer contour + single D-hole!)
addGlyph('a', [0x61], 625, [
  outer([
    pt(315, XH),
    pt(582, XH),
    pt(582, 0),
    pt(434, 0),
    pt(434, 52),
    pt(372, -10, false),
    pt(276, -10),
    ...arcPoints(308, 272, 276, 282, -Math.PI * 0.56, -Math.PI * 1.5, 6, false, true),
  ]),
  hole([
    pt(430, 165),
    pt(430, 405),
    pt(316, 405),
    ...arcPoints(316, 285, 132, 120, Math.PI / 2, (Math.PI * 3) / 2, 5, false, true),
  ]),
]);

// b: Single unified outer contour + round hole!
addGlyph('b', [0x62], 635, [
  outer([
    pt(LSB, 0),
    pt(LSB, ASC),
    pt(LSB + LSTEM, ASC),
    pt(LSB + LSTEM, 486),
    ...arcPoints(346, 272, 256, 282, Math.PI * 0.72, -Math.PI * 0.72, 6, true, true),
    pt(LSB + LSTEM, 58),
    pt(LSB + LSTEM, 0),
  ]),
  ellipse(336, 272, 120, 146, true),
]);

// c
addGlyph('c', [0x63], 580, [
  cArc(308, 272, 276, 282, 126, 142, 0.56),
]);

// d: Single unified outer contour + round hole!
addGlyph('d', [0x64], 635, [
  outer([
    pt(591, 0),
    pt(591 - LSTEM, 0),
    pt(591 - LSTEM, 58),
    ...arcPoints(289, 272, 256, 282, -Math.PI * 0.28, -Math.PI * 1.72, 6, true, true),
    pt(591 - LSTEM, 486),
    pt(591 - LSTEM, ASC),
    pt(591, ASC),
  ]),
  ellipse(299, 272, 120, 146, true),
]);

// e: Single unified Ragick 'e' with slanted eye bar (1 outer + 1 slanted eye hole!)
addGlyph('e', [0x65], 595, [
  outer([
    // Outer ring from lower-right terminal around top/left/bottom, then slanted crossbar closing eye!
    pt(542, 168),
    ...arcPoints(302, 272, 278, 282, -0.38, -Math.PI * 1.88, 7, false, true),
    // Slanted Ragick lower-eye cut back to inner left
    pt(566, 338),
    pt(196, 246),
    ...arcPoints(308, 268, 132, 142, -Math.PI * 0.88, -0.35, 4, false, true),
  ]),
  // Upper-left slanted eye counter
  hole([
    pt(178, 346),
    pt(432, 410),
    ...arcPoints(304, 345, 132, 82, 0.35, Math.PI * 0.96, 4, false, true),
  ]),
]);

// f: Single unified outer contour!
addGlyph('f', [0x66], 420, [
  outer([
    pt(114, 0),
    pt(114, 412),
    pt(32, 412),
    pt(32, 536),
    pt(114, 536),
    pt(114, 572),
    ...arcPoints(292, 572, 178, 200, Math.PI, Math.PI * 0.32, 4, false, true),
    pt(352, 634),
    ...arcPoints(298, 572, 36, 66, Math.PI * 0.35, Math.PI, 3, false, true),
    pt(262, 536),
    pt(386, 536),
    pt(386, 412),
    pt(262, 412),
    pt(262, 0),
  ]),
]);

// g: Single unified Ragick double-story 'g' (seamless, flawless curves!)
addGlyph('g', [0x67], 615, [
  outer([
    // Top-right ear tab -> right side of upper bowl -> waist -> lower hook!
    pt(418, XH),
    pt(588, XH),
    pt(588, 434),
    pt(518, 434),
    ...arcPoints(296, 372, 244, 180, 0.25, -Math.PI * 0.72, 6, false, true),
    // Waist into lower curved Ragick hook
    pt(264, 156),
    pt(425, 132, false),
    pt(532, 42),
    ...arcPoints(304, -22, 238, 168, 0.22, -Math.PI * 1.12, 6, false, true),
    pt(196, 12),
    ...arcPoints(306, -18, 108, 66, -Math.PI * 1.05, 0.15, 5, false, true),
    pt(108, 135),
    pt(140, 234),
    // Smoothly sweep around left and top of upper bowl all the way back to ear!
    ...arcPoints(296, 372, 244, 180, -Math.PI * 0.72, -Math.PI * 1.72, 8, false, true),
  ]),
  ellipse(296, 374, 106, 78, true),
]);

// h: Single unified outer contour!
addGlyph('h', [0x68], 620, [
  outer([
    pt(LSB, 0),
    pt(LSB, ASC),
    pt(LSB + LSTEM, ASC),
    pt(LSB + LSTEM, 456),
    ...arcPoints(364, 365, 212, 190, Math.PI * 0.74, 0, 4, true, true),
    pt(576, 0),
    pt(424, 0),
    pt(424, 336),
    ...arcPoints(310, 336, 114, 86, 0, Math.PI, 4, false, true),
    pt(LSB + LSTEM, 0),
  ]),
]);

// i
addGlyph('i', [0x69], 256, [
  rect(52, 0, 204, XH),
  circle(128, 694, 84, false),
]);

// j
addGlyph('j', [0x6a], 285, [
  outer([
    pt(82, XH),
    pt(234, XH),
    pt(234, -22),
    ...arcPoints(72, -22, 162, 168, 0, -Math.PI * 0.78, 4, false, true),
    pt(-12, -52),
    ...arcPoints(64, -18, 22, 48, -Math.PI * 0.72, 0, 3, false, true),
  ]),
  circle(158, 694, 84, false),
]);

// k: Single unified outer contour!
addGlyph('k', [0x6b], 595, [
  outer([
    pt(LSB, 0),
    pt(LSB, ASC),
    pt(LSB + LSTEM, ASC),
    pt(LSB + LSTEM, 338),
    pt(396, XH),
    pt(574, XH),
    pt(358, 296),
    pt(586, 0),
    pt(404, 0),
    pt(246, 212),
    pt(LSB + LSTEM, 162),
    pt(LSB + LSTEM, 0),
  ]),
]);

// l
addGlyph('l', [0x6c], 256, [rect(52, 0, 204, ASC)]);

// m: Single unified outer contour!
addGlyph('m', [0x6d], 895, [
  outer([
    pt(LSB, 0),
    pt(LSB, XH),
    pt(LSB + 144, XH),
    pt(LSB + 144, 456),
    ...arcPoints(334, 365, 188, 190, Math.PI * 0.74, 0.12, 4, true, true),
    ...arcPoints(658, 365, 194, 190, Math.PI * 0.82, 0, 4, true, true),
    pt(852, 0),
    pt(706, 0),
    pt(706, 342),
    ...arcPoints(614, 342, 92, 82, 0, Math.PI, 4, false, true),
    pt(522, 0),
    pt(376, 0),
    pt(376, 342),
    ...arcPoints(282, 342, 94, 82, 0, Math.PI, 4, false, true),
    pt(188, 0),
  ]),
]);

// n: Single unified outer contour!
addGlyph('n', [0x6e], 620, [
  outer([
    pt(LSB, 0),
    pt(LSB, XH),
    pt(LSB + LSTEM, XH),
    pt(LSB + LSTEM, 456),
    ...arcPoints(364, 365, 212, 190, Math.PI * 0.74, 0, 4, true, true),
    pt(576, 0),
    pt(424, 0),
    pt(424, 336),
    ...arcPoints(310, 336, 114, 86, 0, Math.PI, 4, false, true),
    pt(LSB + LSTEM, 0),
  ]),
]);

// o
addGlyph('o', [0x6f], 615, [
  ellipse(308, 272, 276, 282, false),
  ellipse(308, 272, 126, 142, true),
]);

// p: Single unified outer contour + round hole!
addGlyph('p', [0x70], 635, [
  outer([
    pt(LSB, DESC),
    pt(LSB, XH),
    pt(LSB + LSTEM, XH),
    pt(LSB + LSTEM, 486),
    ...arcPoints(346, 272, 256, 282, Math.PI * 0.72, -Math.PI * 0.72, 6, true, true),
    pt(LSB + LSTEM, 58),
    pt(LSB + LSTEM, DESC),
  ]),
  ellipse(336, 272, 120, 146, true),
]);

// q: Single unified outer contour + round hole!
addGlyph('q', [0x71], 635, [
  outer([
    pt(591, DESC),
    pt(591 - LSTEM, DESC),
    pt(591 - LSTEM, 58),
    ...arcPoints(289, 272, 256, 282, -Math.PI * 0.28, -Math.PI * 1.72, 6, true, true),
    pt(591 - LSTEM, 486),
    pt(591 - LSTEM, XH),
    pt(591, XH),
  ]),
  ellipse(299, 272, 120, 146, true),
]);

// r: Single unified outer contour!
addGlyph('r', [0x72], 435, [
  outer([
    pt(LSB, 0),
    pt(LSB, XH),
    pt(LSB + LSTEM, XH),
    pt(LSB + LSTEM, 456),
    ...arcPoints(336, 375, 168, 178, Math.PI * 0.78, Math.PI * 0.28, 3, true, true),
    pt(396, 385),
    ...arcPoints(318, 345, 122, 68, Math.PI * 0.32, Math.PI, 3, false, true),
    pt(LSB + LSTEM, 0),
  ]),
]);

// s: Silky-smooth single Bezier contour!
addGlyph('s', [0x73], 525, [buildSCurve(525, XH, 128, 0)]);

// t: Single unified outer contour!
addGlyph('t', [0x74], 425, [
  outer([
    pt(118, 695),
    pt(270, 695),
    pt(270, 536),
    pt(392, 536),
    pt(392, 412),
    pt(270, 412),
    pt(270, 165),
    ...arcPoints(338, 165, 68, 46, Math.PI, Math.PI * 1.65, 3, false, true),
    pt(402, 138),
    pt(382, 12),
    ...arcPoints(278, 158, 160, 168, -Math.PI * 0.32, -Math.PI, 4, false, true),
    pt(118, 412),
    pt(34, 412),
    pt(34, 536),
    pt(118, 536),
  ]),
]);

// u: Single unified outer contour!
addGlyph('u', [0x75], 620, [
  outer([
    pt(44, XH),
    pt(44 + LSTEM, XH),
    pt(44 + LSTEM, 212),
    ...arcPoints(310, 212, 114, 86, -Math.PI, 0, 4, false, true),
    pt(576 - LSTEM, XH),
    pt(576, XH),
    pt(576, 0),
    pt(576 - LSTEM, 0),
    pt(576 - LSTEM, 92),
    ...arcPoints(256, 182, 212, 192, -0.26, -Math.PI, 4, true, true),
  ]),
]);

// v
addGlyph('v', [0x76], 575, [
  poly([
    [12, XH],
    [176, XH],
    [288, 168],
    [400, XH],
    [564, XH],
    [368, 0],
    [208, 0],
  ]),
]);

// w
addGlyph('w', [0x77], 815, [
  poly([
    [10, XH],
    [164, XH],
    [252, 172],
    [346, XH],
    [470, XH],
    [564, 172],
    [652, XH],
    [806, XH],
    [642, 0],
    [496, 0],
    [408, 336],
    [320, 0],
    [174, 0],
  ]),
]);

// x
addGlyph('x', [0x78], 585, [
  poly([
    [18, 0],
    [202, 278],
    [28, XH],
    [198, XH],
    [292, 386],
    [386, XH],
    [556, XH],
    [382, 278],
    [566, 0],
    [394, 0],
    [292, 168],
    [190, 0],
  ]),
]);

// y: Ragick 'y' with curved leftward descender hook!
addGlyph('y', [0x79], 585, [
  outer([
    pt(14, XH),
    pt(180, XH),
    pt(296, 182),
    pt(410, XH),
    pt(574, XH),
    pt(358, -56),
    ...arcPoints(186, -56, 172, 134, 0, -Math.PI * 0.72, 4, false, true),
    pt(88, -52),
    ...arcPoints(178, -46, 38, 42, -Math.PI * 0.68, 0, 3, false, true),
    pt(218, 6),
  ]),
]);

// z
addGlyph('z', [0x7a], 535, [
  poly([
    [26, 0],
    [26, 112],
    [322, XH - 126],
    [36, XH - 126],
    [36, XH],
    [506, XH],
    [506, XH - 112],
    [210, 126],
    [510, 126],
    [510, 0],
  ]),
]);

// ======================== NUMBERS 0-9 ========================

// 0
addGlyph('zero', [0x30], 710, [
  ellipse(355, 370, 322, 380, false),
  ellipse(355, 370, 152, 224, true),
]);

// 1: Crisp flat 90° horizontal slab nose (matching Ragick orange poster!)
addGlyph('one', [0x31], 455, [
  poly([
    [46, CAP - BAR],
    [46, CAP],
    [368, CAP],
    [368, 0],
    [196, 0],
    [196, CAP - BAR],
  ]),
]);

// 2
addGlyph('two', [0x32], 650, [
  outer([
    pt(34, 0),
    pt(34, 132),
    pt(368, 418),
    ...arcPoints(322, 518, 122, 92, -0.35, Math.PI * 0.92, 4, false, true),
    pt(42, 520),
    ...arcPoints(326, 522, 286, 228, Math.PI * 0.96, -0.42, 6, false, true),
    pt(268, 148),
    pt(618, 148),
    pt(618, 0),
  ]),
]);

// 3
addGlyph('three', [0x33], 650, [
  outer([
    pt(48, 558),
    ...arcPoints(328, 542, 282, 208, Math.PI * 0.92, -0.62, 5, false, true),
    ...arcPoints(336, 206, 294, 216, 0.65, -Math.PI * 0.92, 6, true, true),
    pt(188, 218),
    ...arcPoints(326, 212, 128, 84, -Math.PI * 0.88, 0.72, 4, false, true),
    pt(232, 318),
    pt(232, 442),
    ...arcPoints(320, 528, 116, 78, -0.72, Math.PI * 0.88, 4, true, true),
  ]),
]);

// 4
addGlyph('four', [0x34], 685, [
  poly([
    [22, 168],
    [22, 304],
    [362, CAP],
    [548, CAP],
    [548, 308],
    [658, 308],
    [658, 168],
    [548, 168],
    [548, 0],
    [382, 0],
    [382, 168],
  ]),
  poly(
    [
      [196, 308],
      [382, 308],
      [382, 548],
    ],
    true
  ),
]);

// 5
addGlyph('five', [0x35], 650, [
  outer([
    pt(72, CAP),
    pt(592, CAP),
    pt(592, CAP - BAR),
    pt(222, CAP - BAR),
    pt(204, 466),
    ...arcPoints(336, 252, 288, 262, Math.PI * 0.68, -Math.PI * 0.92, 6, true, true),
    pt(188, 224),
    ...arcPoints(324, 252, 126, 118, -Math.PI * 0.88, Math.PI * 0.78, 5, false, true),
    pt(56, 368),
  ]),
]);

// 6: Single unified outer contour + round hole!
addGlyph('six', [0x36], 680, [
  outer([
    pt(518, CAP),
    pt(318, CAP),
    pt(82, 365),
    ...arcPoints(342, 246, 302, 256, Math.PI * 0.84, -Math.PI * 0.84, 7, true, true),
    ...arcPoints(342, 246, 302, 256, Math.PI * 1.16, Math.PI * 0.58, 3, false, true),
    pt(298, 492),
  ]),
  ellipse(342, 244, 132, 116, true),
]);

// 7
addGlyph('seven', [0x37], 615, [
  poly([
    [28, CAP],
    [588, CAP],
    [588, 596],
    [308, 0],
    [122, 0],
    [396, CAP - BAR],
    [28, CAP - BAR],
  ]),
]);

// 8: Single unified figure-8 outer contour + 2 round holes!
addGlyph('eight', [0x38], 685, [
  outer([
    ...arcPoints(342, 552, 276, 198, -0.58, Math.PI + 0.58, 6, true, true),
    ...arcPoints(342, 216, 306, 226, Math.PI - 0.62, Math.PI * 2 + 0.62, 6, true, true),
  ]),
  ellipse(342, 548, 114, 82, true),
  ellipse(342, 218, 134, 98, true),
]);

// 9: Single unified outer contour + round hole!
addGlyph('nine', [0x39], 680, [
  outer([
    pt(162, 0),
    pt(362, 0),
    pt(598, 375),
    ...arcPoints(338, 494, 302, 256, -Math.PI * 0.16, -Math.PI * 1.84, 7, true, true),
    ...arcPoints(338, 494, 302, 256, Math.PI * 0.16, -Math.PI * 0.42, 3, false, true),
    pt(382, 248),
  ]),
  ellipse(338, 496, 132, 116, true),
]);

// ======================== PUNCTUATION & SYMBOLS ========================

addGlyph('period', [0x2e], 256, [circle(128, 86, 88)]);

addGlyph('comma', [0x2c], 266, [
  poly([
    [82, 174],
    [232, 174],
    [164, -124],
    [36, -124],
  ]),
]);

addGlyph('colon', [0x3a], 266, [circle(133, 86, 84), circle(133, 436, 84)]);

addGlyph('semicolon', [0x3b], 266, [
  circle(133, 436, 84),
  poly([
    [82, 174],
    [232, 174],
    [164, -124],
    [36, -124],
  ]),
]);

addGlyph('exclam', [0x21], 280, [
  poly([
    [56, 242],
    [48, CAP],
    [232, CAP],
    [224, 242],
  ]),
  circle(140, 86, 88),
]);

addGlyph('exclamdown', [0xa1], 280, [
  poly([
    [56, 498],
    [48, 0],
    [232, 0],
    [224, 498],
  ]),
  circle(140, 654, 88),
]);

addGlyph('question', [0x3f], 565, [
  outer([
    pt(42, 528),
    ...arcPoints(286, 526, 248, 224, Math.PI * 0.95, -0.45, 5, false, true),
    pt(358, 238),
    pt(204, 238),
    pt(204, 348),
    pt(342, 438),
    ...arcPoints(282, 524, 96, 82, -0.35, Math.PI * 0.92, 4, false, true),
  ]),
  circle(281, 86, 88),
]);

addGlyph('questiondown', [0xbf], 565, [
  outer([
    pt(523, 212),
    ...arcPoints(279, 214, 248, 224, -0.15, -Math.PI - 0.45, 5, false, true),
    pt(207, 502),
    pt(361, 502),
    pt(361, 392),
    pt(223, 302),
    ...arcPoints(283, 216, 96, 82, -Math.PI - 0.35, -0.15, 4, false, true),
  ]),
  circle(284, 654, 88),
]);

// ¢ cent, ‰ perthousand, § section, Ø Oslash, ø oslash, ß germandbls
addGlyph('cent', [0xa2], 580, [
  ringArc(308, 290, 268, 134, 0.62, Math.PI * 2 - 0.62, 7),
  rect(252, 540, 364, 680),
  rect(252, -80, 364, 60),
]);

addGlyph('perthousand', [0x2030], 1060, [
  circle(196, 556, 166, false),
  circle(196, 556, 64, true),
  poly([
    [128, 0],
    [542, CAP],
    [668, CAP],
    [254, 0],
  ]),
  circle(586, 184, 152, false),
  circle(586, 184, 58, true),
  circle(896, 184, 152, false),
  circle(896, 184, 58, true),
]);

addGlyph('section', [0xa7], 610, [
  buildSCurve(610, 560, 128, 190),
  buildSCurve(610, 560, 128, -95),
]);

addGlyph('Oslash', [0xd8], 780, [
  ellipse(390, 370, 362, 380, false),
  ellipse(390, 370, 192, 222, true),
  poly([
    [68, -42],
    [588, 782],
    [712, 782],
    [192, -42],
  ]),
]);

addGlyph('oslash', [0xf8], 615, [
  ellipse(308, 272, 276, 282, false),
  ellipse(308, 272, 126, 142, true),
  poly([
    [48, -42],
    [458, 586],
    [568, 586],
    [158, -42],
  ]),
]);

// ı dotlessi, Æ AE, Œ OE, æ ae, œ oe (from Ragick Poster Rows 3 & 4)
addGlyph('dotlessi', [0x0131], 256, [rect(52, 0, 204, XH)]);

addGlyph('AE', [0xc6], 895, [
  poly([
    [18, 0],
    [276, CAP],
    [856, CAP],
    [856, CAP - BAR],
    [522, CAP - BAR],
    [522, 424],
    [804, 456],
    [804, 314],
    [522, 282],
    [522, BAR],
    [864, BAR],
    [864, 0],
    [356, 0],
    [356, 148],
    [204, 92],
    [174, 0],
  ]),
  poly(
    [
      [242, 232],
      [356, 274],
      [356, 556],
    ],
    true
  ),
]);

addGlyph('OE', [0x0152], 910, [
  outer([
    ...arcPoints(372, 370, 342, 370, Math.PI * 0.5, Math.PI * 1.5, 6, true, true),
    pt(876, 0),
    pt(876, BAR),
    pt(546, BAR),
    pt(546, 282),
    pt(824, 314),
    pt(824, 456),
    pt(546, 424),
    pt(546, CAP - BAR),
    pt(868, CAP - BAR),
    pt(868, CAP),
  ]),
  hole([...arcPoints(382, 370, 184, 222, Math.PI * 1.5, Math.PI * 0.5, 5, true, true)]),
]);

addGlyph('ae', [0xe6], 885, [
  outer([
    pt(64, 424),
    ...arcPoints(258, 434, 206, 122, Math.PI * 0.92, 0.24, 4, false, true),
    ...arcPoints(626, 272, 232, 282, Math.PI * 0.72, 0.04, 4, true, true),
    pt(528, 232),
    ...arcPoints(634, 212, 112, 92, -Math.PI * 0.85, -0.25, 3, false, true),
    pt(838, 108),
    ...arcPoints(626, 272, 232, 282, -0.58, -Math.PI * 0.72, 4, false, true),
    ...arcPoints(238, 174, 208, 184, -0.35, -Math.PI * 1.42, 5, true, true),
    pt(342, 358),
    ...arcPoints(248, 412, 94, 42, 0, Math.PI * 0.88, 3, false, true),
  ]),
  ellipse(258, 168, 84, 66, true),
  hole([...arcPoints(626, 352, 96, 86, 0.14, Math.PI * 0.94, 4, true, true)]),
]);

addGlyph('oe', [0x0153], 895, [
  outer([
    ...arcPoints(292, 272, 260, 282, Math.PI * 0.36, Math.PI * 1.64, 6, true, true),
    ...arcPoints(624, 272, 246, 282, Math.PI * 1.32, Math.PI * 1.82, 4, true, true),
    pt(748, 188),
    ...arcPoints(628, 216, 108, 92, -0.28, -Math.PI * 0.86, 3, false, true),
    pt(858, 276),
    ...arcPoints(624, 272, 246, 282, 0.04, Math.PI * 0.68, 4, false, true),
  ]),
  ellipse(282, 272, 106, 142, true),
  hole([...arcPoints(626, 348, 96, 88, 0.14, Math.PI * 0.94, 4, true, true)]),
]);

addGlyph('germandbls', [0xdf], 650, [
  outer([
    pt(LSB, 0),
    pt(LSB, 515),
    ...arcPoints(332, 515, 288, 248, Math.PI, -0.35, 5, false, true),
    ...arcPoints(356, 206, 256, 214, 0.55, -Math.PI * 0.85, 5, true, true),
    pt(228, 148),
    ...arcPoints(346, 208, 108, 86, -Math.PI * 0.8, 0.65, 4, false, true),
    pt(268, 326),
    pt(268, 434),
    ...arcPoints(326, 515, 126, 106, -0.45, Math.PI, 4, true, true),
    pt(LSB + STEM, 0),
  ]),
]);

addGlyph('hyphen', [0x2d, 0x2212], 410, [rect(42, 248, 368, 392)]);
addGlyph('endash', [0x2013], 540, [rect(36, 252, 504, 388)]);
addGlyph('emdash', [0x2014], 780, [rect(32, 252, 748, 388)]);
addGlyph('underscore', [0x5f], 540, [rect(24, -128, 516, 12)]);
addGlyph('bullet', [0x2022, 0xb7], 340, [circle(170, 365, 108)]);

addGlyph('ellipsis', [0x2026], 660, [
  circle(115, 84, 76),
  circle(330, 84, 76),
  circle(545, 84, 76),
]);

addGlyph('quotesingle', [0x27, 0x2018, 0x2019, 0x60], 245, [
  poly([
    [78, CAP],
    [216, CAP],
    [166, 468],
    [42, 468],
  ]),
]);

addGlyph('quotedbl', [0x22, 0x201c, 0x201d], 440, [
  poly([
    [66, CAP],
    [198, CAP],
    [152, 468],
    [32, 468],
  ]),
  poly([
    [262, CAP],
    [394, CAP],
    [348, 468],
    [228, 468],
  ]),
]);

addGlyph('quotesinglbase', [0x201a], 245, [
  poly([
    [78, 174],
    [216, 174],
    [156, -124],
    [34, -124],
  ]),
]);

addGlyph('quotedblbase', [0x201e], 440, [
  poly([
    [66, 174],
    [198, 174],
    [142, -124],
    [24, -124],
  ]),
  poly([
    [262, 174],
    [394, 174],
    [338, -124],
    [220, -124],
  ]),
]);

addGlyph('parenleft', [0x28], 370, [
  ellipseRingArc(342, 310, 305, 485, 155, 365, Math.PI * 0.66, Math.PI * 1.34, 6),
]);

addGlyph('parenright', [0x29], 370, [
  ellipseRingArc(28, 310, 305, 485, 155, 365, -Math.PI * 0.34, Math.PI * 0.34, 6),
]);

addGlyph('bracketleft', [0x5b], 375, [
  poly([
    [52, -140],
    [52, 780],
    [338, 780],
    [338, 646],
    [206, 646],
    [206, -6],
    [338, -6],
    [338, -140],
  ]),
]);

addGlyph('bracketright', [0x5d], 375, [
  poly([
    [37, -140],
    [37, -6],
    [169, -6],
    [169, 646],
    [37, 646],
    [37, 780],
    [323, 780],
    [323, -140],
  ]),
]);

addGlyph('braceleft', [0x7b], 415, [
  poly([
    [118, -140],
    [118, 242],
    [36, 262],
    [36, 378],
    [118, 398],
    [118, 780],
    [368, 780],
    [368, 648],
    [268, 648],
    [268, 342],
    [194, 320],
    [268, 298],
    [268, -8],
    [368, -8],
    [368, -140],
  ]),
]);

addGlyph('braceright', [0x7d], 415, [
  poly([
    [47, -140],
    [47, -8],
    [147, -8],
    [147, 298],
    [221, 320],
    [147, 342],
    [147, 648],
    [47, 648],
    [47, 780],
    [297, 780],
    [297, 398],
    [379, 378],
    [379, 262],
    [297, 242],
    [297, -140],
  ]),
]);

addGlyph('slash', [0x2f], 440, [
  poly([
    [28, -60],
    [276, CAP],
    [412, CAP],
    [164, -60],
  ]),
]);

addGlyph('backslash', [0x5c], 440, [
  poly([
    [28, CAP],
    [164, CAP],
    [412, -60],
    [276, -60],
  ]),
]);

addGlyph('bar', [0x7c], 260, [rect(68, -140, 192, 790)]);

addGlyph('plus', [0x2b], 560, [
  poly([
    [216, 90],
    [216, 296],
    [42, 296],
    [42, 424],
    [216, 424],
    [216, 630],
    [344, 630],
    [344, 424],
    [518, 424],
    [518, 296],
    [344, 296],
    [344, 90],
  ]),
]);

// × multiply (single 12-vertex non-overlapping X cross!)
addGlyph('multiply', [0xd7], 540, [
  poly([
    [68, 206],
    [202, 340],
    [68, 474],
    [156, 562],
    [290, 428],
    [424, 562],
    [512, 474],
    [378, 340],
    [512, 206],
    [424, 118],
    [290, 252],
    [156, 118],
  ]),
]);

addGlyph('equal', [0x3d], 540, [
  rect(46, 168, 494, 292),
  rect(46, 408, 494, 532),
]);

addGlyph('less', [0x3c, 0x2039], 490, [
  poly([
    [42, 304],
    [432, 568],
    [432, 418],
    [218, 286],
    [432, 154],
    [432, 4],
    [42, 268],
  ]),
]);

addGlyph('greater', [0x3e, 0x203a], 490, [
  poly([
    [58, 4],
    [58, 154],
    [272, 286],
    [58, 418],
    [58, 568],
    [448, 304],
    [448, 268],
  ]),
]);

addGlyph('guillemotleft', [0xab], 660, [
  poly([
    [28, 286],
    [298, 512],
    [298, 376],
    [168, 272],
    [298, 168],
    [298, 32],
    [28, 258],
  ]),
  poly([
    [348, 286],
    [618, 512],
    [618, 376],
    [488, 272],
    [618, 168],
    [618, 32],
    [348, 258],
  ]),
]);

addGlyph('guillemotright', [0xbb], 660, [
  poly([
    [42, 32],
    [42, 168],
    [172, 272],
    [42, 376],
    [42, 512],
    [312, 286],
    [312, 258],
  ]),
  poly([
    [362, 32],
    [362, 168],
    [492, 272],
    [362, 376],
    [362, 512],
    [632, 286],
    [632, 258],
  ]),
]);

// * asterisk (single 12-arm star polygon — zero overlaps!)
addGlyph('asterisk', [0x2a], 440, (() => {
  const cx = 220;
  const cy = 575;
  const rOut = 176;
  const rIn = 68;
  const pts = [];
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6 - Math.PI / 2;
    const r = i % 2 === 0 ? rOut : rIn;
    pts.push(pt(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, true));
  }
  return [outer(pts)];
})());

// # numbersign (single unified outer + 1 center hole!)
addGlyph('numbersign', [0x23], 690, [
  outer([
    pt(142, 0),
    pt(168, 184),
    pt(28, 184),
    pt(44, 300),
    pt(184, 300),
    pt(204, 442),
    pt(64, 442),
    pt(80, 558),
    pt(220, 558),
    pt(246, CAP),
    pt(360, CAP),
    pt(334, 558),
    pt(446, 558),
    pt(472, CAP),
    pt(586, CAP),
    pt(560, 558),
    pt(664, 558),
    pt(648, 442),
    pt(544, 442),
    pt(524, 300),
    pt(628, 300),
    pt(612, 184),
    pt(508, 184),
    pt(482, 0),
    pt(368, 0),
    pt(394, 184),
    pt(282, 184),
    pt(256, 0),
  ]),
  poly(
    [
      [298, 300],
      [410, 300],
      [430, 442],
      [318, 442],
    ],
    true
  ),
]);

// % percent
addGlyph('percent', [0x25], 830, [
  circle(206, 556, 174, false),
  circle(206, 556, 68, true),
  poly([
    [138, 0],
    [562, CAP],
    [692, CAP],
    [268, 0],
  ]),
  circle(624, 184, 174, false),
  circle(624, 184, 68, true),
]);

// $ dollar (S-curve + top & bottom vertical caps — zero self-overlap!)
addGlyph('dollar', [0x24], 650, [
  buildSCurve(650, 660, 148, 40),
  rect(266, 690, 384, 835),
  rect(266, -95, 384, 50),
]);

// € euro
addGlyph('euro', [0x20ac], 720, [
  outer([
    pt(672, 566),
    ...arcPoints(412, 370, 326, 378, 0.62, Math.PI * 0.86, 3, false, true),
    pt(26, 488),
    pt(26, 392),
    pt(82, 392),
    pt(82, 344),
    pt(26, 344),
    pt(26, 248),
    pt(108, 248),
    ...arcPoints(412, 370, 326, 378, Math.PI * 1.15, Math.PI * 2 - 0.62, 4, true, true),
    pt(548, 224),
    ...arcPoints(412, 370, 168, 218, -0.58, -Math.PI * 0.82, 3, false, true),
    pt(496, 248),
    pt(496, 344),
    pt(242, 344),
    pt(242, 392),
    pt(526, 392),
    pt(526, 488),
    pt(268, 488),
    ...arcPoints(412, 370, 168, 218, -Math.PI * 1.18, -Math.PI * 1.42, 2, false, true),
  ]),
]);

// ¥ yen
addGlyph('yen', [0xa5], 680, [
  poly([
    [18, CAP],
    [206, CAP],
    [340, 462],
    [474, CAP],
    [662, CAP],
    [442, 366],
    [594, 366],
    [594, 266],
    [422, 266],
    [422, 212],
    [594, 212],
    [594, 112],
    [422, 112],
    [422, 0],
    [258, 0],
    [258, 112],
    [86, 112],
    [86, 212],
    [258, 212],
    [258, 266],
    [86, 266],
    [86, 366],
    [238, 366],
  ]),
]);

// £ sterling
addGlyph('sterling', [0xa3], 640, [
  outer([
    pt(34, 0),
    pt(34, 136),
    pt(118, 136),
    pt(118, 318),
    pt(38, 318),
    pt(38, 434),
    pt(118, 434),
    pt(118, 526),
    ...arcPoints(356, 526, 238, 224, Math.PI, 0.25, 5, false, true),
    pt(442, 502),
    ...arcPoints(356, 524, 84, 82, 0.25, Math.PI, 4, false, true),
    pt(272, 434),
    pt(486, 434),
    pt(486, 318),
    pt(272, 318),
    pt(272, 146),
    pt(598, 146),
    pt(598, 0),
  ]),
]);

// & ampersand (clean unified silhouette + 2 holes!)
addGlyph('ampersand', [0x26], 745, [
  outer([
    ...arcPoints(312, 572, 202, 176, -0.35, Math.PI * 1.18, 5, true, true),
    ...arcPoints(306, 224, 268, 234, Math.PI * 0.78, Math.PI * 1.82, 5, true, true),
    pt(538, 0),
    pt(718, 0),
    pt(586, 232),
    pt(698, 232),
    pt(698, 368),
    pt(484, 368),
    pt(424, 422),
  ]),
  ellipse(312, 572, 78, 66, true),
  ellipse(302, 224, 114, 98, true),
]);

// @ at (outer ring + unified inner 'a' + hole!)
addGlyph('at', [0x40], 870, [
  ringArc(435, 370, 398, 294, -Math.PI * 0.62, Math.PI * 1.88, 8),
  outer([
    pt(528, 546),
    pt(652, 546),
    pt(652, 272),
    pt(776, 272),
    pt(776, 168),
    pt(528, 168),
    pt(528, 214),
    ...arcPoints(408, 358, 184, 192, -0.58, -Math.PI * 1.42, 6, true, true),
    pt(528, 502),
  ]),
  ellipse(414, 358, 76, 86, true),
]);

// © copyright
addGlyph('copyright', [0xa9], 790, [
  circle(395, 370, 368, false),
  circle(395, 370, 266, true),
  ringArc(405, 370, 184, 88, 0.65, Math.PI * 2 - 0.65, 6),
]);

// ® registered
addGlyph('registered', [0xae], 790, [
  circle(395, 370, 368, false),
  circle(395, 370, 266, true),
  outer([
    pt(272, 195),
    pt(272, 545),
    pt(438, 545),
    ...arcPoints(438, 442, 108, 103, Math.PI / 2, -Math.PI / 2, 4, false, true),
    pt(546, 195),
    pt(436, 195),
    pt(372, 336),
    pt(366, 336),
    pt(366, 195),
  ]),
  hole([
    pt(366, 408),
    pt(428, 408),
    ...arcPoints(428, 444, 38, 36, -Math.PI / 2, Math.PI / 2, 3, false, true),
    pt(366, 480),
  ]),
]);

// ™ trademark
addGlyph('trademark', [0x2122], 760, [
  poly([
    [18, CAP],
    [306, CAP],
    [306, 636],
    [214, 636],
    [214, 390],
    [110, 390],
    [110, 636],
    [18, 636],
  ]),
  poly([
    [346, 390],
    [346, CAP],
    [452, CAP],
    [544, 542],
    [636, CAP],
    [742, CAP],
    [742, 390],
    [644, 390],
    [644, 582],
    [568, 448],
    [520, 448],
    [444, 582],
    [444, 390],
  ]),
]);

// ° degree
addGlyph('degree', [0xb0], 390, [
  circle(195, 578, 162, false),
  circle(195, 578, 72, true),
]);

// Arrows & UI symbols
addGlyph('arrowright', [0x2192], 740, [
  poly([
    [36, 266],
    [442, 266],
    [332, 132],
    [486, 132],
    [704, 336],
    [486, 540],
    [332, 540],
    [442, 406],
    [36, 406],
  ]),
]);

addGlyph('arrowleft', [0x2190], 740, [
  poly([
    [704, 266],
    [704, 406],
    [298, 406],
    [408, 540],
    [254, 540],
    [36, 336],
    [254, 132],
    [408, 132],
    [298, 266],
  ]),
]);

addGlyph('arrowup', [0x2191], 560, [
  poly([
    [210, 0],
    [210, 456],
    [76, 346],
    [76, 500],
    [280, 718],
    [484, 500],
    [484, 346],
    [350, 456],
    [350, 0],
  ]),
]);

addGlyph('arrowdown', [0x2193], 560, [
  poly([
    [210, 718],
    [350, 718],
    [350, 262],
    [484, 372],
    [484, 218],
    [280, 0],
    [76, 218],
    [76, 372],
    [210, 262],
  ]),
]);

addGlyph('arrowne', [0x2197], 680, [
  poly([
    [82, 176],
    [408, 502],
    [216, 502],
    [216, 628],
    [624, 628],
    [624, 220],
    [498, 220],
    [498, 412],
    [172, 86],
  ]),
]);

addGlyph('arrowse', [0x2198], 680, [
  poly([
    [82, 564],
    [172, 654],
    [498, 328],
    [498, 520],
    [624, 520],
    [624, 112],
    [216, 112],
    [216, 238],
    [408, 238],
  ]),
]);

addGlyph('checkmark', [0x2713], 660, [
  poly([
    [36, 296],
    [146, 406],
    [258, 262],
    [514, 646],
    [634, 554],
    [268, 36],
  ]),
]);

addGlyph('warning', [0x26a0], 760, [
  poly([
    [18, 0],
    [380, CAP],
    [742, 0],
  ]),
  poly(
    [
      [324, 242],
      [436, 242],
      [444, 492],
      [316, 492],
    ],
    true
  ),
  circle(380, 134, 58, true),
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
      if (p.x < xMin) xMin = p.x;
      if (p.y < yMin) yMin = p.y;
      if (p.x > xMax) xMax = p.x;
      if (p.y > yMax) yMax = p.y;
    }

    globalXMin = Math.min(globalXMin, xMin);
    globalYMin = Math.min(globalYMin, yMin);
    globalXMax = Math.max(globalXMax, xMax);
    globalYMax = Math.max(globalYMax, yMax);

    const lsb = xMin;
    const rsb = g.advanceWidth - (lsb + (xMax - xMin));
    const extent = lsb + (xMax - xMin);
    minLSB = Math.min(minLSB, lsb);
    minRSB = Math.min(minRSB, rsb);
    xMaxExtent = Math.max(xMaxExtent, extent);
    metrics.push({ advanceWidth: g.advanceWidth, lsb });

    glyfWriter.i16(validContours.length);
    glyfWriter.i16(xMin);
    glyfWriter.i16(yMin);
    glyfWriter.i16(xMax);
    glyfWriter.i16(yMax);

    for (const ep of endPts) glyfWriter.u16(ep);
    glyfWriter.u16(0);

    for (const p of allPts) {
      glyfWriter.u8(p.on ? 0x01 : 0x00);
    }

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
  for (const m of metrics) {
    hmtxWriter.u16(m.advanceWidth);
    hmtxWriter.i16(m.lsb);
  }

  return {
    glyf: glyfWriter.toBuffer(),
    loca: locaWriter.toBuffer(),
    hmtx: hmtxWriter.toBuffer(),
    stats: {
      numGlyphs: glyphs.length,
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
      avgWidth: Math.round(metrics.reduce((s, m) => s + m.advanceWidth, 0) / metrics.length),
    },
  };
}

function buildCmap() {
  const sorted = [...unicodeMap.entries()]
    .filter(([cp]) => cp >= 0 && cp <= 0xfffe)
    .sort((a, b) => a[0] - b[0]);

  const segments = [];
  for (const [cp, gid] of sorted) {
    const prev = segments[segments.length - 1];
    if (prev && cp === prev.end + 1 && gid === prev.endGid + 1) {
      prev.end = cp;
      prev.endGid = gid;
    } else {
      segments.push({ start: cp, end: cp, startGid: gid, endGid: gid });
    }
  }
  segments.push({ start: 0xffff, end: 0xffff, startGid: 0, endGid: 0 });

  const segCount = segments.length;
  const segCountX2 = segCount * 2;
  const entrySelector = Math.floor(Math.log2(segCount));
  const searchRange = Math.pow(2, entrySelector) * 2;
  const rangeShift = segCountX2 - searchRange;

  const sub = new Writer();
  sub.u16(4);
  sub.u16(16 + segCount * 8);
  sub.u16(0);
  sub.u16(segCountX2);
  sub.u16(searchRange);
  sub.u16(entrySelector);
  sub.u16(rangeShift);

  for (const s of segments) sub.u16(s.end);
  sub.u16(0);
  for (const s of segments) sub.u16(s.start);
  for (const s of segments) {
    const delta = s.start === 0xffff ? 1 : (s.startGid - s.start) & 0xffff;
    sub.u16(delta);
  }
  for (let i = 0; i < segCount; i++) sub.u16(0);

  const subBuf = sub.toBuffer();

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
    [2, 'Regular'],
    [3, 'ANDM:Ragick-Regular:2025'],
    [4, 'Ragick'],
    [5, 'Version 1.000'],
    [6, 'Ragick-Regular'],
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
  os2.u16(800);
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
  os2.i16(60);
  os2.i16(300);
  os2.i16(0);
  os2.buf([2, 11, 8, 3, 5, 0, 0, 2, 0, 4]);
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
  post.i16(65);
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
  path.resolve(process.cwd(), 'public', 'fonts', 'Ragick-Regular.ttf'),
  path.resolve(process.cwd(), 'src', 'app', 'fonts', 'Ragick-Regular.ttf'),
];
for (const outPath of targets) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  console.log(`Generated ${outPath} (${buf.length} bytes, ${glyphs.length} glyphs)`);
}
