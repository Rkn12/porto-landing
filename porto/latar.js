// Latar yang selalu bergerak: satu adegan digambar kecil, dijadikan titik cetak,
// lalu dicetak ke halaman tiap folder dengan warna tinta masing-masing.
// Semua folder melihat adegan yang sama, jadi gambarnya nyambung dari celah ke celah.
{
  const BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map((v) => v * 3.7 + 10);
  const warna = (hex) => { const n = parseInt(hex, 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
  // Urutan: gelap, terang, aksen
  const TINTA = {
    malam: ['0A0A0B', 'F1EFEC', 'D4002F'],
    merah: ['C4002B', 'F1EFEC', '0A0A0B'],
    kertas: ['E9E7E3', '0A0A0B', 'D4002F'],
    krom: ['8E9196', '0A0A0B', 'F1EFEC'],
  };
  for (const k in TINTA) TINTA[k] = TINTA[k].map(warna);

  const acak = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

  class Latar {
    constructor(tokoh) {
      this.tokoh = tokoh;
      this.kanvas = typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
      this.c = this.kanvas.getContext('2d', { willReadFrequently: true });
      this.mulaiTebas = -9;
    }
    ukuran(lebar, tinggi) {
      this.layar = [lebar, tinggi];
      this.titik = Math.max(2, Math.ceil(Math.sqrt(lebar * tinggi / 330000))) + (this.kasar || 0);
      this.w = this.kanvas.width = Math.ceil(lebar / this.titik);
      this.h = this.kanvas.height = Math.ceil(tinggi / this.titik);
      this.peta = new Uint8Array(this.w * this.h);
    }
    tebas(t) { this.mulaiTebas = t; }

    // Matahari dan balok merah yang berpindah pelan di belakang tokoh.
    dunia(t) {
      const { c, w, h } = this;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const potret = h > w, q = Math.round(Math.max(w, h) / 34);
      c.fillStyle = '#e0002f';
      const langkah = Math.floor(t * 1.6);
      for (let k = 0; k < 15; k++) {
        const g = Math.floor((langkah + k * 5) / 15);          // tiap balok pindah bergiliran
        const x = Math.floor((potret ? acak(k * 3 + g * 17) : 0.4 + acak(k * 3 + g * 17) * 0.62) * w / q) * q;
        const y = Math.floor(acak(k * 7 + g * 29) * h / q) * q;
        c.fillRect(x, y, q * (1 + Math.floor(acak(k + g) * 2)), q * (1 + Math.floor(acak(k * 2 + g) * 5)));
      }
    }
    gambar(t) {
      const { c, w, h, peta } = this;
      const lama = t - this.mulaiTebas, tebas = lama >= 0 && lama < 0.9 ? lama / 0.9 : -1;
      this.dunia(t);
      c.save(); this.tokoh.gambar(c, w, h, t, { tebas }); c.restore();
      if (tebas >= 0) this.garisTebas(tebas);
      const d = c.getImageData(0, 0, w, h).data;
      for (let y = 0, i = 0, p = 0; y < h; y++) {
        const b = (y & 7) << 3;
        for (let x = 0; x < w; x++, i += 4, p++) {
          const r = d[i], g = d[i + 1], batas = BAYER[b | (x & 7)];
          peta[p] = r - g > 60 ? (r * 1.15 > batas ? 2 : 0) : g > batas ? 1 : 0;
        }
      }
      if (tebas >= 0 && tebas < 0.55) this.geserBaris(tebas, t);
    }
    garisTebas(k) {
      const { c, w, h } = this;
      const maju = Math.min(1, k / 0.16), pudar = Math.max(0, 1 - (k - 0.16) / 0.5);
      const x0 = w * 1.02, y0 = h * 0.08, x1 = w * 0.05, y1 = h * 0.86;
      const x = x0 + (x1 - x0) * maju, y = y0 + (y1 - y0) * maju, tebal = h * 0.022 * pudar;
      c.fillStyle = '#fff';
      c.beginPath(); c.moveTo(x0, y0);
      c.quadraticCurveTo((x0 + x) / 2 - tebal, (y0 + y) / 2 - tebal * 2, x, y);
      c.quadraticCurveTo((x0 + x) / 2 + tebal, (y0 + y) / 2 + tebal * 2, x0, y0); c.fill();
    }
    geserBaris(k, t) {
      const { w, h, peta } = this, kuat = (1 - k / 0.55) * w * 0.07, tb = Math.max(4, Math.round(h / 40));
      for (let y0 = 0, n = 0; y0 < h; y0 += tb, n++) {
        const a = acak(n * 3 + Math.floor(t * 14));
        if (a < 0.6) continue;
        const s = Math.round((acak(n + 9) - 0.5) * 2 * kuat);
        for (let y = y0; y < Math.min(h, y0 + tb); y++) {
          const o = y * w;
          if (s > 0) peta.copyWithin(o + s, o, o + w - s); else if (s < 0) peta.copyWithin(o, o - s, o + w);
        }
      }
    }
    // Cetak bagian adegan yang ada di kotak ini (piksel layar) ke kanvas tujuan.
    cetak(tujuan, kiri, atas, lebar, tinggi, dariX = 0, tinta = 'malam') {
      const T = this.titik, w = Math.ceil(lebar / T), h = Math.min(this.h, Math.ceil(tinggi / T));
      if (w < 1 || h < 1) return;
      let g = tujuan._g;
      if (!g || g.width !== w || g.height !== h || g.titik !== T) {
        tujuan.width = w; tujuan.height = h;
        tujuan.style.width = w * T + 'px'; tujuan.style.height = h * T + 'px';
        g = tujuan._g = tujuan.getContext('2d').createImageData(w, h);
        g.titik = T; g.u = new Uint32Array(g.data.buffer);
      }
      const ox = Math.round(kiri / T), oy = Math.round(atas / T), L = TINTA[tinta], u = g.u, { peta } = this;
      const a = Math.max(0, Math.floor(dariX / T), -ox), b = Math.min(w, this.w - ox);
      if (b <= a) return;
      for (let y = 0; y < h; y++) {
        const s = y + oy;
        if (s < 0 || s >= this.h) { u.fill(L[0], y * w, y * w + w); continue; }
        for (let x = a, o = y * w + a, p = s * this.w + ox + a; x < b; x++) u[o++] = L[peta[p++]];
      }
      tujuan.getContext('2d').putImageData(g, 0, 0, a, 0, b - a, h);
    }
  }
  window.Latar = Latar;
}
