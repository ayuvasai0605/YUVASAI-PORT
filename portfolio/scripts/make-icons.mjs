// Generates PWA PNG icons (192 and 512) with no external dependencies.
import fs from 'node:fs';
import zlib from 'node:zlib';

function crc32(buf) {
  let crc = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  const dx = px - (ax + t * vx);
  const dy = py - (ay + t * vy);
  return Math.hypot(dx, dy);
}

function inRoundedRect(x, y, r) {
  const dx = Math.abs(x - 0.5) - (0.5 - r);
  const dy = Math.abs(y - 0.5) - (0.5 - r);
  const dist = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
  return dist <= 0;
}

function inShield(x, y) {
  if (y < 0.27 || y > 0.77) return false;
  const top = 0.29;
  const mid = 0.53;
  const half = y <= mid ? 0.2 : 0.2 * (1 - (y - mid) / (0.77 - mid));
  return Math.abs(x - 0.5) <= half && y >= top;
}

function shade(px, py, size) {
  // Returns [r,g,b,a] for a point in 0..1 coordinates.
  let x = px;
  let y = py;
  if (!inRoundedRect(x, y, 0.22)) return [0, 0, 0, 0];

  // Gradient from #0d9488 to #0e7490 (Midnight Teal palette).
  const t = Math.max(0, Math.min(1, (x * 0.6 + y * 0.4)));
  let r = Math.round(13 + (14 - 13) * t);
  let g = Math.round(148 + (116 - 148) * t);
  let b = Math.round(136 + (144 - 136) * t);

  // White shield.
  const shield = inShield(x, y);
  if (shield) {
    r = 255;
    g = 255;
    b = 255;
    // Cut a checkmark from the shield.
    const d1 = distToSegment(x, y, 0.38, 0.5, 0.47, 0.59);
    const d2 = distToSegment(x, y, 0.47, 0.59, 0.64, 0.41);
    if (Math.min(d1, d2) < 0.027) {
      r = 13 + (14 - 13) * t;
      g = 148 + (116 - 148) * t;
      b = 136 + (144 - 136) * t;
      r = Math.round(r);
      g = Math.round(g);
      b = Math.round(b);
    }
  }

  return [r, g, b, 255];
}

function render(size, outPath) {
  const buf = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = shade((x + 0.5) / size, (y + 0.5) / size, size);
      const o = (y * size + x) * 4;
      buf[o] = r;
      buf[o + 1] = g;
      buf[o + 2] = b;
      buf[o + 3] = a;
    }
  }
  fs.writeFileSync(outPath, encodePng(size, size, buf));
  console.log(`wrote ${outPath} (${size}x${size})`);
}

render(192, 'public/assets/icon-192.png');
render(512, 'public/assets/icon-512.png');
