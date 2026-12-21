// Menggambar samurai di luar jalur utama, supaya klik dan geser map tetap lancar.
self.window = self;
importScripts('latar.js', 'samurai.js');
const mesin = new Latar(buatTokoh());
let lambat = 0;
onmessage = ({ data: d }) => {
  if (d.ukuran) { mesin.ukuran(...d.ukuran); return; }
  if (d.tebas !== undefined) { mesin.tebas(d.tebas); return; }
  if (d.peta && d.peta.length === mesin.w * mesin.h) mesin.peta = d.peta;
  else if (!mesin.peta.length) mesin.peta = new Uint8Array(mesin.w * mesin.h);
  const s = performance.now();
  mesin.gambar(d.t);
  // Perangkat yang berat dapat titik cetak lebih besar.
  lambat = lambat * 0.9 + (performance.now() - s) * 0.1;
  const { peta, w, h, titik } = mesin;
  postMessage({ peta, w, h, titik }, [peta.buffer]);
  mesin.peta = new Uint8Array(0);
  if (lambat > 30 && titik < 5) { lambat = 0; mesin.kasar = (mesin.kasar || 0) + 1; mesin.ukuran(...mesin.layar); }
};
