import { cari, susun, julat, susunTugas } from './logik.js';

const $ = id => document.getElementById(id);
const el = (tag, kelas, teks) => {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks != null) e.textContent = teks;
  return e;
};
let guru = [];

function lukisSenarai() {
  const jumpa = cari(guru, $('cari').value);
  $('bil').hidden = jumpa.length > 0;
  $('bil').textContent = jumpa.length ? '' : 'Tiada nama sepadan. Semak ejaan atau taip sebahagian nama sahaja.';
  $('senarai').replaceChildren(...jumpa.map(g => {
    const li = el('li'), a = el('a');
    a.href = `?id=${g.id}`;
    a.append(el('span', 'n', g.nama), el('span', 's', g.sesi));
    a.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      laluan(`?id=${g.id}`);
      papar(g.id);
    };
    li.append(a);
    return li;
  }));
}

function panel(buka) {
  $('panel').hidden = !buka;
  $('buka').setAttribute('aria-expanded', buka);
  if (buka) { $('cari').value = ''; lukisSenarai(); $('senarai').scrollTop = 0; $('pemilih').scrollIntoView(); }
}

function baris(t) {
  const li = el('li'), kiri = el('div');
  const tajuk = el('p', 't', t.mula ? julat(t.mula, t.tamat) : t.tugas);
  if (t.ketua) tajuk.append(' ', el('span', 'ketua', 'Ketua'));
  kiri.append(tajuk, el('p', 'j', t.mula ? t.tugas : t.jawatankuasa));
  li.append(kiri, el('span', 'm', t.muka_surat));
  return li;
}

function seksyen(tajuk, tugas, nota) {
  const s = el('section'), h = el('h2', '', tajuk), ul = el('ul', 'tugas');
  s.id = tajuk.toLowerCase().replaceAll(' ', '-');
  h.append(' ', el('span', 'bil', tugas.length));
  ul.append(...tugas.map(baris));
  const kepala = el('div', 'tajuk');
  kepala.append(h, el('span', 'ms', 'm/s'));
  s.append(kepala);
  if (nota) s.append(el('p', 'nota', nota));
  s.append(ul);
  return s;
}

// Dalam pratonton tertutup, menukar alamat boleh ditolak pelayar; halaman tetap berfungsi.
function laluan(url) { try { history.pushState(null, '', url); } catch { /* abaikan */ } }

function papar(id) {
  const g = guru.find(x => x.id === Number(id));
  $('pilih').hidden = !!g;
  $('hasil').hidden = !g;
  document.title = g ? `${g.nama} | Jawatan 2027` : 'Jawatan Guru 2027';
  document.body.classList.toggle('muka', !g);
  document.querySelector('meta[name=theme-color]').content = g ? '#000D3D' : '#FBFF00';
  panel(false);
  if (!g) { scrollTo(0, 0); return; }

  const { utama, bahagian, kumpulan } = susunTugas(g.tugas);
  document.querySelector('.kepala .tajuk').hidden = !utama.length;
  $('nama').textContent = g.nama;
  $('sesi').textContent = g.sesi === 'AKP' ? 'Anggota Kumpulan Pelaksana' : `Sesi ${g.sesi.toLowerCase()}`;
  $('utama').replaceChildren(...utama.map(t => {
    const li = el('li');
    li.append(el('span', '', t.tugas), el('span', 'm', t.muka_surat));
    return li;
  }));

  $('bahagian').replaceChildren(...bahagian.map(b => seksyen(b.nama, b.tugas)));
  if (kumpulan.length) $('bahagian').append(seksyen('Tugas berkumpulan', kumpulan,
    'Nama tidak disebut satu persatu dalam buku. Tugas ini untuk semua ahli kumpulan berkenaan.'));
  $('pintas').replaceChildren(...[...$('bahagian').children].map(sek => {
    const b = el('button', '', sek.querySelector('h2').firstChild.textContent);
    b.type = 'button';
    b.onclick = () => sek.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    return b;
  }));
  scrollTo(0, 0);
  $('nama').focus({ preventScroll: true });
}

const ikutAlamat = () => papar(new URLSearchParams(location.search).get('id'));

$('buka').onclick = () => panel($('panel').hidden);
document.addEventListener('click', e => { if (!$('pemilih').contains(e.target)) panel(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('panel').hidden) { panel(false); $('buka').focus(); }
});
$('cari').oninput = lukisSenarai;
$('borang').onsubmit = e => { e.preventDefault(); $('cari').blur(); };
$('tukar').onclick = e => { e.stopPropagation(); laluan(location.pathname); papar(null); panel(true); };
$('cetak').onclick = () => print();
addEventListener('popstate', ikutAlamat);

try {
  const r = await fetch('./data/jawatan.json');
  if (!r.ok) throw new Error(r.status);
  guru = susun((await r.json()).guru);
  $('buka').disabled = false;
  $('buka-teks').textContent = 'Pilih nama anda';
  ikutAlamat();
} catch {
  $('buka-teks').textContent = 'Data tidak dapat dibuka. Semak internet dan muat semula.';
}
