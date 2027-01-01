# Buku Kas Pribadi

Aplikasi web pencatat keuangan pribadi: transaksi, tagihan rutin, utang piutang, aset (termasuk beli dengan cicilan), rencana dan alokasi dana, kategori, diagram, serta cadangan data.

Susunannya:

- **Frontend:** file statis di repositori GitHub ini, tanpa proses build.
- **Hosting dan domain:** Vercel (`nama-proyek.vercel.app`), yang otomatis diperbarui setiap ada commit ke branch `main`.
- **Database dan login:** Firebase Firestore dan Firebase Authentication (Google).

## 1. Siapkan Firebase

1. Buka https://console.firebase.google.com, lalu klik **Create a project**. Google Analytics tidak perlu diaktifkan.
2. Di **Build → Authentication → Get started → Sign-in method**, aktifkan **Google**, isi email dukungan, lalu **Save**.
3. Di **Build → Firestore Database → Create database**, pilih lokasi `asia-southeast2 (Jakarta)` dan mode **production**.
4. Di Firestore, buka tab **Rules**, ganti isinya dengan isi file [`firestore.rules`](firestore.rules), lalu **Publish**.
5. Di **Project settings (roda gigi) → General → Your apps**, klik ikon **Web `</>`**, beri nama, lalu **Register app**. Hosting Firebase tidak perlu dicentang.
6. Salin nilai `apiKey`, `authDomain`, `projectId`, dan `appId` ke [`config.js`](config.js), lalu commit.

> Nilai di `config.js` memang dirancang untuk publik, jadi aman disimpan di repositori. Data dilindungi oleh login Google dan aturan di `firestore.rules`, sehingga setiap akun hanya bisa membaca dan menulis datanya sendiri.

## 2. Hubungkan ke Vercel

1. Buka https://vercel.com dan masuk dengan akun GitHub.
2. Klik **Add New… → Project**, lalu pilih repositori ini dan **Import**.
3. Pilih **Framework Preset: Other**. Kolom Build Command dan Output Directory biarkan kosong.
4. Klik **Deploy**. Setelah selesai, Anda mendapat alamat seperti `https://buku-kas.vercel.app`. Nama proyek bisa diganti di **Settings → General**, dan alamatnya ikut berubah.

## 3. Izinkan domain Vercel di Firebase

Di Firebase, buka **Authentication → Settings → Authorized domains → Add domain**, lalu masukkan domain Vercel Anda, misalnya `buku-kas.vercel.app`, tanpa `https://`.

Tanpa langkah ini, tombol **Masuk dengan Google** akan menampilkan galat `auth/unauthorized-domain`.

Tambahkan juga alamat pengalihan login di Google Cloud. Browser modern memblokir penyimpanan pihak ketiga, jadi aplikasi melakukan login lewat domain Vercel sendiri, dan `vercel.json` meneruskan `/__/auth/` ke Firebase.

1. Buka https://console.cloud.google.com/apis/credentials dan pilih proyek Firebase Anda (`buku-kas-466b4`).
2. Di **OAuth 2.0 Client IDs**, klik **Web client (auto created by Google Service)**.
3. Di **Authorized redirect URIs**, klik **Add URI**, lalu isi `https://<domain-vercel-anda>/__/auth/handler`, misalnya `https://buku-kas-er.vercel.app/__/auth/handler`.
4. Tekan **Save**, lalu tunggu beberapa menit sampai berlaku.

Kalau nama domain Vercel diganti, ulangi langkah ini dan langkah Authorized domains di atas untuk domain yang baru.

## 3b. Pakai GitHub Pages (github.io)

1. Repo harus publik. Buka **Settings → Pages**, pilih **Deploy from a branch**, cabang `main`, folder `/ (root)`, lalu **Save**.
2. Di Firebase, buka **Authentication → Settings → Authorized domains → Add domain**, lalu isi `<nama-github>.github.io`.

Di github.io, login Google dibuka lewat jendela popup dan memakai domain bawaan Firebase, jadi alamat pengalihan di Google Cloud tidak perlu ditambah. Data di awan sama di kedua alamat, tetapi data yang belum masuk akun hanya ada di browser dan alamat tempat data itu dibuat.

## 4. Pindahkan data dari versi Claude

1. Di versi Claude, buka **Kategori → Cadangan data → Salin cadangan**, lalu simpan teksnya.
2. Buka alamat Vercel dan tekan **Masuk dengan Google**.
3. Buka **Pengaturan → Pulihkan dari cadangan…**, tempel teksnya, lalu tekan **Pulihkan**.

> Jangan commit file cadangan ke repositori, karena berisi data keuangan pribadi. Pola nama `cadangan*.json` dan `bukukas-cadangan-*.json` sudah diabaikan lewat `.gitignore`.

## Tampilan

Di **Pengaturan**, bagian paling atas mengatur **Mode** (Ikut perangkat, Terang, Gelap), **Tema warna** (Merah, Hijau, Biru, Kuning, Cyan, Pink, Abu), dan **Ukuran tulisan** (Kecil, Normal, Besar, Terbesar). Di semua tema, pemasukan tetap hijau dan pengeluaran tetap merah. Pilihan ini tersimpan di perangkat masing-masing, jadi tidak mengubah tampilan pengguna lain di buku yang sama.

## Mulai buku baru

**Pengaturan → Mulai buku baru** memandu lima langkah: unduh cadangan, pilih yang ikut dibawa (aset emas, utang yang belum lunas, tagihan rutin, dan lainnya), isi kategori, isi saldo awal tiap akun, lalu konfirmasi dengan mengetik `MULAI`. Tidak ada yang dihapus sebelum langkah terakhir. Di buku bersama, buku semua pengguna ikut dikosongkan. Panduan ini bisa dicoba dulu di mode demo.

Utang yang dibawa dicatat sebesar sisanya. Untuk cicilan, tenornya menjadi sisa bulan yang belum dibayar.

## Kunci PIN

**Pengaturan → Kunci PIN** memasang PIN 6 angka di perangkat itu saja. Aplikasi terkunci saat dibuka dari awal dan setelah ditinggalkan (langsung, 1 menit, atau 5 menit). Setelah 5 kali salah, ada waktu tunggu. Kalau PIN lupa, ketuk **Lupa PIN?** lalu masuk dengan akun Google yang dipakai saat PIN dibuat.

PIN mengunci tampilan aplikasi, tetapi tidak mengenkripsi data di perangkat.

## Pengingat cadangan

Kalau sudah 30 hari belum mengunduh cadangan, pengingat muncul di bagian atas. **Nanti** menundanya 7 hari di perangkat itu. Tanggal unduhan terakhir disimpan di buku (catatan `backup`), jadi unduhan salah satu pengguna berlaku untuk semua.

## Mode demo

**Pengaturan → Coba mode demo** menampilkan data karangan dari 1 Januari 2020 sampai 31 Desember 2026 (dibuat oleh `demo.js`). Transaksinya dicatat oleh dua orang karangan (suami sebagai "saya", dan istri), jadi filter pencatat bisa dicoba. Selama mode demo, aplikasi tidak menyambung ke Firebase dan tidak menulis ke penyimpanan perangkat, jadi data asli tidak berubah. Perubahan yang dicoba di mode demo hilang saat halaman dimuat ulang. Keluar lewat tombol kuning **Mode demo · Keluar**, atau tutup aplikasinya.

## Akun dan transfer

Akun adalah tempat saldo disimpan, misalnya Tunai, rekening BRI, atau DANA. Akun diatur di **Pengaturan → Akun**, berisi nama, jenis, dan saldo awal. Akun yang sudah dipakai transaksi tidak bisa dihapus, tetapi bisa diarsipkan.

- Setiap pemasukan dan pengeluaran dicatat ke satu akun.
- **Transfer** memindahkan saldo antarakun dan tidak dihitung sebagai pemasukan atau pengeluaran.
- Transaksi yang dicatat sebelum fitur akun ada otomatis masuk ke akun **Tunai**.
- Saldo kas adalah total saldo semua akun. Total dan rinciannya tampil di **Aset → Saldo per akun**, dan daftar transaksi bisa disaring per akun.

## Anggaran, harga emas, dan laporan

- **Anggaran bulanan:** atur di **Pengaturan → Anggaran bulanan**. Kemajuan tiap kategori tampil di Ringkasan dengan warna hijau, kuning (≥80%), atau merah (lebih). Formulir pengeluaran juga menampilkan sisa anggaran kategori itu.
- **Sesuaikan saldo:** buka **Pengaturan → Akun → pilih akun**, lalu isi saldo sebenarnya. Selisihnya dicatat sebagai "Penyesuaian saldo" dan tidak dihitung sebagai pemasukan atau pengeluaran.
- **Harga emas:** di tab **Aset**, tekan **Harga emas**, lalu isi harga per gram per jenis emas (Antam, Galeri24, 24K, 375, digital). Nilai semua aset emas dihitung ulang dari beratnya.
- **Laporan tahunan:** buka tab **Laporan** untuk melihat tren per bulan, tabel, kategori terbesar, dan perbandingan dengan tahun lalu. Laporan bisa diekspor ke Excel (.csv) atau dicetak dan disimpan sebagai PDF.

## Transaksi per kategori

Di **Ringkasan**, ketuk kategori di diagram atau daftar rincian pengeluaran dan pemasukan. Halaman kategori menampilkan total bulan itu, grafik 8 bulan (ketuk bulannya untuk berpindah), dan transaksinya per tanggal. Ketuk transaksi untuk mengubahnya.

## Subkategori

Subkategori bersifat opsional: transaksi tetap bisa disimpan dengan kategori saja. Daftarnya diatur di **Pengaturan → Kategori** (ketuk **Subkategori** di bawah nama kategori), atau langsung dari formulir lewat pilihan **+ Tambah baru…**. Rinciannya tampil di halaman kategori (ketuk untuk menyaring), tab Laporan, dan ekspor CSV.

**Pengaturan → Subkategori** menampilkan atau menyembunyikannya di perangkat itu saja. Menyembunyikan tidak menghapus subkategori yang sudah tercatat. Daftarnya disimpan di catatan `subcat`, dan pilihannya di field `sub` tiap catatan.

## Grafik kekayaan bersih

Buka tab **Laporan**, atau ketuk **Kekayaan bersih** di tab **Aset**. Grafiknya menampilkan 1 tahun, 3 tahun, atau semua bulan. Ketuk Kas, Emas, Aset lain, Piutang, atau Utang untuk melihat grafiknya sendiri-sendiri, dan geser jari di grafik untuk membaca nilai tiap bulan.

- **Kas, piutang, dan utang** dihitung ulang dari tanggal transaksinya.
- **Emas dan aset lain** disimpan nilainya sekali per bulan saat aplikasi dibuka (catatan `nw_YYYY-MM`). Bulan sebelum fitur ini ada tidak punya catatan nilai, jadi dipakai harga beli, digambar putus-putus, dan ditandai **≈**.

## Rutin tercatat otomatis

Di formulir tiap transaksi rutin (pengeluaran, pemasukan, atau cicilan), centang **Catat otomatis saat jatuh tempo**. Saat aplikasi dibuka pada atau setelah jatuh tempo, transaksinya tercatat sendiri **dengan tanggal jatuh temponya**, lalu muncul pesan dengan tombol **Urungkan**. Bawaannya mati.

- Kalau aplikasi lama tidak dibuka, bulan yang terlewat ikut dicatat (paling jauh 12 bulan). Jatuh tempo sebelum pilihan ini dinyalakan, atau selama rutin dijeda, tidak dicatat.
- Transaksi yang dihapus atau diurungkan setelah jatuh tempo tidak dibuat lagi untuk bulan itu. Catat manual dari tab **Rutin** bila perlu.
- Di buku bersama, satu jatuh tempo hanya tercatat sekali walau dibuka dari dua HP. Karena itu pencatatan otomatis menunggu tersambung ke internet.
- Pengaturannya ada di field `auto` dan `autoS` (berlaku mulai tanggal) pada catatan rutin. Bulan yang sudah diproses ditandai di catatan `ra_<id rutin>`, dan id transaksinya `t_<id rutin>_<YYYY-MM>`.

## Favorit dan kalender

- **Transaksi favorit:** centang **Simpan sebagai favorit** saat mencatat. Tombolnya muncul di atas Ringkasan dan Transaksi, dan sekali ketuk langsung tercatat hari ini dengan akun dan kategorinya (bisa diurungkan). Di formulir **+ Catat**, tombol favorit hanya mengisi formulir supaya jumlahnya bisa diubah dulu. Favorit diatur di **Pengaturan → Transaksi favorit**.
- **Kalender:** di tab Transaksi, ketuk ikon kalender di sebelah nama bulan untuk melihat pemasukan dan pengeluaran tiap tanggal. Ketuk tanggal untuk melihat transaksinya. **+ Catat** dan tombol favorit akan memakai tanggal yang dipilih.
- **Geser pindah tab:** geser layar ke kiri untuk tab berikutnya, ke kanan untuk tab sebelumnya. Tombol favorit, grafik kekayaan bersih, dan tabel lebar tetap memakai geserannya sendiri; saat formulir atau Pengaturan terbuka, tab tidak berpindah.

## Catat dengan kalimat

Selama formulir terbuka, hanya formulir yang bergulir. Tombol **kembali** HP menutup formulir tanpa menyimpan, dan tab di belakangnya tetap (lihat `popMasuk`/`popBersih` di `index.html`).

Di formulir **+ Catat**, isi kolom **Tulis dengan kalimat**, misalnya `kopi 15rb tunai`. Formulir di bawahnya terisi sendiri dan ringkasannya tampil di bawah kolom itu. Tekan **Enter** (atau **Selesai** di papan ketik) untuk menyimpan. Setelah tersimpan, tombol **Urungkan** muncul sebentar.

- **Jumlah:** `15rb`, `15.000`, `1,5jt`, `1jt500rb`, `lima belas ribu`, `2 x 15rb`. Angka ukuran seperti `10 kg` tidak dianggap jumlah.
- **Akun:** nama akun di buku, misalnya `bri` untuk Bank BRI. `tunai` atau `cash` memakai akun berjenis tunai. Bila tidak disebut, dipakai akun terakhir.
- **Tanggal:** `kemarin`, `2 hari lalu`, `hari jumat`, `tgl 20`, `20 des`. Bila tidak disebut, dipakai tanggal di formulir.
- **Transfer:** `transfer 500rb dari bri ke dana biaya 2500`, `tarik tunai 500rb bri`, `top up gopay 50rb`.
- **Kategori:** ditebak dari nama kategori, lalu transaksi lama yang mirip, lalu daftar kata umum di `kalimat.js`.

Kalau ada yang belum terbaca, pesannya tampil merah dan Enter pindah ke isian itu, tidak langsung menyimpan. Isian yang sudah diubah sendiri tidak ditimpa kalimat. Kalimat hanya dibaca di perangkat, tidak dikirim ke layanan lain.

## Catat dari foto

Di formulir **+ Catat**, ketuk **Dari foto**, lalu ambil foto halaman buku catatan atau pilih dari galeri (paling banyak 10 foto sekaligus). Hasilnya tampil per tanggal dan bisa diubah. Tidak ada yang tercatat sebelum **Simpan** ditekan.

- Catatan yang tulisannya meragukan diberi keterangan merah. Yang mungkin sudah tercatat, tarik tunai, pinjaman, dan tanggal yang tidak terbaca tidak dicentang.
- Foto dikecilkan di perangkat, lalu dikirim lewat `api/baca-foto.mjs` di Vercel ke Google Gemini bersama daftar nama kategori. Aplikasi tidak menyimpan fotonya.
- Dipakai Gemini versi gratis. Menurut ketentuannya, Google boleh memakai foto untuk mengembangkan produknya dan petugasnya bisa membacanya. Bila pindah ke versi berbayar, ubah juga keterangan di `fotoForm`.
- Kategori diambil dari catatan lama yang sama persis, lalu pilihan Gemini.
- Butuh internet dan login Google. Di mode demo, foto tidak dikirim dan hasilnya hanya contoh.

Cara mengaktifkan:

1. Buat kunci di https://aistudio.google.com/apikey.
2. Di Vercel, buka proyek ini → **Settings → Environment Variables**, lalu tambahkan `GEMINI_API_KEY` (kunci tadi) dan `FOTO_EMAIL` (email pemilik buku). Semua anggota buku itu ikut bisa memakainya; buku orang lain tidak. `GEMINI_MODEL` opsional, untuk mengganti model.
3. Buat deployment baru supaya nilainya terpakai.

> Jangan menaruh kunci Gemini di `config.js` atau file lain di repositori, karena repositori ini publik.

## Biaya transfer

Saat mencatat **pengeluaran** atau **transfer**, centang **Ada biaya transfer**, lalu isi biayanya atau ketuk tombol cepat **BI-FAST Rp 2.500** / **Online Rp 6.500**. Biaya dicatat sebagai pengeluaran tersendiri di kategori **Biaya admin & transfer**, diambil dari akun yang sama, dan tampil sebagai baris "↳ Biaya" di bawah transaksinya. Biaya ikut berubah atau terhapus bersama transaksi utama, dan ikut tersimpan di transaksi favorit.

## Pecah transaksi

Satu nota bisa dibagi ke beberapa kategori. Di formulir pengeluaran atau pemasukan, isi jumlah total nota, ketuk **Pecah ke beberapa kategori**, lalu pilih kategori dan jumlah tiap bagian. Satu baris boleh tanpa jumlah: isinya otomatis sisa dari total. Nota baru bisa disimpan kalau semua bagian pas dengan totalnya.

- Di daftar, tiap bagian tampil sebagai baris sendiri dengan keterangan "Nota Rp …" (jumlah total notanya). Ketuk salah satunya untuk membuka seluruh nota. Menghapus nota menghapus semua bagiannya.
- Nota yang dipecah tidak bisa sekaligus dijadikan aset atau favorit.
- Bagian pertama adalah catatan utama (biaya transfer, rutin, dan rencana menempel di sana). Bagian lain adalah transaksi biasa dengan field `spOf` berisi id catatan utama, jadi saldo, anggaran, dan laporan menghitungnya tanpa aturan khusus.

## 5. Berbagi buku kas dengan pengguna lain (misalnya pasangan)

1. Buka **Pengaturan → Pengguna buku ini**.
2. Ketik email Google pasangan Anda, lalu tekan **Tambah**.
3. Pasangan membuka alamat aplikasi yang sama dan tekan **Masuk dengan Google** dengan email tersebut. Buku bersama akan langsung terbuka.

Semua pengguna punya hak yang sama: melihat, menambah, mengubah, dan menghapus data, serta menambah atau menghapus pengguna lain. Satu-satunya pengecualian, pemilik buku tidak bisa dihapus. Anggota bisa keluar sendiri lewat **Keluar dari buku ini**. Formulir transaksi menampilkan siapa yang mencatat dan siapa yang terakhir mengubahnya.

Untuk melihat transaksi satu orang saja, buka tab **Transaksi**, ketuk ikon filter, lalu pilih di **Dicatat siapa saja**. Pilihan ini hanya muncul bila buku dipakai lebih dari satu orang. Pencatat pertama disimpan di field `cb` dan tidak berubah saat orang lain mengubah transaksinya; `by` adalah yang terakhir menyimpan. Catatan dari sebelum fitur ini ada belum punya `cb`, jadi yang dipakai adalah `by`.

Kalau seseorang punya lebih dari satu buku (miliknya sendiri dan buku bersama), pilihan **Buku kas yang dibuka** akan muncul di bagian yang sama.

> Setiap kali `firestore.rules` diperbarui, salin ulang isinya ke **Firebase → Firestore → Rules**, lalu tekan **Publish**.

## Hemat pembacaan Firebase

Firestore menghitung setiap catatan yang diunduh sebagai satu pembacaan. Supaya kuota gratis tidak cepat habis, aplikasi menyimpan salinan buku di perangkat (IndexedDB `bukukas`) dan hanya meminta catatan yang berubah sejak terakhir dibuka.

- Setiap catatan punya `_u`, yaitu waktu server saat terakhir ditulis. Setiap alat lain yang menulis ke Firestore juga wajib mengisinya.
- Catatan yang dihapus menjadi penanda `{_x: true, _u}` selama 45 hari, supaya perangkat lain ikut menghapusnya.
- Hapus massal benar-benar menghapus catatannya, lalu mengganti `rs` di dokumen buku supaya semua perangkat membaca ulang.
- Seluruh buku dibaca ulang bila belum ada salinan, salinannya lebih tua dari 30 hari (1 hari sampai 31 Januari 2027, selama mungkin masih ada HP dengan versi lama), `rs` berubah, atau jumlah catatannya tidak cocok dengan server.
- Keluar akun menghapus salinan ini dari perangkat.

`firestore.rules` tidak berubah.

## Hapus akun dan kebijakan privasi

- **Pengaturan → Hapus akun** menghapus akun login, buku milik pengguna, dan semua catatannya, lalu mengeluarkan pengguna dari buku orang lain. Google meminta masuk ulang kalau login terakhir sudah lebih dari 4 menit.
- Fitur ini memerlukan `firestore.rules` versi terbaru. Sebelum aturan itu di-**Publish**, tombolnya hanya menampilkan pesan dan tidak menghapus apa pun.
- `privasi.html` adalah kebijakan privasi, dan `hapus-akun.html` adalah halaman penghapusan akun untuk Play Console. Perbarui `privasi.html` setiap kali ada data atau layanan baru.

## 6. Instal di HP atau tablet

Buka alamat Vercel di Chrome, ketuk menu ⋮, lalu pilih **Instal aplikasi**. Aplikasi tetap bisa dibuka dan mencatat tanpa sinyal, dan data disinkronkan ke Firebase begitu online lagi.

## Memperbarui aplikasi

Edit file di GitHub atau push commit baru ke `main`, dan Vercel akan men-deploy ulang dalam beberapa detik. Data di Firebase tidak terpengaruh.

Kalau tampilan lama masih muncul di HP, tutup lalu buka lagi aplikasinya agar service worker memuat versi baru.

## Struktur file

| File | Fungsi |
|---|---|
| `index.html` | Seluruh aplikasi (HTML, CSS, JavaScript) |
| `kalimat.js` | Pembaca kalimat untuk **Tulis dengan kalimat** |
| `api/baca-foto.mjs` | Fungsi Vercel yang meneruskan foto ke Gemini untuk **Catat dari foto** |
| `config.js` | Konfigurasi Firebase. Kalau dikosongkan, data hanya tersimpan di perangkat. |
| `firestore.rules` | Aturan keamanan Firestore (salin ke Firebase Console) |
| `privasi.html`, `hapus-akun.html` | Kebijakan privasi dan halaman hapus akun |
| `manifest.json`, `sw.js`, `icon-*.png` | PWA: instal ke layar utama dan mode tanpa sinyal |
| `vercel.json` | Pengaturan header Vercel, supaya `sw.js` dan `config.js` selalu yang terbaru |
