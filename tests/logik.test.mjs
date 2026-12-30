import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cari, susun, julat, susunTugas, tanpaGelaran } from '../logik.js';

const g = [{ nama: "Puan Zaitun binti Ali" }, { nama: "Tuan Haji Ahmad bin Abu" }, { nama: "Cik Nur'ain binti Omar" }];
test('cari ikut sebahagian nama dan apa-apa susunan', () => {
  assert.equal(cari(g, 'ali zai').length, 1);
  assert.equal(cari(g, "  AHMAD ")[0].nama, 'Tuan Haji Ahmad bin Abu');
  assert.equal(cari(g, '').length, 3);
  assert.equal(cari(g, 'xyz').length, 0);
});
test('susun tanpa gelaran', () => {
  assert.equal(tanpaGelaran('Tuan Haji Ahmad bin Abu'), 'Ahmad bin Abu');
  assert.deepEqual(susun(g).map(x => x.nama[0]), ['T', 'C', 'P']);
});
test('tarikh', () => {
  assert.equal(julat('2027-01-11', '2027-01-15'), '11–15 Jan 2027');
  assert.equal(julat('2027-03-29', '2027-04-02'), '29 Mac–2 Apr 2027');
});
test('tiada pautan pemilik pada halaman', () => {
  for (const f of ['index.html', 'app.js']) assert.doesNotMatch(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), /t\.me|telegram|ikhwan|<footer/i);
});
test('data sebenar: tiada tugas tercicir bila disusun, tiada Penilaian atau data peribadi', () => {
  const teks = readFileSync(new URL('../data/jawatan.json', import.meta.url), 'utf8'), d = JSON.parse(teks);
  assert.equal(d.guru.length, 181);
  assert.equal(new Set(d.guru.map(x => x.id)).size, 181);
  for (const x of d.guru) {
    const s = susunTugas(x.tugas);
    assert.equal(s.utama.length + s.kumpulan.length + s.bahagian.reduce((n, b) => n + b.tugas.length, 0), x.tugas.length, x.nama);
    for (const t of x.tugas) { assert.ok(t.tugas && t.jawatankuasa && t.muka_surat, x.nama); assert.notEqual(t.bahagian, 'Penilaian'); }
  }
  assert.doesNotMatch(teks, /\b01\d[- ]?\d{7,8}\b|\b\d{6}-?\d{2}-?\d{4}\b|\w@\w/);
});
