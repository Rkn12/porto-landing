// Ronin bercaping di depan bulan. Semua bentuk digambar dengan kode; satuan u = seperseratus tinggi adegan.
// Kain dan rambut adalah pita titik-titik: gelombangnya merambat dari pangkal ke ujung dan makin besar.
{
  const MERAH = '#e0002f', TAU = Math.PI * 2;
  const abu = (v) => `rgb(${v},${v},${v})`;
  const acak = (n) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
  const antara = (a, b, k) => a + (b - a) * k;

  window.buatTokoh = () => ({
    gambar(c, w, h, t, { tebas }) {
      const lebar = w > h, u = lebar ? h / 100 : w / 84;
      const X = lebar ? w * 0.575 : w * 0.47, Y = lebar ? 5.5 * u : h * 0.2, D = Math.max(104, (h - Y) / u + 6);   // D: batas bawah jubah
      const sentak = tebas < 0 ? 0 : Math.sin(Math.min(1, tebas * 1.15) * Math.PI) ** 0.6;   // 0..1..0
      const angin = 0.72 + 0.2 * Math.sin(t * 0.43) + 0.14 * Math.sin(t * 1.13 + 1) + sentak * 0.7;
      const napas = Math.sin(t * 1.5) * 0.45;
      c.translate(X, Y); c.scale(u, u); c.lineJoin = 'round'; c.lineCap = 'round';

      const alur = (d) => { c.beginPath(); d(); };
      const isi = (warna) => { c.fillStyle = warna; c.fill(); };
      const garis = (warna, tebal) => { c.strokeStyle = warna; c.lineWidth = tebal; c.stroke(); };
      const M = (x, y) => c.moveTo(x, y), L = (x, y) => c.lineTo(x, y), Q = (a, b, x, y) => c.quadraticCurveTo(a, b, x, y), B = (a, b, d, e, x, y) => c.bezierCurveTo(a, b, d, e, x, y);

      // Pita: titik pangkal, panjang, turun oleh gravitasi, besar gelombang, fase
      const pita = (x, y, panjang, turun, besar, fase, n = 16) => {
        const p = [];
        for (let i = 0; i <= n; i++) {
          const k = i / n, a = besar * Math.pow(k, 1.15) * angin;
          p.push([
            x + panjang * k * (0.86 + 0.14 * angin) - Math.abs(Math.sin(k * 5 - t * 3.1 + fase)) * a * 0.22,
            y + turun * k * k / angin + a * (Math.sin(k * 6.2 - t * 3.6 + fase) + 0.45 * Math.sin(k * 11 - t * 5.7 + fase * 2.3)),
          ]);
        }
        return p;
      };
      const tepi = (p, tebal) => {
        const a = [], b = [];
        p.forEach(([x, y], i) => {
          const [x0, y0] = p[Math.max(0, i - 1)], [x1, y1] = p[Math.min(p.length - 1, i + 1)];
          const g = Math.hypot(x1 - x0, y1 - y0) || 1, s = tebal(i / (p.length - 1)) / 2;
          a.push([x - (y1 - y0) / g * s, y + (x1 - x0) / g * s]); b.push([x + (y1 - y0) / g * s, y - (x1 - x0) / g * s]);
        });
        return [a, b];
      };
      const mulus = (p, awal = true) => { if (awal) M(...p[0]); else L(...p[0]); for (let i = 1; i < p.length - 1; i++) Q(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); L(...p[p.length - 1]); };
      const bentukPita = (p, tebal, ujung = 0) => {
        const [a, b] = tepi(p, tebal), z = p[p.length - 1], y = p[p.length - 2];
        alur(() => { mulus(a); if (ujung) L(z[0] - (z[0] - y[0]) * ujung, z[1] - (z[1] - y[1]) * ujung); mulus(b.reverse(), false); c.closePath(); });
        b.reverse(); return [a, b];
      };

      // ---- Bulan, titik cetaknya menipis ke bawah
      const g = c.createLinearGradient(0, -4, 0, 84);
      g.addColorStop(0, abu(176)); g.addColorStop(0.45, abu(120)); g.addColorStop(1, abu(18));
      alur(() => c.arc(7, 39, 41, 0, TAU)); isi(g);
      // garis pindai yang memotong bulan
      c.fillStyle = '#000';
      for (let i = 0; i < 7; i++) { const y = 47 + i * 5.2 + ((t * 0.9) % 5.2), tb = 0.5 + i * 0.42; c.fillRect(-36, y, 86, tb); }

      // ---- Sarung pedang di belakang
      alur(() => { M(18, 80); Q(48, 85, 74, 95); L(73, 98.4); Q(46, 89, 18, 84.5); c.closePath(); }); garis('#000', 1.6); isi(abu(30)); garis(abu(235), 0.5);
      alur(() => { M(70, 93.4); L(74, 95); L(73, 98.4); L(68.8, 96.6); c.closePath(); }); isi('#fff');

      // ---- Jubah belakang yang berkibar
      const kibar = (y, pj, trn, bsr, fs, tb, nada) => { const p = pita(20, y, pj, trn, bsr, fs, 14); const [a] = bentukPita(p, tb, 1.1); garis('#000', 1.8); isi(nada); alur(() => mulus(a)); garis(abu(225), 0.45); };
      kibar(74, 52, 16, 4.2, 0.4, (k) => 26 - 12 * k, abu(20));
      kibar(64, 44, 20, 3.6, 1.7, (k) => 22 - 10 * k, abu(48));

      // ---- Rambut belakang
      for (let i = 0; i < 9; i++) {
        const p = pita(5 + acak(i) * 5, 27 + i * 1.05, 30 + acak(i + 4) * 24, 6 + i * 1.6, 2.4 + acak(i + 2) * 1.8, i * 0.42, 12);
        bentukPita(p, (k) => (2.9 - acak(i + 7)) * (1 - k * 0.96)); garis('#000', 1.2); isi(i % 3 === 1 ? abu(150) : '#fff');
      }

      // ---- Badan: jubah menutup kedua lengan
      const n = napas;
      const badan = () => { M(-11, 41); B(-17, 43, -25, 46 + n, -28, 53 + n); B(-31, 62, -34, 78, -38, 104); L(-38 - (D - 104) * 0.13, D); L(46 + (D - 104) * 0.4, D); L(46, 104); B(39, 88, 33, 70, 29, 54 + n); B(26, 46 + n, 17, 42, 9, 40); c.closePath(); };
      alur(badan); garis('#000', 2.4); isi(abu(12));
      c.save(); alur(badan); c.clip();
      // bidang terang dari kiri
      alur(() => { M(-13, 41); B(-20, 44, -26, 47 + n, -28.5, 54 + n); B(-31, 64, -34, 80, -39, 104); L(-60, D); L(-29 - (D - 104) * 0.1, D); L(-29, 104); B(-27, 86, -23, 68, -20.5, 58 + n); B(-19, 51, -15, 47, -10, 45); c.closePath(); }); isi(abu(215));
      alur(() => { M(-10, 45); B(-15, 48, -19, 52, -20.5, 58 + n); B(-23, 70, -27, 88, -29, 104); L(-29 - (D - 104) * 0.1, D); L(-23 - (D - 104) * 0.1, D); L(-23, 104); B(-21, 88, -17, 70, -13, 58); B(-12, 53, -10, 49, -7, 47); c.closePath(); }); isi(abu(92));
      // lipatan: lancip di dua ujung, sedikit ikut napas dan angin
      const lipat = (x0, y0, x1, tb, nada, f) => { const s = Math.sin(t * 1.7 + f) * 1.1 * angin; alur(() => { M(x0, y0 + n); B(x0 + 1 + s * 0.3, 64, x1 - 3 + s, 82, x1 + s, 106); const z = (x1 - x0) * (D - 106) / 60; L(x1 + s + z, D); L(x1 + tb + s + z, D); L(x1 + tb + s, 106); B(x1 + tb - 3 + s, 82, x0 + 2.5 + s * 0.3, 64, x0, y0 + n); }); isi(nada); };
      lipat(-4, 52, -8, 3.4, abu(120), 0); lipat(4, 50, 6, 5, abu(60), 0.8); lipat(12, 48, 20, 3, abu(170), 1.4); lipat(19, 49, 30, 5, abu(70), 2.1); lipat(-9, 56, -17, 1.4, '#fff', 0.4); lipat(8, 58, 13, 1.1, '#fff', 1.1);
      // arsiran di bahu kanan
      c.beginPath(); for (let i = 0; i < 11; i++) { M(14 + i * 1.7, 43.5 + i * 0.75 + n); L(11.5 + i * 2.1, 51 + i * 1.5 + n); } garis(abu(190), 0.38);
      c.restore();
      alur(() => { M(9, 40); B(17, 42, 26, 46 + n, 29, 54 + n); B(33, 70, 39, 88, 46, 104); L(46 + (D - 104) * 0.4, D); }); garis('#fff', 0.6);
      // jahitan kerah
      alur(() => { M(-3, 45); B(-1, 60, -4, 80, -2, 104); L(-2, D); }); garis('#000', 1.3); alur(() => { M(-3.9, 46); B(-2, 60, -5, 80, -3, 104); L(-3, D); }); garis(abu(230), 0.4);

      // ---- Gagang katana. Saat map dibuka, bilahnya tercabut sedikit.
      c.save(); c.translate(-27.5, 76.5 + n); c.rotate(0.2); 
      const cabut = sentak * 13;
      if (cabut > 0.2) { alur(() => { M(4, -1.2); L(-cabut, -1.2); L(-cabut, 1.3); L(4, 1.6); c.closePath(); }); garis('#000', 1.4); isi('#fff'); alur(() => { M(4, 0.7); L(-cabut, 0.6); }); garis(abu(60), 0.35); }
      c.translate(-cabut, 0);
      alur(() => { M(0, -1.75); Q(-12, -2.6, -23, -3.5); L(-23.6, 0.4); Q(-12, 1.6, 0, 2); c.closePath(); }); garis('#000', 1.8); isi('#fff');
      c.save(); c.clip(); for (let i = 0; i < 6; i++) { const x = -2.2 - i * 3.9, y = -0.05 - i * 0.28; alur(() => { M(x, y - 1.35); L(x - 1.55, y); L(x, y + 1.35); L(x + 1.55, y); c.closePath(); }); isi('#000'); } c.restore();
      alur(() => { M(-22.2, -3.7); L(-24.6, -3.6); L(-25, 0.5); L(-22.7, 0.7); c.closePath(); }); garis('#000', 1); isi(abu(150));
      alur(() => c.ellipse(0.6, 0.1, 1.25, 4.5, 0, 0, TAU)); garis('#000', 1.6); isi(abu(225)); alur(() => c.ellipse(1.2, 0.1, 0.7, 3.4, 0, 0, TAU)); isi(abu(70));
      c.restore();

      // ---- Kepala: miring sedikit, terangkat saat tersentak
      c.save(); c.translate(0, 38); c.rotate(-0.035 + Math.sin(t * 0.8) * 0.012 - sentak * 0.05); c.translate(0, -38 + n * 0.4);
      const wajah = () => { M(-12.6, 24); L(-13.2, 30.6); L(-14.9, 34.2); L(-13.4, 35.2); L(-12.8, 41); L(-6, 46); L(4, 42); L(7.5, 34); L(7, 24); c.closePath(); };
      alur(wajah); garis('#000', 1.6); isi(abu(232));
      c.save(); alur(wajah); c.clip();
      // bayangan caping dan sisi pipi
      alur(() => { M(-16, 20); L(10, 20); L(10, 46); L(2.4, 46); L(3.4, 36); L(1.6, 30); L(-3, 28.4); L(-8, 28); L(-11, 28.8); L(-16, 28); c.closePath(); }); isi(abu(84));
      alur(() => { M(10, 20); L(10, 46); L(5.4, 46); L(5, 30); L(3, 20); c.closePath(); }); isi(abu(8));
      c.restore();

      // mata: berkedip tiap beberapa detik, menyala saat tersentak
      const kd = (t + 1.3) % 4.7, kedip = tebas >= 0 ? 0 : kd < 0.16 ? Math.sin(kd / 0.16 * Math.PI) : 0;
      const mata = (x, y, s, sx) => {
        c.save(); c.translate(x, y); c.scale(s * sx, s);
        const bk = (1 - kedip) * (1 + sentak * 0.35);
        const kelopak = () => { M(-3.1, 0.9); Q(-1.4, -1.9 * bk + 0.5, 2.7, -1.5 * bk + 0.2); Q(2.9, 0.5, 1.3, 1.35); Q(-1, 1.75, -3.1, 0.9); };
        alur(kelopak); isi('#fff'); c.save(); alur(kelopak); c.clip();
        alur(() => c.ellipse(-0.35, 0.05, 1.42, 1.9, 0, 0, TAU)); isi(MERAH); alur(() => c.ellipse(-0.4, 0.15, 0.55, 1.05, 0, 0, TAU)); isi('#000'); c.fillStyle = '#fff'; c.fillRect(0.15, -0.95, 0.65, 0.65);
        c.restore();
        alur(() => { M(-3.6, 1.2); Q(-1.6, -2.4 * bk + 0.5, 2.6, -2 * bk + 0.2); L(4.1, -2.7 * bk); L(3, -0.6 * bk + 0.2); Q(-0.8, -1.5 * bk + 0.6, -3.6, 1.2); }); isi('#000');
        alur(() => { M(-1.8, 1.9); Q(0.4, 2.1, 1.7, 1.4); }); garis('#000', 0.35);
        alur(() => { M(-3.7, -1.7); L(3.6, -4.9); L(4.4, -4.1); L(-3.1, -0.7); c.closePath(); }); isi('#000');
        c.restore();
      };
      mata(-10, 33, 0.86, -0.8); mata(-1.8, 33, 1.12, 1);
      if (sentak > 0.1) { c.globalAlpha = 1; for (const [x, s] of [[-10, 0.7], [-1.8, 1]]) { alur(() => { const r = 9 * sentak * s; M(x - r, 33); L(x, 32.6); L(x + r * 1.6, 32.8); L(x, 33.5); c.closePath(); }); isi(MERAH); } }
      alur(() => { M(-13.6, 32.4); L(-14.8, 34.3); L(-13.4, 35); }); garis('#000', 0.45);

      // rambut depan, jatuh di antara mata dan di pelipis
      const helai = (x, y, dx, dy, tb, f, nada = '#fff') => { const s = Math.sin(t * 2.6 + f) * 1.2 * angin + (angin - 0.7) * 3; alur(() => { M(x - tb, y); Q(x - tb * 0.4 + dx * 0.1, y + dy * 0.6, x + dx + s, y + dy); Q(x + tb + dx * 0.5, y + dy * 0.45, x + tb, y); c.closePath(); }); garis('#000', 0.9); isi(nada); };
      helai(5.4, 23, 5, 19, 2.3, 0.3, abu(160)); helai(3.4, 25, 1.6, 17, 1.9, 0.9); helai(-5.4, 23, 0.2, 14, 1.6, 1.8); helai(-7, 23, -1, 8, 1.1, 2.4); helai(-12, 25, -1.6, 13, 1.2, 3.1); helai(1.2, 23, 2.4, 8, 1.1, 1.2);

      // ---- Caping anyam
      c.translate(0, -4.6 - sentak * 1.6);
      const cap = () => { M(2.5, 4.5); B(-4, 9, -18, 18, -30, 27.6); Q(-29.5, 29.4, -27, 29.7); B(-12, 34.2, 14, 32.4, 28.4, 22.6); Q(29.8, 21, 28, 20); B(18, 14.5, 9, 9, 4.6, 4.4); Q(3.4, 3.4, 2.5, 4.5); c.closePath(); };
      alur(cap); garis('#000', 2.6); isi(abu(120));
      c.save(); alur(cap); c.clip();
      alur(() => { M(3, 3); L(-34, 28); L(-20, 33.5); B(-12, 23, -4, 12, 3, 3); }); isi('#fff');
      alur(() => { M(3, 3); B(-4, 12, -12, 23, -20, 33.5); L(-6, 34.5); B(-3, 24, 0, 13, 3, 3); }); isi(abu(190));
      alur(() => { M(3.5, 3); B(8, 12, 12, 22, 14, 34); L(34, 24); L(30, 18); c.closePath(); }); isi(abu(22));
      // bilah anyaman: jari-jari dan lingkaran
      c.beginPath(); for (let i = 0; i <= 15; i++) { const k = i / 15, x = antara(-30, 28.6, k), y = antara(28, 21, k) + Math.sin(k * Math.PI) * 9; M(3, 4); Q(antara(3, x, 0.5) - 0.5, antara(4, y, 0.5) + 1.2, x, y); } garis('#000', 0.42);
      for (const k of [0.3, 0.5, 0.7, 0.88]) { alur(() => { M(3 - 33 * k, 4 + 24 * k); Q(1, 4 + 37 * k, 3 + 25.8 * k, 4 + 17.2 * k); }); garis('#000', 0.36); }
      c.beginPath(); for (let i = 1; i < 6; i++) { const k = 0.55 + i * 0.075; M(5 + 24.5 * k, 4 + 17.5 * k); L(4 + 15 * k, 4 + 25.5 * k); } garis(abu(200), 0.35);
      c.restore();
      // bibir caping
      alur(() => { M(-30, 27.6); Q(-29.5, 29.4, -27, 29.7); B(-12, 34.2, 14, 32.4, 28.4, 22.6); Q(29.8, 21, 28, 20); B(14, 30, -12, 31.8, -30, 27.6); }); isi('#000');
      alur(() => { M(-29.4, 27.9); B(-12, 32.2, 14, 30.4, 28.2, 20.6); }); garis('#fff', 0.55);
      // robekan di bibir caping
      alur(() => { M(-17, 32.4); L(-15.8, 28.4); L(-14.4, 32.8); }); isi('#000'); alur(() => { M(17.6, 29.4); L(16.4, 25.2); L(20, 28.4); }); isi('#000');
      c.restore();

      // ---- Syal: dua ekor panjang lalu lilitannya
      const ekor = (y, pj, trn, bsr, fs, t0, t1) => {
        const p = pita(7, y, pj, trn, bsr, fs, 18), [a, b] = bentukPita(p, (k) => antara(t0, t1, k) * (1 + 0.18 * Math.sin(k * 9 - t * 3 + fs)), 1.6);
        garis('#000', 2.2); isi(MERAH);
        // lipatan memanjang
        const tengah = p.map(([x, yy], i) => [antara(a[i][0], b[i][0], 0.34 + 0.1 * Math.sin(i * 0.7 - t * 2)), antara(a[i][1], b[i][1], 0.34 + 0.1 * Math.sin(i * 0.7 - t * 2))]);
        alur(() => mulus(tengah.slice(1, -3))); garis('#000', 0.7);
        alur(() => mulus(b.slice(4, 13))); garis('#fff', 0.5);
      };
      ekor(43, lebar ? 74 : 50, 15, 4.6, 2.2, 7, 8.5); ekor(40, lebar ? 96 : 58, 5, 5.4, 0, 7.5, 10);
      c.translate(0, 1.6);
      const lilit = () => { M(-15.6, 38.6 + n * 0.4); B(-10, 41.4, 0, 40.8, 8.6, 35 + n * 0.4); Q(13, 37, 12.4, 42); B(8, 49.5, -8, 52.5, -16.4, 47.4); Q(-18.6, 43, -15.6, 38.6 + n * 0.4); c.closePath(); };
      alur(lilit); garis('#000', 2.2); isi(MERAH);
      alur(() => { M(-16.6, 43); B(-9, 47, 2, 45.4, 11.6, 38.6); }); garis('#000', 0.95);
      alur(() => { M(-13, 48); B(-6, 49.4, 4, 47.4, 10.5, 42.6); }); garis('#000', 0.6);
      alur(() => { M(-9, 41.7); Q(-6.4, 44, -7.6, 46); M(1.6, 40.4); Q(5, 42.2, 4.4, 45); }); garis('#000', 0.6);
      alur(() => { M(-15.2, 39.6 + n * 0.4); B(-10, 42.1, 0, 41.6, 8.4, 36 + n * 0.4); }); garis('#fff', 0.5);

      c.translate(0, -1.6);

      // ---- Serpihan dan garis angin lewat di depan
      const L0 = -X / u - 5, L1 = (w - X) / u + 10, T1 = (h - Y) / u;
      for (let i = 0; i < 22; i++) {
        const v = 16 + acak(i) * 26, x = L0 + ((acak(i + 30) * 300 + t * v) % (L1 - L0)), y = -Y / u + acak(i + 60) * (T1 + Y / u) + Math.sin(t * 1.4 + i) * 2.5, s = 0.5 + acak(i + 90) * 1.1;
        c.fillStyle = i % 3 ? '#fff' : MERAH; c.save(); c.translate(x, y); c.rotate(t * (1 + acak(i)) + i); c.fillRect(-s, -s * 0.45, s * 2, s * 0.9); c.restore();
      }
      c.fillStyle = '#fff';
      for (let i = 0; i < 4; i++) { const v = 90 + i * 24, r = L1 - L0 + 120, x = L0 - 60 + ((acak(i + 5) * r + t * v) % r), y = 12 + acak(i + 15 + Math.floor((acak(i + 5) * r + t * v) / r)) * 78; c.fillRect(x, y, 26 + i * 9, 0.32); }
    },
  });
}
