import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { LifeProp } from '../../data/lifeProps';

/**
 * Section tokens drawn as small round circuit boards: solder-mask field, a
 * gold plated rim ringed with vias, and the section symbol as a lit trace in
 * the section's LED colour.
 */

type Draw = (context: CanvasRenderingContext2D) => void;

/** A wide soft glow pass in the LED colour, then a bright core line. */
function engrave(context: CanvasRenderingContext2D, color: string, lineWidth: number, draw: Draw) {
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.fillStyle = 'transparent';

  context.save();
  context.shadowColor = color;
  context.shadowBlur = 16;
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  draw(context);
  context.restore();

  context.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  context.lineWidth = Math.max(1.5, lineWidth * 0.35);
  draw(context);
}

function strokeCameo(context: CanvasRenderingContext2D) {
  context.beginPath();
  context.ellipse(128, 122, 56, 70, 0, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(128, 104, 21, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.moveTo(96, 168);
  context.quadraticCurveTo(128, 132, 160, 168);
  context.stroke();
}

function strokeHexMark(context: CanvasRenderingContext2D) {
  context.beginPath();
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2 + Math.PI / 6;
    const x = 128 + Math.cos(angle) * 56;
    const y = 118 + Math.sin(angle) * 56;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.stroke();
  [[-20, -16], [20, -16], [0, 10], [-20, 36], [20, 36]].forEach(([x, y]) => {
    context.beginPath();
    context.arc(128 + x, 118 + y, 7, 0, Math.PI * 2);
    context.stroke();
  });
}

function strokeAirship(context: CanvasRenderingContext2D) {
  context.beginPath();
  context.ellipse(126, 108, 64, 27, 0, 0, Math.PI * 2);
  context.stroke();
  // ribs
  [[-30, 24], [0, 27], [30, 24]].forEach(([x, ry]) => {
    context.beginPath();
    context.moveTo(126 + x, 108 - ry);
    context.lineTo(126 + x, 108 + ry);
    context.stroke();
  });
  // tail fin
  context.beginPath();
  context.moveTo(186, 102);
  context.lineTo(212, 88);
  context.lineTo(204, 116);
  context.closePath();
  context.stroke();
  // gondola + rigging
  context.beginPath();
  context.moveTo(112, 135);
  context.lineTo(106, 152);
  context.moveTo(140, 135);
  context.lineTo(146, 152);
  context.stroke();
  context.strokeRect(100, 152, 52, 16);
}

function strokeMortarboard(context: CanvasRenderingContext2D) {
  context.beginPath();
  context.moveTo(128, 78);
  context.lineTo(198, 110);
  context.lineTo(128, 142);
  context.lineTo(58, 110);
  context.closePath();
  context.stroke();
  context.beginPath();
  context.moveTo(98, 132);
  context.lineTo(98, 158);
  context.quadraticCurveTo(128, 172, 158, 158);
  context.lineTo(158, 132);
  context.stroke();
  context.beginPath();
  context.moveTo(190, 116);
  context.lineTo(190, 156);
  context.stroke();
  context.beginPath();
  context.arc(190, 164, 7, 0, Math.PI * 2);
  context.stroke();
}

function strokeLetter(context: CanvasRenderingContext2D) {
  context.strokeRect(62, 84, 132, 88);
  context.beginPath();
  context.moveTo(66, 88);
  context.lineTo(128, 134);
  context.lineTo(190, 88);
  context.stroke();
  context.beginPath();
  context.moveTo(66, 168);
  context.lineTo(112, 128);
  context.moveTo(190, 168);
  context.lineTo(144, 128);
  context.stroke();
}

function drawCoinBase(context: CanvasRenderingContext2D) {
  context.clearRect(0, 0, 256, 256);

  // Board field: solder mask, a touch lighter at the top-left.
  const field = context.createRadialGradient(108, 96, 14, 128, 128, 118);
  field.addColorStop(0, '#16402d');
  field.addColorStop(0.6, '#0e2a1e');
  field.addColorStop(1, '#081a12');
  context.fillStyle = field;
  context.beginPath();
  context.arc(128, 128, 112, 0, Math.PI * 2);
  context.fill();

  // Board edge, gold plated rim, and a ring of vias inside it.
  context.strokeStyle = '#030604';
  context.lineWidth = 5;
  context.beginPath();
  context.arc(128, 128, 109, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = '#c9a24a';
  context.globalAlpha = 0.85;
  context.lineWidth = 4;
  context.beginPath();
  context.arc(128, 128, 101, 0, Math.PI * 2);
  context.stroke();
  context.globalAlpha = 1;

  for (let index = 0; index < 16; index += 1) {
    const angle = (index / 16) * Math.PI * 2;
    const x = 128 + Math.cos(angle) * 90;
    const y = 128 + Math.sin(angle) * 90;
    context.fillStyle = '#c9a24a';
    context.beginPath();
    context.arc(x, y, 3.4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#081a12';
    context.beginPath();
    context.arc(x, y, 1.5, 0, Math.PI * 2);
    context.fill();
  }
}

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createLogoTexture(prop: LifeProp) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');

  if (context) {
    drawCoinBase(context);

    // Engraved section symbol in the section pigment.
    if (prop.id === 'profile') engrave(context, prop.color, 6, strokeCameo);
    if (prop.id === 'career') engrave(context, prop.color, 6, strokeHexMark);
    if (prop.id === 'projects') engrave(context, prop.color, 6, strokeAirship);
    if (prop.id === 'education') engrave(context, prop.color, 6, strokeMortarboard);
    if (prop.id === 'contact') {
      engrave(context, prop.color, 5.5, strokeLetter);
      // The letter's gold pad where the seal used to be.
      context.fillStyle = prop.accent;
      context.beginPath();
      context.arc(128, 134, 10, 0, Math.PI * 2);
      context.fill();
    }

    // Two gold SMD pads at the board's foot.
    context.fillStyle = prop.accent;
    context.fillRect(112, 192, 11, 15);
    context.fillRect(133, 192, 11, 15);
  }

  return toTexture(canvas);
}

export function useLogoTexture(prop: LifeProp) {
  const texture = useMemo(() => createLogoTexture(prop), [prop]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return texture;
}
