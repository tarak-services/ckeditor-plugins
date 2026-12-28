// Keep in step with Packer's backend/src/services/qrCode.utils.js, which draws the printed labels.
import QRCode from 'qrcode';

/** Squares are drawn at least this many pixels wide, so they stay sharp and even in print. */
const MIN_SQUARE_PX = 12;

/** Penalty score of a drawn QR code, by the rules of the QR standard (same scoring as Nayuki's QR generator). */
function penaltyScore({ size, data }) {
  const dark = (x, y) => Boolean(data[y * size + x]);
  let score = 0;

  // 1:1:3:1:1 runs that look like a corner square, with a white margin on one side
  const finderLike = (runs) => {
    const n = runs[1];
    if (!(n > 0 && runs[2] === n && runs[3] === n * 3 && runs[4] === n && runs[5] === n)) return 0;
    return (runs[0] >= n * 4 && runs[6] >= n ? 1 : 0) + (runs[6] >= n * 4 && runs[0] >= n ? 1 : 0);
  };
  const addRun = (runs, length) => {
    runs.pop();
    runs.unshift(runs[0] === 0 ? length + size : length);
  };
  const scoreLine = (at) => {
    let color = false;
    let run = 0;
    const runs = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < size; i++) {
      if (at(i) === color) {
        run++;
        if (run === 5) score += 3;
        else if (run > 5) score++;
      } else {
        addRun(runs, run);
        if (!color) score += finderLike(runs) * 40;
        color = at(i);
        run = 1;
      }
    }
    if (color) {
      addRun(runs, run);
      run = 0;
    }
    addRun(runs, run + size);
    score += finderLike(runs) * 40;
  };

  let darkCount = 0;
  for (let y = 0; y < size; y++) {
    scoreLine((x) => dark(x, y));
    scoreLine((x) => dark(y, x));
    for (let x = 0; x < size; x++) {
      const c = dark(x, y);
      if (c) darkCount++;
      if (x + 1 < size && y + 1 < size && c === dark(x + 1, y) && c === dark(x, y + 1) && c === dark(x + 1, y + 1)) score += 3;
    }
  }
  const total = size * size;
  return score + (Math.ceil(Math.abs(darkCount * 20 - total * 10) / total) - 1) * 10;
}

/** The whole value in one mode, as the client's generator does. */
function singleSegment(value) {
  if (/^\d+$/.test(value)) return [{ data: value, mode: 'numeric' }];
  if (/^[0-9A-Z $%*+./:-]+$/.test(value)) return [{ data: value, mode: 'alphanumeric' }];
  return [{ data: value, mode: 'byte' }];
}

/**
 * PNG data URL for the QR code of an <img> tag (or its attributes).
 * data-qrcode-style="4-H" (or "4-H-6", its first name) draws the client's style: version 4, error level H and
 * the mask with the lowest penalty. The qrcode library scores masks differently, so the mask is chosen here.
 * A value too long for version 4 gets a bigger code. Without the attribute the library decides everything.
 */
export async function qrCodeDataUrl(value, tag, width) {
  const look = { margin: 0, color: { dark: '#000000', light: '#FFFFFF' } };
  if (!value || !/data-qrcode-style="4-H(?:-6)?"/.test(tag)) return QRCode.toDataURL(value, { ...look, width });

  const segments = singleSegment(value);
  let options = { version: 4, errorCorrectionLevel: 'H', maskPattern: 0 };
  let best;
  try {
    best = QRCode.create(segments, options);
  } catch {
    options = { errorCorrectionLevel: 'H', maskPattern: 0 };
    best = QRCode.create(segments, options);
  }
  const { size } = best.modules;
  let lowest = penaltyScore(best.modules);
  let maskPattern = 0;
  for (let mask = 1; mask < 8; mask++) {
    const score = penaltyScore(QRCode.create(segments, { ...options, maskPattern: mask }).modules);
    if (score < lowest) {
      lowest = score;
      maskPattern = mask;
    }
  }
  // The tag's own width sets the printed size, so the image can have more pixels than that.
  const pixels = /\swidth="/.test(tag) ? { scale: Math.max(MIN_SQUARE_PX, Math.ceil(width / size)) } : { width };
  // PNG settings: twice as fast as the defaults for an image this size, and smaller
  const rendererOpts = { filterType: 2, deflateLevel: 6, deflateStrategy: 0 };
  return QRCode.toDataURL(segments, { ...look, ...options, ...pixels, maskPattern, rendererOpts });
}
