import * as THREE from 'three';
import { PALETTE } from '../../theme/palette';

/**
 * Generated circuit-board skin for the capsule shells. Two canvases share one
 * layout: `map` is the board as it looks unpowered (solder mask, copper
 * traces showing through as lighter green, gold pads and vias, chips, white
 * silkscreen); `emissiveMap` holds only the energised traces, so the
 * material's emissiveIntensity decides how much current is flowing.
 *
 * The canvas is 4:1 because a sphere band's circumference is about four
 * times its height; that keeps chips and text roughly square on the shell.
 * Layout is seeded, so the board is identical on every visit.
 */

const WIDTH = 2048;
const HEIGHT = 512;
const COPPER_UNDER_MASK = '#2a6e4b';

// The tactile switch sits at u = 0.25 (+z, facing the camera) on the top
// edge of the lower shell; keep chips out of its footprint.
const KEEP_OUT = { x0: 400, x1: 624, y0: 0, y1: 210 };

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = [number, number];

// Directions in 45° steps; buses mostly run orthogonally with 45° jogs.
const DIRECTIONS: Point[] = [
  [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1],
];

function routeBus(random: () => number): Point[] {
  const margin = 40;
  let x = margin + random() * (WIDTH - margin * 2);
  let y = margin + random() * (HEIGHT - margin * 2);
  let direction = Math.floor(random() * 4) * 2;
  const points: Point[] = [[x, y]];
  const legs = 3 + Math.floor(random() * 4);

  for (let leg = 0; leg < legs; leg += 1) {
    const [dx, dy] = DIRECTIONS[direction];
    const diagonal = direction % 2 === 1;
    const length = diagonal ? 24 + random() * 40 : 70 + random() * 220;
    const scale = diagonal ? Math.SQRT1_2 : 1;
    x = THREE.MathUtils.clamp(x + dx * length * scale, margin, WIDTH - margin);
    y = THREE.MathUtils.clamp(y + dy * length * scale, margin, HEIGHT - margin);
    points.push([x, y]);
    // Turning by ±45° alternates orthogonal legs with diagonal jogs.
    direction = (direction + (random() < 0.5 ? 1 : 7)) % 8;
  }

  return points;
}

function strokePolyline(context: CanvasRenderingContext2D, points: Point[], offset: Point) {
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x + offset[0], y + offset[1]);
    else context.lineTo(x + offset[0], y + offset[1]);
  });
  context.stroke();
}

function busOffset(points: Point[], lane: number, spacing: number): Point {
  const [x0, y0] = points[0];
  const [x1, y1] = points[1] ?? [x0 + 1, y0];
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  return [(-(y1 - y0) / length) * lane * spacing, ((x1 - x0) / length) * lane * spacing];
}

function drawPad(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  context.fillStyle = PALETTE.gold;
  context.fillRect(x - w / 2, y - h / 2, w, h);
}

function drawVia(context: CanvasRenderingContext2D, x: number, y: number, r: number) {
  context.fillStyle = PALETTE.gold;
  context.beginPath();
  context.arc(x, y, r, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.maskDeep;
  context.beginPath();
  context.arc(x, y, r * 0.48, 0, Math.PI * 2);
  context.fill();
}

function overlapsKeepOut(x: number, y: number, w: number, h: number) {
  return x + w > KEEP_OUT.x0 && x < KEEP_OUT.x1 && y + h > KEEP_OUT.y0 && y < KEEP_OUT.y1;
}

function drawChip(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, pins: number, label: string) {
  // Silkscreen courtyard, gold pads down both long sides, then the package.
  const pitch = w / (pins + 1);
  context.strokeStyle = PALETTE.silkscreen;
  context.globalAlpha = 0.75;
  context.lineWidth = 2;
  context.strokeRect(x - 10, y - 18, w + 20, h + 36);
  context.globalAlpha = 1;
  for (let pin = 1; pin <= pins; pin += 1) {
    drawPad(context, x + pin * pitch, y - 8, pitch * 0.5, 14);
    drawPad(context, x + pin * pitch, y + h + 8, pitch * 0.5, 14);
  }
  const body = context.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, '#1f2422');
  body.addColorStop(1, PALETTE.chip);
  context.fillStyle = body;
  context.fillRect(x, y, w, h);
  context.fillStyle = 'rgba(230, 236, 226, 0.45)';
  context.beginPath();
  context.arc(x + 12, y + 12, 4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.silkscreen;
  context.font = "500 20px 'Martian Mono', monospace";
  context.fillText(label, x - 8, y - 26);
}

function drawPassive(context: CanvasRenderingContext2D, x: number, y: number, vertical: boolean, label: string, ceramic: boolean) {
  const [w, h] = vertical ? [18, 40] : [40, 18];
  context.strokeStyle = PALETTE.silkscreen;
  context.globalAlpha = 0.6;
  context.lineWidth = 1.5;
  context.strokeRect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10);
  context.globalAlpha = 1;
  if (vertical) {
    drawPad(context, x, y - h / 2 + 5, w, 10);
    drawPad(context, x, y + h / 2 - 5, w, 10);
  } else {
    drawPad(context, x - w / 2 + 5, y, 10, h);
    drawPad(context, x + w / 2 - 5, y, 10, h);
  }
  context.fillStyle = ceramic ? '#8a7354' : '#15191a';
  if (vertical) context.fillRect(x - w / 2 + 2, y - h / 2 + 11, w - 4, h - 22);
  else context.fillRect(x - w / 2 + 11, y - h / 2 + 2, w - 22, h - 4);
  context.fillStyle = PALETTE.silkscreen;
  context.font = "400 15px 'Martian Mono', monospace";
  context.fillText(label, x + w / 2 + 8, y + 5);
}

export function createBoardTextures(seed: number) {
  const random = mulberry32(seed);
  const map = document.createElement('canvas');
  const glow = document.createElement('canvas');
  map.width = glow.width = WIDTH;
  map.height = glow.height = HEIGHT;
  const board = map.getContext('2d');
  const lit = glow.getContext('2d');

  if (board && lit) {
    board.fillStyle = PALETTE.mask;
    board.fillRect(0, 0, WIDTH, HEIGHT);
    lit.fillStyle = '#000';
    lit.fillRect(0, 0, WIDTH, HEIGHT);

    for (const context of [board, lit]) {
      context.lineCap = 'round';
      context.lineJoin = 'round';
    }

    // Buses of parallel traces. Roughly half are energised; only those
    // appear on the emissive layer.
    const busCount = 22;
    for (let bus = 0; bus < busCount; bus += 1) {
      const points = routeBus(random);
      const lanes = 2 + Math.floor(random() * 5);
      const energised = random() < 0.5;
      for (let lane = 0; lane < lanes; lane += 1) {
        const offset = busOffset(points, lane, 13);
        board.strokeStyle = COPPER_UNDER_MASK;
        board.lineWidth = 5;
        strokePolyline(board, points, offset);
        if (energised) {
          lit.strokeStyle = PALETTE.phosphor;
          lit.lineWidth = 3;
          strokePolyline(lit, points, offset);
        }
        const [ex, ey] = points[points.length - 1];
        drawVia(board, ex + offset[0], ey + offset[1], 7);
      }
    }

    // Stray vias across the ground pour.
    for (let index = 0; index < 70; index += 1) {
      drawVia(board, 30 + random() * (WIDTH - 60), 30 + random() * (HEIGHT - 60), 4 + random() * 2);
    }

    // Chips, placed away from the switch.
    const chips = [
      { w: 150, h: 64, pins: 8 },
      { w: 110, h: 54, pins: 6 },
      { w: 200, h: 80, pins: 12 },
      { w: 96, h: 50, pins: 4 },
      { w: 150, h: 64, pins: 8 },
      { w: 130, h: 58, pins: 7 },
    ];
    let placed = 0;
    for (let attempt = 0; attempt < 80 && placed < chips.length; attempt += 1) {
      const chip = chips[placed];
      const x = 60 + random() * (WIDTH - chip.w - 120);
      const y = 70 + random() * (HEIGHT - chip.h - 140);
      if (overlapsKeepOut(x - 20, y - 50, chip.w + 40, chip.h + 80)) continue;
      drawChip(board, x, y, chip.w, chip.h, chip.pins, `U${placed + 1}`);
      placed += 1;
    }

    // Resistors and capacitors.
    for (let index = 0; index < 26; index += 1) {
      const x = 50 + random() * (WIDTH - 100);
      const y = 50 + random() * (HEIGHT - 100);
      if (overlapsKeepOut(x - 30, y - 30, 60, 60)) continue;
      const ceramic = random() < 0.5;
      drawPassive(board, x, y, random() < 0.4, `${ceramic ? 'C' : 'R'}${index + 1}`, ceramic);
    }

    // Board marking under the switch, where the camera looks first.
    board.fillStyle = PALETTE.silkscreen;
    board.globalAlpha = 0.85;
    board.font = "600 30px 'Martian Mono', monospace";
    board.textAlign = 'center';
    board.fillText('RP-01  REV A', 512, 300);
    board.font = "400 18px 'Martian Mono', monospace";
    board.globalAlpha = 0.6;
    board.fillText('CAPTURE CAPSULE · 2026', 512, 334);
    board.globalAlpha = 1;
    board.textAlign = 'start';
  }

  return { map: toTexture(map, true), emissiveMap: toTexture(glow, true) };
}

function toTexture(canvas: HTMLCanvasElement, srgb: boolean) {
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
