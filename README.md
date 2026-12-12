# Winter
Uygulamamin burda görünmesin istiyorum

## LUNA Köprü

İlk aşama, yatay ekran için tasarlanmış etkileşimli 3B köprü odasıdır.
WebGL 2 destekli güncel bir tarayıcı kullanın. Tam ekran simgesi,
tarayıcı izin veriyorsa yatay yön kilidini de etkinleştirir.

- Etrafa bakmak için sürükleyin. Kamera simgesi masa, okuma köşesi ve genel görünüm arasında geçiş yapar.
- Odak düğmesi Kaptan'a yaklaşır. Kaptan, Astro ve kediye dokunabilirsiniz.
- KP, Keşif ve Koleksiyon bu aşamada bilgilendirme gösterir.

### Yerel geliştirme

Node.js 22.12+ ve npm ile proje klasöründe çalıştırın.

```sh
npm ci
npm run dev -- --port 3000 --strictPort
```

### Üretim derlemesi ve kontrol

Geliştirme sunucusunu durdurduktan sonra aşağıdaki komutlarla statik dosyaları sunun.

```sh
npm run build
python3 -m http.server 3000 --bind 0.0.0.0 --directory dist
```

Python Playwright ve Chromium kuruluysa ikinci bir terminalde
`python3 tests/mobile.py` ile yön, karakterler, arayüz ve tam ekran geçişini sınayın.
Gerçek cihazda yön kilidi ve uzun süreli performansı ayrıca kontrol edin.

### Kaynaklar

`src/main.jsx` kamera ve dokunma kontrollerini, `crew.js` karakterleri,
`bridge.js` mimariyi, `interior.js` eşyaları ve `orbit.js` dış manzarayı yönetir.
`kit.js` ortak 3B bileşenleri, `render.js` sabit nesnelerin birleştirilmesini içerir.
`public/` içindeki dokular yereldir. Harici model servisi veya API anahtarı gerekmez.

### Köprü ve görüntü kalitesi

React Three Fiber sahnesinde yerel `bridge.hdr` ortamı, yansıtıcı kompozit
zemin, yarı çözünürlüklü N8AO, Bloom ve ACES Filmic kullanılır. Pencere ile
kubbenin ince camı yansıma ve alfa karışımı kullanır. Böylece kırılma için
ikinci bir sahne çizimi gerekmez. Yıldız alanı, gaz devi ve halkaları
`src/orbit.js` içinde, tarama çizgili GLSL projeksiyonları `src/holograms.js`
içinde tanımlanır.

Dokunmatik cihazlarda kare hızı yaklaşık 30 FPS ile sınırlandırılır.
Dikey konumda ve arka planda sürekli çizim durur. Performans düştüğünde
piksel oranı düşer, ekran alanı gölgelemesi ve gerçek zamanlı ayna geçişi
kapanır. Temas gölgeleri ve HDR ortam yansımaları korunur.

### Hazır modeller

`src/models.jsx` içindeki `useGLTF` yükleyicisi, proje kökündeki
[`models/` klasöründe](models/README.md) bulunan GLB dosyalarını derlemede
bulur. Her modeli bağımsız yükler. Dosya adları ve yönler için klasördeki
tabloya bakın.

### Derinlik kontrolü

Vite geliştirme sunucusunda `/tests/depth.html` sayfasını açın. Test, camın
konum ve malzemesini, üç farklı yükseklikte 360 yönden duvarların kapanmasını
ve gezegen ile halkaların ön camın dışında kalmasını doğrular. Başarı durumunda
`OK` ile birlikte sistemin sınırlayıcı kutusunun en yüksek Z değerini gösterir.
