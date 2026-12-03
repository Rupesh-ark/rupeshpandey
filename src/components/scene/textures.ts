import * as THREE from 'three';

export function createRadialTexture({ center, edge }: { center: string; edge: string }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');

  if (context) {
    const gradient = context.createRadialGradient(256, 256, 12, 256, 256, 252);
    gradient.addColorStop(0, center);
    gradient.addColorStop(1, edge);
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

export function createConsoleTexture({ code, label, color }: { code: string; label: string; color: string; accent: string }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const context = canvas.getContext('2d');

  if (context) {
    // A small silkscreened board: solder mask, gold edge plating, the
    // section's indicator LED, and the label in the display face.
    context.clearRect(0, 0, canvas.width, canvas.height);
    const gradient = context.createLinearGradient(0, 0, 0, 160);
    gradient.addColorStop(0, '#16402d');
    gradient.addColorStop(0.45, '#0e2a1e');
    gradient.addColorStop(1, '#081a12');
    context.fillStyle = gradient;
    context.beginPath();
    context.roundRect(2, 2, 508, 156, 14);
    context.fill();

    context.strokeStyle = 'rgba(201, 162, 74, 0.55)';
    context.lineWidth = 2;
    context.stroke();

    // Faint copper traces under the mask.
    context.strokeStyle = 'rgba(46, 120, 82, 0.55)';
    context.lineWidth = 3;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(330, 156);
    context.lineTo(330, 136);
    context.lineTo(350, 116);
    context.lineTo(496, 116);
    context.moveTo(380, 4);
    context.lineTo(380, 26);
    context.lineTo(400, 46);
    context.lineTo(496, 46);
    context.stroke();

    // Mounting holes.
    [[22, 22], [490, 22], [22, 138], [490, 138]].forEach(([x, y]) => {
      context.fillStyle = '#c9a24a';
      context.beginPath();
      context.arc(x, y, 8, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#060a08';
      context.beginPath();
      context.arc(x, y, 4.5, 0, Math.PI * 2);
      context.fill();
    });

    // Indicator LED in the section colour.
    context.save();
    context.shadowColor = color;
    context.shadowBlur = 18;
    context.fillStyle = color;
    context.beginPath();
    context.arc(58, 66, 10, 0, Math.PI * 2);
    context.fill();
    context.restore();
    context.fillStyle = 'rgba(255, 255, 255, 0.85)';
    context.beginPath();
    context.arc(55, 63, 3, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#e6ece2';
    context.font = label.length > 8 ? "700 34px 'Chakra Petch', sans-serif" : "700 38px 'Chakra Petch', sans-serif";
    context.letterSpacing = '2px';
    context.fillText(label.toUpperCase(), 84, 80);

    context.fillStyle = 'rgba(230, 236, 226, 0.66)';
    context.font = "500 17px 'Martian Mono', monospace";
    context.letterSpacing = '2px';
    context.fillText(`EXHIBIT · ${code}`, 86, 116);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}
