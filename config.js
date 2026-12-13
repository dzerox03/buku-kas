/*
  Pengaturan Firebase (opsional).
  - Biarkan kosong: data hanya tersimpan di browser perangkat ini (tanpa login, tanpa sinkron).
  - Isi dengan konfigurasi dari Firebase Console > Project settings > Your apps > Web app
    agar data tersimpan di awan dan sinkron di HP, tablet, dan komputer.
*/
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyA5KvU89V8lJUH6rpJxkPKJn3zGgcA9R4g",
  // Di domain sendiri (mis. Vercel), login lewat domain itu juga; /__/auth diteruskan ke Firebase oleh vercel.json.
  // Ini mencegah login gagal karena browser memblokir penyimpanan pihak ketiga.
  authDomain: (location.protocol === "https:" && !/firebaseapp\.com$|web\.app$/.test(location.hostname)) ? location.host : "buku-kas-466b4.firebaseapp.com",
  projectId: "buku-kas-466b4",
  appId: "1:829405649178:web:0d8eaca9f6b05d923134a3"
};
