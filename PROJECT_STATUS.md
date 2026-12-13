# Proje durumu

WordPress site 9.15.0, merkez 1.2.1 ve müşteri 1.14.0 için [devam notunu](DEVAM.md) okuyun.
## Başlangıç
- Ürün: Engellektüel, package.json sürümü 1.8.0
- Başlangıç commit'i: 8573aa6bc67c9ce664e229fa7c4f069022e30070 (kaynak görüntüsü)
- GitHub'daki doğrulanmış kaynak kaydı mevcut. Ayrı v1.8.0 etiketi doğrulanana kadar etiketli kabul etmeyin.

## Modüller
- Erişilebilirlik menüsü ve gömülebilir bileşen: kaynak, paketleme ve testler mevcut.
- Erişilebilirlik tarayıcısı: central/access-scan.mjs, snapshot ve tarayıcı katmanı mevcut. Canlı dış servis doğrulaması bu aşamada yapılmadı.
- Çerez tarayıcısı ve izin tercihleri: tarayıcı, API ve çoklu dil sayfaları mevcut. Uçtan uca dış servis kontrolü bekliyor.
- Üye paneli: hesap, dizin, bildirim/e-posta ve D1 şema geçişleri mevcut. Üretim verisi incelenmedi.
- WordPress: içerik ve eklenti üretim kodları mevcut. Yalıtılmış WordPress PHP entegrasyonu bekliyor.
- Yerelleştirme: 11 dil için JSON kaynakları mevcut.

## Doğrulama
- Node testleri ve yerel derleme GitHub Actions tarafından çalıştırılır.
- Canlı site ve üretim servisleri bu belgenin hazırlanmasında kontrol edilmedi.