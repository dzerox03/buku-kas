// Catat dengan kalimat: "kopi 15rb tunai" menjadi isi formulir transaksi.
// Murni pembaca teks: tidak menyentuh halaman, penyimpanan, atau jaringan. Dipakai oleh txForm di index.html.
(root => {
  const set = s => new Set(s.split(" "));
  const SATUAN = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
  const SKALA = { ribu: 1e3, rb: 1e3, rbu: 1e3, k: 1e3, juta: 1e6, jt: 1e6, jta: 1e6, miliar: 1e9, milyar: 1e9 };
  const SE = { seribu: 1e3, sejuta: 1e6, semiliar: 1e9 };
  const GAUL = { seceng: 1e3, goceng: 5e3, ceban: 1e4, noban: 2e4, goban: 5e4 };
  // angka yang diikuti kata ini adalah ukuran, bukan rupiah
  const UKURAN = set("kg kilo g gr gram ons l liter ltr ml m meter cm mm km pcs pc biji buah butir bungkus bks pack pak dus kotak botol kaleng gelas cangkir porsi piring lusin ekor ikat lembar orang org kali x hari minggu bulan bln tahun thn jam menit gb mb watt va kwh persen karat tablet sachet karung galon tabung tahap unit set");
  const BULAN = {}; "januari jan;februari feb;maret mar;april apr;mei;juni jun;juli jul;agustus agu agt ags;september sep sept;oktober okt;november nov;desember des".split(";").forEach((x, i) => x.split(" ").forEach(w => BULAN[w] = i + 1));
  const HARI = { minggu: 0, ahad: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, sabtu: 6 };
  const DEPAN = set("pakai pake pk via lewat dengan dgn dari dr ke di dalam"), JENIS_AKUN = set("rekening rek akun bank kartu saldo dompet ewallet uang");
  // kata yang terlalu umum untuk dianggap nama akun, kecuali didahului "pakai", "dari", "ke", dan sejenisnya
  const UMUM = set("rekening rek akun bank kartu saldo dompet digital tabungan gaji utama uang belanja darurat dana harian bulanan simpanan investasi haji istri suami ayah ibu bapak mama papa anak kakak adik kantor rumah usaha amplop mobil motor service servis pertama google point nabung");
  const BUANG = set("yang yg dan di ke dari dr untuk utk buat dengan dgn pakai pake via lewat beli bayar byr isi biaya sama pada untuk oleh ini itu tadi pak bu bang mas mbak");

  // [pola kata di kalimat, pola nama kategori]. Dipakai bila buku belum punya catatan serupa.
  const KAMUS_OUT = [
    [/^(bbm|bensin|pertalite|pertamax|solar|parkir|tol|etoll|ojek|ojol|gojek|goride|gocar|grab|grabcar|grabbike|maxim|angkot|bus|busway|taksi|taxi|kereta|krl|mrt|lrt|travel|pesawat|servis|service|oli|ban|bengkel|tambal|spbu|stnk)$/, /transport|kendaraan|bensin|mobil|motor/i],
    [/^(listrik|token|pln|air|pdam|internet|wifi|indihome|pulsa|kuota|data|telepon|telpon|sewa|kontrakan|kos|kost|iuran|pbb|sampah|tagihan|langganan)$/, /tagihan|utilitas|listrik|internet|pulsa|subscription|rumah tangga/i],
    [/^(obat|dokter|apotek|apotik|klinik|vitamin|bpjs|puskesmas|rs|berobat|periksa|gigi|lab|masker|paracetamol)$/, /sehat|medis|obat|dokter/i],
    [/^(spp|sekolah|kuliah|ukt|les|kursus|buku|seragam|bimbel|ujian|wisuda|paud|tk)$/, /didik|sekolah|kursus/i],
    [/^(bioskop|film|netflix|spotify|disney|game|games|konser|wisata|liburan|rekreasi|hotel|karaoke|nonton|mainan)$/, /hibur|rekreasi|liburan|wisata|langganan|subscription/i],
    [/^(infak|infaq|sedekah|shodaqoh|zakat|donasi|sumbangan|santunan|amal|wakaf|kurban|qurban|kondangan|kado|takziah|jenguk)$/, /sedekah|sosial|donasi|zakat|amal|hadiah|kado/i],
    [/^(cicilan|angsuran|kredit|kpr|paylater|leasing)$/, /cicil|angsur|kredit|utang/i],
    [/^(admin|adm|bifast)$/, /admin|biaya bank|biaya transfer/i],
    [/^(baju|celana|sepatu|sandal|jaket|kaos|kemeja|jilbab|hijab|gamis|tas)$/, /pakaian|baju|fashion|busana|sandang/i],
    [/^(skincare|salon|cukur|pangkas|kosmetik|lipstik|bedak|parfum|barbershop)$/, /cantik|perawatan|kosmetik/i],
    [/^(popok|pampers|imunisasi)$/, /anak|bayi/i],
    [/^(beras|sayur|sayuran|telur|telor|minyak|gula|garam|bumbu|bawang|cabe|cabai|tempe|tahu|daging|ikan|sabun|sampo|shampo|shampoo|deterjen|detergen|odol|tisu|gas|elpiji|galon|sembako|pasar|supermarket|indomaret|alfamart|superindo|dapur|susu|tepung|kecap|popok|pampers)$/, /belanja|dapur|sembako|kebutuhan|rumah/i],
    [/^(makan|makanan|minum|minuman|sarapan|kopi|ngopi|teh|jus|es|bakso|mie|mi|nasi|ayam|sate|soto|rendang|gorengan|jajan|snack|camilan|cemilan|roti|kue|martabak|seblak|pizza|burger|warteg|padang|resto|restoran|kafe|cafe|gofood|grabfood|shopeefood|boba|coklat|buah|geprek|pecel|gado|bubur|siomay|dimsum|indomie|susu)$/, /makan|minum|kuliner|jajan|konsumsi/i]
  ];
  const KAMUS_IN = [
    [/^(gaji|gajian|upah|honor)$/, /gaji|upah|honor/i], [/^(thr|tunjangan|tukin|lembur|bonus|insentif)$/, /tunjang|bonus|thr/i],
    [/^(jual|jualan|penjualan|laku|dagang|proyek|jasa|freelance|komisi)$/, /usaha|jual|samping|bisnis|dagang/i],
    [/^(dividen|bunga|kupon|investasi|deposito|sukuk|reksadana|bagi)$/, /invest|bunga|dividen/i],
    [/^(cashback|refund)$/, /cashback|refund/i], [/^(hadiah|angpao|angpau|dikasih|dikasi)$/, /hadiah|pemberian/i]
  ];
  const kamusKata = w => [...KAMUS_OUT, ...KAMUS_IN].some(([p]) => p.test(w));
  const OUT_KATA = /\b(beli|bayar|byr|belanja|jajan|sewa|ongkos|ongkir|kasih|ngasih|traktir|pengeluaran|keluar|isi|donasi|sedekah|infa[kq]|zakat|cicilan|iuran|buat|untuk|utk)\b/;
  const IN_KATA = /\b(gaji|gajian|terima(?! kasih)|diterima|dapat|dapet|pemasukan|pendapatan|(uang|transfer|tf|dana|duit) masuk|bonus|thr|honor|upah|tunjangan|lembur|komisi|dividen|cashback|refund|penjualan|jual|jualan|terjual|laku|dikasih|dikasi|angpao|angpau|hasil)\b/;
  const TF_KATA = /\b(transfer|trf|tf|pindah|pindahkan|pindahin|mutasi|top ?up|isi saldo|geser)\b/;

  const rapi = s => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), lekat = s => rapi(s).replace(/ /g, "");
  const kataPenting = s => rapi(s).split(" ").filter(w => w.length > 1 && !BUANG.has(w) && !/^\d+$/.test(w));
  const p2 = n => String(n).padStart(2, "0"), iso = x => x.getFullYear() + "-" + p2(x.getMonth() + 1) + "-" + p2(x.getDate());
  const sah = (y, m, d) => { const x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === d ? iso(x) : null; };

  // teks -> potongan {w: huruf kecil, s, e: posisi di teks asli}
  function potong(s) { const T = []; for (const m of s.matchAll(/\d+(?:[.,]\d+)*|\p{L}+(?:['’]\p{L}+)*|[^\s]/gu)) T.push({ w: m[0].toLowerCase().replace(/[’']/g, ""), s: m.index, e: m.index + m[0].length, x: false }); return T; }
  const angka = w => /^\d/.test(w);
  const nilai = w => { // "15.000" = 15000, "1,5" = 1.5
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(w)) return { v: +w.replace(/\./g, "").replace(",", "."), kel: true };
    if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(w)) return { v: +w.replace(/,/g, ""), kel: true };
    return /^\d+([.,]\d+)?$/.test(w) ? { v: +w.replace(",", "."), kel: false } : null; };

  // jumlah yang dimulai di potongan i -> {v, e: potongan sesudahnya, kuat} atau null
  function jumlahDi(T, i) {
    let j = i, rp = false; if (/^(rp|idr)$/.test(T[j]?.w)) { rp = true; j++; if (T[j]?.w === ".") j++; }
    if (T[j] && GAUL[T[j].w]) return { v: GAUL[T[j].w], e: j + 1, kuat: true };
    let total = 0, h = 0, u = null, skala = 0, akhir = 0, kel = false, digit = null, lain = false;
    for (; j < T.length && !T[j].x; j++) {
      const w = T[j].w, sk = SKALA[w] && !(w === "k" && T[j - 1]?.e !== T[j].s) ? SKALA[w] : 0;
      if (SE[w]) { if (h || u !== null || (skala && SE[w] >= skala)) break; total += SE[w]; skala = SE[w]; akhir = j + 1; }
      else if (sk) { if (!h && u === null) break; if (skala && sk >= skala) { lain = true; break; } total += (h + (u || 0)) * sk; h = 0; u = null; skala = sk; akhir = j + 1; }
      else if (w === "setengah") { const n = T[j + 1]?.w; if (!SKALA[n]) break; h += (u || 0) + .5; u = null; }
      else if (angka(w)) { if (h || u !== null) break; const n = nilai(w); if (!n || /^0\d/.test(w)) break; u = n.v; digit = w; if (n.kel) kel = true; }
      else if (w === "seratus") { if (h || u !== null) break; h = 100; }
      else if (w === "sepuluh" || w === "sebelas") { if (u !== null || h % 100) break; h += w === "sepuluh" ? 10 : 11; }
      else if (SATUAN[w]) { if (u !== null || h % 10) break; u = SATUAN[w]; }
      else if (u !== null && w === "ratus") { if (h) break; h = u * 100; u = null; }
      else if (u !== null && w === "puluh") { h += u * 10; u = null; }
      else if (u !== null && w === "belas") { h += u + 10; u = null; }
      else break;
    }
    const sisa = h + (u || 0), ukur = UKURAN.has(T[j]?.w) || T[j]?.w === "%";
    if (skala) { // "2 juta lima ratus" = 2.500.000, "1jt500" juga; selain itu sisanya bukan bagian jumlah
      let v = total, e = akhir; if (!lain && sisa >= 100 && sisa < 1000 && !ukur && skala >= 1e3) { v += sisa * (skala === 1e6 ? 1e3 : 1); e = j; }
      return { v: Math.round(v), e, kuat: true };
    }
    if (!sisa || h || digit === null) return null;
    if (rp || (kel && !ukur)) return { v: Math.round(sisa), e: j, kuat: true };
    if (ukur || sisa < 1000 || !Number.isInteger(sisa) || (sisa >= 2015 && sisa <= 2040)) return null;
    return { v: sisa, e: j, kuat: false };
  }

  function cariTanggal(T, today, pakai) {
    const [Y, M, D] = today.split("-").map(Number), geser = n => iso(new Date(Y, M - 1, D + n)), w = i => T[i] && !T[i].x ? T[i].w : "";
    const LALU = /^(lalu|kemarin|kmrn|kemaren)$/;
    for (let i = 0; i < T.length; i++) {
      const a = w(i), b = w(i + 1), c = w(i + 2); let m;
      if (/^(tanggal|tgl)$/.test(a) && angka(b) && !BULAN[c] && !/^[\/-]$/.test(c)) { const d = +b; let r = sah(Y, M, d); if (!r || r > today) r = M > 1 ? sah(Y, M - 1, d) : sah(Y - 1, 12, d); if (r) { pakai(i, i + 2); return r; } }
      const g = /^(tanggal|tgl)$/.test(a) ? 1 : 0, d = w(i + g), s1 = w(i + g + 1), mo = w(i + g + 2);
      if (/^\d{1,2}$/.test(d) && BULAN[s1]) { const y = /^20\d\d$/.test(mo) ? +mo : 0; let r = sah(y || Y, BULAN[s1], +d); if (!y && r && r > today) r = sah(Y - 1, BULAN[s1], +d); if (r) { pakai(i, i + g + (y ? 3 : 2)); return r; } }
      if (/^\d{1,2}$/.test(d) && /^[\/-]$/.test(s1) && /^\d{1,2}$/.test(mo)) { const y = w(i + g + 3) === s1 && /^(20)?\d\d$/.test(w(i + g + 4)) ? +w(i + g + 4) % 100 + 2000 : 0, n = w(i + g + 3);
        if (y || g || (s1 === "/" && !UKURAN.has(n) && !/^(1\/[2-4]|3\/4)$/.test(d + "/" + mo))) { let r = sah(y || Y, +mo, +d); if (!y && r && r > today) r = sah(Y - 1, +mo, +d); if (r) { pakai(i, i + g + (y ? 5 : 3)); return r; } } }
      if (/^20\d\d$/.test(a) && b === "-" && w(i + 3) === "-" && (m = sah(+a, +c, +w(i + 4)))) { pakai(i, i + 5); return m; }
      if (/^(kemarin|kmrn|kemaren)$/.test(a)) { const l = b === "lusa" || b === "dulu"; pakai(i, i + (l ? 2 : 1)); return geser(l ? -2 : -1); }
      if (a === "semalam") { pakai(i, i + 1); return geser(-1); }
      if (a === "tadi") { const n = /^(pagi|siang|sore|malam|malem|subuh)$/.test(b) ? 2 : 1; pakai(i, i + n); return /^mal/.test(b) ? geser(-1) : today; }
      if (a === "hari" && b === "ini") { pakai(i, i + 2); return today; }
      if (a === "besok") { pakai(i, i + 1); return geser(1); }
      const n = angka(a) ? +a : SATUAN[a] || 0;
      if (n > 0 && n < 400 && /^(hari|minggu)$/.test(b) && /^(lalu|yang|yg)$/.test(c)) { const e = c === "lalu" ? 3 : w(i + 3) === "lalu" ? 4 : 0; if (e) { pakai(i, i + e); return geser(-n * (b === "minggu" ? 7 : 1)); } }
      if (a === "seminggu" && b === "lalu") { pakai(i, i + 2); return geser(-7); }
      const hr = a === "hari" ? 1 : 0, x = w(i + hr).replace("jum'at", "jumat"), dow = HARI[x];
      if (dow !== undefined && (hr || LALU.test(b))) { const l = LALU.test(w(i + hr + 1)); if (x === "minggu" && l && !hr) { pakai(i, i + 2); return geser(-7); } let k = (new Date(Y, M - 1, D).getDay() - dow + 7) % 7; if (l && !k) k = 7; pakai(i, i + hr + 1 + (l ? 1 : 0)); return geser(-k); }
    }
    return null;
  }

  // semua akun yang disebut: [{id, s, e, dep: kata depannya}]
  function cariAkun(T, accs, defAcc) {
    const A = accs.map(a => { const p = rapi(a.name).split(" ").filter(Boolean), inti = p.filter(w => !JENIS_AKUN.has(w)); return { id: a.id, type: a.type, penuh: p.join(""), inti: inti.join(""), kata: inti }; }), hits = [];
    const tunai = (A.find(a => a.type === "tunai" && a.id === defAcc) || A.find(a => a.penuh === "tunai") || A.find(a => a.type === "tunai"))?.id;
    for (let i = 0; i < T.length; i++) {
      if (T[i].x) continue;
      let q = i, dep = ""; while (q > 0 && JENIS_AKUN.has(T[q - 1].w) && !T[q - 1].x && !(T[q - 1].w === "saldo" && T[q - 2]?.w === "isi")) q--; if (q > 0 && DEPAN.has(T[q - 1].w) && !T[q - 1].x) dep = T[--q].w; else if (q < i && !/^(rekening|rek|akun|bank|saldo)$/.test(T[q].w)) q = i;
      const eks = dep || (q < i), usai = i > 0 && T[i - 1].x === "amt"; let h = null;
      for (let n = Math.min(5, T.length - i); n > 0 && !h; n--) {
        const L = T.slice(i, i + n); if (L.some(t => t.x)) continue; const j = L.map(t => t.w).join("").replace(/[^\p{L}\p{N}]/gu, ""); if (!j || !/\p{L}/u.test(L[0].w) || !/[\p{L}\p{N}]/u.test(L[n - 1].w)) continue;
        const f = A.filter(a => a.penuh === j), g = f.length ? f : A.filter(a => a.inti === j), lunak = n === 1 && (UMUM.has(j) || kamusKata(j)) && !(j === "dana" && T[i + 1]?.w !== "darurat" && f.length);
        if (g.length && (!lunak || eks || (usai && !kamusKata(j)))) h = { id: g[0].id, e: i + n, ganda: g.length > 1 };
        else if (n === 1 && j.length > 1) {
          if (/^(tunai|cash|kes)$/.test(j) && tunai) h = { id: tunai, e: i + 1 };
          else { const k = A.filter(a => a.kata.length > 1 && a.kata.includes(j)); if (k.length && (!lunak || eks) && !/^\d+$/.test(j) && !(DEPAN.has(j) || BUANG.has(j)) && (k.length === 1 || eks)) h = { id: k[0].id, e: i + 1, ganda: k.length > 1 }; }
        }
      }
      if (h) { hits.push({ ...h, s: q, k: i, dep }); i = h.e - 1; }
    }
    return { hits, tunai };
  }

  function indeks(txs) {
    const persis = new Map(), kata = new Map();
    for (const t of txs) { if (!t.note || t.dbId || t.feeOf || t.adj || t.x || t.nc || t.t === "tf") continue;
      const k = rapi(t.note), o = persis.get(k); if (!k) continue; if (!o || t.d > o.d || (t.d === o.d && (t.ts || 0) > (o.ts || 0))) persis.set(k, t);
      for (const w of new Set(kataPenting(t.note))) { let m = kata.get(w); if (!m) kata.set(w, m = new Map()); const c = t.t + "\n" + t.cat + "\n" + (t.sub || ""); m.set(c, (m.get(c) || 0) + 1); } }
    return { persis, kata };
  }
  // tebakan dari catatan lama; tiap kata memberi suara sesuai seberapa khas kata itu untuk satu kategori
  function dariRiwayat(note, ix, t, ada) {
    if (!ix) return null; const p = ix.persis.get(rapi(note)); if (p && (!t || p.t === t) && ada(p.t, p.cat)) return { t: p.t, cat: p.cat, sub: p.sub || null, note: p.note, persis: true };
    const skor = {}, sub = {}; let ambang = 0;
    for (const w of new Set(kataPenting(note))) { const m = ix.kata.get(w); if (!m) continue; const c = {}; let n = 0;
      for (const [k, v] of m) { const [kt, kc, ks] = k.split("\n"); if ((t && kt !== t) || !ada(kt, kc)) continue; const kk = kt + "\n" + kc; c[kk] = (c[kk] || 0) + v; n += v; (sub[kk] ??= {})[ks] = (sub[kk][ks] || 0) + v; }
      for (const k in c) { const s = (c[k] / (n + 1)) ** 2 * (1 + Math.log(n)); skor[k] = (skor[k] || 0) + s; } }
    const L = Object.entries(skor).sort((a, b) => b[1] - a[1]); ambang = .25; if (!L.length || L[0][1] < ambang) return null;
    const [kt, kc] = L[0][0].split("\n"), sb = Object.entries(sub[L[0][0]]).sort((a, b) => b[1] - a[1]), tot = sb.reduce((s, x) => s + x[1], 0);
    return { t: kt, cat: kc, sub: sb[0][0] && sb[0][1] / tot > .5 ? sb[0][0] : null };
  }
  function kategori(note, t, ctx) {
    const L = t === "in" ? ctx.in : ctx.out, q = " " + rapi(note) + " ", W = q.trim().split(" "), sb = c => ctx.subs ? ctx.subs(t, c) : [];
    const punya = x => { const r = rapi(x); return r.length > 1 && q.includes(" " + r + " "); }, umum = /^lain/i;
    let c = L.filter(x => punya(x) && !umum.test(x)).sort((a, b) => b.length - a.length)[0];
    const subDi = k => sb(k).filter(punya).sort((a, b) => b.length - a.length)[0] || null;
    if (c) return { cat: c, sub: subDi(c) };
    const r = dariRiwayat(note, ctx.riwayat, t, (kt, kc) => kt === t && L.includes(kc)); if (r?.persis) return r;
    for (const k of L) { const s = subDi(k); if (s) return { cat: k, sub: s }; }
    if (r) return r;
    c = L.find(x => !umum.test(x) && rapi(x).split(" ").some(w => w.length > 3 && !/^(biaya|rumah|pembelian|hasil|usaha|transfer)$/.test(w) && W.includes(w))); if (c) return { cat: c, sub: null };
    // kata pertama biasanya barangnya, jadi didahulukan
    for (const w of W) for (const [p, n] of t === "in" ? KAMUS_IN : KAMUS_OUT) if (p.test(w)) { const k = L.find(x => n.test(x) && !umum.test(x)); if (k) return { cat: k, sub: null }; }
    return null;
  }

  /* ctx: {today, accs:[{id,name,type}], defAcc, out:[], in:[], subs(t,kategori)->[], riwayat: indeks(...)}
     Hasil: {t, amt, fee, d, acc, acc2, cat, sub, note, cek:[{f: bagian yang perlu dicek, m: pesan}]}; bagian yang tidak disebut bernilai null. */
  function baca(teks, ctx) {
    const s = String(teks || ""), T = potong(s), low = " " + rapi(s) + " ", cek = [], R = { t: null, amt: 0, fee: 0, d: null, acc: null, acc2: null, cat: null, sub: null, note: "", cek };
    if (!T.length) return R;
    const tandai = (a, b, x = true) => { for (let i = a; i < b; i++) T[i].x = x; };
    R.d = cariTanggal(T, ctx.today, (a, b) => { tandai(a, b); if (a > 0 && T[a - 1].w === "pada") T[a - 1].x = true; });
    // jumlah
    const J = []; for (let i = 0; i < T.length; i++) { if (T[i].x) continue; const j = jumlahDi(T, i); if (!j || !j.v) continue;
      const karat = /^(9|1[4-8]|2[0-4])$/.test(T[i].w) && T[i + 1]?.w === "k" && j.e === i + 2 && /\b(emas|karat|cincin|kalung|gelang|anting)\b/.test(low);
      if (!karat) J.push({ ...j, s: i }); i = j.e - 1; }
    const biaya = J.length > 1 ? J.find(j => /^(admin|adm|biaya|fee|ongkos)$/.test(T[j.s - 1]?.w)) : null, U = J.filter(j => j !== biaya);
    let P = U.filter(j => j.kuat); if (!P.length) P = U;
    if (P.length) { const j = P[0]; let kali = 1, a = j.s;
      if (/^([x×*]|kali)$/.test(T[a - 1]?.w) && /^\d{1,3}$/.test(T[a - 2]?.w) && +T[a - 2].w) kali = +T[a - 2].w;
      R.amt = j.v * kali; if (P.length > 1) cek.push({ f: "amt", m: "Ada lebih dari satu jumlah; dipakai yang pertama" });
      while (a > 0 && /^(seharga|harga|sebesar|senilai|total|sejumlah|cuma|@|=|:)$/.test(T[a - 1].w)) a--; let e = j.e; if (T[e]?.w === "," && T[e + 1]?.w === "-") e += 2; else if (/^(rupiah|perak)$/.test(T[e]?.w)) e++; if (/^[+-]$/.test(T[a - 1]?.w)) { R.tanda = T[a - 1].w; a--; } tandai(a, e, "amt"); }
    else cek.push({ f: "amt", m: "Jumlahnya belum terbaca, tulis misalnya 15rb atau 15.000" });
    if (biaya) { let a = biaya.s; while (a > 0 && /^(admin|adm|biaya|fee|ongkos|transfer|tf|\+|dan)$/.test(T[a - 1].w) && !T[a - 1].x) a--; tandai(a, biaya.e); }
    // akun dan jenis (ctx.t: jenis yang sudah dipilih sendiri di formulir)
    const { hits, tunai } = cariAkun(T, ctx.accs, ctx.defAcc), ke = hits.find(h => h.dep === "ke"), tarik = /\btarik (tunai|cash|uang|atm)\b/.test(low), setor = /\bsetor (tunai|cash|uang)\b/.test(low);
    const pin = /\b(pinjam|pinjami|pinjamkan|pinjemin|minjem|meminjam|minjemin|utang|hutang|ngutang|piutang|nyicil utang)\b/.test(low), masuk = IN_KATA.test(low), keluar = OUT_KATA.test(low.replace(/isi saldo/, "")), topup = /\b(top ?up|isi saldo)\b/.test(low);
    const def = ctx.defAcc, pakaiHit = h => { tandai(h.s, h.e); if (h.ganda) cek.push({ f: "acc", m: "Ada beberapa akun dengan nama itu, periksa akunnya" }); };
    if (tarik || setor) { const b = hits.find(h => h.id !== tunai); R.t = "tf"; const lain = b?.id || (def !== tunai ? def : null); R.acc = tarik ? lain : tunai || null; R.acc2 = tarik ? tunai || null : lain; hits.filter(h => h === b).forEach(pakaiHit); if (!b || !tunai) cek.push({ f: "acc", m: "Periksa akun asal dan tujuannya" }); }
    else {
      const asal = hits.find(h => h !== ke && h.id !== ke?.id && /^(dari|dr)$/.test(h.dep)) || hits.find(h => h !== ke && h.id !== ke?.id), tf = TF_KATA.test(low) && !/\b(transfer|tf|dana|uang) masuk\b/.test(low);
      if (ke && asal && (tf || (/^(dari|dr)$/.test(asal.dep) && !masuk) || asal.e === ke.s) ) { R.t = "tf"; R.acc = asal.id; R.acc2 = ke.id; pakaiHit(asal); pakaiHit(ke); }
      else if (tf && (ke || (topup && hits.length)) && !masuk) { const tj = ke || hits.find(h => !/^(dari|dr|pakai|pake|via|lewat)$/.test(h.dep)); const as2 = hits.find(h => h !== tj && h.id !== tj?.id);
        if (tj) { R.t = "tf"; R.acc2 = tj.id; R.acc = as2?.id || (def !== tj.id ? def : null); pakaiHit(tj); if (as2) pakaiHit(as2); else cek.push({ f: "acc", m: "Akun asalnya belum disebut" }); } else { R.acc = hits[0].id; pakaiHit(hits[0]); } }
      else if (hits.length) { const h = hits.filter(x => x.dep).pop() || hits[hits.length - 1]; R.acc = h.id; pakaiHit(h); }
    }
    // sisa kalimat menjadi catatan
    let note = "", akhir = 0; T.forEach(t => { if (t.x) return; note += (note && s.slice(akhir, t.s).match(/\s/) || (note && T.some(z => z.x && z.s >= akhir && z.e <= t.s)) ? " " : "") + s.slice(t.s, t.e); akhir = t.e; });
    note = note.replace(/\s+/g, " ").replace(/^[\s,.;:+\-–]+|[\s,;:+\-–.]+$/g, "").replace(/\s+([,.;])/g, "$1").replace(/(^|\s)(pakai|pake|via|lewat|dengan|dgn|dari|dr|ke|di|pada|seharga|rp)$/i, "").trim();
    if (R.t === "tf") { if (/^(transfer|trf|tf|pindah|pindahkan|pindahin|mutasi|geser)( (uang|dana|saldo|duit))?$/i.test(note)) note = ""; R.cat = "Transfer"; }
    else {
      const h = dariRiwayat(note, ctx.riwayat, null, (t, c) => (t === "in" ? ctx.in : ctx.out).includes(c));
      R.t = ctx.t === "in" || ctx.t === "out" ? ctx.t : R.tanda === "+" ? "in" : R.tanda === "-" ? "out" : masuk && /\b(terima(?! kasih)|dapat|dapet|pemasukan|(uang|transfer|tf|dana|duit) masuk)\b/.test(low) ? "in" : keluar ? "out" : h?.persis ? h.t : masuk ? "in" : h ? h.t : "out";
      const k = note ? kategori(note, R.t, ctx) : null; if (k) { R.cat = k.cat; R.sub = k.sub || null; if (k.persis) note = k.note; }
      else cek.push({ f: "cat", m: "Kategorinya belum dikenali, pilih sendiri" });
      if (pin) cek.push({ f: "pin", m: "Kalau ini pinjaman, catat di tab Utang Piutang supaya sisanya terhitung" });
    }
    if (biaya) { if (R.t === "in") cek.push({ f: "amt", m: "Biaya tidak dicatat untuk pemasukan" }); else R.fee = biaya.v; }
    if (R.d && R.d > ctx.today) cek.push({ f: "d", m: "Tanggalnya belum lewat" });
    delete R.tanda; R.note = note ? note[0].toUpperCase() + note.slice(1) : ""; return R;
  }
  // kategori untuk catatan yang jenisnya sudah diketahui (dipakai Catat dari foto); persis = sama dengan catatan lama
  const tebak = (note, t, ctx) => kategori(note, t, ctx);
  root.Kalimat = { baca, indeks, tebak };
})(typeof window === "undefined" ? globalThis : window);
