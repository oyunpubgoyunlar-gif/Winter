# Winter
Uygulamamin burda görünmesin istiyorum

## LUNA Çatı Katı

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

`src/main.js` kamera ve dokunma kontrollerini, `crew.js` karakterleri,
`bridge.js` mimariyi, `interior.js` eşyaları ve `orbit.js` dış manzarayı yönetir.
`kit.js` ortak 3B bileşenleri, `render.js` çizim birleştirmeyi ve parıltı efektini içerir.
`public/` içindeki dokular yereldir. Harici model servisi veya API anahtarı gerekmez.

### Cam, hologramlar ve mobil çizim

`src/glass.js` pencere ile kubbenin fiziksel cam özelliklerini belirler.
`src/render.js` önce camın arkasındaki uzay katmanlarını, ardından iç mekânı
çizer. Bu sıralama, cam kırılması için hazırlanan ara görüntüye karakterleri
ve mobilyaları dahil etmez.

`src/holograms.js` duvar grafiklerini ve masa projeksiyonunu üretir.
`src/materials.js` metal yüzeylerin normal ve pürüzlülük haritalarını,
oda geometrisine göre sabit ortam gölgelemesini ve karakterlerin kenar
ışığını hesaplar. Odanın boyutları veya sütun konumları değişirse gölgeleme
haritasının ölçülerini de güncelleyin.

Performans düştüğünde çizim çözünürlüğü ve camın kırılma çözünürlüğü
azalır. Tam ekran parıltı işlemi kapanır, yerel ışık haleleri kalır.
