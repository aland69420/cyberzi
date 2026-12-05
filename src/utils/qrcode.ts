// ISO/IEC 18004 Byte Mode QR Code Generator (ECC Level M, Versions 1..7)

const VERSION_CAPS = [0, 14, 26, 42, 62, 84, 106, 122];

const RS_PARAMS: Record<number, { totalData: number; ecPerBlock: number; blocks: number[] }> = {
  1: { totalData: 16, ecPerBlock: 10, blocks: [16] },
  2: { totalData: 28, ecPerBlock: 16, blocks: [28] },
  3: { totalData: 44, ecPerBlock: 26, blocks: [44] },
  4: { totalData: 64, ecPerBlock: 18, blocks: [32, 32] },
  5: { totalData: 86, ecPerBlock: 24, blocks: [43, 43] },
  6: { totalData: 108, ecPerBlock: 16, blocks: [27, 27, 27, 27] },
  7: { totalData: 124, ecPerBlock: 18, blocks: [31, 31, 31, 31] },
};

const ALIGN_POS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
};

const EXP = new Array<number>(512);
const LOG = new Array<number>(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 0x11d;
  }
  for (let j = 255; j < 512; j++) {
    EXP[j] = EXP[j - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsGeneratorPoly(deg: number): number[] {
  let poly = [1];
  for (let i = 0; i < deg; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const res = [...data, ...new Array<number>(ecLen).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function pickVersion(byteLen: number): number {
  for (let v = 1; v <= 7; v++) {
    if (byteLen <= VERSION_CAPS[v]) return v;
  }
  return 7;
}

function encodeDataCodewords(bytes: number[], version: number): number[] {
  const params = RS_PARAMS[version];
  const bits: number[] = [];

  const pushBits = (val: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(4, 4);
  pushBits(bytes.length, 8);
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i] & 0xff, 8);
  }

  const totalBits = params.totalData * 8;
  const term = Math.min(4, totalBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let b = 0; b < bits.length; b += 8) {
    let byteVal = 0;
    for (let k = 0; k < 8; k++) {
      byteVal = (byteVal << 1) | bits[b + k];
    }
    codewords.push(byteVal);
  }

  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < params.totalData) {
    codewords.push(padBytes[padIdx % 2]);
    padIdx += 1;
  }

  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (const len of params.blocks) {
    const slice = codewords.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, params.ecPerBlock));
  }

  const finalCodewords: number[] = [];
  const maxDataLen = Math.max(...params.blocks);
  for (let d = 0; d < maxDataLen; d++) {
    for (let bl = 0; bl < dataBlocks.length; bl++) {
      if (d < dataBlocks[bl].length) finalCodewords.push(dataBlocks[bl][d]);
    }
  }
  for (let e = 0; e < params.ecPerBlock; e++) {
    for (let bl = 0; bl < ecBlocks.length; bl++) {
      finalCodewords.push(ecBlocks[bl][e]);
    }
  }
  return finalCodewords;
}

function createMatrix(version: number) {
  const size = version * 4 + 17;
  const modules: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const reserved: boolean[][] = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));

  const setFunc = (r: number, c: number, val: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      modules[r][c] = val ? 1 : 0;
      reserved[r][c] = true;
    }
  };

  const drawFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const isBorder = r === -1 || r === 7 || c === -1 || c === 7;
        const dark = !isBorder && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFunc(top + r, left + c, dark);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  const pos = ALIGN_POS[version] || [];
  for (const ar of pos) {
    for (const ac of pos) {
      if (reserved[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const isDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setFunc(ar + dr, ac + dc, isDark);
        }
      }
    }
  }

  for (let t = 8; t < size - 8; t++) {
    setFunc(6, t, t % 2 === 0);
    setFunc(t, 6, t % 2 === 0);
  }

  setFunc(size - 8, 8, true);
  for (let f = 0; f < 9; f++) {
    if (f !== 6) {
      reserved[8][f] = true;
      reserved[f][8] = true;
    }
  }
  for (let f2 = 0; f2 < 8; f2++) {
    reserved[8][size - 1 - f2] = true;
    reserved[size - 1 - f2][8] = true;
  }

  if (version >= 7) {
    for (let vr = 0; vr < 6; vr++) {
      for (let vc = 0; vc < 3; vc++) {
        reserved[vr][size - 11 + vc] = true;
        reserved[size - 11 + vc][vr] = true;
      }
    }
    const vBits = 0x07c94;
    for (let vi = 0; vi < 18; vi++) {
      const bit = (vBits >> vi) & 1;
      const row = Math.floor(vi / 3);
      const col = size - 11 + (vi % 3);
      modules[row][col] = bit;
      modules[col][row] = bit;
    }
  }

  return { size, modules, reserved };
}

function placeData(matrixObj: ReturnType<typeof createMatrix>, codewords: number[]) {
  const { size, modules, reserved } = matrixObj;
  const bitStream: number[] = [];

  for (const cw of codewords) {
    for (let b = 7; b >= 0; b--) {
      bitStream.push((cw >> b) & 1);
    }
  }

  let bitIdx = 0;
  let dirUp = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step++) {
      const row = dirUp ? size - 1 - step : step;
      for (let cOff = 0; cOff < 2; cOff++) {
        const c = col - cOff;
        if (!reserved[row][c]) {
          let bit = bitIdx < bitStream.length ? bitStream[bitIdx++] : 0;
          if ((row + c) % 2 === 0) bit ^= 1;
          modules[row][c] = bit;
        }
      }
    }
    dirUp = !dirUp;
  }

  const formatBits = 0x5412;
  for (let i = 0; i < 15; i++) {
    const fBit = (formatBits >> (14 - i)) & 1;
    if (i < 6) modules[8][i] = fBit;
    else if (i === 6) modules[8][7] = fBit;
    else if (i === 7) modules[8][8] = fBit;
    else if (i === 8) modules[7][8] = fBit;
    else modules[14 - i][8] = fBit;

    if (i < 7) modules[size - 1 - i][8] = fBit;
    else modules[8][size - 15 + i] = fBit;
  }
}

export function buildQrSvgData(text: string): { total: number; pathD: string } {
  const utf8: number[] = [];
  const str = String(text || '');
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    utf8.push(code < 128 ? code : 63);
  }
  const clipped = utf8.slice(0, 122);
  const version = pickVersion(clipped.length);
  const codewords = encodeDataCodewords(clipped, version);
  const matrixObj = createMatrix(version);
  placeData(matrixObj, codewords);

  const n = matrixObj.size;
  const quiet = 4;
  const total = n + quiet * 2;
  const parts: string[] = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrixObj.modules[r][c] === 1) {
        parts.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
  }

  return { total, pathD: parts.join('') };
}
