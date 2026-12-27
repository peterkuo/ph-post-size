// Minimalist parcel box icon for PH Parcel Vol Weight Calc.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (!len2) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = Math.max(1.8, n * 0.036);
  // Isometric parcel box vertices normalized to [0..1]
  const top = [0.5, 0.22], leftTop = [0.24, 0.36], rightTop = [0.76, 0.36];
  const center = [0.5, 0.50];
  const leftBot = [0.24, 0.66], rightBot = [0.76, 0.66], bot = [0.5, 0.80];
  const tapeA = [0.37, 0.29], tapeB = [0.63, 0.43];
  const segments = [
    [top, leftTop], [top, rightTop], [leftTop, center], [rightTop, center],
    [leftTop, leftBot], [rightTop, rightBot], [center, bot],
    [leftBot, bot], [rightBot, bot], [tapeA, tapeB]
  ];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      let ink = false;
      for (const [a, b] of segments) {
        if (distToSegment(nx, ny, a[0], a[1], b[0], b[1]) * n <= stroke) {
          ink = true;
          break;
        }
      }
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
