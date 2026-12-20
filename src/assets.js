const CAT_FILE_PREFIX = {
  p1: 'cat1',
  p2: 'cat2',
};

const IMAGE_STATES = ['idle', 'move', 'happy', 'startled', 'win'];

const AUDIO_CANDIDATES = {
  cat1_meow: [
    'assets/audio/cat1_meow.mp3',
    'assets/audio/cat1_meow.ogg',
    'assets/audio/cat1_meow.wav',
  ],
  cat2_meow: [
    'assets/audio/cat2_meow.mp3',
    'assets/audio/cat2_meow.ogg',
    'assets/audio/cat2_meow.wav',
  ],
  cat1_purr: [
    'assets/audio/cat1_purr_1.ogg',
    'assets/audio/cat1_purr_2.ogg',
    'assets/audio/purr.mp3',
    'assets/audio/purr.ogg',
  ],
  cat2_purr: [
    'assets/audio/cat2_purr_1.ogg',
    'assets/audio/cat2_purr_2.ogg',
    'assets/audio/purr.mp3',
    'assets/audio/purr.ogg',
  ],
  purr: [
    'assets/audio/purr.mp3',
    'assets/audio/purr.ogg',
    'assets/audio/cat1_purr_1.ogg',
  ],
};

class AssetRegistry {
  constructor() {
    this.images = new Map();
    this.audio = new Map();
    this.preloaded = false;
  }

  /**
   * Starts non-blocking background fetches for optional cat images and audio clips.
   */
  preloadAll() {
    if (this.preloaded) return;
    this.preloaded = true;

    for (const [catId, prefix] of Object.entries(CAT_FILE_PREFIX)) {
      this._loadImage(catId, `assets/images/${prefix}.png`);
      for (const state of IMAGE_STATES) {
        this._loadImage(`${catId}:${state}`, `assets/images/${prefix}_${state}.png`);
      }
    }

    for (const [key, candidates] of Object.entries(AUDIO_CANDIDATES)) {
      this._loadAudio(key, candidates);
    }
  }

  _loadImage(key, src) {
    const entry = {
      key,
      src,
      status: 'loading',
      image: null,
      isSpriteSheet: false,
      frameCount: 1,
      frameWidth: 0,
      frameHeight: 0,
    };
    this.images.set(key, entry);

    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (w <= 0 || h <= 0) {
        entry.status = 'failed';
        return;
      }
      const isSheet = w >= h * 2.5;
      const frameCount = isSheet ? Math.max(1, Math.round(w / h)) : 1;
      const rawFrameW = w / frameCount;
      const rawFrameH = h;
      const maxFrameDim = 256;
      const maxCurrent = Math.max(rawFrameW, rawFrameH);

      let cachedSource = img;
      let finalFrameW = rawFrameW;
      let finalFrameH = rawFrameH;

      if (maxCurrent > maxFrameDim && typeof document !== 'undefined') {
        const downscale = maxFrameDim / maxCurrent;
        const scaledFrameW = Math.max(1, Math.round(rawFrameW * downscale));
        const scaledFrameH = Math.max(1, Math.round(rawFrameH * downscale));
        const offscreen = document.createElement('canvas');
        offscreen.width = scaledFrameW * frameCount;
        offscreen.height = scaledFrameH;
        const octx = offscreen.getContext('2d');
        if (octx) {
          octx.imageSmoothingEnabled = true;
          octx.imageSmoothingQuality = 'high';
          octx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
          cachedSource = offscreen;
          finalFrameW = scaledFrameW;
          finalFrameH = scaledFrameH;
        }
      }

      entry.image = cachedSource;
      entry.isSpriteSheet = isSheet;
      entry.frameCount = frameCount;
      entry.frameWidth = finalFrameW;
      entry.frameHeight = finalFrameH;
      entry.status = 'ready';
    };
    img.onerror = () => {
      entry.status = 'failed';
    };
    img.src = src;
  }

  async _loadAudio(key, candidates) {
    const entry = {
      key,
      src: candidates[0] || '',
      status: 'loading',
      arrayBuffer: null,
      audioBuffer: null,
      decoding: null,
    };
    this.audio.set(key, entry);

    for (const url of candidates) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const buf = await res.arrayBuffer();
        if (buf && buf.byteLength > 0) {
          entry.src = url;
          entry.arrayBuffer = buf;
          entry.status = 'ready';
          return;
        }
      } catch {
        // Try next candidate silently.
      }
    }
    entry.status = 'failed';
  }

  /**
   * Returns a ready ImageAssetEntry for the cat (preferring per-state pose), or null.
   */
  getCatImage(catId, stateKey = 'idle') {
    const stateEntry = this.images.get(`${catId}:${stateKey}`);
    if (stateEntry && stateEntry.status === 'ready') {
      return stateEntry;
    }
    const baseEntry = this.images.get(catId);
    if (baseEntry && baseEntry.status === 'ready') {
      return baseEntry;
    }
    return null;
  }

  /**
   * Lazily decodes and caches an AudioBuffer for the requested key, or returns null.
   */
  async getAudioBuffer(key, audioCtx) {
    const entry = this.audio.get(key);
    if (!entry || entry.status !== 'ready' || !audioCtx) return null;
    if (entry.audioBuffer) return entry.audioBuffer;
    if (entry.decoding) return entry.decoding;

    entry.decoding = (async () => {
      try {
        // Copy buffer because decodeAudioData detaches the passed ArrayBuffer.
        const copy = entry.arrayBuffer.slice(0);
        const decoded = await audioCtx.decodeAudioData(copy);
        entry.audioBuffer = decoded;
        return decoded;
      } catch {
        entry.status = 'failed';
        return null;
      } finally {
        entry.decoding = null;
      }
    })();

    return entry.decoding;
  }
}

export const assets = new AssetRegistry();
