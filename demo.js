// Data contoh untuk mode demo: keluarga karangan, 1 Januari 2020 sampai 31 Desember 2026.
// Dimuat hanya saat mode demo aktif. Semua nama dan angka dibuat di sini, bukan dari data pengguna.
window.demoData = () => {
  const items = {}, bal = {}, events = [];
  // pengacak dengan benih tetap, supaya isi demo selalu sama
  let seed = 20200101;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
  const p2 = n => String(n).padStart(2, "0"), days = (y, m) => new Date(y, m, 0).getDate();
  const day = (y, m, d) => `${y}-${p2(m)}-${p2(Math.min(d, days(y, m)))}`;
  const round = (n, k = 500) => Math.round(n / k) * k;
  const add = (id, o) => { items[id] = { ...o, id }; return id; };
  const T0 = Date.UTC(2020, 0, 1);
  let n = 0;

  /* akun */
  [["gaji", "Rekening Gaji", "bank", 4500000], ["tabungan", "Rekening Tabungan", "bank", 12000000], ["tunai", "Tunai", "tunai", 750000], ["dompet", "Dompet Digital", "ewallet", 200000], ["emoney", "Kartu E-Money", "ewallet", 100000]]
    .forEach(([k, name, type, init], i) => { add("d_ac_" + k, { k: "ac", name, type, init, ts: T0 + i }); bal[k] = init; });

  /* antrean kejadian, dijalankan urut tanggal supaya saldo tiap akun tidak pernah minus */
  const ev = (d, fn, order = 5) => events.push({ d, fn, order, i: events.length });
  const tx = (d, t, amt, cat, note, acc, extra) => { const id = "d_t" + p2(++n).padStart(5, "0"); add(id, { k: "tx", t, amt, d, cat, note, acc: "d_ac_" + acc, ts: T0 + n, ...extra }); if (!extra?.nc) bal[acc] += t === "in" ? amt : -amt; return id; };
  const from = (amt, prefer) => [prefer, "gaji", "tabungan", "tunai", "dompet"].find(a => bal[a] >= amt);
  const spend = (d, amt, cat, note, prefer, extra) => { const a = from(amt, prefer); return a ? tx(d, "out", amt, cat, note, a, extra) : null; };
  const move = (d, amt, a, b, note, fee) => {
    if (bal[a] < amt + (fee || 0)) return;
    const id = tx(d, "tf", amt, "Transfer", note, a, { acc2: "d_ac_" + b, x: true, nc: true }); bal[a] -= amt; bal[b] += amt;
    if (fee) items[id].feeId = tx(d, "out", fee, "Biaya admin & transfer", "Biaya transfer · " + note, a, { feeOf: id });
  };

  /* tagihan rutin */
  const bills = [
    ["listrik", "Listrik rumah", "Tagihan & Utilitas", 20, "2020-01", y => round(280000 * (1 + .05 * (y - 2020)) + int(-40, 60) * 1000, 1000), 350000],
    ["internet", "Internet rumah", "Tagihan & Utilitas", 15, "2020-01", y => y < 2023 ? 275000 : 320000, 320000],
    ["air", "Air PDAM", "Tagihan & Utilitas", 18, "2020-01", () => int(65, 110) * 1000, 90000],
    ["bpjs", "Iuran kesehatan keluarga", "Kesehatan", 8, "2020-01", y => y < 2021 ? 126000 : 150000, 150000],
    ["sewa", "Sewa rumah", "Tagihan & Utilitas", 5, "2020-01", y => 1100000 + 75000 * (y - 2020), 1550000],
    ["sekolah", "SPP sekolah anak", "Pendidikan", 10, "2022-07", y => 250000 + 25000 * (y - 2022), 350000],
    ["iuran", "Iuran lingkungan", "Tagihan & Utilitas", 30, "2020-01", y => y < 2024 ? 40000 : 50000, 50000]
  ];
  bills.forEach(([id, name, cat, dd, start, , amt], i) => add("d_r_" + id, { k: "rt", t: "out", name, amt, cat, day: dd, start, active: true, acc: "d_ac_gaji", ts: T0 + i }));
  add("d_r_gaji", { k: "rt", t: "in", name: "Gaji bulanan", amt: 9000000, cat: "Gaji", day: 1, start: "2020-01", active: true, acc: "d_ac_gaji", ts: T0 + 9 });

  /* emas dan aset lain */
  const goldAt = i => Math.round((760000 + 1640000 * Math.pow(i / 83, 1.7)) / 1000) * 1000; // i = bulan sejak Jan 2020
  const assets = [];
  const asset = (key, name, cat, d, cost, value, o = {}) => { const id = "d_as_" + key; add(id, { k: "as", name, cat, d, cost, val: cost, qty: null, note: "", sold: false, ts: T0 + assets.length, ...o }); assets.push({ id, d, value, end: o.end }); if (o.end) { delete items[id].end; items[id].sold = true; } return id; };
  const monthIdx = d => (+d.slice(0, 4) - 2020) * 12 + +d.slice(5, 7) - 1;
  const fade = (cost, d, rate) => i => round(cost * Math.pow(1 - rate, (i - monthIdx(d)) / 12), 10000);
  const buy = (key, name, cat, d, cost, rate, o) => ev(d, () => { const id = "d_as_" + key, t = spend(d, cost, "Pembelian Aset", name, "tabungan", { assetId: id }); if (t) asset(key, name, cat, d, cost, fade(cost, d, rate), { txId: t, ...o }); });
  asset("tanah", "Tanah kavling 100 m²", "Properti", "2020-01-05", 45000000, i => 45000000 + round(i * 260000, 100000), { note: "Contoh aset yang sudah dimiliki sebelum mencatat." });
  buy("kulkas", "Kulkas dua pintu", "Perabot", "2020-08-14", 3600000, .15);
  buy("sepeda", "Sepeda lipat", "Kendaraan", "2020-11-21", 2400000, .2, { end: "2024-05" });
  buy("hp", "Ponsel keluarga", "Elektronik", "2022-04-09", 3200000, .3);
  buy("mesin", "Mesin cuci", "Perabot", "2023-09-16", 2900000, .15);
  buy("tv", "Televisi 43 inci", "Elektronik", "2025-02-22", 4100000, .2);
  ev("2024-05-18", () => tx("2024-05-18", "in", 900000, "Lainnya", "Jual sepeda lipat", "tunai"));
  let gold = 0;
  for (let i = 3; i < 84; i += 4) {
    const y = 2020 + Math.floor(i / 12), m = i % 12 + 1, d = day(y, m, 25);
    ev(d, () => { const q = [pick([5, 3, 2, 1]), 2, 1, .5].find(q => bal.tabungan > goldAt(i) * q + 5000000); if (!q) return;
      const cost = round(goldAt(i) * q * 1.04, 1000), key = "emas" + ++gold, name = `Emas Antam ${String(q).replace(".", ",")} gr`;
      const t = tx(d, "out", cost, "Pembelian Aset", name, "tabungan", { assetId: "d_as_" + key });
      asset(key, name, "Emas & Investasi", d, cost, j => Math.round(goldAt(j) * q), { qty: q, kadar: "antam", txId: t }); });
  }

  /* cicilan: motor (lunas) dan laptop (masih berjalan) */
  const credit = (key, name, cat, who, d, price, dp, cnt, pay, dd, rate) => {
    const lid = "d_lo_" + key, rid = "d_r_c" + key, aid = "d_as_" + key, pk = price - dp, per = Math.round(pk / cnt), y0 = +d.slice(0, 4), m0 = +d.slice(5, 7);
    const at = i => { const k = m0 - 1 + 1 + i; return day(y0 + Math.floor(k / 12), k % 12 + 1, dd); };
    const done = at(cnt - 1) <= "2026-12-31";
    add(lid, { k: "lo", dir: "utang", who, amt: pk, d, due: at(cnt - 1), note: "Cicilan " + name, status: "open", txId: null, assetId: aid, inst: { n: cnt, pay, day: dd, start: at(0).slice(0, 7) }, ts: T0 + 50 });
    add(rid, { k: "rt", t: "out", acc: "d_ac_gaji", name: "Cicilan " + name, amt: pay, cat: "Cicilan & Utang", day: dd, start: at(0).slice(0, 7), active: !done, ...(done ? { endM: at(cnt - 1).slice(0, 7) } : {}), loId: lid, ts: T0 + 50 });
    asset(key, name, cat, d, price, fade(price, d, rate), { crId: lid, note: `Dibeli dengan cicilan ${who}.` });
    ev(d, () => spend(d, dp, "Uang muka", "DP " + name, "tabungan", { x: true, dbId: lid, crDp: true }));
    for (let i = 0, paid = 0; i < cnt; i++) { const t = at(i); if (t > "2026-12-31") break; const a = i === cnt - 1 ? pk - paid : per; paid += a;
      ev(t, () => { spend(t, a, "Utang", `Cicilan ke-${i + 1} ${name}`, "gaji", { x: true, dbId: lid, pay: true, rtId: rid }); if (pay > a) spend(t, pay - a, "Cicilan & Utang", `Margin cicilan ke-${i + 1} ${name}`, "gaji", { dbId: lid, mg: true, rtId: null }); }, 2); }
  };
  credit("motor", "Motor matik 125 cc", "Kendaraan", "Koperasi Contoh", "2021-03-06", 19500000, 4500000, 24, 720000, 12, .12);
  credit("laptop", "Laptop kerja", "Elektronik", "Toko Contoh", "2026-06-13", 8400000, 2400000, 12, 540000, 10, .25);

  /* utang piutang */
  const loan = (key, dir, who, d, amt, due, pays, acc = "tabungan") => { const lid = "d_lo_" + key, out = dir === "piutang";
    add(lid, { k: "lo", dir, who, amt, d, due, note: "", status: "open", txId: null, acc: "d_ac_" + acc, ts: T0 + 60 });
    ev(d, () => { items[lid].txId = tx(d, out ? "out" : "in", amt, out ? "Piutang" : "Utang", (out ? "Pinjaman ke " : "Pinjam dari ") + who, acc, { x: true, dbId: lid, init: true }); });
    pays.forEach(([t, a]) => ev(t, () => tx(t, out ? "in" : "out", a, out ? "Piutang" : "Utang", (out ? "Pembayaran dari " : "Bayar utang ke ") + who, acc, { x: true, dbId: lid, pay: true }))); };
  loan("budi", "piutang", "Budi (contoh)", "2021-08-10", 1500000, "2021-12-31", [["2021-10-05", 500000], ["2021-12-20", 1000000]]);
  loan("rina", "piutang", "Rina (contoh)", "2025-09-12", 2000000, "2027-03-31", [["2025-12-10", 500000], ["2026-05-11", 500000]]);
  loan("agus", "piutang", "Agus (contoh)", "2026-10-03", 750000, "2026-12-20", []);
  loan("hasan", "utang", "Pak Hasan (contoh)", "2023-02-15", 3000000, "2023-08-31", [["2023-04-10", 1000000], ["2023-06-10", 1000000], ["2023-08-10", 1000000]]);
  loan("dewi", "utang", "Dewi (contoh)", "2026-08-20", 1200000, "2027-02-28", [["2026-10-20", 400000]]);

  /* pemasukan dan pengeluaran harian */
  const FOOD = ["Sarapan bubur", "Makan siang", "Nasi goreng", "Bakso", "Makan keluarga", "Kopi dan camilan", "Sate ayam", "Martabak"];
  const SHOP = ["Beras 10 kg", "Sayur dan lauk", "Gas elpiji", "Sabun dan deterjen", "Minyak goreng dan telur", "Belanja mingguan", "Popok dan susu"];
  const FUN = ["Tiket bioskop", "Langganan film", "Jalan-jalan akhir pekan", "Mainan anak", "Buku bacaan"];
  const MISC = ["Potong rambut", "Kado pernikahan", "Fotokopi dan materai", "Baju anak", "Perbaikan keran"];
  const thr = { 2020: 5, 2021: 5, 2022: 4, 2023: 4, 2024: 4, 2025: 3, 2026: 3 };
  for (let i = 0; i < 84; i++) {
    const y = 2020 + Math.floor(i / 12), m = i % 12 + 1, up = Math.pow(1.055, y - 2020), last = days(y, m), D = d => day(y, m, d);
    const salary = round(6200000 * Math.pow(1.065, y - 2020), 50000);
    ev(D(1), () => tx(D(1), "in", salary, "Gaji", "Gaji bulanan", "gaji", { rtId: "d_r_gaji" }), 0);
    if (thr[y] === m) ev(D(12), () => tx(D(12), "in", salary, "Tunjangan", "THR", "gaji"), 0);
    if (rnd() < .6) { const d = D(int(5, 27)), a = int(6, 22) * 50000; ev(d, () => tx(d, "in", a, "Usaha Sampingan", pick(["Jasa desain", "Jualan kue", "Servis komputer"]), pick(["tunai", "dompet"])), 1); }
    if (m === 6 || m === 12) ev(D(28), () => tx(D(28), "in", round(bal.tabungan * .012, 1000), "Hasil Investasi", "Bagi hasil tabungan", "tabungan"));
    ev(D(2), () => { const a = round(2300000 * up - bal.tunai, 50000); if (a >= 100000) move(D(2), a, "gaji", "tunai", "Tarik tunai"); }, 1);
    ev(D(2), () => { const a = round(1100000 * up - bal.dompet, 50000); if (a >= 50000) move(D(2), a, "gaji", "dompet", "Isi dompet digital"); }, 1);
    ev(D(3), () => { if (bal.emoney < 150000) move(D(3), 200000, "gaji", "emoney", "Isi e-money"); }, 1);
    ev(D(4), () => move(D(4), round(500000 * up, 50000), "gaji", "tabungan", "Menabung", y < 2022 ? 6500 : 2500), 1);
    // sisa rekening gaji akhir bulan ikut ditabung
    ev(D(last), () => { const s = Math.floor((bal.gaji - 1500000) / 100000) * 100000; if (s >= 300000) move(D(last), s, "gaji", "tabungan", "Tabung sisa bulan ini"); }, 9);
    for (const [id, name, cat, dd, start, amt] of bills) { if (`${y}-${p2(m)}` < start || (id === "iuran" && i === 83)) continue; const a = amt(y); ev(D(dd), () => spend(D(dd), a, cat, name, "gaji", { rtId: "d_r_" + id }), 2); }
    const many = (c, cat, notes, lo, hi, accs) => { for (let j = 0; j < c; j++) { const d = D(int(1, last)), a = round(int(lo, hi) * 1000 * up, 500), t = pick(notes), ac = pick(accs); ev(d, () => spend(d, a, cat, t, ac)); } };
    many(int(13, 18), "Makan & Minum", FOOD, 18, 110, ["tunai", "tunai", "dompet"]);
    many(int(6, 8), "Belanja Rumah", SHOP, 60, 260, ["tunai", "dompet", "gaji"]);
    many(int(5, 7), "Transportasi", ["Bensin", "Bensin", "Parkir dan tol", "Ojek daring"], 20, 60, ["tunai", "emoney", "dompet"]);
    many(int(0, 2), "Hiburan", FUN, 40, 220, ["dompet", "gaji"]);
    many(2, "Sedekah & Sosial", ["Infak Jumat", "Santunan", "Kotak amal"], 20, 100, ["tunai"]);
    many(int(0, 2), "Lainnya", MISC, 25, 180, ["tunai", "dompet"]);
    if (rnd() < .3) many(1, "Kesehatan", ["Obat dan vitamin", "Periksa dokter", "Kontrol gigi"], 60, 350, ["gaji"]);
    if (m === 7) many(1, "Pendidikan", ["Buku dan seragam sekolah"], 500, 900, ["tabungan"]);
    if (thr[y] === m) many(2, "Sedekah & Sosial", ["Zakat fitrah keluarga", "Bingkisan hari raya"], 200, 600, ["gaji"]);
  }
  // catatan di tanggal pertama dan terakhir
  ev("2020-01-01", () => spend("2020-01-01", 45000, "Makan & Minum", "Sarapan keluarga tahun baru", "tunai"), 6);
  ev("2026-12-31", () => spend("2026-12-31", 185000, "Makan & Minum", "Makan malam akhir tahun", "dompet"), 6);
  events.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.order - b.order || a.i - b.i).forEach(e => e.fn());

  /* nilai aset per bulan, untuk grafik kekayaan bersih */
  for (let i = 0; i < 84; i++) { const m = `${2020 + Math.floor(i / 12)}-${p2(i % 12 + 1)}`, v = {}; for (const a of assets) if (a.d.slice(0, 7) <= m && !(a.end && a.end <= m)) v[a.id] = a.value(i); add("nw_" + m, { k: "nw", m, d: m + "-28", v }); }
  for (const a of assets) items[a.id].val = a.value(a.end ? monthIdx(a.end + "-01") : 83);
  add("goldprice", { k: "gp", p: { antam: goldAt(83) }, d: "2026-12-20" });

  /* rencana, anggaran, favorit */
  add("d_p1", { k: "pl", name: "Servis besar motor", amt: 850000, alloc: 850000, allocLog: [{ d: "2026-11-05", amt: 850000, note: "" }], pri: 1, cat: "Transportasi", due: "2027-01-15", ts: T0 + 1 });
  add("d_p2", { k: "pl", name: "Biaya masuk sekolah", amt: 4000000, alloc: 1500000, allocLog: [{ d: "2026-10-05", amt: 1000000, note: "" }, { d: "2026-12-05", amt: 500000, note: "" }], pri: 1, cat: "Pendidikan", due: "2027-06-30", ts: T0 + 2 });
  add("d_p3", { k: "pl", name: "Liburan keluarga", amt: 5000000, alloc: 0, pri: 2, cat: "Hiburan", due: "2027-07-10", ts: T0 + 3 });
  add("d_p4", { k: "pl", name: "Renovasi dapur", amt: 25000000, alloc: 0, pri: 3, cat: "Belanja Rumah", ts: T0 + 4 });
  add("budget", { k: "bg", m: { "Makan & Minum": 1500000, "Belanja Rumah": 1700000, "Transportasi": 400000, "Hiburan": 300000 } });
  add("d_f1", { k: "fv", name: "Bensin", t: "out", amt: 40000, cat: "Transportasi", note: "Bensin", acc: "d_ac_tunai", uses: 6, ts: T0 + 1 });
  add("d_f2", { k: "fv", name: "Sayur dan lauk", t: "out", amt: 75000, cat: "Belanja Rumah", note: "Sayur dan lauk", acc: "d_ac_tunai", uses: 4, ts: T0 + 2 });
  add("d_f3", { k: "fv", name: "Isi dompet", t: "tf", amt: 200000, cat: "Transfer", note: "Isi dompet digital", acc: "d_ac_gaji", acc2: "d_ac_dompet", uses: 2, ts: T0 + 3 });
  /* subkategori: ditentukan dari catatannya; sebagian sengaja dibiarkan tanpa subkategori */
  const SUB = {
    "Makan & Minum": { "Makan di luar": ["Makan siang", "Nasi goreng", "Bakso", "Makan keluarga", "Sate ayam"], "Jajan & kopi": ["Kopi dan camilan", "Martabak"] },
    "Transportasi": { "Bensin": ["Bensin"], "Parkir & tol": ["Parkir dan tol"], "Ojek": ["Ojek daring"] },
    "Tagihan & Utilitas": { "Listrik": ["Listrik rumah"], "Internet": ["Internet rumah"], "Air": ["Air PDAM"], "Sewa": ["Sewa rumah"] },
    "Belanja Rumah": { "Bahan makanan": ["Beras 10 kg", "Sayur dan lauk", "Minyak goreng dan telur"], "Kebutuhan rumah": ["Gas elpiji", "Sabun dan deterjen"] }
  };
  const subs = {}, byNote = {};
  for (const c in SUB) { subs[c] = Object.keys(SUB[c]); for (const s in SUB[c]) SUB[c][s].forEach(x => byNote[c + "|" + x] = s); }
  for (const o of Object.values(items)) if (o.k === "tx" || o.k === "rt" || o.k === "fv") { const s = byNote[o.cat + "|" + (o.k === "rt" ? o.name : o.note)]; if (s) o.sub = s; }
  add("subcat", { k: "sc", out: subs, in: {} });
  /* pencatat (cb) dan pengubah terakhir (by), supaya filter "dicatat oleh" bisa dicoba; biaya dan pecahan mengikuti transaksi induknya */
  const [SUAMI, ISTRI] = window.DEMO_ORANG, txs = Object.values(items).filter(o => o.k === "tx");
  const share = { "Belanja Rumah": 80, "Makan & Minum": 50, "Pendidikan": 70, "Kesehatan": 60, "Transportasi": 25, "Hiburan": 50, "Sedekah & Sosial": 50, "Lainnya": 50 };
  txs.forEach((o, i) => { if (o.feeOf || o.spOf) return; const h = i * 37 % 100, me = h >= (share[o.cat] || 0);
    o.cb = me ? SUAMI : ISTRI; o.by = i % 19 === 0 ? (me ? ISTRI : SUAMI) : o.cb; });
  txs.forEach(o => { const p = items[o.feeOf || o.spOf]; if (p) { o.cb = p.cb; o.by = p.by; } });
  return items;
};
