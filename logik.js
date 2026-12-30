// Fungsi tulen: tiada sentuhan pada halaman, supaya senang diuji.
export const BAHAGIAN = ['Kelas', 'Guru bertugas', 'Pengurusan', 'Kurikulum', 'Hal Ehwal Murid', 'Kokurikulum', 'Peperiksaan'];
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];

export const normal = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, ' ').trim();

// Buang gelaran di hadapan nama supaya susunan ikut huruf nama sebenar.
export const tanpaGelaran = nama =>
  nama.replace(/^((tuan|puan|encik|cik|haji|hajah|ustaz|ustazah|en|pn|hj|hjh|dr)\.?\s+)+/i, '');

export const susun = guru => [...guru].sort((a, b) => tanpaGelaran(a.nama).localeCompare(tanpaGelaran(b.nama), 'ms'));

export function cari(guru, teks) {
  const kata = normal(teks).split(' ').filter(Boolean);
  return guru.filter(g => { const n = normal(g.nama); return kata.every(k => n.includes(k)); });
}

export function julat(mula, tamat) {
  const [t1, b1, h1] = mula.split('-').map(Number), [t2, b2, h2] = tamat.split('-').map(Number);
  const awal = b1 === b2 && t1 === t2 ? `${h1}` : `${h1} ${BULAN[b1 - 1]}`;
  return `${awal}–${h2} ${BULAN[b2 - 1]} ${t2}`;
}

export function susunTugas(tugas) {
  const nama = tugas.filter(t => t.jenis !== 'kumpulan');
  const utama = nama.filter(t => t.bahagian === 'Jawatan utama');
  const lain = [...new Set(nama.map(t => t.bahagian))].filter(b => b !== 'Jawatan utama' && !BAHAGIAN.includes(b));
  const bahagian = [...BAHAGIAN, ...lain]
    .map(b => ({ nama: b, tugas: nama.filter(t => t.bahagian === b) })).filter(b => b.tugas.length);
  return { utama, bahagian, kumpulan: tugas.filter(t => t.jenis === 'kumpulan') };
}
