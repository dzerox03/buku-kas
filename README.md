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

## 4. Pindahkan data dari versi Claude

1. Di versi Claude, buka **Kategori → Cadangan data → Salin cadangan**, lalu simpan teksnya.
2. Buka alamat Vercel dan tekan **Masuk dengan Google**.
3. Buka **Kategori → Pulihkan dari cadangan…**, tempel teksnya, lalu tekan **Pulihkan**.

> Jangan commit file cadangan ke repositori, karena berisi data keuangan pribadi. Pola nama `cadangan*.json` dan `bukukas-cadangan-*.json` sudah diabaikan lewat `.gitignore`.

## 5. Instal di HP atau tablet

Buka alamat Vercel di Chrome, ketuk menu ⋮, lalu pilih **Instal aplikasi**. Aplikasi tetap bisa dibuka dan mencatat tanpa sinyal, dan data disinkronkan ke Firebase begitu online lagi.

## Memperbarui aplikasi

Edit file di GitHub atau push commit baru ke `main`, dan Vercel akan men-deploy ulang dalam beberapa detik. Data di Firebase tidak terpengaruh.

Kalau tampilan lama masih muncul di HP, tutup lalu buka lagi aplikasinya agar service worker memuat versi baru.

## Struktur file

| File | Fungsi |
|---|---|
| `index.html` | Seluruh aplikasi (HTML, CSS, JavaScript) |
| `config.js` | Konfigurasi Firebase. Kalau dikosongkan, data hanya tersimpan di perangkat. |
| `firestore.rules` | Aturan keamanan Firestore (salin ke Firebase Console) |
| `manifest.json`, `sw.js`, `icon-*.png` | PWA: instal ke layar utama dan mode tanpa sinyal |
| `vercel.json` | Pengaturan header Vercel, supaya `sw.js` dan `config.js` selalu yang terbaru |
