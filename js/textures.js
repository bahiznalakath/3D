import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finalize(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createPlasterTextures() {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#f3efe8';
  ctx.fillRect(0, 0, 512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 3;
    const v = 235 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgba(${v},${v - 3},${v - 7},0.16)`;
    ctx.fillRect(x, y, r, r);
    const bv = 115 + Math.floor(Math.random() * 28);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
    bctx.fillRect(x, y, r, r);
  }
  return {
    map: finalize(c, 2, 2, true),
    bumpMap: finalize(bc, 2, 2, false),
  };
}

export function createTileTextures(baseHex = '#eae4da', groutHex = '#c8bfb2', grid = 4) {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#ffffff';
  bctx.fillRect(0, 0, 512, 512);

  const step = 512 / grid;
  // Subtle marble/porcelain veining
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const shade = (Math.random() - 0.5) * 8;
      ctx.fillStyle = shade > 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
      ctx.strokeStyle = 'rgba(180,170,158,0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const x0 = gx * step + Math.random() * step * 0.4;
      const y0 = gy * step + Math.random() * step * 0.4;
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(
        x0 + step * 0.3, y0 + step * 0.1,
        x0 + step * 0.2, y0 + step * 0.4,
        x0 + step * 0.55, y0 + step * 0.55
      );
      ctx.stroke();
    }
  }

  // Grout lines
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 4;
  bctx.strokeStyle = '#404040';
  bctx.lineWidth = 5;
  for (let i = 0; i <= grid; i++) {
    const p = i * step;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
    bctx.beginPath(); bctx.moveTo(p, 0); bctx.lineTo(p, 512); bctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, p); bctx.lineTo(512, p); bctx.stroke();
  }

  return {
    map: finalize(c, 3, 3, true),
    bumpMap: finalize(bc, 3, 3, false),
  };
}

export function createWoodTextures(dark = false) {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = dark ? '#5c3b24' : '#9c6b43';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.13) * 6;
    const alpha = 0.07 + Math.abs(Math.sin(y * 0.09)) * 0.09;
    ctx.strokeStyle = dark ? `rgba(38,20,10,${alpha})` : `rgba(72,42,20,${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
    ctx.stroke();

    const bv = Math.floor(110 + Math.sin(y * 0.15) * 28);
    bctx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(512, y);
    bctx.stroke();
  }

  return {
    map: finalize(c, 1, 1, true),
    bumpMap: finalize(bc, 1, 1, false),
  };
}

export function createRoofTileTextures() {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#363b42';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 10;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const y = r * rh;
      const g = 46 + Math.floor(Math.random() * 18);
      const grad = ctx.createLinearGradient(x, y, x + cw, y);
      grad.addColorStop(0, `rgb(${g - 10},${g - 6},${g})`);
      grad.addColorStop(0.5, `rgb(${g + 14},${g + 16},${g + 22})`);
      grad.addColorStop(1, `rgb(${g - 12},${g - 8},${g - 2})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);

      // Shadow under each tile row
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x, y + rh - 4, cw, 4);

      const bgrad = bctx.createLinearGradient(x, y, x + cw, y);
      bgrad.addColorStop(0, '#444');
      bgrad.addColorStop(0.5, '#dcdcdc');
      bgrad.addColorStop(1, '#444');
      bctx.fillStyle = bgrad;
      bctx.fillRect(x + 1, y + 1, cw - 2, rh - 3);
      bctx.fillStyle = '#202020';
      bctx.fillRect(x, y + rh - 4, cw, 4);
    }
  }

  return {
    map: finalize(c, 3, 3, true),
    bumpMap: finalize(bc, 3, 3, false),
  };
}

export function createStoneCladdingTextures() {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#8b8378';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#555555';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 12;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = 0;
    const y = r * rh;
    while (x < 512) {
      const w = 48 + Math.random() * 88;
      const tone = 115 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${tone + 8},${tone + 2},${tone - 6})`;
      ctx.fillRect(x + 2, y + 2, Math.min(w, 512 - x) - 4, rh - 4);
      const bt = 140 + Math.floor(Math.random() * 80);
      bctx.fillStyle = `rgb(${bt},${bt},${bt})`;
      bctx.fillRect(x + 2, y + 2, Math.min(w, 512 - x) - 4, rh - 4);
      x += w;
    }
  }
  return {
    map: finalize(c, 2, 2, true),
    bumpMap: finalize(bc, 2, 2, false),
  };
}

export function createGrassTextures() {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#567d46';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const g = 95 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgba(${Math.floor(g * 0.68)},${g},${Math.floor(g * 0.48)},0.45)`;
    ctx.fillRect(x, y, 2, 5);
  }
  return {
    map: finalize(c, 16, 16, true),
  };
}

export function createPaverTextures() {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#9b968e';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#333';
  bctx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 12;
  const cw = 512 / cols;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = r * rh;
      const v = 135 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${v + 4},${v},${v - 6})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      bctx.fillStyle = '#d4d4d4';
      bctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }
  return {
    map: finalize(c, 4, 4, true),
    bumpMap: finalize(bc, 4, 4, false),
  };
}
