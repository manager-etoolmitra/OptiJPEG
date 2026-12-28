// OptiJPEG Client-Side Optimization Engine (TypeScript, Zero Runtime Dependencies)
// Strictly local processing via HTML5 Canvas, binary JPEG segment parsing, and STORE ZIP builder.

interface JpegMeta {
  isJpeg: boolean;
  encoding: string;
  subsampling: string;
  exifBytes: number;
  xmpBytes: number;
  iccBytes: number;
  iptcBytes: number;
  commentBytes: number;
  totalMetaBytes: number;
  segments: string[];
}

interface Settings {
  mode: 'target' | 'quality';
  targetKb: number;
  targetUnit: 'KB' | 'MB';
  autoResizeTarget: boolean;
  quality: number;
  maxWidth: number;
  width: number | null;
  height: number | null;
  lockAspect: boolean;
  noUpscale: boolean;
  sharpen: boolean;
  format: 'image/jpeg' | 'image/webp';
  matte: string;
  suffix: string;
}

interface CurvePoint {
  q: number;
  size: number;
}

interface QueueItem {
  id: number;
  name: string;
  originalBlob: Blob;
  originalUrl: string;
  originalSize: number;
  origW: number;
  origH: number;
  img: HTMLImageElement;
  hasAlpha: boolean;
  meta: JpegMeta;
  settings: Settings;
  optBlob: Blob | null;
  optUrl: string | null;
  optImg: HTMLImageElement | null;
  optSize: number;
  optW: number;
  optH: number;
  solvedQ: number;
  autoResized: boolean;
  targetFits: boolean;
  psnr: number;
  ssim: number;
  curve: CurvePoint[] | null;
  curveKey: string;
  status: 'working' | 'done';
}

function initOptimizer(): void {
  const root = document.getElementById('optimizer');
  if (!root) return;

  const initialTargetKb = Number(root.dataset.defaultTargetKb || '100') || 100;
  const initialUnit: 'KB' | 'MB' = root.dataset.defaultUnit === 'MB' ? 'MB' : 'KB';

  const DEFAULT_SETTINGS: Settings = {
    mode: 'target',
    targetKb: initialTargetKb,
    targetUnit: initialUnit,
    autoResizeTarget: true,
    quality: 78,
    maxWidth: 0,
    width: null,
    height: null,
    lockAspect: true,
    noUpscale: true,
    sharpen: false,
    format: 'image/jpeg',
    matte: '#ffffff',
    suffix: '-optimized'
  };

  const state = {
    items: [] as QueueItem[],
    activeId: null as number | null,
    selectedHeroTargetKb: initialTargetKb,
    view: 'split' as 'split' | 'side' | 'diff',
    zoom: 'fit' as 'fit' | number,
    splitPos: 50,
    panX: 0,
    panY: 0,
    dragCounter: 0
  };

  let nextId = 1;
  let encodeTimer: ReturnType<typeof setTimeout> | null = null;
  let activeRunToken = 0;

  const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

  const dragOverlay = $('dragOverlay');
  const fileInput = $<HTMLInputElement>('fileInput');
  const headerAddBtn = $('headerAddBtn');
  const emptyState = $('emptyState');
  const studioState = $('studioState');
  const heroSelectedTarget = $('heroSelectedTarget');
  const dropZone = $('dropZone');
  const browseBtn = $('browseBtn');
  const sampleBtn = $<HTMLButtonElement>('sampleBtn');
  const splitView = $('splitView');
  const sideView = $('sideView');
  const diffView = $('diffView');
  const splitCanvasWrap = $('splitCanvasWrap');
  const splitOriginalImg = $<HTMLImageElement>('splitOriginalImg');
  const splitOptimizedImg = $<HTMLImageElement>('splitOptimizedImg');
  const splitOriginalClip = $('splitOriginalClip');
  const splitHandle = $('splitHandle');
  const splitOptBadge = $('splitOptBadge');
  const panHint = $('panHint');
  const sideOriginalImg = $<HTMLImageElement>('sideOriginalImg');
  const sideOptimizedImg = $<HTMLImageElement>('sideOptimizedImg');
  const sideOrigSize = $('sideOrigSize');
  const sideOptSize = $('sideOptSize');
  const diffCanvas = $<HTMLCanvasElement>('diffCanvas');
  const processingIndicator = $('processingIndicator');
  const stageFilename = $('stageFilename');
  const stageSourceInfo = $('stageSourceInfo');
  const statOrigSize = $('statOrigSize');
  const statOptSize = $('statOptSize');
  const statDeltaBadge = $('statDeltaBadge');
  const statDims = $('statDims');
  const statPsnr = $('statPsnr');
  const statSsim = $('statSsim');
  const statMeta = $('statMeta');
  const largerWarning = $('largerWarning');
  const keepOrigQuickBtn = $('keepOrigQuickBtn');
  const queueCount = $('queueCount');
  const queueBatchSavings = $('queueBatchSavings');
  const queueList = $('queueList');
  const applyAllBtn = $('applyAllBtn');
  const downloadZipBtn = $<HTMLButtonElement>('downloadZipBtn');
  const clearQueueBtn = $('clearQueueBtn');
  const targetModePanel = $('targetModePanel');
  const qualityModePanel = $('qualityModePanel');
  const targetValueInput = $<HTMLInputElement>('targetValueInput');
  const autoResizeTargetCheck = $<HTMLInputElement>('autoResizeTargetCheck');
  const targetSolverResult = $('targetSolverResult');
  const qualitySlider = $<HTMLInputElement>('qualitySlider');
  const qualityValue = $('qualityValue');
  const qualityDesc = $('qualityDesc');
  const curveCanvas = $<HTMLCanvasElement>('curveCanvas');
  const curveStatus = $('curveStatus');
  const resizeRatioLabel = $('resizeRatioLabel');
  const widthInput = $<HTMLInputElement>('widthInput');
  const heightInput = $<HTMLInputElement>('heightInput');
  const lockAspectBtn = $('lockAspectBtn');
  const lockIcon = $('lockIcon');
  const noUpscaleCheck = $<HTMLInputElement>('noUpscaleCheck');
  const sharpenCheck = $<HTMLInputElement>('sharpenCheck');
  const suffixInput = $<HTMLInputElement>('suffixInput');
  const matteColor = $<HTMLInputElement>('matteColor');
  const matteHex = $('matteHex');
  const matteWrap = $('matteWrap');
  const metaDetails = $('metaDetails');
  const downloadBtn = $('downloadBtn');
  const downloadBtnLabel = $('downloadBtnLabel');
  const resetSettingsBtn = $('resetSettingsBtn');
  const copyStatsBtn = $('copyStatsBtn');
  const mobileStickyBar = $('mobileStickyBar');
  const mobileStickySize = $('mobileStickySize');
  const mobileStickyDelta = $('mobileStickyDelta');
  const mobileDownloadBtn = $('mobileDownloadBtn');
  const toastEl = $('toast');

  let toastTimer: ReturnType<typeof setTimeout> | null = null;

  function formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes < 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatTargetLabel(kb: number): string {
    if (kb >= 1024 && kb % 1024 === 0) return `${kb / 1024} MB`;
    if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
    return `${kb} KB`;
  }

  function escapeHtml(s: string): string {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
  }

  function showToast(msg: string): void {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function getActiveItem(): QueueItem | null {
    return state.items.find((i) => i.id === state.activeId) || null;
  }

  function getOutputFilename(item: QueueItem): string {
    const ext = item.settings.format === 'image/webp' ? 'webp' : 'jpg';
    const dot = item.name.lastIndexOf('.');
    const base = dot > 0 ? item.name.slice(0, dot) : item.name;
    const suffix = (item.settings.suffix || '').trim();
    return `${base}${suffix}.${ext}`;
  }

  function qualityDescription(q: number): string {
    if (q >= 93) return 'Near-lossless (large files)';
    if (q >= 85) return 'Ultra crisp photography';
    if (q >= 72) return 'Balanced quality & size';
    if (q >= 55) return 'Compact web delivery';
    if (q >= 35) return 'Small file (visible softening)';
    return 'Aggressive compression';
  }

  // ---------- JPEG Binary Marker & EXIF Inspector ----------
  function readAscii(view: DataView, start: number, count: number): string {
    let out = '';
    for (let i = 0; i < count; i++) out += String.fromCharCode(view.getUint8(start + i));
    return out;
  }

  function readSubsampling(view: DataView, start: number, payloadLen: number): string {
    if (payloadLen < 9) return '';
    const components = view.getUint8(start + 5);
    if (components === 1) return 'Grayscale';
    if (components >= 3 && payloadLen >= 6 + components * 3) {
      const yFactor = view.getUint8(start + 7);
      const h = (yFactor >> 4) & 0x0f;
      const v = yFactor & 0x0f;
      if (h === 1 && v === 1) return '4:4:4';
      if (h === 2 && v === 1) return '4:2:2';
      if (h === 1 && v === 2) return '4:4:0';
      if (h === 2 && v === 2) return '4:2:0';
    }
    return '';
  }

  function parseJpegMetadata(buffer: ArrayBuffer): JpegMeta {
    const info: JpegMeta = {
      isJpeg: false,
      encoding: 'Other',
      subsampling: '',
      exifBytes: 0,
      xmpBytes: 0,
      iccBytes: 0,
      iptcBytes: 0,
      commentBytes: 0,
      totalMetaBytes: 0,
      segments: []
    };
    if (!buffer || buffer.byteLength < 4) return info;
    const view = new DataView(buffer);
    if (view.getUint16(0) !== 0xffd8) return info;
    info.isJpeg = true;
    info.encoding = 'JPEG';

    let offset = 2;
    const len = buffer.byteLength;
    while (offset + 4 < len) {
      if (view.getUint8(offset) !== 0xff) break;
      let marker = view.getUint8(offset + 1);
      while (marker === 0xff && offset + 2 < len) {
        offset++;
        marker = view.getUint8(offset + 1);
      }
      if (marker === 0xda || marker === 0xd9) break;
      if (marker >= 0xd0 && marker <= 0xd7) {
        offset += 2;
        continue;
      }
      if (offset + 4 > len) break;
      const segLen = view.getUint16(offset + 2);
      if (segLen < 2 || offset + 2 + segLen > len) break;

      if (marker === 0xc0 || marker === 0xc1) {
        info.encoding = 'Baseline JPEG';
        info.subsampling = readSubsampling(view, offset + 4, segLen - 2);
      } else if (marker === 0xc2) {
        info.encoding = 'Progressive JPEG';
        info.subsampling = readSubsampling(view, offset + 4, segLen - 2);
      } else if (marker === 0xe1) {
        const sig = readAscii(view, offset + 4, Math.min(28, segLen - 2));
        if (sig.includes('adobe.com/xap')) info.xmpBytes += segLen + 2;
        else info.exifBytes += segLen + 2;
      } else if (marker === 0xe2) info.iccBytes += segLen + 2;
      else if (marker === 0xed) info.iptcBytes += segLen + 2;
      else if (marker === 0xfe) info.commentBytes += segLen + 2;

      offset += 2 + segLen;
    }

    info.totalMetaBytes = info.exifBytes + info.xmpBytes + info.iccBytes + info.iptcBytes + info.commentBytes;
    if (info.exifBytes) info.segments.push(`EXIF ${formatBytes(info.exifBytes)}`);
    if (info.xmpBytes) info.segments.push(`XMP ${formatBytes(info.xmpBytes)}`);
    if (info.iccBytes) info.segments.push(`ICC ${formatBytes(info.iccBytes)}`);
    if (info.iptcBytes) info.segments.push(`IPTC ${formatBytes(info.iptcBytes)}`);
    if (info.commentBytes) info.segments.push(`COM ${formatBytes(info.commentBytes)}`);
    return info;
  }

  // ---------- Image Pipeline ----------
  function loadImageFromBlob(blob: Blob): Promise<{ img: HTMLImageElement; url: string }> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(e);
      };
      img.src = url;
    });
  }

  function detectAlpha(img: HTMLImageElement): boolean {
    const w = Math.min(96, img.naturalWidth);
    const h = Math.min(96, img.naturalHeight);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return true;
    return false;
  }

  function computeTargetDims(item: QueueItem): { w: number; h: number } {
    const { origW, origH, settings } = item;
    let tw = origW;
    let th = origH;
    const ratio = origW / origH;

    if (settings.width && settings.height) {
      tw = settings.width;
      th = settings.height;
    } else if (settings.width) {
      tw = settings.width;
      th = settings.lockAspect ? Math.max(1, Math.round(tw / ratio)) : origH;
    } else if (settings.height) {
      th = settings.height;
      tw = settings.lockAspect ? Math.max(1, Math.round(th * ratio)) : origW;
    } else if (settings.maxWidth > 0 && origW > settings.maxWidth) {
      tw = settings.maxWidth;
      th = Math.max(1, Math.round(tw / ratio));
    }

    if (settings.noUpscale && (tw > origW || th > origH)) {
      const scale = Math.min(origW / tw, origH / th);
      tw = Math.max(1, Math.round(tw * scale));
      th = Math.max(1, Math.round(th * scale));
    }
    return { w: Math.max(1, Math.round(tw)), h: Math.max(1, Math.round(th)) };
  }

  function applyUnsharpKernel(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number): void {
    const imgData = ctx.getImageData(0, 0, w, h);
    const src = imgData.data;
    const dst = new Uint8ClampedArray(src);
    const kCenter = 1 + 4 * amount;
    const kSide = -amount;
    const stride = w * 4;
    for (let y = 1; y < h - 1; y++) {
      const row = y * stride;
      for (let x = 1; x < w - 1; x++) {
        const idx = row + x * 4;
        for (let c = 0; c < 3; c++) {
          const v =
            src[idx + c] * kCenter +
            src[idx - 4 + c] * kSide +
            src[idx + 4 + c] * kSide +
            src[idx - stride + c] * kSide +
            src[idx + stride + c] * kSide;
          dst[idx + c] = v < 0 ? 0 : v > 255 ? 255 : v;
        }
      }
    }
    imgData.data.set(dst);
    ctx.putImageData(imgData, 0, 0);
  }

  function renderResizedCanvas(
    img: HTMLImageElement,
    tw: number,
    th: number,
    matte: string,
    format: string,
    applySharpen: boolean
  ): HTMLCanvasElement {
    let src: CanvasImageSource = img;
    let cw = img.naturalWidth;
    let ch = img.naturalHeight;

    while (cw * 0.5 > tw * 1.15 && ch * 0.5 > th * 1.15) {
      const step = document.createElement('canvas');
      const nw = Math.max(tw, Math.round(cw * 0.5));
      const nh = Math.max(th, Math.round(ch * 0.5));
      step.width = nw;
      step.height = nh;
      const sctx = step.getContext('2d');
      if (sctx) {
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        if (format === 'image/jpeg') {
          sctx.fillStyle = matte;
          sctx.fillRect(0, 0, nw, nh);
        }
        sctx.drawImage(src, 0, 0, nw, nh);
      }
      src = step;
      cw = nw;
      ch = nh;
    }

    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    const ctx = out.getContext('2d', { willReadFrequently: applySharpen });
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (format === 'image/jpeg') {
        ctx.fillStyle = matte;
        ctx.fillRect(0, 0, tw, th);
      }
      ctx.drawImage(src, 0, 0, tw, th);
      if (applySharpen && tw * th <= 6000000) applyUnsharpKernel(ctx, tw, th, 0.25);
    }
    return out;
  }

  function canvasToBlob(canvas: HTMLCanvasElement, format: string, quality01: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, format, quality01));
  }

  async function solveQualityForCanvas(
    canvas: HTMLCanvasElement,
    format: string,
    targetBytes: number,
    minQ = 15,
    maxQ = 96
  ): Promise<{ blob: Blob | null; q: number; fits: boolean }> {
    const hiBlob = await canvasToBlob(canvas, format, maxQ / 100);
    if (hiBlob && hiBlob.size <= targetBytes) return { blob: hiBlob, q: maxQ, fits: true };

    const loBlob = await canvasToBlob(canvas, format, minQ / 100);
    if (!loBlob || loBlob.size > targetBytes) return { blob: loBlob, q: minQ, fits: false };

    let low = minQ;
    let high = maxQ;
    let bestBlob: Blob | null = loBlob;
    let bestQ = minQ;
    for (let i = 0; i < 7; i++) {
      const mid = Math.round((low + high) / 2);
      const mb = await canvasToBlob(canvas, format, mid / 100);
      if (!mb) break;
      if (mb.size <= targetBytes) {
        bestBlob = mb;
        bestQ = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return { blob: bestBlob, q: bestQ, fits: true };
  }

  async function solveTargetSize(item: QueueItem, baseW: number, baseH: number) {
    const targetBytes = Math.max(2048, Math.round(item.settings.targetKb * 1024));
    const { matte, format, sharpen, autoResizeTarget } = item.settings;

    let w = baseW;
    let h = baseH;
    let canvas = renderResizedCanvas(item.img, w, h, matte, format, sharpen);
    let attempt = await solveQualityForCanvas(canvas, format, targetBytes, autoResizeTarget ? 32 : 12, 96);
    let autoResized = false;

    if (!attempt.fits && autoResizeTarget) {
      for (let pass = 0; pass < 10; pass++) {
        const nw = Math.max(120, Math.round(baseW * Math.pow(0.82, pass + 1)));
        const nh = Math.max(120, Math.round(baseH * Math.pow(0.82, pass + 1)));
        if (nw >= w && nh >= h) break;
        w = nw;
        h = nh;
        autoResized = true;
        const useSharpen = sharpen || w < baseW * 0.65;
        canvas = renderResizedCanvas(item.img, w, h, matte, format, useSharpen);
        attempt = await solveQualityForCanvas(canvas, format, targetBytes, 34, 92);
        if (attempt.fits || w <= 120) break;
      }
      if (!attempt.fits) attempt = await solveQualityForCanvas(canvas, format, targetBytes, 12, 34);
    }

    return { ...attempt, w, h, canvas, autoResized };
  }

  function computeFidelityMetrics(origImg: HTMLImageElement, optImg: HTMLImageElement): { psnr: number; ssim: number } {
    const ow = origImg.naturalWidth;
    const oh = origImg.naturalHeight;
    const rw = optImg.naturalWidth;
    const rh = optImg.naturalHeight;
    let w: number;
    let h: number;
    let sx = 0, sy = 0, sw = ow, sh = oh, dx = 0, dy = 0, dw = rw, dh = rh;

    if (ow === rw && oh === rh) {
      w = Math.min(512, ow);
      h = Math.min(512, oh);
      sx = dx = Math.floor((ow - w) / 2);
      sy = dy = Math.floor((oh - h) / 2);
      sw = dw = w;
      sh = dh = h;
    } else {
      const scale = Math.min(1, 384 / Math.max(rw, rh));
      w = Math.max(16, Math.round(rw * scale));
      h = Math.max(16, Math.round(rh * scale));
    }

    const c1 = document.createElement('canvas'); c1.width = w; c1.height = h;
    const x1 = c1.getContext('2d', { willReadFrequently: true });
    if (!x1) return { psnr: 0, ssim: 0 };
    x1.drawImage(origImg, sx, sy, sw, sh, 0, 0, w, h);
    const d1 = x1.getImageData(0, 0, w, h).data;

    const c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
    const x2 = c2.getContext('2d', { willReadFrequently: true });
    if (!x2) return { psnr: 0, ssim: 0 };
    x2.drawImage(optImg, dx, dy, dw, dh, 0, 0, w, h);
    const d2 = x2.getImageData(0, 0, w, h).data;

    const n = w * h;
    let mse = 0;
    const l1 = new Float32Array(n);
    const l2 = new Float32Array(n);
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      l1[i] = 0.299 * d1[p] + 0.587 * d1[p + 1] + 0.114 * d1[p + 2];
      l2[i] = 0.299 * d2[p] + 0.587 * d2[p + 1] + 0.114 * d2[p + 2];
      const dr = d1[p] - d2[p], dg = d1[p + 1] - d2[p + 1], db = d1[p + 2] - d2[p + 2];
      mse += (dr * dr + dg * dg + db * db) / 3;
    }
    mse /= n;
    const psnr = mse < 0.001 ? 99 : 10 * Math.log10((255 * 255) / mse);

    const C1 = (0.01 * 255) ** 2;
    const C2 = (0.03 * 255) ** 2;
    let ssimSum = 0;
    let wins = 0;
    for (let y = 0; y <= h - 8; y += 8) {
      for (let x = 0; x <= w - 8; x += 8) {
        let m1 = 0, m2 = 0;
        for (let j = 0; j < 8; j++) {
          const row = (y + j) * w + x;
          for (let k = 0; k < 8; k++) { m1 += l1[row + k]; m2 += l2[row + k]; }
        }
        m1 /= 64; m2 /= 64;
        let v1 = 0, v2 = 0, cov = 0;
        for (let j = 0; j < 8; j++) {
          const row = (y + j) * w + x;
          for (let k = 0; k < 8; k++) {
            const a = l1[row + k] - m1, b = l2[row + k] - m2;
            v1 += a * a; v2 += b * b; cov += a * b;
          }
        }
        v1 /= 63; v2 /= 63; cov /= 63;
        ssimSum += ((2 * m1 * m2 + C1) * (2 * cov + C2)) / ((m1 * m1 + m2 * m2 + C1) * (v1 + v2 + C2));
        wins++;
      }
    }
    return { psnr, ssim: wins ? Math.max(0, Math.min(1, ssimSum / wins)) : 1 };
  }

  function renderDiffMap(item: QueueItem): void {
    if (!diffCanvas || !item.optImg) return;
    const maxSide = 760;
    const scale = Math.min(1, maxSide / Math.max(item.optW, item.optH));
    const w = Math.max(16, Math.round(item.optW * scale));
    const h = Math.max(16, Math.round(item.optH * scale));

    const c1 = document.createElement('canvas'); c1.width = w; c1.height = h;
    const x1 = c1.getContext('2d'); if (!x1) return;
    x1.drawImage(item.img, 0, 0, w, h);
    const d1 = x1.getImageData(0, 0, w, h).data;

    const c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
    const x2 = c2.getContext('2d'); if (!x2) return;
    x2.drawImage(item.optImg, 0, 0, w, h);
    const d2 = x2.getImageData(0, 0, w, h).data;

    diffCanvas.width = w;
    diffCanvas.height = h;
    const dctx = diffCanvas.getContext('2d');
    if (!dctx) return;
    const out = dctx.createImageData(w, h);
    const od = out.data;

    for (let i = 0; i < d1.length; i += 4) {
      const err = (Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2])) / 3;
      const v = Math.min(255, err * 8);
      if (v < 85) {
        const t = v / 85;
        od[i] = Math.round(15 + t * 20);
        od[i + 1] = Math.round(35 + t * 100);
        od[i + 2] = Math.round(66 + t * 120);
      } else if (v < 175) {
        const t = (v - 85) / 90;
        od[i] = Math.round(35 + t * 205);
        od[i + 1] = Math.round(135 + t * 50);
        od[i + 2] = Math.round(186 - t * 115);
      } else {
        const t = (v - 175) / 80;
        od[i] = 255;
        od[i + 1] = Math.round(185 + t * 65);
        od[i + 2] = Math.round(71 + t * 165);
      }
      od[i + 3] = 255;
    }
    dctx.putImageData(out, 0, 0);
  }

  async function computeCurve(item: QueueItem, canvas: HTMLCanvasElement, runToken: number): Promise<void> {
    const samples = [15, 30, 45, 60, 72, 82, 90, 96];
    const pts: CurvePoint[] = [];
    for (const q of samples) {
      if (runToken !== activeRunToken) return;
      const b = await canvasToBlob(canvas, item.settings.format, q / 100);
      pts.push({ q, size: b ? b.size : 0 });
    }
    if (runToken !== activeRunToken) return;
    item.curve = pts;
    if (item.id === state.activeId) drawCurveChart(item);
  }

  function drawCurveChart(item: QueueItem): void {
    if (!curveCanvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = curveCanvas.getBoundingClientRect();
    const cw = Math.max(200, Math.round(rect.width || 280));
    const ch = 92;
    curveCanvas.width = cw * dpr;
    curveCanvas.height = ch * dpr;
    const ctx = curveCanvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cw, ch);

    if (!item.curve || !item.curve.length) {
      ctx.fillStyle = '#4b5a70';
      ctx.font = '12px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Calculating curve…', cw / 2, ch / 2 + 4);
      return;
    }

    const padL = 8, padR = 8, padT = 12, padB = 18;
    const gw = cw - padL - padR;
    const gh = ch - padT - padB;
    const maxSize = Math.max(item.originalSize * 0.25, ...item.curve.map((p) => p.size));
    const xOf = (q: number) => padL + ((q - 10) / 90) * gw;
    const yOf = (sz: number) => padT + gh - (sz / maxSize) * gh;

    ctx.strokeStyle = '#c5d1e3';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    for (let i = 0; i <= 2; i++) {
      const y = padT + (gh * i) / 2;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + gw, y); ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(xOf(item.curve[0].q), padT + gh);
    item.curve.forEach((p) => ctx.lineTo(xOf(p.q), yOf(p.size)));
    ctx.lineTo(xOf(item.curve[item.curve.length - 1].q), padT + gh);
    ctx.closePath();
    ctx.fillStyle = 'rgba(201, 154, 50, 0.16)';
    ctx.fill();

    ctx.beginPath();
    item.curve.forEach((p, idx) => (idx === 0 ? ctx.moveTo(xOf(p.q), yOf(p.size)) : ctx.lineTo(xOf(p.q), yOf(p.size))));
    ctx.strokeStyle = '#0f2342';
    ctx.lineWidth = 2;
    ctx.stroke();

    const curQ = item.settings.mode === 'target' ? item.solvedQ : item.settings.quality;
    const curX = xOf(curQ);
    const curY = yOf(Math.min(maxSize, item.optSize || 0));
    ctx.beginPath();
    ctx.arc(curX, curY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#c99a32';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0f2342';
    ctx.stroke();

    ctx.fillStyle = '#4b5a70';
    ctx.font = '11px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('10', padL, ch - 3);
    ctx.textAlign = 'center';
    ctx.fillText(`Q${curQ}`, Math.min(Math.max(curX, padL + 18), cw - padR - 18), ch - 3);
    ctx.textAlign = 'right';
    ctx.fillText('100', cw - padR, ch - 3);

    if (curveStatus) curveStatus.textContent = item.optSize ? `${formatBytes(item.optSize)} @ Q${curQ}` : '—';
  }

  async function optimizeItem(item: QueueItem, withCurve = true): Promise<void> {
    const isActive = item.id === state.activeId;
    const runToken = isActive ? ++activeRunToken : activeRunToken;
    if (isActive && processingIndicator) processingIndicator.classList.remove('hidden');

    item.status = 'working';
    const baseDims = computeTargetDims(item);

    let blob: Blob | null = null;
    let solvedQ = item.settings.quality;
    let outW = baseDims.w;
    let outH = baseDims.h;
    let autoResized = false;
    let targetFits = true;
    let finalCanvas: HTMLCanvasElement;

    if (item.settings.mode === 'target') {
      const res = await solveTargetSize(item, baseDims.w, baseDims.h);
      blob = res.blob;
      solvedQ = res.q;
      outW = res.w;
      outH = res.h;
      autoResized = res.autoResized;
      targetFits = res.fits;
      finalCanvas = res.canvas;
    } else {
      finalCanvas = renderResizedCanvas(item.img, outW, outH, item.settings.matte, item.settings.format, item.settings.sharpen);
      blob = await canvasToBlob(finalCanvas, item.settings.format, item.settings.quality / 100);
    }

    if (isActive && runToken !== activeRunToken) return;
    if (!blob) return;

    if (item.optUrl) URL.revokeObjectURL(item.optUrl);
    const { img: optImg, url: optUrl } = await loadImageFromBlob(blob);
    if (isActive && runToken !== activeRunToken) {
      URL.revokeObjectURL(optUrl);
      return;
    }

    const m = computeFidelityMetrics(item.img, optImg);
    item.optBlob = blob;
    item.optUrl = optUrl;
    item.optImg = optImg;
    item.optSize = blob.size;
    item.optW = outW;
    item.optH = outH;
    item.solvedQ = solvedQ;
    item.autoResized = autoResized;
    item.targetFits = targetFits;
    item.psnr = m.psnr;
    item.ssim = m.ssim;
    item.status = 'done';

    renderQueue();
    if (item.id === state.activeId) {
      updateActiveView(item);
      if (processingIndicator) processingIndicator.classList.add('hidden');
      if (withCurve && item.settings.mode === 'quality') {
        const key = `${outW}x${outH}|${item.settings.format}|${item.settings.matte}|${item.settings.sharpen}`;
        if (item.curveKey !== key) {
          item.curveKey = key;
          computeCurve(item, finalCanvas, runToken);
        } else {
          drawCurveChart(item);
        }
      }
    }
  }

  function scheduleOptimizeActive(immediate = false): void {
    const item = getActiveItem();
    if (!item) return;
    if (encodeTimer) clearTimeout(encodeTimer);
    if (immediate) optimizeItem(item, true);
    else encodeTimer = setTimeout(() => optimizeItem(item, true), 100);
  }

  function updateShellVisibility(): void {
    const hasItems = state.items.length > 0;
    emptyState?.classList.toggle('hidden', hasItems);
    studioState?.classList.toggle('hidden', !hasItems);
    headerAddBtn?.classList.toggle('hidden', !hasItems);
    mobileStickyBar?.classList.toggle('hidden', !hasItems);
    document.body.classList.toggle('has-sticky-bar', hasItems);
  }

  function syncControlsFromItem(item: QueueItem): void {
    const s = item.settings;
    document.querySelectorAll<HTMLElement>('.mode-tab').forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === s.mode));
    targetModePanel?.classList.toggle('hidden', s.mode !== 'target');
    qualityModePanel?.classList.toggle('hidden', s.mode !== 'quality');

    document.querySelectorAll<HTMLElement>('.target-card-btn').forEach((btn) => btn.classList.toggle('active', Number(btn.dataset.target) === s.targetKb));
    document.querySelectorAll<HTMLElement>('.unit-tab').forEach((btn) => btn.classList.toggle('active', btn.dataset.unit === s.targetUnit));

    if (targetValueInput) {
      if (s.targetUnit === 'MB') {
        targetValueInput.step = '0.1';
        targetValueInput.value = String(Number((s.targetKb / 1024).toFixed(2)));
      } else {
        targetValueInput.step = '5';
        targetValueInput.value = String(Math.round(s.targetKb));
      }
    }
    if (autoResizeTargetCheck) autoResizeTargetCheck.checked = s.autoResizeTarget;
    if (qualitySlider) qualitySlider.value = String(s.quality);
    if (qualityValue) qualityValue.textContent = `${s.quality}%`;
    if (qualityDesc) qualityDesc.textContent = qualityDescription(s.quality);

    document.querySelectorAll<HTMLElement>('.width-chip').forEach((c) => {
      c.classList.toggle('active', !s.width && !s.height && s.maxWidth === Number(c.dataset.maxw));
    });

    const dims = computeTargetDims(item);
    if (widthInput) { widthInput.value = s.width ? String(s.width) : ''; widthInput.placeholder = String(dims.w); }
    if (heightInput) { heightInput.value = s.height ? String(s.height) : ''; heightInput.placeholder = String(dims.h); }
    if (resizeRatioLabel) resizeRatioLabel.textContent = `${Math.round((dims.w / item.origW) * 100)}%`;

    lockAspectBtn?.classList.toggle('active', s.lockAspect);
    lockAspectBtn?.setAttribute('aria-pressed', String(s.lockAspect));
    if (lockIcon) {
      lockIcon.innerHTML = s.lockAspect
        ? '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
        : '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>';
    }
    if (noUpscaleCheck) noUpscaleCheck.checked = s.noUpscale;
    if (sharpenCheck) sharpenCheck.checked = s.sharpen;
    document.querySelectorAll<HTMLElement>('.fmt-tab').forEach((btn) => btn.classList.toggle('active', btn.dataset.fmt === s.format));
    if (suffixInput) suffixInput.value = s.suffix;
    if (matteColor) matteColor.value = s.matte;
    if (matteHex) matteHex.textContent = s.matte;
    matteWrap?.classList.toggle('disabled-field', s.format === 'image/webp' && !item.hasAlpha);

    if (metaDetails) {
      const lines = [
        `${item.meta.isJpeg ? `${item.meta.encoding}${item.meta.subsampling ? ` · ${item.meta.subsampling}` : ''}` : (item.originalBlob.type || 'Image').replace('image/', '').toUpperCase()} · ${item.origW}×${item.origH}`,
        item.meta.segments.length ? `Removed: ${item.meta.segments.join(', ')}` : 'No EXIF/XMP/ICC metadata found'
      ];
      if (item.hasAlpha) lines.push('Alpha transparency detected');
      metaDetails.innerHTML = lines.map((l) => `<div>${escapeHtml(l)}</div>`).join('');
    }
  }

  function applyViewModeAndZoom(): void {
    document.querySelectorAll<HTMLElement>('.view-tab').forEach((b) => b.classList.toggle('active', b.dataset.view === state.view));
    document.querySelectorAll<HTMLElement>('.zoom-tab').forEach((b) => b.classList.toggle('active', String(b.dataset.zoom) === String(state.zoom)));
    splitView?.classList.toggle('hidden', state.view !== 'split');
    sideView?.classList.toggle('hidden', state.view !== 'side');
    diffView?.classList.toggle('hidden', state.view !== 'diff');

    const item = getActiveItem();
    if (state.view === 'split' && item && splitCanvasWrap && splitOptimizedImg) {
      if (state.zoom === 'fit') {
        state.panX = 0; state.panY = 0;
        splitCanvasWrap.style.transform = 'translate(0px, 0px) scale(1)';
        splitCanvasWrap.style.cursor = 'default';
        panHint?.classList.add('hidden');
      } else {
        const renderedW = splitOptimizedImg.offsetWidth || 1;
        const nativeScale = item.optW ? item.optW / renderedW : 1;
        const finalScale = Math.max(1.1, Math.min(8, nativeScale * Number(state.zoom)));
        splitCanvasWrap.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${finalScale})`;
        splitCanvasWrap.style.cursor = 'grab';
        panHint?.classList.remove('hidden');
      }
    }
    if (state.view === 'diff' && item && item.optImg) renderDiffMap(item);
  }

  function updateActiveView(item: QueueItem): void {
    if (stageFilename) stageFilename.textContent = item.name;
    if (stageSourceInfo) stageSourceInfo.textContent = `${item.origW}×${item.origH} · ${formatBytes(item.originalSize)}`;
    if (splitOriginalImg) splitOriginalImg.src = item.originalUrl;
    if (sideOriginalImg) sideOriginalImg.src = item.originalUrl;
    if (sideOrigSize) sideOrigSize.textContent = formatBytes(item.originalSize);

    if (item.optUrl) {
      if (splitOptimizedImg) splitOptimizedImg.src = item.optUrl;
      if (sideOptimizedImg) sideOptimizedImg.src = item.optUrl;
      if (sideOptSize) sideOptSize.textContent = formatBytes(item.optSize);
      if (splitOptBadge) splitOptBadge.textContent = `Optimized · Q${item.settings.mode === 'target' ? item.solvedQ : item.settings.quality}`;
    }

    if (statOrigSize) statOrigSize.textContent = formatBytes(item.originalSize);
    if (statOptSize) statOptSize.textContent = item.optSize ? formatBytes(item.optSize) : '—';
    if (mobileStickySize) mobileStickySize.textContent = item.optSize ? formatBytes(item.optSize) : '—';

    if (item.optSize && statDeltaBadge) {
      const diff = item.originalSize - item.optSize;
      const pct = (diff / item.originalSize) * 100;
      if (diff >= 0) {
        statDeltaBadge.textContent = `−${pct.toFixed(1)}% · Saved ${formatBytes(diff)}`;
        statDeltaBadge.className = 'delta-badge mono good';
        if (mobileStickyDelta) mobileStickyDelta.textContent = `−${pct.toFixed(0)}% smaller`;
        largerWarning?.classList.add('hidden');
      } else {
        statDeltaBadge.textContent = `+${Math.abs(pct).toFixed(1)}% larger`;
        statDeltaBadge.className = 'delta-badge mono warn';
        if (mobileStickyDelta) mobileStickyDelta.textContent = `+${Math.abs(pct).toFixed(0)}%`;
        largerWarning?.classList.remove('hidden');
      }
    }

    const fmtShort = item.settings.format === 'image/webp' ? 'WebP' : 'JPEG';
    if (statDims) statDims.textContent = item.optW ? `${item.optW}×${item.optH} · ${fmtShort}` : '—';
    if (statPsnr) statPsnr.textContent = item.psnr ? (item.psnr >= 90 ? '∞' : `${item.psnr.toFixed(1)} dB`) : '—';
    if (statSsim) statSsim.textContent = item.ssim ? item.ssim.toFixed(3) : '—';
    if (statMeta) statMeta.textContent = item.meta.totalMetaBytes > 0 ? `${formatBytes(item.meta.totalMetaBytes)} stripped` : 'Clean';

    if (item.settings.mode === 'target' && item.optSize && targetSolverResult) {
      if (item.targetFits) {
        const note = item.autoResized ? ` (auto-resized to ${item.optW}×${item.optH})` : '';
        targetSolverResult.textContent = `✓ Fitted ${formatBytes(item.optSize)} ≤ ${formatTargetLabel(item.settings.targetKb)} at Q${item.solvedQ}${note}`;
        targetSolverResult.className = 'solver-box mono good';
      } else {
        targetSolverResult.textContent = `Smallest achieved: ${formatBytes(item.optSize)} at Q${item.solvedQ}. Enable Smart Auto-Resize or lower dimensions.`;
        targetSolverResult.className = 'solver-box mono warn';
      }
    }

    if (downloadBtnLabel) {
      downloadBtnLabel.textContent = item.optSize ? `Download ${fmtShort} (${formatBytes(item.optSize)})` : `Download ${fmtShort}`;
    }

    applyViewModeAndZoom();
    if (state.view === 'diff' && item.optImg) renderDiffMap(item);
    if (item.settings.mode === 'quality') drawCurveChart(item);
  }

  function setSplitPosition(pct: number): void {
    state.splitPos = Math.max(0, Math.min(100, pct));
    if (splitOriginalClip) splitOriginalClip.style.clipPath = `inset(0 ${100 - state.splitPos}% 0 0)`;
    if (splitHandle) {
      splitHandle.style.left = `${state.splitPos}%`;
      splitHandle.setAttribute('aria-valuenow', String(Math.round(state.splitPos)));
    }
  }

  function renderQueue(): void {
    if (!queueList || !queueCount) return;
    const count = state.items.length;
    queueCount.textContent = `${count} ${count === 1 ? 'image' : 'images'}`;
    applyAllBtn?.classList.toggle('hidden', count < 2);
    downloadZipBtn?.classList.toggle('hidden', count < 2);

    if (queueBatchSavings) {
      if (count >= 2) {
        const totalOrig = state.items.reduce((s, i) => s + i.originalSize, 0);
        const totalOpt = state.items.reduce((s, i) => s + (i.optSize || i.originalSize), 0);
        const saved = totalOrig - totalOpt;
        if (saved > 0) {
          queueBatchSavings.textContent = `· Saved ${formatBytes(saved)} (−${((saved / totalOrig) * 100).toFixed(0)}%)`;
          queueBatchSavings.classList.remove('hidden');
        } else queueBatchSavings.classList.add('hidden');
      } else queueBatchSavings.classList.add('hidden');
    }

    queueList.innerHTML = '';
    for (const item of state.items) {
      const el = document.createElement('div');
      el.className = `queue-item${item.id === state.activeId ? ' active' : ''}`;
      const savedPct = item.optSize ? (((item.originalSize - item.optSize) / item.originalSize) * 100).toFixed(0) : null;
      const badge = item.status === 'working'
        ? '<span class="muted mono">…</span>'
        : savedPct !== null
          ? Number(savedPct) >= 0
            ? `<span class="queue-delta-good mono">−${savedPct}%</span>`
            : `<span class="queue-delta-warn mono">+${Math.abs(Number(savedPct))}%</span>`
          : '';
      el.innerHTML = `
        <img src="${item.originalUrl}" alt="" class="queue-thumb" />
        <div class="queue-info">
          <div class="queue-name">${escapeHtml(item.name)}</div>
          <div class="queue-size mono">${item.optSize ? formatBytes(item.optSize) : formatBytes(item.originalSize)}</div>
          <div>${badge}</div>
        </div>
        <button type="button" class="queue-remove" aria-label="Remove ${escapeHtml(item.name)}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;
      el.addEventListener('click', (e) => {
        if (!(e.target as HTMLElement).closest('.queue-remove')) selectItem(item.id);
      });
      el.querySelector('.queue-remove')?.addEventListener('click', (e) => {
        e.stopPropagation();
        removeItem(item.id);
      });
      queueList.appendChild(el);
    }

    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'queue-add-tile';
    add.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg><span>Add</span>';
    add.addEventListener('click', () => fileInput?.click());
    queueList.appendChild(add);
  }

  async function ingestFiles(fileList: FileList | File[]): Promise<void> {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|avif)$/i.test(f.name));
    if (!files.length) {
      showToast('Please select JPG, PNG, or WebP images');
      return;
    }

    let firstAdded: number | null = null;
    for (const file of files) {
      try {
        const buf = await file.arrayBuffer();
        const meta = parseJpegMetadata(buf);
        const { img, url } = await loadImageFromBlob(file);
        const hasAlpha = detectAlpha(img);
        const id = nextId++;
        const settings: Settings = {
          ...DEFAULT_SETTINGS,
          mode: 'target',
          targetKb: state.selectedHeroTargetKb,
          targetUnit: state.selectedHeroTargetKb >= 1024 && state.selectedHeroTargetKb % 1024 === 0 ? 'MB' : 'KB'
        };
        state.items.push({
          id,
          name: file.name || `image-${id}.jpg`,
          originalBlob: file,
          originalUrl: url,
          originalSize: file.size,
          origW: img.naturalWidth,
          origH: img.naturalHeight,
          img,
          hasAlpha,
          meta,
          settings,
          optBlob: null,
          optUrl: null,
          optImg: null,
          optSize: 0,
          optW: 0,
          optH: 0,
          solvedQ: settings.quality,
          autoResized: false,
          targetFits: true,
          psnr: 0,
          ssim: 0,
          curve: null,
          curveKey: '',
          status: 'working'
        });
        if (!firstAdded) firstAdded = id;
      } catch {
        showToast(`Could not load ${file.name}`);
      }
    }

    updateShellVisibility();
    if (firstAdded) {
      selectItem(firstAdded);
      root?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    for (const item of state.items) {
      if (item.status === 'working' && item.id !== state.activeId) optimizeItem(item, false);
    }
  }

  function selectItem(id: number): void {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    state.activeId = id;
    state.panX = 0; state.panY = 0;
    syncControlsFromItem(item);
    renderQueue();
    if (item.optUrl) updateActiveView(item);
    else scheduleOptimizeActive(true);
  }

  function removeItem(id: number): void {
    const idx = state.items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const [removed] = state.items.splice(idx, 1);
    if (removed.originalUrl) URL.revokeObjectURL(removed.originalUrl);
    if (removed.optUrl) URL.revokeObjectURL(removed.optUrl);
    if (state.activeId === id) {
      const next = state.items[Math.min(idx, state.items.length - 1)];
      state.activeId = next ? next.id : null;
    }
    updateShellVisibility();
    if (state.activeId) selectItem(state.activeId);
    else renderQueue();
  }

  async function loadSamplePhoto(): Promise<void> {
    if (sampleBtn) sampleBtn.disabled = true;
    try {
      const res = await fetch('/sample.jpg');
      if (!res.ok) throw new Error('Sample fetch failed');
      const blob = await res.blob();
      await ingestFiles([new File([blob], 'coastal-golden-hour.jpg', { type: 'image/jpeg' })]);
    } catch {
      const W = 1200, H = 800;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.56);
      sky.addColorStop(0, '#0f2342'); sky.addColorStop(0.55, '#b89282'); sky.addColorStop(1, '#fae0a8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1e3f6e'; ctx.fillRect(0, H * 0.55, W, H * 0.45);
      const imd = ctx.getImageData(0, 0, W, H);
      const d = imd.data;
      let seed = 1337;
      for (let i = 0; i < d.length; i += 4) {
        seed = (seed * 16807) % 2147483647;
        const n = (seed / 2147483647 - 0.5) * 16;
        d[i] = Math.max(0, Math.min(255, d[i] + n));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
      }
      ctx.putImageData(imd, 0, 0);
      const blob = await canvasToBlob(c, 'image/jpeg', 0.96);
      if (blob) await ingestFiles([new File([blob], 'sample-landscape.jpg', { type: 'image/jpeg' })]);
    } finally {
      if (sampleBtn) sampleBtn.disabled = false;
    }
  }

  // ---------- Pure-JS ZIP Builder (STORE mode) ----------
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes: Uint8Array): number {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  async function buildZipBlob(entries: { name: string; blob: Blob }[]): Promise<Blob> {
    const enc = new TextEncoder();
    const localParts: BlobPart[] = [];
    const centralParts: BlobPart[] = [];
    let offset = 0;
    const used = new Map<string, number>();

    for (const entry of entries) {
      let name = entry.name;
      if (used.has(name)) {
        const n = (used.get(name) || 1) + 1;
        used.set(name, n);
        const dot = name.lastIndexOf('.');
        name = dot > 0 ? `${name.slice(0, dot)}-${n}${name.slice(dot)}` : `${name}-${n}`;
      } else used.set(name, 1);

      const nb = enc.encode(name);
      const data = new Uint8Array(await entry.blob.arrayBuffer());
      const crc = crc32(data);
      const size = data.length;

      const lfh = new Uint8Array(30 + nb.length);
      const lv = new DataView(lfh.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
      lv.setUint32(14, crc, true); lv.setUint32(18, size, true); lv.setUint32(22, size, true);
      lv.setUint16(26, nb.length, true);
      lfh.set(nb, 30);

      const cdh = new Uint8Array(46 + nb.length);
      const cv = new DataView(cdh.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint32(16, crc, true); cv.setUint32(20, size, true);
      cv.setUint32(24, size, true); cv.setUint16(28, nb.length, true); cv.setUint32(42, offset, true);
      cdh.set(nb, 46);

      localParts.push(lfh, data);
      centralParts.push(cdh);
      offset += lfh.length + size;
    }

    const cdSize = centralParts.reduce((s, p) => s + (p as Uint8Array).length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  function triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadActive(): void {
    const item = getActiveItem();
    if (!item || !item.optBlob) return;
    triggerDownload(item.optBlob, getOutputFilename(item));
    showToast(`Saved ${getOutputFilename(item)}`);
  }

  // ---------- Event Wiring ----------
  document.querySelectorAll<HTMLElement>('[data-hero-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kb = Number(btn.dataset.heroTarget);
      state.selectedHeroTargetKb = kb;
      document.querySelectorAll<HTMLElement>('[data-hero-target]').forEach((b) => b.classList.toggle('active', Number(b.dataset.heroTarget) === kb));
      if (heroSelectedTarget) heroSelectedTarget.textContent = `Selected: ${formatTargetLabel(kb)}`;
      showToast(`Target set to ${formatTargetLabel(kb)}`);
    });
  });

  browseBtn?.addEventListener('click', (e) => { e.stopPropagation(); fileInput?.click(); });
  headerAddBtn?.addEventListener('click', () => fileInput?.click());
  sampleBtn?.addEventListener('click', (e) => { e.stopPropagation(); loadSamplePhoto(); });
  dropZone?.addEventListener('click', () => fileInput?.click());
  dropZone?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput?.click(); }
  });
  fileInput?.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length) ingestFiles(fileInput.files);
    fileInput.value = '';
  });

  window.addEventListener('dragenter', (e) => {
    if (!e.dataTransfer || !Array.from(e.dataTransfer.types).includes('Files')) return;
    e.preventDefault(); state.dragCounter++;
    dragOverlay?.classList.remove('hidden');
  });
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('dragleave', () => {
    state.dragCounter = Math.max(0, state.dragCounter - 1);
    if (!state.dragCounter) dragOverlay?.classList.add('hidden');
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault(); state.dragCounter = 0;
    dragOverlay?.classList.add('hidden');
    if (e.dataTransfer?.files?.length) ingestFiles(e.dataTransfer.files);
  });

  window.addEventListener('paste', (e) => {
    const files: File[] = [];
    for (const item of Array.from(e.clipboardData?.items || [])) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length) { ingestFiles(files); showToast('Pasted image added'); }
  });

  document.querySelectorAll<HTMLElement>('.view-tab').forEach((btn) => btn.addEventListener('click', () => {
    state.view = (btn.dataset.view as 'split' | 'side' | 'diff') || 'split';
    applyViewModeAndZoom();
  }));
  document.querySelectorAll<HTMLElement>('.zoom-tab').forEach((btn) => btn.addEventListener('click', () => {
    state.zoom = btn.dataset.zoom === 'fit' ? 'fit' : Number(btn.dataset.zoom);
    state.panX = 0; state.panY = 0; applyViewModeAndZoom();
  }));

  let draggingSplit = false;
  function updateSplitFromClientX(cx: number): void {
    const rect = splitOptimizedImg?.getBoundingClientRect();
    if (rect && rect.width) setSplitPosition(((cx - rect.left) / rect.width) * 100);
  }
  splitHandle?.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); draggingSplit = true; splitHandle.setPointerCapture(e.pointerId);
  });
  splitHandle?.addEventListener('pointermove', (e) => { if (draggingSplit) updateSplitFromClientX(e.clientX); });
  splitHandle?.addEventListener('pointerup', () => { draggingSplit = false; });
  splitHandle?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') setSplitPosition(state.splitPos - (e.shiftKey ? 10 : 2));
    if (e.key === 'ArrowRight') setSplitPosition(state.splitPos + (e.shiftKey ? 10 : 2));
  });

  let panning = false, psx = 0, psy = 0, opx = 0, opy = 0;
  splitView?.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('#splitHandle')) return;
    if (state.zoom === 'fit') { updateSplitFromClientX(e.clientX); return; }
    panning = true; psx = e.clientX; psy = e.clientY; opx = state.panX; opy = state.panY;
    splitView.setPointerCapture(e.pointerId);
    if (splitCanvasWrap) splitCanvasWrap.style.cursor = 'grabbing';
  });
  splitView?.addEventListener('pointermove', (e) => {
    if (!panning) return;
    state.panX = opx + (e.clientX - psx); state.panY = opy + (e.clientY - psy);
    applyViewModeAndZoom();
  });
  splitView?.addEventListener('pointerup', () => {
    panning = false;
    if (state.zoom !== 'fit' && splitCanvasWrap) splitCanvasWrap.style.cursor = 'grab';
  });

  document.querySelectorAll<HTMLElement>('.mode-tab').forEach((btn) => btn.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.mode = btn.dataset.mode === 'quality' ? 'quality' : 'target';
    syncControlsFromItem(item); scheduleOptimizeActive(true);
  }));

  document.querySelectorAll<HTMLElement>('.target-card-btn').forEach((btn) => btn.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    const kb = Number(btn.dataset.target);
    item.settings.mode = 'target';
    item.settings.targetKb = kb;
    item.settings.targetUnit = kb >= 1024 && kb % 1024 === 0 ? 'MB' : 'KB';
    syncControlsFromItem(item); scheduleOptimizeActive(true);
  }));

  targetValueInput?.addEventListener('input', () => {
    const item = getActiveItem(); if (!item) return;
    const raw = Number(targetValueInput.value);
    if (!raw || raw <= 0) return;
    item.settings.targetKb = Math.max(5, Math.min(20480, item.settings.targetUnit === 'MB' ? raw * 1024 : raw));
    item.settings.mode = 'target';
    document.querySelectorAll<HTMLElement>('.target-card-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.target) === item.settings.targetKb));
    scheduleOptimizeActive(false);
  });

  document.querySelectorAll<HTMLElement>('.unit-tab').forEach((btn) => btn.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.targetUnit = btn.dataset.unit === 'MB' ? 'MB' : 'KB';
    syncControlsFromItem(item);
  }));

  autoResizeTargetCheck?.addEventListener('change', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.autoResizeTarget = autoResizeTargetCheck.checked;
    scheduleOptimizeActive(true);
  });

  qualitySlider?.addEventListener('input', () => {
    const item = getActiveItem(); if (!item) return;
    const q = Number(qualitySlider.value);
    item.settings.quality = q; item.settings.mode = 'quality';
    if (qualityValue) qualityValue.textContent = `${q}%`;
    if (qualityDesc) qualityDesc.textContent = qualityDescription(q);
    scheduleOptimizeActive(false);
  });

  let scrubbingCurve = false;
  function scrubCurve(e: PointerEvent): void {
    const item = getActiveItem(); if (!item || !curveCanvas) return;
    const rect = curveCanvas.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left - 8) / (rect.width - 16)));
    item.settings.mode = 'quality'; item.settings.quality = Math.round(10 + frac * 90);
    syncControlsFromItem(item); scheduleOptimizeActive(false);
  }
  curveCanvas?.addEventListener('pointerdown', (e) => { scrubbingCurve = true; curveCanvas.setPointerCapture(e.pointerId); scrubCurve(e); });
  curveCanvas?.addEventListener('pointermove', (e) => { if (scrubbingCurve) scrubCurve(e); });
  curveCanvas?.addEventListener('pointerup', () => { scrubbingCurve = false; });

  document.querySelectorAll<HTMLElement>('.width-chip').forEach((c) => c.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.maxWidth = Number(c.dataset.maxw); item.settings.width = null; item.settings.height = null;
    syncControlsFromItem(item); scheduleOptimizeActive(true);
  }));
  widthInput?.addEventListener('input', () => {
    const item = getActiveItem(); if (!item) return;
    const v = Number(widthInput.value);
    item.settings.width = v >= 16 ? Math.min(10000, Math.round(v)) : null;
    item.settings.maxWidth = 0;
    if (item.settings.lockAspect && item.settings.width) item.settings.height = Math.max(1, Math.round(item.settings.width / (item.origW / item.origH)));
    syncControlsFromItem(item); scheduleOptimizeActive(false);
  });
  heightInput?.addEventListener('input', () => {
    const item = getActiveItem(); if (!item) return;
    const v = Number(heightInput.value);
    item.settings.height = v >= 16 ? Math.min(10000, Math.round(v)) : null;
    item.settings.maxWidth = 0;
    if (item.settings.lockAspect && item.settings.height) item.settings.width = Math.max(1, Math.round(item.settings.height * (item.origW / item.origH)));
    syncControlsFromItem(item); scheduleOptimizeActive(false);
  });
  lockAspectBtn?.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.lockAspect = !item.settings.lockAspect; syncControlsFromItem(item); scheduleOptimizeActive(false);
  });
  noUpscaleCheck?.addEventListener('change', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.noUpscale = noUpscaleCheck.checked; syncControlsFromItem(item); scheduleOptimizeActive(true);
  });
  sharpenCheck?.addEventListener('change', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.sharpen = sharpenCheck.checked; scheduleOptimizeActive(true);
  });
  document.querySelectorAll<HTMLElement>('.fmt-tab').forEach((btn) => btn.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.format = btn.dataset.fmt === 'image/webp' ? 'image/webp' : 'image/jpeg';
    item.curveKey = ''; syncControlsFromItem(item); scheduleOptimizeActive(true);
  }));
  suffixInput?.addEventListener('input', () => {
    const item = getActiveItem(); if (item) item.settings.suffix = suffixInput.value;
  });
  matteColor?.addEventListener('input', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.matte = matteColor.value;
    if (matteHex) matteHex.textContent = matteColor.value;
    scheduleOptimizeActive(false);
  });
  keepOrigQuickBtn?.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings.mode = 'target'; item.settings.targetKb = initialTargetKb; item.settings.targetUnit = initialUnit;
    syncControlsFromItem(item); scheduleOptimizeActive(true);
  });

  downloadBtn?.addEventListener('click', downloadActive);
  mobileDownloadBtn?.addEventListener('click', downloadActive);

  applyAllBtn?.addEventListener('click', async () => {
    const active = getActiveItem(); if (!active) return;
    const tpl = { ...active.settings };
    for (const item of state.items) {
      if (item.id === active.id) continue;
      item.settings = { ...tpl }; item.curveKey = '';
      await optimizeItem(item, false);
    }
    renderQueue(); showToast(`Applied to ${state.items.length} images`);
  });

  downloadZipBtn?.addEventListener('click', async () => {
    downloadZipBtn.disabled = true; downloadZipBtn.textContent = 'Packing…';
    try {
      const entries: { name: string; blob: Blob }[] = [];
      for (const item of state.items) {
        if (!item.optBlob) await optimizeItem(item, false);
        if (item.optBlob) entries.push({ name: getOutputFilename(item), blob: item.optBlob });
      }
      const zip = await buildZipBlob(entries);
      triggerDownload(zip, 'optijpeg-optimized.zip');
      showToast(`Exported ${entries.length} images`);
    } finally {
      downloadZipBtn.disabled = false; downloadZipBtn.textContent = 'Download ZIP';
    }
  });

  clearQueueBtn?.addEventListener('click', () => {
    for (const item of state.items) {
      if (item.originalUrl) URL.revokeObjectURL(item.originalUrl);
      if (item.optUrl) URL.revokeObjectURL(item.optUrl);
    }
    state.items = []; state.activeId = null; updateShellVisibility();
  });

  resetSettingsBtn?.addEventListener('click', () => {
    const item = getActiveItem(); if (!item) return;
    item.settings = { ...DEFAULT_SETTINGS }; item.curveKey = '';
    syncControlsFromItem(item); scheduleOptimizeActive(true); showToast('Settings reset');
  });

  copyStatsBtn?.addEventListener('click', async () => {
    const item = getActiveItem(); if (!item || !item.optSize) return;
    const saved = item.originalSize - item.optSize;
    const pct = ((saved / item.originalSize) * 100).toFixed(1);
    const text = `${item.name}: ${formatBytes(item.originalSize)} → ${formatBytes(item.optSize)} (${saved >= 0 ? '−' : '+'}${Math.abs(Number(pct))}%) | ${item.optW}×${item.optH} Q${item.settings.mode === 'target' ? item.solvedQ : item.settings.quality} | PSNR ${item.psnr.toFixed(1)} dB`;
    try { await navigator.clipboard.writeText(text); showToast('Summary copied'); }
    catch { showToast(text); }
  });

  window.addEventListener('resize', () => {
    const item = getActiveItem();
    if (item) {
      if (item.settings.mode === 'quality') drawCurveChart(item);
      applyViewModeAndZoom();
    }
  });
}

initOptimizer();
