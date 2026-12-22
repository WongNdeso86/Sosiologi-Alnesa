"use strict";
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

let MATERI = [], FOTO = {};
async function muat() {
  const [x, xi, xii, foto] = await Promise.all([
    fetch("content/content-x.json").then(r => r.json()),
    fetch("content/content-xi.json").then(r => r.json()),
    fetch("content/content-xii.json").then(r => r.json()),
    fetch("content/foto.json").then(r => r.ok ? r.json() : {}).catch(() => ({})),
  ]);
  MATERI = [...x, ...xi, ...xii];
  FOTO = foto || {};
}
const foto = id => (FOTO[id] || []).filter(f => f && f.file);
const fotoUtama = m => foto(m.id)[0]?.file || "";
const byId = id => MATERI.find(m => m.id === id);
/* ---------- progres lokal (tanpa login) ---------- */
const KUNCI="ruang-sosiologi-progres-v1";
let P={baca:{},xp:0,hari:{},srs:{},kuis:{},lencana:[]};
try{P={...P,...JSON.parse(localStorage.getItem(KUNCI)||"{}")}}catch(e){}
const simpan=()=>{try{localStorage.setItem(KUNCI,JSON.stringify(P))}catch(e){}};
const hariIni=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function catatHari(){P.hari[hariIni()]=(P.hari[hariIni()]||0)+1;simpan()}
function streak(){let n=0;const d=new Date();if(!P.hari[hariIni()])d.setDate(d.getDate()-1);
 for(;;){const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
 if(P.hari[k]){n++;d.setDate(d.getDate()-1)}else break}return n}
function tambahXP(n,label){P.xp+=n;catatHari();simpan();toast(`+${n} XP · ${label}`);cekLencana()}
function toast(t){let el=document.getElementById("toast");if(!el){el=document.createElement("div");el.id="toast";document.body.appendChild(el)}
 el.textContent=t;el.classList.add("on");clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove("on"),2600)}
const LENCANA=[["langkah-pertama","Langkah Pertama","Selesaikan 1 bacaan",()=>Object.keys(P.baca).length>=1],
["pembaca-rajin","Pembaca Rajin","Selesaikan 10 bacaan",()=>Object.keys(P.baca).length>=10],
["penjelajah","Penjelajah Masyarakat","Selesaikan 20 bacaan",()=>Object.keys(P.baca).length>=20],
["tamat","Tamat Tiga Tahun","Selesaikan 34 bacaan",()=>Object.keys(P.baca).length>=34],
["api-tiga","Api Tiga Hari","Belajar 3 hari beruntun",()=>streak()>=3],
["api-tujuh","Api Seminggu","Belajar 7 hari beruntun",()=>streak()>=7],
["otak-nempel","Otak Nempel","Jawab benar 10 kuis kilat",()=>Object.values(P.kuis).reduce((a,b)=>a+b,0)>=10],
["pengulang","Pengulang Setia","Ulangi 20 flashcard",()=>Object.values(P.srs).reduce((a,c)=>a+(c.ulang||0),0)>=20]];
function cekLencana(){LENCANA.forEach(([id,nama,,cek])=>{if(cek()&&!P.lencana.includes(id)){P.lencana.push(id);simpan();setTimeout(()=>toast("Lencana baru: "+nama),700)}})}
const sudahBaca=id=>!!P.baca[id];
const persen=()=>MATERI.length?Math.round(Object.keys(P.baca).filter(id=>byId(id)).length/MATERI.length*100):0;
function benihHarian(){const k=hariIni();let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;return h}
function acakBenih(arr,benih){const a=[...arr];let h=benih;for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}


function kartu(m) {
  const f = fotoUtama(m);
  return `<a class="kartu rv" href="#/baca/${m.id}">
    ${f ? `<div class="foto"><img loading="lazy" src="${esc(f)}" alt="${esc(m.judul)}"></div>` : ""}
    <div class="isi">
      <span class="tag ${m.kelas}">Kelas ${m.kelas} · ${esc(m.subbab)}</span>${sudahBaca(m.id)?`<span class="tag selesai">Selesai ✓</span>`:""}
      <h3>${esc(m.judul)}</h3><p>${esc(m.ringkasan)}</p>
    </div></a>`;
}

/* ---------- diagram pohon SVG ---------- */
function bungkus(teks, maks) {
  const kata = String(teks).split(/\s+/); const baris = []; let cur = "";
  for (const k of kata) { if ((cur + " " + k).trim().length > maks && cur) { baris.push(cur); cur = k; } else cur = (cur + " " + k).trim(); }
  if (cur) baris.push(cur); return baris;
}
function diagramSVG(d, gelap=false) {
  if (!d || !Array.isArray(d.cabang)) return "";
  const W = 1080, colW = W / d.cabang.length;
  const ink = gelap ? "#faf9f5" : "#141413", muted = gelap ? "#c9c6b8" : "#5e5d59";
  const sogan = gelap ? "#f7d774" : "#7a4a21";
  let s = `<svg viewBox="0 0 ${W} 640" role="img" aria-label="${esc(d.judul || "Diagram berpikir")}">`;
  // induk
  const indukBaris = bungkus(d.induk, 34);
  s += `<g class="dg-node" style="transition-delay:.05s">
    <rect x="${W/2-300}" y="8" width="600" height="${58 + indukBaris.length*34}" rx="20" fill="${gelap ? "#f7d774" : "#141413"}"/>
    ${indukBaris.map((b,i)=>`<text class="dg-induk" x="${W/2}" y="${52+i*34}" text-anchor="middle" font-size="27" fill="${gelap ? "#141413" : "#faf9f5"}">${esc(b)}</text>`).join("")}
  </g>`;
  const yInduk = 8 + 58 + indukBaris.length*34, yBar = yInduk + 44, yCabang = yBar + 46;
  s += `<path class="dg-garis dg-path" stroke="${ink}" d="M ${W/2} ${yInduk} V ${yBar}"/>`;
  const xs = d.cabang.map((_, i) => colW*i + colW/2);
  s += `<path class="dg-garis dg-path" stroke="${ink}" d="M ${xs[0]} ${yBar} H ${xs[xs.length-1]}" style="transition-delay:.25s"/>`;
  d.cabang.forEach((c, i) => {
    const cx = xs[i], delay = 0.35 + i*0.3;
    s += `<path class="dg-garis dg-path" stroke="${ink}" d="M ${cx} ${yBar} V ${yCabang-8}" style="transition-delay:${delay}s"/>
      <polygon points="${cx-11},${yCabang-10} ${cx+11},${yCabang-10} ${cx},${yCabang+8}" fill="${ink}"/>`;
    const judulB = bungkus(c.judul, 20), isiB = bungkus(c.isi || "", 30).slice(0,3);
    const hC = 44 + judulB.length*30 + isiB.length*24;
    s += `<g class="dg-node" style="transition-delay:${delay+0.15}s">
      <rect x="${cx-colW/2+14}" y="${yCabang+14}" width="${colW-28}" height="${hC}" rx="16" fill="none" stroke="${sogan}" stroke-width="3"/>
      <circle cx="${cx-colW/2+44}" cy="${yCabang+46}" r="17" fill="${sogan}"/>
      <text x="${cx-colW/2+44}" y="${yCabang+53}" text-anchor="middle" font-size="18" font-weight="800" fill="${gelap ? "#141413" : "#faf9f5"}">${i+1}</text>
      ${judulB.map((b,j)=>`<text class="dg-cabang" x="${cx-colW/2+72}" y="${yCabang+56+j*30}" font-size="24" fill="${ink}">${esc(b)}</text>`).join("")}
      ${isiB.map((b,j)=>`<text x="${cx-colW/2+30}" y="${yCabang+56+judulB.length*30+8+j*24}" font-size="19" fill="${muted}">${esc(b)}</text>`).join("")}
    </g>`;
    const yAnak = yCabang + 14 + hC;
    s += `<path class="dg-garis dg-path" stroke="${sogan}" d="M ${cx} ${yAnak} V ${yAnak+34}" style="transition-delay:${delay+0.45}s"/>
      <polygon points="${cx-10},${yAnak+32} ${cx+10},${yAnak+32} ${cx},${yAnak+48}" fill="${sogan}"/>`;
    (c.anak || []).slice(0,2).forEach((a, j) => {
      const aB = bungkus(a, 26).slice(0,2), y = yAnak + 60 + j*86;
      s += `<g class="dg-node" style="transition-delay:${delay+0.6+j*0.18}s">
        <rect x="${cx-colW/2+30}" y="${y}" width="${colW-60}" height="74" rx="14" fill="${gelap ? "rgba(250,249,245,.08)" : "#ffffff"}" stroke="${sogan}" stroke-width="2.5"/>
        ${aB.map((b,k)=>`<text class="dg-anak" x="${cx}" y="${y+34+k*25}" text-anchor="middle" font-size="20" font-weight="700" fill="${ink}">${esc(b)}</text>`).join("")}
      </g>`;
    });
  });
  return s + "</svg>";
}
function diagramBlok(m, gelap=false) {
  if (!m.diagram) return "";
  return `<div class="diagram rv">
    <h3>${esc(m.diagram.judul || "Diagram berpikir")}</h3>
    <p class="sub">Baca dari atas ke bawah: induk, cabang, lalu anak cabangnya.</p>
    ${diagramSVG(m.diagram, gelap)}
  </div>`;
}

/* ---------- beranda ---------- */
const ROTASI = ["keluargamu.", "kampungmu.", "sekolahmu.", "teman-temanmu.", "kotamu.", "dirimu sendiri."];
let rotTimer = null, heroTimer = null;
function beranda() {
  const penasaran = acakBenih(MATERI, benihHarian()).slice(0,10);
  const berikut = MATERI.find(m=>!sudahBaca(m.id)) || MATERI[0];
  const fotoHero = MATERI.flatMap(m => foto(m.id).slice(0,1)).slice(0, 14);
  const istilah = MATERI.flatMap(m => (m.istilah||[]).map(i => i.istilah));
  $("#app").innerHTML = `
  <section class="hero">
    <div class="hero-bg">${fotoHero.map((f,i)=>`<img src="${esc(f.file)}" alt="" class="${i===0?"on":""}">`).join("")}</div>
    <div class="hero-inner">
      <p class="hero-kicker">Sosiologi · MAN 1 Yogyakarta</p>
      <h1>Masyarakat itu<br>dekat. Mulai dari<br><span class="rot" id="rot">${ROTASI[0]}</span></h1>
      <p class="hero-sub">34 bacaan kelas X, XI, dan XII yang ditulis seperti guru ngobrol, bukan seperti buku paket. Ada foto tokoh dan kasusnya, diagram berpikirnya, dan flashcard buat mengulang sebelum ulangan.</p>
      <div class="hero-cta">
        <a class="btn btn-kuning" href="#/katalog">Mulai membaca</a>
        <a class="btn btn-garis" href="#/tantangan">Tantangan hari ini</a>
      </div>
    </div>
    <div class="marquee"><div class="marquee-track">${[...istilah.slice(0,26), ...istilah.slice(0,26)].map(t=>`<span>${esc(t)} <b>✦</b></span>`).join("")}</div></div>
  </section>
  <section class="blok dasbor">
    <div class="dash-grid">
      <div class="dash-kartu rv"><span class="dash-angka">${streak()}<small> hari</small></span><p>Api belajarmu. Satu bacaan atau satu kuis saja sudah cukup menjaga apinya tetap menyala.</p></div>
      <div class="dash-kartu rv"><span class="dash-angka">${P.xp}<small> XP</small></span><p>Poin dari membaca, menjawab kuis, dan mengulang flashcard. Bukan buat pamer, buat bukti kamu bergerak.</p></div>
      <div class="dash-kartu rv"><span class="dash-angka">${persen()}<small>%</small></span>
        <div class="bar-progres"><i style="width:${persen()}%"></i></div>
        <p>${Object.keys(P.baca).filter(id=>byId(id)).length} dari ${MATERI.length} bacaan selesai.</p></div>
      <a class="dash-kartu dash-lanjut rv" href="#/baca/${berikut.id}"><small>Lanjutkan dari sini</small>
        <strong>${esc(berikut.judul)}</strong><span>Kelas ${berikut.kelas} · ${esc(berikut.subbab)} →</span></a>
    </div>
    <div class="lencana rv">${LENCANA.map(([id,nama,syarat])=>`<span class="badge ${P.lencana.includes(id)?"dapat":""}" title="${esc(syarat)}">${P.lencana.includes(id)?"★":"☆"} ${esc(nama)}</span>`).join("")}</div>
  </section>
  <section class="blok">
    <h2 class="rv">Mulai dari yang <span class="serif-it">bikin penasaran.</span></h2>
    <p class="lead rv">Sepuluh bacaan pilihan hari ini. Besok urutannya berubah. Klik yang judulnya paling mengganggu pikiranmu.</p>
    <div class="rail">${penasaran.map(m => kartu(m)).join("")}</div>
  </section>
  <section class="blok">
    <h2 class="rv">Semua bacaan, <span class="serif-it">tiga tahun perjalanan.</span></h2>
    <p class="lead rv">Dari sejarah sosiologi di kelas X sampai pemberdayaan komunitas di kelas XII. Saring per kelas atau cari langsung pakai tombol Cari di atas.</p>
    <div class="filter" id="filter-kelas">
      ${["Semua","X","XI","XII"].map((k,i)=>`<button data-k="${k}" class="${i===0?"on":""}">${k==="Semua"?"Semua kelas":"Kelas "+k}</button>`).join("")}
    </div>
    <div class="grid" id="grid-materi">${MATERI.map(m => kartu(m)).join("")}</div>
  </section>`;
  // rotasi headline
  let ri = 0; const rot = $("#rot");
  clearInterval(rotTimer);
  rotTimer = setInterval(() => {
    if (!document.body.contains(rot)) return clearInterval(rotTimer);
    rot.innerHTML = `<span class="rot-word out">${ROTASI[ri]}</span>`;
    setTimeout(() => { ri = (ri+1) % ROTASI.length; rot.innerHTML = `<span class="rot-word">${ROTASI[ri]}</span>`; }, 450);
  }, 2600);
  // slideshow hero
  let hi = 0; const imgs = $$(".hero-bg img");
  clearInterval(heroTimer);
  if (imgs.length > 1) heroTimer = setInterval(() => {
    if (!document.body.contains(imgs[0])) return clearInterval(heroTimer);
    imgs[hi].classList.remove("on"); hi = (hi+1) % imgs.length; imgs[hi].classList.add("on");
  }, 5200);
  $("#filter-kelas").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#filter-kelas button").forEach(x => x.classList.toggle("on", x === b));
    const list = b.dataset.k === "Semua" ? MATERI : MATERI.filter(m => m.kelas === b.dataset.k);
    $("#grid-materi").innerHTML = list.map(m => kartu(m)).join("");
    amati();
  });
  amati();
}

/* ---------- katalog ---------- */
function katalog() {
  $("#app").innerHTML = `<section class="blok" style="padding-top:140px">
    <h2>Semua bacaan</h2><p class="lead">34 subbab, kelas X sampai XII.</p>
    <div class="filter" id="filter-kelas">
      ${["Semua","X","XI","XII"].map((k,i)=>`<button data-k="${k}" class="${i===0?"on":""}">${k==="Semua"?"Semua kelas":"Kelas "+k}</button>`).join("")}
    </div>
    <div class="grid" id="grid-materi">${MATERI.map(m => kartu(m)).join("")}</div></section>`;
  $("#filter-kelas").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#filter-kelas button").forEach(x => x.classList.toggle("on", x === b));
    const list = b.dataset.k === "Semua" ? MATERI : MATERI.filter(m => m.kelas === b.dataset.k);
    $("#grid-materi").innerHTML = list.map(m => kartu(m)).join("");
    amati();
  });
  amati(); window.scrollTo(0,0);
}

/* ---------- halaman bacaan ---------- */
function highlightTeks(p) {
  let isi = esc(p.isi);
  if (p.highlight) {
    const h = esc(p.highlight);
    if (isi.includes(h)) isi = isi.replace(h, `<mark>${h}</mark>`);
  }
  return isi;
}
function figFoto(f) {
  return `<figure class="foto-materi rv"><img loading="lazy" src="${esc(f.file)}" alt="${esc(f.caption||"")}">
    <figcaption>${esc(f.caption||"")} <span class="muted">Foto: ${esc(f.credit||"Wikimedia Commons")}</span></figcaption></figure>`;
}
function baca(id, paragrafTujuan) {
  const m = byId(id); if (!m) return katalog();
  const fs = foto(id);
  const idx = MATERI.indexOf(m), prev = MATERI[idx-1], next = MATERI[idx+1];
  let badan = "";
  m.paragraf.forEach((p, i) => {
    badan += `<h2 class="sub rv" id="paragraf-${i+1}">${esc(p.judul)}</h2><p class="teks rv">${highlightTeks(p)}</p>`;
    if (i === 0 && fs[1]) badan += figFoto(fs[1]);
    if (i === 2 && fs[2] && fs[3]) badan += `<div class="duo-foto rv">${[fs[2],fs[3]].map(f=>`<figure><img loading="lazy" src="${esc(f.file)}" alt="${esc(f.caption||"")}"><figcaption>${esc(f.caption||"")} Foto: ${esc(f.credit||"Wikimedia Commons")}</figcaption></figure>`).join("")}</div>`;
    else if (i === 2 && fs[2]) badan += figFoto(fs[2]);
    if (i === 3) badan += diagramBlok(m);
    if (i === 4 && fs[4]) badan += figFoto(fs[4]);
  });
  if (m.paragraf.length <= 3) badan += diagramBlok(m);
  $("#app").innerHTML = `
  <section class="baca-hero">
    ${fs[0] ? `<div class="bg"><img src="${esc(fs[0].file)}" alt=""></div>` : ""}
    <div class="inner">
      <span class="tag ${m.kelas}">Kelas ${m.kelas} · ${esc(m.bab)} · ${esc(m.subbab)}</span>${sudahBaca(m.id)?`<span class="tag selesai">Selesai ✓</span>`:""}
      <h1>${esc(m.judul)}</h1>
      <p class="ringkas">${esc(m.ringkasan)}</p>
      ${fs[0] ? `<p style="color:#b0aea5;font-size:13px">${esc(fs[0].caption||"")} Foto: ${esc(fs[0].credit||"Wikimedia Commons")}</p>` : ""}
    </div>
  </section>
  <article class="artikel">
    <div class="tujuan rv"><h2>Setelah membaca ini, kamu bisa</h2>
      <ul>${(m.tujuan||[]).map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>
    ${badan}
    ${m.contoh ? `<div class="contoh rv"><h3>${esc(m.contoh.judul)}</h3><p class="teks" style="margin:0">${esc(m.contoh.isi)}</p></div>` : ""}
    ${m.tokoh ? `<div class="tokoh rv">${fs.find(f=>/tokoh/i.test(f.caption||"")) ? `<img src="${esc(fs.find(f=>/tokoh/i.test(f.caption||"")).file)}" alt="${esc(m.tokoh.nama)}">` : ""}
      <div><h3>${esc(m.tokoh.nama)}</h3><p class="peran">${esc(m.tokoh.peran||"")}</p><p style="margin:0">${esc(m.tokoh.isi)}</p></div></div>` : ""}
    <h2 class="sub rv">Istilah yang perlu nempel di kepala</h2>
    <div class="istilah">${(m.istilah||[]).map(i=>`<div class="rv"><b>${esc(i.istilah)}</b><p>${esc(i.arti)}</p></div>`).join("")}</div>
    <div class="refleksi rv"><h3>Pikirkan sebentar</h3><ol>${(m.refleksi||[]).map(r=>`<li>${esc(r)}</li>`).join("")}</ol></div>
    <div class="kuis rv" id="kuis"></div>
    <div class="selesai-baca rv">
      ${sudahBaca(m.id)?`<p><strong>Bacaan ini sudah kamu selesaikan.</strong> Mengulang tidak mengurangi apa-apa, justru bikin nempel.</p>`
      :`<p>Sudah sampai bawah. Tandai selesai, apimu hari ini menyala.</p><button class="btn-gelap" id="btn-selesai">Selesai baca · +20 XP</button>`}
    </div>
    <div class="aksi-baca">
      <button class="btn-gelap" id="btn-proyektor">Mode proyektor guru</button>
      <a class="btn btn-garis" style="border-color:var(--ink);color:var(--ink)" href="#/flashcard/${m.id}">Flashcard subbab ini</a>
    </div>
  </article>
  <div class="nav-sub">
    <span>${prev ? `<a href="#/baca/${prev.id}">← Sebelumnya<span>${esc(prev.judul)}</span></a>` : ""}</span>
    <span style="text-align:right">${next ? `<a href="#/baca/${next.id}">Berikutnya →<span>${esc(next.judul)}</span></a>` : ""}</span>
  </div>`;
  $("#btn-proyektor").addEventListener("click", () => proyektor(m));
  pasangKuis(m);
  const bs=$("#btn-selesai"); if(bs) bs.onclick=()=>{P.baca[m.id]=Date.now();simpan();tambahXP(20,"Bacaan selesai");baca(m.id);setTimeout(()=>document.querySelector(".selesai-baca")?.scrollIntoView({behavior:"smooth",block:"center"}),80)};
  pasangBarBaca();
  amati();
  if (paragrafTujuan) {
    const el = document.getElementById("paragraf-" + paragrafTujuan);
    if (el) setTimeout(() => { el.scrollIntoView({behavior:"smooth", block:"center"});
      el.style.background = "var(--kuning)"; setTimeout(()=>el.style.background="", 2400); }, 350);
  } else window.scrollTo(0,0);
}

/* ---------- flashcard ---------- */
function flashcard(idAwal) {
  const semua = MATERI.flatMap(m => (m.istilah||[]).map(i => ({...i, dari: m})));
  let deck = idAwal ? semua.filter(c => c.dari.id === idAwal) : semua;
  if (!deck.length) deck = semua;
  let pos = 0;
  $("#app").innerHTML = `<div class="fc-wrap">
    <h2 style="font-family:var(--serif);font-weight:900;font-size:44px;margin:0">Flashcard istilah</h2>
    <p class="lead" style="margin:12px auto 24px">Klik kartunya untuk membalik. Tebak dulu artinya sebelum dibalik, itu yang bikin nempel.</p>
    <select class="pilih" id="fc-pilih">
      <option value="">Semua subbab (${semua.length} istilah)</option>
      ${MATERI.map(m=>`<option value="${m.id}" ${m.id===idAwal?"selected":""}>Kelas ${m.kelas} ${esc(m.subbab)} — ${esc(m.judul)}</option>`).join("")}
    </select>
    <div class="fc" id="fc"><div class="fc-inner">
      <div class="fc-face fc-depan"><small id="fc-dari"></small><div class="ist" id="fc-istilah"></div><small>Klik untuk membalik</small></div>
      <div class="fc-face fc-belakang"><p id="fc-arti" style="margin:0"></p></div>
    </div></div>
    <p class="muted" id="fc-pos"></p>
    <div class="fc-nav">
      <button id="fc-prev">← Sebelumnya</button><button id="fc-acak">Acak</button><button id="fc-next">Berikutnya →</button>
    </div>
    <p class="muted" style="margin-top:22px">Sudah dibalik? Jujur saja, ini yang mengatur kapan kartu ini muncul lagi.</p>
    <div class="fc-nav"><button id="fc-lupa" class="fc-lupa">Masih lupa</button><button id="fc-ingat" class="fc-ingat">Sudah ingat · +5 XP</button></div>
    </div>`;
  const tampil = () => {
    const c = deck[pos];
    $("#fc").classList.remove("flip");
    setTimeout(() => {
      $("#fc-istilah").textContent = c.istilah;
      $("#fc-arti").textContent = c.arti;
      $("#fc-dari").textContent = `Kelas ${c.dari.kelas} · ${c.dari.judul}`;
      $("#fc-pos").textContent = `Kartu ${pos+1} dari ${deck.length}`;
    }, 180);
  };
  $("#fc").addEventListener("click", () => $("#fc").classList.toggle("flip"));
  $("#fc-next").onclick = () => { pos = (pos+1) % deck.length; tampil(); };
  $("#fc-prev").onclick = () => { pos = (pos-1+deck.length) % deck.length; tampil(); };
  $("#fc-acak").onclick = () => { deck = [...deck].sort(() => Math.random()-.5); pos = 0; tampil(); };
  $("#fc-pilih").onchange = e => flashcard(e.target.value || null);
  const nilai=ingat=>{const c=deck[pos],k=c.dari.id+":"+c.istilah;
    const rec=P.srs[k]||{kotak:0,ulang:0};rec.ulang++;
    rec.kotak=ingat?Math.min(5,rec.kotak+1):0;
    rec.jatuhTempo=Date.now()+[0,1,3,7,14,30][rec.kotak]*864e5;
    P.srs[k]=rec;simpan();catatHari();cekLencana();
    if(ingat)tambahXP(5,"Flashcard diingat");
    pos=(pos+1)%deck.length;tampil()};
  $("#fc-ingat").onclick=()=>nilai(true);
  $("#fc-lupa").onclick=()=>nilai(false);
  tampil(); window.scrollTo(0,0);
}

/* ---------- kuis kilat (retrieval practice) ---------- */
function pasangKuis(m){
  const box=$("#kuis"); if(!box||!(m.istilah||[]).length)return;
  const semua=MATERI.flatMap(x=>x.istilah||[]);
  const soal=acakBenih(m.istilah,benihHarian()+m.id.length).slice(0,3);
  let pos=0,benar=0;
  const tampil=()=>{
    if(pos>=soal.length){box.innerHTML=`<h3>Kuis kilat selesai</h3><p class="teks">Kamu menjawab benar ${benar} dari ${soal.length}. ${benar===soal.length?"Nempel betul. Besok coba lagi, jaraknya yang bikin ingatan awet.":"Yang salah justru yang paling berguna, otakmu baru saja bekerja."}</p>`;
      return}
    const q=soal[pos];
    const pengecoh=acakBenih(semua.filter(i=>i.istilah!==q.istilah),benihHarian()+pos*7).slice(0,3);
    const opsi=acakBenih([q,...pengecoh],benihHarian()+pos*13);
    box.innerHTML=`<p class="kuis-kecil">Kuis kilat ${pos+1} dari ${soal.length} · jawab dari ingatan, jangan intip ke atas</p>
      <h3>Apa arti <mark>${esc(q.istilah)}</mark>?</h3>
      <div class="kuis-opsi">${opsi.map(o=>`<button data-benar="${o.istilah===q.istilah}">${esc(o.arti)}</button>`).join("")}</div>
      <p class="kuis-umpan" aria-live="polite"></p>`;
    $$(".kuis-opsi button",box).forEach(b=>b.onclick=()=>{
      const ok=b.dataset.benar==="true";
      $$(".kuis-opsi button",box).forEach(x=>{x.disabled=true;if(x.dataset.benar==="true")x.classList.add("benar")});
      if(!ok)b.classList.add("salah");
      $(".kuis-umpan",box).textContent=ok?"Betul. Itu retrieval, mengingat tanpa melihat, cara belajar paling nempel.":"Belum. Jawaban yang hijau itu yang benar, baca sekali lagi lalu lanjut.";
      if(ok){benar++;P.kuis[m.id]=(P.kuis[m.id]||0)+1;simpan();tambahXP(10,"Kuis kilat benar")}
      setTimeout(()=>{pos++;tampil()},1900);
    });
  }; tampil();
}
function pasangBarBaca(){
  let bar=document.getElementById("bar-baca");
  if(!bar){bar=document.createElement("div");bar.id="bar-baca";document.body.appendChild(bar)}
  const upd=()=>{const h=document.documentElement;const maks=h.scrollHeight-innerHeight;
    bar.style.width=(maks>0?Math.min(100,scrollY/maks*100):0)+"%";bar.style.opacity=location.hash.startsWith("#/baca/")?1:0};
  removeEventListener("scroll",pasangBarBaca._f||(()=>{}));pasangBarBaca._f=upd;addEventListener("scroll",upd,{passive:true});upd();
}
/* ---------- tantangan harian ---------- */
function tantangan(){
  const h=benihHarian();
  const bacaan=acakBenih(MATERI,h)[0];
  const istilah=acakBenih(MATERI.flatMap(m=>(m.istilah||[]).map(i=>({...i,dari:m}))),h+5).slice(0,5);
  $("#app").innerHTML=`<section class="blok" style="padding-top:140px">
    <h2>Tantangan hari ini</h2>
    <p class="lead">Kecil saja, yang penting tiap hari. Api belajarmu sekarang ${streak()} hari, XP ${P.xp}. Besok tantangannya ganti sendiri.</p>
    <div class="tantangan-grid">
      <a class="tantang rv" href="#/baca/${bacaan.id}"><small>1 · Baca satu</small><strong>${esc(bacaan.judul)}</strong>
        <span>Kelas ${bacaan.kelas} · ${esc(bacaan.subbab)} ${sudahBaca(bacaan.id)?"· sudah selesai ✓":""}</span></a>
      <a class="tantang rv" href="#/flashcard/${istilah[0].dari.id}"><small>2 · Ulangi lima istilah</small>
        <strong>${istilah.map(i=>esc(i.istilah)).join(", ")}</strong><span>Tebak artinya sebelum kartunya dibalik.</span></a>
      <a class="tantang rv" href="#/baca/${bacaan.id}"><small>3 · Kuis kilat di bawah bacaan</small>
        <strong>Tiga soal, jawab dari ingatan</strong><span>Salah tidak apa-apa. Mengingat yang susah justru yang nempel.</span></a>
    </div>
    <h2 style="margin-top:64px">Lencanamu</h2>
    <div class="lencana">${LENCANA.map(([id,nama,syarat])=>`<span class="badge ${P.lencana.includes(id)?"dapat":""}">${P.lencana.includes(id)?"★":"☆"} ${esc(nama)}<small>${esc(syarat)}</small></span>`).join("")}</div>
  </section>`;
  amati();window.scrollTo(0,0);
}

/* ---------- proyektor: PPT hidup, materi lengkap bukan poin-poin ---------- */
function proyektor(m) {
  const fs = foto(m.id);
  const slide = [];
  const fotoSlide=(f,kelas="")=>f?`<div class="proj-foto ${kelas}"><img src="${esc(f.file)}" alt="">
    <span class="proj-credit">${esc(f.caption||"")} Foto: ${esc(f.credit||"Wikimedia Commons")}</span></div>`:"";
  slide.push(`<div class="proj-slide proj-sampul">${fotoSlide(fs[0],"penuh")}
    <div class="proj-teks"><span class="tag ${m.kelas}">Kelas ${m.kelas} · ${esc(m.bab)} · ${esc(m.subbab)}</span>
    <h2 class="naik">${esc(m.judul)}</h2><p class="naik d1">${esc(m.ringkasan)}</p>
    <p class="proj-petunjuk naik d2">Tekan panah kanan atau spasi untuk lanjut. Materi di slide ini lengkap, guru tinggal membaca dan menjelaskan.</p></div></div>`);
  if((m.tujuan||[]).length) slide.push(`<div class="proj-slide">${fotoSlide(fs[1]||fs[0])}
    <div class="proj-teks"><p class="proj-kicker naik">Setelah ini kamu bisa</p>
    ${m.tujuan.map((t,i)=>`<p class="proj-tujuan naik d${i+1}"><b>${i+1}</b>${esc(t)}</p>`).join("")}</div></div>`);
  m.paragraf.forEach((p,i) => {
    const f = fs[i+1] || fs[i%Math.max(fs.length,1)];
    slide.push(`<div class="proj-slide">${fotoSlide(f)}
      <div class="proj-teks"><p class="proj-kicker naik">Bagian ${i+1} dari ${m.paragraf.length}</p>
      <h2 class="naik d1">${esc(p.judul)}</h2><p class="naik d2">${highlightTeks(p)}</p>
      ${p.highlight?`<p class="proj-ingat naik d3">Ingat ini: <mark>${esc(p.highlight)}</mark></p>`:""}</div></div>`);
  });
  if (m.diagram) slide.push(`<div class="proj-slide proj-diagram"><div class="diagram" style="color:#faf9f5">
    <h3 style="color:#faf9f5">${esc(m.diagram.judul||"Diagram berpikir")}</h3>
    <p class="sub">Baca dari atas ke bawah: induk, cabang, anak cabang. Tanyakan anak cabang berikutnya ke kelas sebelum lanjut.</p>${diagramSVG(m.diagram, true)}</div></div>`);
  if (m.contoh) slide.push(`<div class="proj-slide">${fotoSlide(fs[2]||fs[0])}
    <div class="proj-teks"><p class="proj-kicker naik">Contoh dekat</p><h2 class="naik d1">${esc(m.contoh.judul)}</h2>
    <p class="naik d2">${esc(m.contoh.isi)}</p></div></div>`);
  if (m.tokoh) { const ft=fs.find(f=>/tokoh/i.test(f.caption||""))||fs[0];
    slide.push(`<div class="proj-slide">${fotoSlide(ft)}
    <div class="proj-teks"><p class="proj-kicker naik">Tokohnya</p><h2 class="naik d1">${esc(m.tokoh.nama)}</h2>
    <p class="proj-peran naik d2">${esc(m.tokoh.peran||"")}</p><p class="naik d3">${esc(m.tokoh.isi)}</p></div></div>`); }
  if((m.istilah||[]).length) slide.push(`<div class="proj-slide"><div class="proj-teks lebar">
    <p class="proj-kicker naik">Istilah yang perlu nempel</p>
    <div class="proj-istilah">${m.istilah.map((i,j)=>`<div class="naik d${j+1}"><b>${esc(i.istilah)}</b><p>${esc(i.arti)}</p></div>`).join("")}</div></div></div>`);
  slide.push(`<div class="proj-slide proj-tutup">${fotoSlide(fs[0],"penuh")}
    <div class="proj-teks"><p class="proj-kicker naik">Pikirkan sebentar</p>
    ${(m.refleksi||[]).map((r,i)=>`<p class="proj-refleksi naik d${i+1}">${esc(r)}</p>`).join("")}
    <p class="proj-petunjuk naik d3">Diskusikan dengan teman sebangkumu. Tidak ada jawaban yang memalukan di sosiologi, yang ada jawaban yang belum dipikirkan.</p></div></div>`);
  const box = $("#projector");
  box.innerHTML = slide.join("") + `<div class="proj-segmen">${slide.map(()=>"<i></i>").join("")}</div>
    <div class="proj-nomor" id="proj-nomor"></div>
    <button class="proj-zona kiri" id="proj-zona-kiri" aria-label="Slide sebelumnya"></button>
    <button class="proj-zona kanan" id="proj-zona-kanan" aria-label="Slide berikutnya"></button>
    <div class="proj-nav"><button id="proj-prev">←</button><button id="proj-next">Berikutnya →</button><button id="proj-close">Keluar</button></div>`;
  box.hidden = false;
  let pos = 0; const slides = $$(".proj-slide", box);
  const tampil = () => {
    slides.forEach((s,i) => { s.classList.toggle("on", i === pos);
      s.classList.toggle("lewat", i < pos); });
    $$(".proj-segmen i",box).forEach((el,i)=>el.classList.toggle("on",i<=pos));
    $("#proj-nomor").textContent = `${pos+1} / ${slides.length}`;
    const dg = slides[pos].querySelector(".diagram");
    if (dg) { dg.classList.remove("in"); requestAnimationFrame(()=>requestAnimationFrame(()=>dg.classList.add("in"))); }
  };
  const maju = () => { if (pos < slides.length-1) { pos++; tampil(); } };
  const mundur = () => { if (pos > 0) { pos--; tampil(); } };
  $("#proj-next").onclick = maju; $("#proj-prev").onclick = mundur;
  $("#proj-zona-kanan").onclick = maju; $("#proj-zona-kiri").onclick = mundur;
  const tutup = () => { box.hidden = true; box.innerHTML = ""; document.removeEventListener("keydown", kunci);
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{}); };
  $("#proj-close").onclick = tutup;
  const kunci = e => {
    if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); maju(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") mundur();
    if (e.key === "Home") { pos=0; tampil(); }
    if (e.key === "End") { pos=slides.length-1; tampil(); }
    if (e.key === "Escape") tutup();
  };
  document.addEventListener("keydown", kunci);
  if (box.requestFullscreen) box.requestFullscreen().catch(()=>{});
  tampil();
}

/* ---------- pencarian ---------- */
function pasangCari() {
  const ov = $("#search-overlay"), inp = $("#search-input"), hasil = $("#search-results");
  $("#btn-search").onclick = () => { ov.hidden = false; inp.value = ""; hasil.innerHTML = ""; inp.focus(); };
  $("#search-close").onclick = () => ov.hidden = true;
  ov.addEventListener("click", e => { if (e.target === ov) ov.hidden = true; });
  inp.addEventListener("input", () => {
    const q = inp.value.trim().toLowerCase();
    if (q.length < 2) { hasil.innerHTML = ""; return; }
    const cocok = MATERI.filter(m =>
      (m.judul + " " + m.bab + " " + (m.tokoh?.nama||"") + " " +
       (m.istilah||[]).map(i=>i.istilah).join(" ") + " " + m.ringkasan).toLowerCase().includes(q)).slice(0, 12);
    hasil.innerHTML = cocok.length
      ? cocok.map(m=>`<a href="#/baca/${m.id}"><span class="tag ${m.kelas}">Kelas ${m.kelas} ${esc(m.subbab)}</span>
          <strong> ${esc(m.judul)}</strong><br><span class="muted">${esc(m.ringkasan)}</span></a>`).join("")
      : `<p class="muted" style="padding:14px 10px">Tidak ketemu. Coba kata lain, misalnya norma, konflik, atau nama tokoh.</p>`;
    $$("a", hasil).forEach(a => a.onclick = () => ov.hidden = true);
  });
}

/* ---------- reveal + header ---------- */
let pengamat;
function amati() {
  pengamat ??= new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); pengamat.unobserve(e.target); }
  }), {threshold: .12, rootMargin: '0px 0px 12% 0px'});
  $$(".rv:not(.in), .diagram:not(.in)").forEach(el => pengamat.observe(el));
}
let yLama = 0;
addEventListener("scroll", () => {
  const y = scrollY, bar = $("#topbar");
  bar.classList.toggle("hide", y > 420 && y > yLama);
  yLama = y;
}, {passive: true});

/* ---------- router ---------- */
function rute() {
  clearInterval(rotTimer); clearInterval(heroTimer);
  const h = location.hash || "#/";
  const cocokBaca = h.match(/^#\/baca\/([\w-]+)(?:\/p(\d+))?/);
  if (cocokBaca) return baca(cocokBaca[1], cocokBaca[2] ? +cocokBaca[2] : null);
  if (h.startsWith("#/katalog")) return katalog();
  if (h.startsWith("#/flashcard")) return flashcard(h.split("/")[2] || null);
  if (h.startsWith("#/tantangan")) return tantangan();
  beranda();
}
muat().then(() => { pasangCari(); rute(); addEventListener("hashchange", rute); })
  .catch(e => { $("#app").innerHTML = `<section class="blok" style="padding-top:160px"><h2>Materi gagal dimuat</h2><p class="lead">${esc(e.message)}</p></section>`; });
