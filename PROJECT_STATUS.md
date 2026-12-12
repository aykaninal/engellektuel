# Proje durumu

## Başlangıç
- Ürün: Engellektüel, package.json sürümü 1.8.0
- Başlangıç etiketi: [v1.8.0](https://github.com/aykaninal/engellektuel/releases/tag/v1.8.0)
- Etiketin hedef commit'i: 47ef402479d94287702bed78c5020a64c4958cda
- Etiket GitHub Release üzerinden oluşturulmuş; bu kayıt canlı siteyi yayımlamaz.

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