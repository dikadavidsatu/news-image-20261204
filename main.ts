// SPDX-License-Identifier: MIT
// news-image-20261204 — "The World: Friday 4 December 2026"
// Node 22, standard library only.
//
// The entry is a single front-page image (entry.png, JPEG bytes under the
// entry.png name, as the rules allow) summing up the world news of Friday
// 4 December 2026: six verified stories of that day in one dense broadsheet
// layout. The program validates entry.png first (it must exist, be
// non-empty, and start with PNG magic bytes or a JPEG SOI marker — the
// rules allow JPEG bytes under the entry.png name), copies it to the
// output directory, and reports, on stderr, any gate limit the picture
// is past (max 1 MiB, max 1024x1024 px). A bad source file fails loudly
// instead of silently copying a corrupt or empty image.
//
// Local check:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, fstatSync, openSync, closeSync, readSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SRC = new URL('./entry.png', import.meta.url);

validateSource(SRC);
copyFileSync(SRC, join(OUT_DIR, 'entry.png'));

// Refuse to copy a missing, empty, or non-image entry.png. The picture is
// JPEG bytes under the entry.png name (allowed by the rules), so both the
// PNG signature (89 50 4E 47 0D 0A 1A 0A) and the JPEG SOI marker
// (FF D8 FF) are accepted; anything else is a corrupt source file.
function validateSource(file: URL): void {
  if (!existsSync(file)) {
    throw new Error('main.ts: entry.png is missing — nothing to copy');
  }
  const fd = openSync(file, 'r');
  try {
    const sizeBytes = fstatSync(fd).size;
    if (sizeBytes === 0) {
      throw new Error('main.ts: entry.png is empty (0 bytes) — refusing to copy');
    }
    const head = Buffer.alloc(8);
    const read = readSync(fd, head, 0, 8, 0);
    if (read < 3) {
      throw new Error(`main.ts: entry.png is too short to be an image (${sizeBytes} bytes) — refusing to copy`);
    }
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const isPng = read >= 8 && pngSig.every((v, i) => head[i] === v);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) {
      const hex = [...head.subarray(0, read)].map((b) => b.toString(16).padStart(2, '0')).join(' ');
      throw new Error(`main.ts: entry.png is neither a PNG nor a JPEG image (first bytes: ${hex}) — refusing to copy`);
    }
  } finally {
    closeSync(fd);
  }
}

for (const line of gateWarnings(SRC)) console.error(line);

function gateWarnings(file: URL): string[] {
  const fd = openSync(file, 'r');
  let sizeBytes: number;
  let head: Buffer;
  try {
    sizeBytes = fstatSync(fd).size;
    head = Buffer.alloc(Math.min(sizeBytes, 4 * 1024 * 1024));
    head = head.subarray(0, readSync(fd, head, 0, head.length, 0));
  } finally {
    closeSync(fd);
  }
  const dims = imageDimensions(head);
  const problems: string[] = [];
  if (sizeBytes > 1048576) problems.push(`entry.png is ${sizeBytes} bytes (max 1048576)`);
  if (dims === null) problems.push('entry.png is neither a PNG nor a JPEG whose size can be read');
  else if (dims.width > 1024 || dims.height > 1024) {
    problems.push(`entry.png is ${dims.width}x${dims.height} pixels (max 1024x1024)`);
  }
  if (problems.length === 0) return [];
  const facts = dims === null ? `${sizeBytes} bytes` : `${sizeBytes} bytes, ${dims.width}x${dims.height} pixels`;
  return [`main.ts: copied entry.png (${facts}), but the gate refuses it:`, ...problems.map((p) => `  ${p}`)];
}

function imageDimensions(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && pngSig.every((v, i) => b[i] === v) && String.fromCharCode(...b.subarray(12, 16)) === 'IHDR') {
    return { width: u32(16), height: u32(20) };
  }
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const m = b[at + 1]!;
    if (m === 0xff) at += 1;
    else if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) at += 2;
    else if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      return { width: u16(at + 7), height: u16(at + 5) };
    } else if (m === 0xd9 || m === 0xda) return null;
    else at += 2 + u16(at + 2);
  }
  return null;
}
