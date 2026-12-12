# LUNA modelleri

Bu klasöre aşağıdaki adlarla tek dosyalık GLB modellerini ekleyin ve
`npm run build` ile yeniden derleyin. Geliştirme sırasında Vite dosyayı
algılamazsa sunucuyu yeniden başlatın. Dosya adları küçük harflidir.

| Dosya | Sahnedeki yükseklik |
| --- | ---: |
| kaptan.glb | 2,37 |
| astro.glb | 1,47 |
| kedi.glb | 1,31 |
| masa.glb | 1,38 |
| teleskop.glb | 2,84 |
| kitaplik.glb | 2,73 |
| koltuk.glb | 2,39 |
| lamba.glb | 3,90 |

Modelin yukarı yönü +Y, önü +Z olmalı. Dokuları GLB içine gömün.
Yükleyici modelin merkezini ve tabanını hizalar, en boy oranını korur.
Astro havada kalır. Masa modeli yalnızca mobilyayı içermeli, projeksiyonu
uygulama çizer. Okuma ışığı sabit konumludur. Modelin kendi ışıkları
kullanılmaz. GLB içindeki özel animasyon klipleri otomatik oynatılmaz.

Eksik veya okunamayan modellerin yerine yerleşik şekiller gösterilir.
