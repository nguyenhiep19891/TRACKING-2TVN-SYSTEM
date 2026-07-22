(function () {
  // Cấu hình Firebase Project của bạn
const firebaseConfig = {
  apiKey: "AIzaSyB1H1Moj2_OLzFG1pyorEvfNzANg-Rnh6o",
  authDomain: "tracking-2tvn.firebaseapp.com",
  databaseURL: "https://tracking-2tvn-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "tracking-2tvn",
  storageBucket: "tracking-2tvn.firebasestorage.app",
  messagingSenderId: "63977350247",
  appId: "1:63977350247:web:8eddca4657aed46806a0c2",
  measurementId: "G-55QBV2HHF4"
};

  // Import Firebase JS SDK (phiên bản ESM)
  import("https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js").then(({ initializeApp }) => {
    import("https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js").then(({
      getDatabase, ref, push, onValue, onDisconnect, set, update, serverTimestamp
    }) => {
      const app = initializeApp(firebaseConfig);
      const db = getDatabase(app);

      const rawHost = location.hostname || 'localhost';
      const domainKey = rawHost.replace(/\./g, '_'); // Firebase key không chứa dấu chấm
      const connectedRef = ref(db, ".info/connected");

      let conRef = null;

      // Lắng nghe trạng thái kết nối Socket của Firebase
      onValue(connectedRef, (snap) => {
        if (snap.val() === true) {
          // 1. Tự động sinh node connection ngẫu nhiên cho socket hiện tại
          conRef = push(ref(db, `presence/${domainKey}`));

          // 2. TỰ ĐỘNG XOÁ NODE KHỎI FIREBASE khi ngắt kết nối (Tắt tab, refresh, mất mạng)
          onDisconnect(conRef).remove();

          // 3. Khởi tạo dữ liệu người dùng
          set(conRef, {
            domain: rawHost,
            url: location.href,
            title: document.title || 'No Title',
            connected_at: serverTimestamp()
          });

          // Cập nhật lại URL khi người dùng chuyển trang
          const syncUrl = () => {
            if (conRef) {
              update(conRef, {
                url: location.href,
                title: document.title || 'No Title'
              });
            }
          };

          // Lắng nghe chuyển trang Native & SPA (React/Vue/Next.js/Nuxt.js)
          window.addEventListener('popstate', syncUrl);
          window.addEventListener('hashchange', syncUrl);

          ['pushState', 'replaceState'].forEach((evt) => {
            const original = history[evt];
            history[evt] = function () {
              const result = original.apply(this, arguments);
              syncUrl();
              return result;
            };
          });
        }
      });
    });
  });
})();